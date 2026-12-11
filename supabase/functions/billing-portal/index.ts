// Supabase Edge Function: billing-portal
// Deploy: supabase functions deploy billing-portal --no-verify-jwt
//
// One-click cancel (2026-12-10). The app's "Cancel" / "Manage subscription"
// opened Stripe's no-code portal LOGIN link (email + emailed code); a trial
// customer pressed Cancel a minute after starting, never got through, and
// was charged $99 on day 7. This answers a signed-in account with a portal
// SESSION URL for its own Stripe customer — for intent `cancel`, Stripe's
// `subscription_cancel` flow on its one trialing/active subscription that
// is not already ending (several → the plain portal, which lists them). Pure half: ./portal.ts (tests/billing-portal.test.js).
//
//   Body:    { username, token, intent: 'manage' | 'cancel' }
//   Returns: { ok: true, url }            url is always https://billing.stripe.com/…
//          | { ok: false, error: <status> }
//
// Who: the profile-review check, copied — the session token's SHA-256
// against public.account_sessions for THIS username, with the service role.
// Guests are refused (`account_required`): their secret is not in
// account_sessions. The customer id is read from the row on the server
// (`users.data.stripeCustomerId`, server-owned), never from the client.
//
// Every refusal or failure is a status the app turns into the login link
// (src/utils/billing-portal.js, launchPortal), so an undeployed or broken
// function costs the person one extra step, never the door.
//
// Secrets: STRIPE_SECRET_KEY (stripe-webhook's). A restricted key needs
// Customer portal: Write and Subscriptions: Read. The portal configuration
// must allow cancellation for the `subscription_cancel` flow; if it does not,
// Stripe throws and this opens the plain portal instead.
// Logs: `[billing-portal]` lines with the intent and outcome — never the
// token, never an email.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.0";
import Stripe from "https://esm.sh/stripe@12.0.0?target=deno";
import { httpStatusFor, isCustomerId, parsePortalRequest, pickCancellable, portalAnswer, portalSessionParams } from "./portal.ts";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2023-10-16",
  httpClient: Stripe.createFetchHttpClient(),
});

// Only these headers; tests/billing-portal.test.js binds the client's list to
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
function refuse(status: string) {
  return json({ ok: false, error: status }, httpStatusFor(status));
}
async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const stripeErr = (e: unknown) => {
  const x = e as { type?: string; code?: string; statusCode?: number };
  return `${x?.type || "error"}/${x?.code || "-"}/${x?.statusCode || "-"}`;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, error: "invalid_request" }, 405);

  let body: any;
  try { body = await req.json(); } catch { return refuse("invalid_request"); }
  const input = parsePortalRequest(body);
  if (!input.ok) return refuse(input.status);
  const { username, token, intent } = input;

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!SUPABASE_URL || !SERVICE_KEY || !Deno.env.get("STRIPE_SECRET_KEY")) return refuse("unavailable");
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

  // --- The session token: this browser signed in to THIS account ---
  const { data: sessionRows, error: sessErr } = await supabase
    .from("account_sessions").select("username")
    .eq("token_hash", await sha256Hex(token)).eq("username", username).limit(1);
  if (sessErr) { console.error("[billing-portal] session lookup failed:", sessErr.message); return refuse("unavailable"); }
  if (!sessionRows || sessionRows.length === 0) return refuse("session_required");

  // --- The Stripe customer, from the row (only that key; users.data is large) ---
  const { data: userRow, error: userErr } = await supabase
    .from("users").select("username, data->>stripeCustomerId").eq("username", username).maybeSingle();
  if (userErr) { console.error("[billing-portal] user lookup failed:", userErr.message); return refuse("unavailable"); }
  const customer = (userRow as any)?.stripeCustomerId;
  if (!isCustomerId(customer)) {
    console.log("[billing-portal]", JSON.stringify({ intent, outcome: "no_customer" }));
    return refuse("no_customer");
  }

  // --- Cancel: Stripe's own cancel flow on the right subscription ---
  let session: { url?: string } | null = null;
  let flow = "plain";
  if (intent === "cancel") {
    let subId: string | null = null;
    let why = "list_failed";
    try {
      const subs = await stripe.subscriptions.list({ customer, status: "all", limit: 10 });
      const pick = pickCancellable((subs?.data || []) as any[]);
      subId = pick.id;
      why = pick.id === null ? pick.reason : "";
    } catch (e) {
      console.error("[billing-portal] subscriptions.list failed:", stripeErr(e));
    }
    if (subId) {
      try {
        session = await stripe.billingPortal.sessions.create(portalSessionParams(customer, subId) as any);
        flow = "subscription_cancel";
      } catch (e) {
        // Most likely the portal configuration does not allow cancellation.
        console.error("[billing-portal] cancel flow refused, opening the plain portal:", stripeErr(e));
      }
    } else {
      // Several live subscriptions: the plain portal lists them all.
      flow = why === "multiple" ? "plain_multiple" : why === "none" ? "plain_no_cancellable" : "plain_list_failed";
    }
  }

  // --- Manage, or the cancel flow's fallback: the plain portal ---
  if (!session) {
    try {
      session = await stripe.billingPortal.sessions.create(portalSessionParams(customer, null) as any);
    } catch (e) {
      console.error("[billing-portal] session create failed:", stripeErr(e));
      return refuse("unavailable");
    }
  }

  const answer = portalAnswer(session?.url);
  console.log("[billing-portal]", JSON.stringify({ intent, flow, outcome: answer.body.ok ? "ok" : "bad_url" }));
  return json(answer.body, answer.status);
});
