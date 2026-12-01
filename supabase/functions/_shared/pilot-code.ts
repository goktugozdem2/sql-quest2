// Pilot seat codes — the server's pure half (2026-12-01).
//
// On 2026-11-30 two free pilots were approved (orchestrator, founder-delegated;
// docs/agent/fleet/orchestrator-decisions.md, "(a) P1 pilots as drafted"):
// Fullstack Academy (one cohort, up to 30 people, 3 months) and Georgia Tech
// MSA career services (up to 50 students, 3 months). Pro is server-owned
// (migration 20260914100000: sq_save_user keeps every plan field), so there
// was no way to grant those seats short of SQL by hand, one person at a time.
//
// A code is a row in public.pilot_codes (org, seats, term_days, expires_at),
// inserted by the founder. A signed-in account redeems it once through
// supabase/functions/redeem-pilot-code; the grant itself runs in
// public.sq_claim_pilot_seat (migration 20261201100000_pilot_codes.sql) under
// a row lock on the code, so the seat cap holds against two people pressing
// at once. This module is the same rule, decided before that call so a
// refusal never takes the lock and always has a plain reason.
// tests/pilot-code.test.js runs it under vitest and binds its statuses to the
// SQL function's; the function file is pinned by source guards there too.
//
// Pure, no imports, so vitest runs what Deno runs (the checkout-recovery.ts way).

// Upper-case letters, digits and hyphens, 4–40 characters, starting with a
// letter or digit. The SQL check on pilot_codes.code and the client's
// src/utils/pilot-code.js carry the same pattern (test-bound).
export const PILOT_CODE_RE = /^[A-Z0-9][A-Z0-9-]{3,39}$/;

export function normalizePilotCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  return PILOT_CODE_RE.test(code) ? code : null;
}

// Same shape as every account function (account-login lowercases the login).
export const PILOT_USERNAME_RE = /^[a-z0-9_-]{2,64}$/;

// A plan someone pays for. A live one is never touched: a pilot would relabel
// a Stripe subscription that keeps charging, and its renewal would write over
// the pilot anyway. A Stripe trial (proTrial) counts as paid — it bills on
// day 7.
export const PAID_PRO_TYPES = ["monthly", "annual", "lifetime", "quarterly"];

// Every answer the decision (and the SQL function) can give.
export const PILOT_STATUSES = [
  "ok",
  "not_found",
  "expired",
  "already_redeemed",
  "full",
  "account_required",
  "paid_pro",
  "already_pro_longer",
] as const;
export type PilotStatus = typeof PILOT_STATUSES[number];

const DAY_MS = 24 * 60 * 60 * 1000;

function toTime(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const t = new Date(v as string).getTime();
  return Number.isFinite(t) ? t : null;
}

export interface PilotCodeRow {
  code: string;
  org: string;
  seats: number;
  term_days: number;
  expires_at: string;
}

export interface PilotUser {
  proStatus?: unknown;
  proType?: unknown;
  proExpiry?: unknown;
  proTrial?: unknown;
}

export type PilotDecision =
  | { ok: true; status: "ok"; proExpiry: string; seatsLeft: number; org: string; termDays: number }
  | { ok: false; status: Exclude<PilotStatus, "ok"> };

/**
 * Decide one redemption. Order matters and matches sq_claim_pilot_seat:
 * the code (exists, still open, not already used by this account, a seat
 * left), then the account (a registered one, not paying, not already Pro for
 * longer than the pilot would give).
 */
export function decidePilotRedemption(input: {
  code: PilotCodeRow | null;
  used: number;
  alreadyRedeemed: boolean;
  username: string;
  user: PilotUser | null;
  now: number;
}): PilotDecision {
  const { code, used, alreadyRedeemed, username, user, now } = input;
  if (!code) return { ok: false, status: "not_found" };
  const closes = toTime(code.expires_at);
  if (closes === null || closes <= now) return { ok: false, status: "expired" };
  if (alreadyRedeemed) return { ok: false, status: "already_redeemed" };
  if (!(used < code.seats)) return { ok: false, status: "full" };
  if (!user || typeof username !== "string" || username.startsWith("guest_")) {
    return { ok: false, status: "account_required" };
  }

  const type = typeof user.proType === "string" ? user.proType : null;
  const expiry = toTime(user.proExpiry);
  const live = user.proStatus === true && (type === "lifetime" || (expiry !== null && expiry > now));
  if (live && (PAID_PRO_TYPES.includes(type || "") || user.proTrial === true)) {
    return { ok: false, status: "paid_pro" };
  }
  const until = now + code.term_days * DAY_MS;
  if (live && expiry !== null && expiry >= until) return { ok: false, status: "already_pro_longer" };

  return {
    ok: true,
    status: "ok",
    proExpiry: new Date(until).toISOString(),
    seatsLeft: code.seats - used - 1,
    org: code.org,
    termDays: code.term_days,
  };
}

// HTTP status for each answer. A refusal is a 409 (the request was fine, the
// state says no) except the two the caller can fix by signing in.
export function pilotHttpStatus(status: string): number {
  if (status === "ok") return 200;
  if (status === "not_found") return 404;
  if (status === "account_required" || status === "session_required") return 401;
  return 409;
}

// The audit row's metadata. Never the code string: the code is the key to the
// seats, and pro_events is readable by every metrics reader.
export function pilotEventMetadata(d: { org: string; seatsLeft: number; termDays: number; proExpiry: string }) {
  return {
    code_org: d.org,
    seats_left: d.seatsLeft,
    term_days: d.termDays,
    pro_expiry: d.proExpiry,
  };
}
