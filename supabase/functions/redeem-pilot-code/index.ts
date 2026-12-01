// Supabase Edge Function: redeem-pilot-code
// Deploy: supabase functions deploy redeem-pilot-code --no-verify-jwt
//
// A pilot seat code (2026-12-01): an institution's people open
// /app/?pilot=<CODE> signed in and get Pro for the code's term, while the
// code has seats. Codes are rows in public.pilot_codes that the founder
// inserts (docs/plans/pilot-codes.md); migration 20261201100000_pilot_codes.sql.
//
//   Body:    { code, username, token }
//   Returns: { ok: true, org, proType: 'pilot', proExpiry }
//          | { ok: false, error: <status> }   (statuses in _shared/pilot-code.ts)
//
// Who: a registered account proving itself with its session token — the one
// account-login / account-password mint after a correct password and store
// only as a SHA-256 in public.account_sessions. Same check sq_session_token_check
// makes for a registered row, done here with the service role. A guest, or a
// browser without a token for that account, is told to sign in
// (`account_required` / `session_required`); nothing is granted.
//
// Grant: only through public.sq_claim_pilot_seat, executable by the service
// role alone. It locks the code row so the seat cap holds against two
// people pressing at once, and merges the plan keys into users.data (proStatus
// true, proType 'pilot', proExpiry now + term_days, proAutoRenew false,
// proGrantReason 'pilot:<org>') — the keys claim-referral-reward and
// stripe-webhook write, through the same service-role door. The pure decision
// in _shared/pilot-code.ts runs first so a refusal has a plain reason and
// takes no lock; the SQL re-checks every rule.
//
// Never extends a paid plan: a live monthly / annual / lifetime / Stripe trial
// is refused (`paid_pro`), and so is a free Pro that already runs past the
// pilot's end (`already_pro_longer`).
//
// Audit: one pro_events row, `pilot_redeemed {code_org, seats_left, term_days,
// pro_expiry}`, checked and logged if lost (claim-referral-reward's rule).
// Never the code string.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0'
import {
  decidePilotRedemption,
  normalizePilotCode,
  pilotEventMetadata,
  pilotHttpStatus,
  PILOT_STATUSES,
  PILOT_USERNAME_RE,
} from '../_shared/pilot-code.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function refuse(status: string) {
  return json({ ok: false, error: status }, pilotHttpStatus(status))
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405)

  let body: any
  try { body = await req.json() } catch { return json({ ok: false, error: 'invalid_json' }, 400) }

  const code = normalizePilotCode(body?.code)
  const username = String(body?.username || '').trim().toLowerCase()
  const token = typeof body?.token === 'string' ? body.token : ''
  if (!code) return refuse('not_found')
  if (!PILOT_USERNAME_RE.test(username) || username.startsWith('guest_')) return refuse('account_required')
  if (!token || token.length > 256) return refuse('session_required')

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
  const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!SUPABASE_URL || !SERVICE_KEY) return json({ ok: false, error: 'server_misconfigured' }, 500)
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })

  // --- The session token: this browser signed in to THIS account ---
  const { data: sessionRows, error: sessErr } = await supabase
    .from('account_sessions')
    .select('username')
    .eq('token_hash', await sha256Hex(token))
    .eq('username', username)
    .limit(1)
  if (sessErr) {
    console.error('[redeem-pilot-code] session lookup failed:', sessErr.message)
    return json({ ok: false, error: 'unavailable' }, 503)
  }
  if (!sessionRows || sessionRows.length === 0) return refuse('session_required')

  // --- What the decision needs: the code, its seats, this account's plan ---
  const { data: codeRow, error: codeErr } = await supabase
    .from('pilot_codes')
    .select('code, org, seats, term_days, expires_at')
    .eq('code', code)
    .maybeSingle()
  if (codeErr) {
    console.error('[redeem-pilot-code] code lookup failed:', codeErr.message)
    return json({ ok: false, error: 'unavailable' }, 503)
  }
  let used = 0
  let alreadyRedeemed = false
  if (codeRow) {
    const { count } = await supabase
      .from('pilot_redemptions')
      .select('username', { count: 'exact', head: true })
      .eq('code', code)
    used = count || 0
    const { data: mine } = await supabase
      .from('pilot_redemptions')
      .select('username')
      .eq('code', code)
      .eq('username', username)
      .limit(1)
    alreadyRedeemed = !!(mine && mine.length > 0)
  }
  const { data: userRow } = await supabase
    .from('users')
    .select('username, data->proStatus, data->proType, data->proExpiry, data->proTrial')
    .eq('username', username)
    .maybeSingle()

  const decision = decidePilotRedemption({
    code: codeRow, used, alreadyRedeemed, username, user: userRow, now: Date.now(),
  })
  if (!decision.ok) return refuse(decision.status)

  // --- The grant: atomic, service role only ---
  const { data: claimRows, error: claimErr } = await supabase
    .rpc('sq_claim_pilot_seat', { p_code: code, p_username: username })
  if (claimErr) {
    console.error('[redeem-pilot-code] claim failed:', claimErr.message)
    return json({ ok: false, error: 'unavailable' }, 503)
  }
  const claim = Array.isArray(claimRows) ? claimRows[0] : claimRows
  const status = String(claim?.status || '')
  if (!(PILOT_STATUSES as readonly string[]).includes(status)) {
    console.error('[redeem-pilot-code] unknown claim status:', status)
    return json({ ok: false, error: 'unavailable' }, 503)
  }
  if (status !== 'ok') return refuse(status)

  const proExpiry = new Date(claim.pro_expiry).toISOString()
  const seatsLeft = Number(claim.seats_left) || 0

  const { error: auditErr } = await supabase.from('pro_events').insert({
    event: 'pilot_redeemed',
    username,
    reason: 'pilot',
    metadata: pilotEventMetadata({ org: claim.org, seatsLeft, termDays: Number(claim.term_days) || 0, proExpiry }),
  })
  if (auditErr) {
    // The seat is granted and recorded in pilot_redemptions; the person must
    // not be told it failed. The lost event is visible here instead.
    console.error('[redeem-pilot-code] AUDIT ROW LOST:', auditErr.message, 'user:', username)
  }

  return json({ ok: true, org: claim.org, proType: 'pilot', proExpiry })
})
