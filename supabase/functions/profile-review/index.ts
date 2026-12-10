// Supabase Edge Function: profile-review
// Deploy: supabase functions deploy profile-review --no-verify-jwt
// Needs:  migration 20261210120000_profile_review_usage.sql applied first.
//
// LinkedIn profile fit review (2026-12-10, flag `profileFitReview`, dark).
// Spec: get-hired design doc r2, approved by the founder 2026-12-10.
// Pure half: ../_shared/profile-review.ts (tests/profile-review.test.js).
//
//   Body:    { username, token, profile, jd?, target: { company?, role?, intakeRole?, askedRole? }, lang? }
//   Returns: { ok: true, result, used, limit, profileCut, jdCut }
//          | { ok: false, error: <status>, used?, limit? }
//
// Who (spec r2 fix 1): a registered account proving itself with its session
// token, the redeem-pilot-code check — the token's SHA-256 against
// public.account_sessions for THIS username, with the service role. A
// username alone is not trusted (ai-tutor does; a body is spoofable, and here
// it would spend someone else's quota and the tutor workspace's budget).
// Pro is read from the user's own row on the server, never from the client.
//
// Quota (fix 3): sq_take_profile_review takes one BEFORE the daily ceiling
// and the model call, 3 a UTC calendar month; given back on our failure
// (model 5xx, timeout, the ceiling refusing) and, once a month between them,
// for `not_a_profile` or an answer outside the shape (both can be provoked
// from the pasted text).
//
// Cost (fix 4): input capped (12,000 + 6,000 characters), max_tokens 1,500,
// one model call, and a global daily ceiling across all users through the
// tutor's own atomic counter (increment_ai_usage, bucket `#profile_review`)
// — so a bug or abuse cannot drain the $10 tutor workspace. Each call logs
// its token usage to the function log (the tutor's [usage] line shape).
//
// Storage (fix 2): nothing of the profile or the result is stored. The
// result goes back to the browser, which keeps it on the device.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.0";
import {
  MAX_TOKENS, MONTHLY_LIMIT, PROFILE_REVIEW_DAILY_CAP, SYSTEM_PROMPT, USERNAME_RE,
  buildUserMessage, ceilingAllows, giveBackReasonFor, httpStatusFor, isProRow, monthStartUtc, parseReview, prepareReview,
} from "../_shared/profile-review.ts";

const TUTOR_KEY = Deno.env.get("ANTHROPIC_API_KEY_TUTOR") || "";
const ANTHROPIC_API_KEY = TUTOR_KEY.startsWith("sk-ant-") ? TUTOR_KEY : (Deno.env.get("ANTHROPIC_API_KEY") || "");
const MODEL = "claude-sonnet-5-5";
const MODEL_TIMEOUT_MS = 45000;

// Only these headers; tests/profile-review.test.js binds the client's list to
// this one (a header outside it drops every browser call at the preflight —
// CLAUDE.md fragile area 3).
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function refuse(status: string, extra: Record<string, unknown> = {}) {
  return json({ ok: false, error: status, ...extra }, httpStatusFor(status));
}
async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, error: "invalid_request" }, 405);

  let body: any;
  try { body = await req.json(); } catch { return refuse("invalid_request"); }

  const username = String(body?.username || "").trim().toLowerCase();
  const token = typeof body?.token === "string" ? body.token : "";
  if (!USERNAME_RE.test(username) || username.startsWith("guest_")) return refuse("account_required");
  if (!token || token.length > 256) return refuse("session_required");

  // Validate the input before any database or model work: a refusal here
  // costs nothing and takes no quota.
  const input = prepareReview(body);
  if (!input.ok) return refuse(input.status);

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!SUPABASE_URL || !SERVICE_KEY || !ANTHROPIC_API_KEY) return refuse("unavailable");
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

  // --- The session token: this browser signed in to THIS account ---
  const { data: sessionRows, error: sessErr } = await supabase
    .from("account_sessions").select("username")
    .eq("token_hash", await sha256Hex(token)).eq("username", username).limit(1);
  if (sessErr) { console.error("[profile-review] session lookup failed:", sessErr.message); return refuse("unavailable"); }
  if (!sessionRows || sessionRows.length === 0) return refuse("session_required");

  // --- Pro, from the row (only the keys needed; users.data is large) ---
  const { data: userRow, error: userErr } = await supabase
    .from("users").select("username, data->proStatus, data->proType, data->proExpiry").eq("username", username).maybeSingle();
  if (userErr) { console.error("[profile-review] user lookup failed:", userErr.message); return refuse("unavailable"); }
  const now = Date.now();
  if (!isProRow(userRow as any, now)) return refuse("pro_required");

  // --- The person's monthly quota first, so an account at its limit never
  //     touches the shared daily ceiling (review of #656) ---
  const month = monthStartUtc(now);
  const { data: used, error: takeErr } = await supabase.rpc("sq_take_profile_review", {
    p_username: username, p_month: month, p_limit: MONTHLY_LIMIT,
  });
  if (takeErr) { console.error("[profile-review] quota take failed:", takeErr.message); return refuse("unavailable"); }
  if (used === null || used === undefined) return refuse("limit_reached", { used: MONTHLY_LIMIT, limit: MONTHLY_LIMIT });

  const giveBack = async (reason: "server" | "not_a_profile" | "bad_answer") => {
    const { data, error } = await supabase.rpc("sq_give_back_profile_review", { p_username: username, p_month: month, p_reason: reason });
    if (error) console.error("[profile-review] give-back failed:", error.message);
    return typeof data === "number" ? data : null;
  };

  // --- The global daily ceiling (all users together); a refusal gives the
  //     person's review back ---
  const today = new Date(now).toISOString().slice(0, 10);
  const { data: dayResult, error: dayErr } = await supabase.rpc("increment_ai_usage", {
    p_username: "#profile_review", p_date: today, p_plan_type: "profile_review", p_daily_limit: PROFILE_REVIEW_DAILY_CAP,
  });
  if (dayErr) { console.error("[profile-review] daily ceiling check failed:", dayErr.message); await giveBack("server"); return refuse("unavailable"); }
  if (!ceilingAllows(dayResult)) { await giveBack("server"); return refuse("busy_today"); }

  // --- One model call (the body read is inside the timeout too) ---
  let text = "";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), MODEL_TIMEOUT_MS);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", "x-api-key": ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: buildUserMessage(input) }],
      }),
    });
    if (!r.ok) {
      clearTimeout(timer);
      console.error("[profile-review] model http", r.status);
      await giveBack(giveBackReasonFor(r.status));
      return refuse("unavailable");
    }
    const j = await r.json();
    clearTimeout(timer);
    const u = j?.usage || {};
    console.log("[usage]", JSON.stringify({ fn: "profile-review", model: j?.model, input: u.input_tokens, output: u.output_tokens }));
    text = (Array.isArray(j?.content) ? j.content : []).filter((b: any) => b?.type === "text").map((b: any) => b.text || "").join("");
  } catch (e) {
    clearTimeout(timer);
    console.error("[profile-review] model call failed:", (e as Error)?.message);
    await giveBack(giveBackReasonFor(null));
    return refuse("unavailable");
  }

  const parsed = parseReview(text);
  if (parsed.kind === "not_a_profile") {
    const left = await giveBack("not_a_profile");
    return refuse("not_a_profile", { used: left ?? used, limit: MONTHLY_LIMIT });
  }
  if (parsed.kind === "bad") {
    // An answer outside the shape can be provoked from the pasted text, so it
    // shares not_a_profile's once-a-month give-back (review of #656: a
    // per-call give-back here was a free loop of model calls).
    await giveBack("bad_answer");
    return refuse("unavailable");
  }
  return json({ ok: true, result: parsed.result, used, limit: MONTHLY_LIMIT, profileCut: input.profileCut, jdCut: input.jdCut });
});
