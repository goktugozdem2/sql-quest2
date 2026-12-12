// Supabase Edge Function: checkout-abandon
// Deploy: supabase functions deploy checkout-abandon
// Schedule: daily at 15:00 UTC via pg_cron (URL must include https://).
//
// The highest-intent email in the product. Targets users who clicked
// through to Stripe checkout (pro_events event='pro_checkout_clicked')
// 24-72 hours ago and did not buy. Real case that motivated this: a user
// opened checkout three times in 37 seconds and walked away — nobody
// followed up.
//
// SEGMENT 2, added 2026-09-14 on the founder's ask: people who were SHOWN the
// Pro modal 24-72h ago and never clicked a plan. Measured the same day, over
// 30 days: 209 people shown, 7 clicked (3.3%), 119 of them reachable by email.
// So this segment is ~17x the click segment, which currently resolves to
// almost nobody — there were 7 checkout clicks in 30 days and 0 in the last 8.
//
// It is deliberately a WEAKER ask than segment 1, because the two audiences
// are not the same thing. Someone who clicked checkout asked to buy. Someone
// who was shown the modal was INTERRUPTED with a price at their sixth solve
// and closed it — they asked for nothing. The copy therefore leads with their
// progress, says the interruption was our timing and not their problem,
// mentions Pro once, and asks one question. It does not say "you forgot to
// buy", because they did not forget anything.
//
// Guards:
//   - once per user EVER (userData.checkoutAbandonEmailAt for segment 1,
//     userData.modalAbandonEmailAt for segment 2) — personal founder notes,
//     not a nag sequence
//   - skips users who bought (proStatus true), opted out, or have no email
//   - 24h lower bound: don't email someone who might still be mid-purchase
//   - segment 2 additionally: registered only (a guest shown a modal has no
//     channel), >= MIN_SOLVES so we never mail someone we interrupted early,
//     never anyone who clicked (they belong to segment 1), capped per run
//   - ?dry=1 resolves the audience and sends nothing
//
// Sent from the founder with reply-to, because the email's real job is to
// start a conversation about what stopped them.
//
// M-11 (2026-11-22, docs/plans/monetization-ideas-2026-11-22.md): when the
// person's latest expired Stripe session from that click carries a live
// recovery link (stored by stripe-webhook on `pro_checkout_expired`, then read
// back from Stripe here), segment 1's button opens it — the same plan, the
// same trial offer, one click back to the card form. Otherwise the button is
// today's app link. `email_events` rows carry `meta.recovery_link`. ?dry=1
// lists every segment-1 candidate with `path`, `recovery` and `why` (never an
// address, never the link). Mailing an address we only got from Stripe is
// OFF (MAIL_STRIPE_ONLY_ADDRESSES in ../_shared/checkout-recovery.ts).
//
// Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, and (M-11,
// read-only, a project secret already set for the Stripe functions)
// STRIPE_SECRET_KEY — without it every mail keeps today's link.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0'
import {
  CLICK_SLACK_MS, MAIL_STRIPE_ONLY_ADDRESSES, SESSION_ID_RE,
  latestExpiredForClick, recoveryDecision, stripeRecoveryUrl,
} from '../_shared/checkout-recovery.ts'

// Segment 2 knobs. The modal fires at the sixth-solve milestone, so the floor
// is there on purpose: it excludes anyone who met a `generic` or lock-driven
// modal at two or three solves, who are exactly the people the 09-29
// quietEarlyAsks flip is trying to stop asking.
const MIN_SOLVES = 6
const MAX_PER_RUN = 25

// The year-end offer (supabase/functions/year-end-note, 2026-12-12) tells its
// reader "this is the only email I will send about the offer — no
// follow-ups". Its CTA opens the Pro modal, and opening the modal or clicking
// a plan is exactly what puts a person in this function's two segments — so
// without this rule the promise would be broken by the next 15:00 run. Anyone
// whose userData.yearEndNoteAt is within YEAR_END_QUIET_DAYS is skipped in
// both segments (not stamped: after the window they are ordinary again).
const YEAR_END_QUIET_DAYS = 14
function yearEndNoteRecent(userData: any, now = Date.now()): boolean {
  const v = userData?.yearEndNoteAt
  if (typeof v !== 'string' && typeof v !== 'number') return false
  const t = typeof v === 'number' ? v : (/^\d+$/.test(v.trim()) ? Number(v.trim()) : Date.parse(v))
  if (!Number.isFinite(t)) return false
  return now - t < YEAR_END_QUIET_DAYS * 86400000
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Internal accounts (test2 with 84 solves, sqlquest, test109 and friends)
// carry real addresses and pass every audience filter — they land in
// email_events and inflate the send counts and 48h-return rates these
// campaigns are judged by. (inlined; keep in sync across email functions —
// canonical copy lives in lapsed-pro)
const isInternalAccount = (username: string, email?: string | null) => {
  // Kept in sync with src/utils/leagues.js — that copy was already the broad
  // one; these inline copies were not, and fabletestdb / fabletestfree /
  // fabletestux / linktest348013 / internalroutine768 sailed through every
  // audience filter. Two of them have failed welcome-back with a Resend 422
  // every single day since 07-23 (@example.com is unroutable by RFC 2606).
  // They also land in email_events and inflate the send counts and 48h-return
  // rates these campaigns are judged by.
  const u = (username || '').toLowerCase()
  const e = (email || '').toLowerCase()
  return /^(test|demo|admin|qa)\d*$/i.test(u) ||
    u === 'sqlquest' ||
    u.includes('fabletest') ||
    /^linktest/.test(u) ||
    /^internalroutine/.test(u) ||
    e.endsWith('@datrick.com') ||
    e.endsWith('@example.com') ||
    e.endsWith('@mailtest.com')
}


const REPLY_TO = 'goktug@datrick.com'

// ── shared email plumbing (inlined; keep in sync across email functions) ──
const SITE = 'https://sqlquest.app'
const FROM = 'Göktuğ at SQL Quest <noreply@sqlquest.app>'

const utm = (path: string, camp: string) =>
  `${SITE}${path}${path.includes('?') ? '&' : '?'}utm_source=email&utm_campaign=${camp}`

async function ensureUnsubToken(supabase: any, username: string, userData: any): Promise<string> {
  if (userData.unsubToken) return userData.unsubToken
  userData.unsubToken = crypto.randomUUID()
  await supabase.from('users').update({ data: userData }).eq('username', username)
  return userData.unsubToken
}

const unsubLink = (token: string) =>
  `${Deno.env.get('SUPABASE_URL')}/functions/v1/email-unsubscribe?ut=${token}`

const footer = (unsub: string) => `
  <p style="text-align:center;color:#9ca3af;font-size:12px;margin-top:32px;line-height:1.7;">
    SQL Quest — Master SQL through practice · <a href="${SITE}" style="color:#9ca3af;">sqlquest.app</a><br>
    <a href="${unsub}" style="color:#9ca3af;">Unsubscribe</a>
  </p>`

async function sendAndLog(supabase: any, apiKey: string, args: {
  to: string; username: string; template: string; subject: string;
  html: string; unsub: string; replyTo?: string;
  meta?: Record<string, unknown>;
}): Promise<boolean> {
  let ok = false, resendId: string | null = null, status = 0
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        from: FROM,
        to: args.to,
        subject: args.subject,
        html: args.html + footer(args.unsub),
        ...(args.replyTo ? { reply_to: args.replyTo } : {}),
        headers: { 'List-Unsubscribe': `<${args.unsub}>` },
      }),
    })
    ok = res.ok
    status = res.status
    try { resendId = (await res.json())?.id ?? null } catch (_) { /* ignore */ }
  } catch (_) { ok = false }
  try {
    await supabase.from('email_events').insert({
      username: args.username, email: args.to, template: args.template,
      event: ok ? 'sent' : 'send_failed', resend_id: resendId,
      meta: ok ? { ...(args.meta || {}) } : { ...(args.meta || {}), status },
    })
  } catch (_) { /* email_events may not exist yet — measurement is best-effort */ }
  return ok
}
// ── end shared block ──

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  // Caller gate (2026-09-17): the anon key ships in every browser, and JWT
  // verification lets it through — without this line anyone with the URL
  // could trigger a send. Only the service role may call this function.
  // The pg_cron jobs must carry it (supabase/manual/20260917_cron_service_role.sql).
  // Accepted: the SENDER_SECRET function secret (what pg_cron and the founder
  // send — set 2026-09-17 after the Vault's service-role copy turned out not to
  // equal the function's own), or the service role key itself.
  const senderSecret = Deno.env.get('SENDER_SECRET') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const given = req.headers.get('authorization') ?? ''
  const accepted = [senderSecret, serviceKey].filter(s => s.length >= 32).map(s => `Bearer ${s}`)
  if (accepted.length === 0 || !accepted.includes(given)) {
    return new Response(JSON.stringify({ error: 'service role required' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: 'RESEND_API_KEY not set' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const dry = new URL(req.url).searchParams.get('dry') === '1'
    const now = Date.now()
    const since = new Date(now - 72 * 60 * 60 * 1000).toISOString()
    const until = new Date(now - 24 * 60 * 60 * 1000).toISOString()

    // Checkout clicks in the 24-72h window.
    const { data: clicks, error } = await supabase
      .from('pro_events')
      .select('username, metadata, created_at')
      .eq('reason', 'activation_funnel')
      .eq('event', 'pro_checkout_clicked')
      .gte('created_at', since)
      .lte('created_at', until)
      .order('created_at', { ascending: false })

    if (error) throw error

    // Latest click per username (metadata is a double-encoded JSON string).
    // Guests are INCLUDED when their click carries an email (captured by
    // the checkout email step, H11) — they have no users-table row, so the
    // event metadata is the only way to reach them. 3 of the first 5
    // clickers ever were guests; before this they were unrecoverable.
    // A guest with no email has no channel we hold; from M-11 they are kept
    // aside as `stripeOnly` (an address typed at Stripe — OFF, see below).
    const latestByUser = new Map<string, { plan: string; at: string; email: string | null }>()
    const noAddress = new Map<string, { username: string; plan: string; at: string }>()
    for (const row of (clicks || [])) {
      const u = row.username
      if (!u || latestByUser.has(u)) continue
      let plan = 'monthly', email: string | null = null
      try {
        const md = JSON.parse(row.metadata) || {}
        plan = md.plan || 'monthly'
        email = typeof md.email === 'string' && md.email.includes('@') ? md.email : null
      } catch (_) { /* keep defaults */ }
      const isGuest = u === 'guest' || u.startsWith('guest_')
      if (isGuest && !email) { // unreachable by us — no channel
        if (!noAddress.has(u)) noAddress.set(u, { username: u, plan, at: row.created_at })
        continue
      }
      latestByUser.set(u, { plan, at: row.created_at, email })
    }
    // A guest with an address on ANY click in the window is reachable; only
    // the rest are kept aside for the (OFF) Stripe-address path below.
    const stripeOnly = [...noAddress.values()].filter(c => !latestByUser.has(c.username))

    // ── M-11: the recovery link (../_shared/checkout-recovery.ts) ──
    // The person's latest expired session from THIS click, as stored by
    // stripe-webhook, then read back from Stripe: pro_events takes anon
    // inserts, so the URL on the button is always Stripe's own copy, never the
    // stored row alone. Any miss — no row, no URL, a trial or purchase on
    // record, a failed read, a link past its 30 days — keeps today's link.
    const readStripeSession = async (id: unknown): Promise<any | null> => {
      const key = Deno.env.get('STRIPE_SECRET_KEY') ?? ''
      if (!key || typeof id !== 'string' || !SESSION_ID_RE.test(id)) return null
      try {
        const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}`, {
          headers: { Authorization: `Bearer ${key}`, 'Stripe-Version': '2023-10-16' },
        })
        return res.ok ? await res.json() : null
      } catch (_) { return null }
    }
    const recoveryFor = async (username: string, clickAt: string) => {
      const from = new Date(Date.parse(clickAt) - CLICK_SLACK_MS).toISOString()
      const { data: expired } = await supabase
        .from('pro_events')
        .select('created_at, metadata')
        .eq('event', 'pro_checkout_expired').eq('reason', 'stripe_webhook')
        .eq('username', username).gte('created_at', from)
        .order('created_at', { ascending: false }).limit(10)
      const row = latestExpiredForClick(expired || [], clickAt)
      const { data: used, error: usedErr } = await supabase
        .from('pro_events')
        .select('id').eq('reason', 'stripe_webhook').eq('username', username)
        .in('event', ['pro_trial_started', 'pro_purchase_completed']).limit(1)
      // Fail closed (A3, 2026-11-26): a read that errored (the 8 s statement
      // timeout on pro_events, 11-23) is "we cannot tell", never "no trial".
      const trialOrPaidBefore = !!usedErr || !!(used && used.length > 0)
      const worthReading = row && !trialOrPaidBefore && stripeRecoveryUrl(row.recovery_url)
      const session = worthReading ? await readStripeSession(row!.stripe_session_id) : null
      const decision = recoveryDecision({ username, row, session, now, trialOrPaidBefore })
      return {
        ...decision,
        stripeEmailPresent: row?.stripe_email_present === true,
        // Only ever read when MAIL_STRIPE_ONLY_ADDRESSES is on; never logged,
        // never returned by the dry run.
        stripeEmail: decision.use && typeof session?.customer_details?.email === 'string'
          ? String(session.customer_details.email).toLowerCase() : null,
      }
    }

    // One entry per candidate, dry run and live alike: which path, whether the
    // button opens the recovery link, and why not when it does not. Never an
    // address, never the link itself.
    const audience1: { username: string; path: string; recovery: boolean; why: string; mailed: boolean }[] = []

    // The address-only checks the guest path has always made (once per
    // address ever, the captures unsubscribe flag, already paid). Read-only.
    const addressBlocked = async (email: string) => {
      const { data: prior, error: priorErr } = await supabase
        .from('email_events')
        .select('id').eq('email', email)
        .eq('template', 'checkout_abandon').eq('event', 'sent').limit(1)
      // Fail closed: once-per-address-ever and the unsubscribe flag cannot be
      // checked, so the address is treated as blocked.
      if (priorErr || (prior && prior.length > 0)) return true
      const { data: cap, error: capErr } = await supabase
        .from('email_captures')
        .select('unsubscribe_token, unsubscribed')
        .eq('email', email).maybeSingle()
      if (capErr || cap?.unsubscribed) return true
      const { data: paid } = await supabase
        .from('pending_subscriptions')
        .select('id').eq('email', email.toLowerCase()).limit(1)
      return !!(paid && paid.length > 0)
    }
    // Reuse (or create) the email_captures row so the unsub link has a token
    // to point at. Writes — never called on a dry run.
    const captureToken = async (email: string) => {
      const { data: cap } = await supabase
        .from('email_captures')
        .select('unsubscribe_token').eq('email', email).maybeSingle()
      if (cap?.unsubscribe_token) return cap.unsubscribe_token as string
      const token = crypto.randomUUID()
      await supabase.from('email_captures')
        .insert({ email, source: 'checkout', unsubscribe_token: token })
      return token
    }
    const planLabelFor = (plan: string) => plan === 'annual' ? 'the annual plan'
      : plan === 'lifetime' ? 'the lifetime plan' : 'the monthly plan'
    const addressHtml = (planLabel: string, cta: string) => `
        <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
          <p style="font-size: 15px; line-height: 1.8;">Hi,</p>
          <p style="font-size: 15px; line-height: 1.8;">
            I'm Göktuğ — I built SQL Quest. I saw you opened checkout for ${planLabel}
            but didn't finish. That's completely fine — I'm not writing to push you.
          </p>
          <p style="font-size: 15px; line-height: 1.8;">
            I'd genuinely like to know what stopped you: the price, not sure it's worth it,
            a payment hiccup? <strong>Just hit reply</strong> — it goes straight to me and
            every answer makes the product better.
          </p>
          <p style="font-size: 15px; line-height: 1.8;">
            And if you were on the fence: Pro comes with a 7-day money-back guarantee.
            If it doesn't move your prep, reply to your receipt and I'll refund you in
            full, no questions asked.
          </p>
          <div style="text-align: center; margin: 28px 0;">
            <a href="${cta}" style="display: inline-block; padding: 12px 32px; background: linear-gradient(135deg, #7c3aed, #db2777); color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">
              Pick up where you left off →
            </a>
          </div>
          <p style="font-size: 15px; line-height: 1.8;">— Göktuğ</p>
        </div>`

    let sent = 0, skipped = 0
    for (const [username, click] of latestByUser) {
      if (isInternalAccount(username, click.email)) { skipped++; continue }
      const isGuest = username === 'guest' || username.startsWith('guest_')

      if (isGuest) {
        // Guest path — email came from the click event (H11 capture).
        // Dedup: once per email address ever, tracked via email_events
        // (guests have no users.data to stamp); the captures unsubscribe
        // flag; skip if this email already paid (pending_subscriptions).
        const email = click.email!
        if (await addressBlocked(email)) { skipped++; continue }

        const rec = await recoveryFor(username, click.at)
        audience1.push({ username, path: 'guest', recovery: rec.use, why: rec.why, mailed: !dry })
        if (dry) { sent++; continue }

        const token = await captureToken(email)
        const cta = rec.use && rec.url ? rec.url : utm('/app.html', 'checkout_abandon')
        const ok = await sendAndLog(supabase, RESEND_API_KEY, {
          to: email, username, template: 'checkout_abandon',
          subject: 'You were one step from Pro — what stopped you?',
          html: addressHtml(planLabelFor(click.plan), cta),
          unsub: `${Deno.env.get('SUPABASE_URL')}/functions/v1/email-unsubscribe?t=${token}`,
          replyTo: REPLY_TO,
          meta: { recovery_link: rec.use },
        })
        if (ok) sent++; else skipped++
        continue
      }

      const { data: userRow } = await supabase
        .from('users')
        .select('username, email, data')
        .eq('username', username)
        .maybeSingle()

      if (!userRow?.email) {
        // A registered account with no address: an address typed at Stripe
        // is its only possible channel (OFF, below).
        stripeOnly.push({ username, plan: click.plan, at: click.at })
        continue
      }
      const userData = userRow.data || {}
      if (userData.emailOptOut === true) { skipped++; continue }
      if (userData.proStatus === true) { skipped++; continue }          // they bought
      if (userData.checkoutAbandonEmailAt) { skipped++; continue }      // once ever
      if (yearEndNoteRecent(userData)) { skipped++; continue }          // year-end note's promise

      const solved = (userData.solvedChallenges || []).length
      const planLabel = planLabelFor(click.plan)

      const rec = await recoveryFor(username, click.at)
      audience1.push({ username, path: 'registered', recovery: rec.use, why: rec.why, mailed: !dry })
      // ?dry=1 sends nothing and writes nothing. Before M-11 this segment
      // ignored the flag and mailed (and stamped) on a dry run.
      if (dry) { sent++; continue }

      const unsubToken = await ensureUnsubToken(supabase, username, userData)
      const cta = rec.use && rec.url ? rec.url : utm('/app.html', 'checkout_abandon')
      const subject = 'You were one step from Pro — what stopped you?'
      const html = `
        <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
          <p style="font-size: 15px; line-height: 1.8;">Hi ${username},</p>
          <p style="font-size: 15px; line-height: 1.8;">
            I'm Göktuğ — I built SQL Quest. I saw you opened checkout for ${planLabel}
            ${solved > 0 ? `after solving ${solved} challenges` : 'recently'} but didn't finish.
            That's completely fine — I'm not writing to push you.
          </p>
          <p style="font-size: 15px; line-height: 1.8;">
            I'd genuinely like to know what stopped you: the price, not sure it's worth it,
            a payment hiccup? <strong>Just hit reply</strong> — it goes straight to me and
            every answer makes the product better.
          </p>
          <p style="font-size: 15px; line-height: 1.8;">
            And if you were on the fence: Pro comes with a 7-day money-back guarantee.
            If it doesn't move your prep, reply to your receipt and I'll refund you in
            full, no questions asked.
          </p>
          <div style="text-align: center; margin: 28px 0;">
            <a href="${cta}" style="display: inline-block; padding: 12px 32px; background: linear-gradient(135deg, #7c3aed, #db2777); color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">
              Pick up where you left off →
            </a>
          </div>
          <p style="font-size: 15px; line-height: 1.8;">— Göktuğ</p>
        </div>
      `

      const ok = await sendAndLog(supabase, RESEND_API_KEY, {
        to: userRow.email, username, template: 'checkout_abandon',
        subject, html, unsub: unsubLink(unsubToken), replyTo: REPLY_TO,
        meta: { recovery_link: rec.use },
      })
      if (ok) {
        await supabase
          .from('users')
          .update({ data: { ...userData, checkoutAbandonEmailAt: new Date().toISOString() } })
          .eq('username', username)
        sent++
      }
    }

    // ── M-11: an address we only got from Stripe — OFF ──
    // A clicker we hold no address for may have typed one on Stripe's page.
    // Mailing it is the founder's consent decision (MAIL_STRIPE_ONLY_ADDRESSES
    // in ../_shared/checkout-recovery.ts, false). While it is off these people
    // are only listed — no Stripe read, no address, no send. When it is on,
    // the address is read from the Stripe session at send time (never stored)
    // and the mail goes only with a live recovery link, under the same
    // once-per-address, unsubscribe and already-paid checks as the guest path.
    for (const c of stripeOnly) {
      if (isInternalAccount(c.username)) { skipped++; continue }
      if (!MAIL_STRIPE_ONLY_ADDRESSES) {
        audience1.push({ username: c.username, path: 'stripe_only', recovery: false, why: 'stripe_only_off', mailed: false })
        skipped++
        continue
      }
      const rec = await recoveryFor(c.username, c.at)
      const email = rec.stripeEmail
      if (!rec.use || !email || isInternalAccount(c.username, email) || await addressBlocked(email)) {
        audience1.push({ username: c.username, path: 'stripe_only', recovery: false, why: rec.use ? 'no_address' : rec.why, mailed: false })
        skipped++
        continue
      }
      audience1.push({ username: c.username, path: 'stripe_only', recovery: true, why: rec.why, mailed: !dry })
      if (dry) { sent++; continue }
      const token = await captureToken(email)
      const ok = await sendAndLog(supabase, RESEND_API_KEY, {
        to: email, username: c.username, template: 'checkout_abandon',
        subject: 'You were one step from Pro — what stopped you?',
        html: addressHtml(planLabelFor(c.plan), rec.url!),
        unsub: `${Deno.env.get('SUPABASE_URL')}/functions/v1/email-unsubscribe?t=${token}`,
        replyTo: REPLY_TO,
        meta: { recovery_link: true, address_from: 'stripe' },
      })
      if (ok) sent++; else skipped++
    }

    // ── SEGMENT 2: shown the modal, never clicked ────────────────────────
    //
    // Everyone above asked to buy. These people did not: the modal opened at
    // their sixth solve and they closed it. The email says so.
    const { data: shows } = await supabase
      .from('pro_events')
      .select('username, metadata, created_at')
      .eq('reason', 'activation_funnel')
      .eq('event', 'pro_modal_shown')
      .gte('created_at', since)
      .lte('created_at', until)
      .order('created_at', { ascending: false })

    // One row per registered person, newest show first.
    const shownBy = new Map<string, { at: string; reason: string }>()
    for (const row of (shows || [])) {
      const u = row.username
      if (!u || u === 'guest' || u.startsWith('guest_')) continue  // no channel
      if (shownBy.has(u) || latestByUser.has(u)) continue          // segment 1 wins
      let reason = 'generic'
      try { reason = (JSON.parse(row.metadata) || {}).reason || 'generic' } catch (_) { /* default */ }
      shownBy.set(u, { at: row.created_at, reason })
    }

    let sent2 = 0, skipped2 = 0
    const audience2: string[] = []
    for (const [username, show] of shownBy) {
      if (sent2 >= MAX_PER_RUN) break
      if (isInternalAccount(username)) { skipped2++; continue }

      // Anyone who clicked a plan AT ANY TIME belongs to segment 1's story,
      // not this one — even if the click was outside the 24-72h window.
      const { data: clickedEver, error: clickedErr } = await supabase
        .from('pro_events')
        .select('id').eq('username', username)
        .in('event', ['pro_plan_clicked', 'pro_checkout_clicked']).limit(1)
      // Fail closed (A3, 2026-11-26): on 11-23 this read hit the 8 s statement
      // timeout and the error was dropped, so the person read as "never
      // clicked" and was eligible for the modal-abandon note. Skip instead.
      if (clickedErr || (clickedEver && clickedEver.length > 0)) { skipped2++; continue }

      const { data: userRow } = await supabase
        .from('users').select('username, email, data').eq('username', username).maybeSingle()
      if (!userRow?.email) { skipped2++; continue }
      const userData = userRow.data || {}
      if (userData.emailOptOut === true) { skipped2++; continue }
      if (userData.proStatus === true) { skipped2++; continue }
      if (userData.modalAbandonEmailAt) { skipped2++; continue }        // once ever
      if (userData.checkoutAbandonEmailAt) { skipped2++; continue }     // already had the other note
      if (yearEndNoteRecent(userData)) { skipped2++; continue }         // year-end note's promise

      const solved = (userData.solvedChallenges || []).length
      if (solved < MIN_SOLVES) { skipped2++; continue }

      audience2.push(`${username} (${solved} solves, ${show.reason})`)
      if (dry) { sent2++; continue }

      const unsubToken = await ensureUnsubToken(supabase, username, userData)
      const cta = utm('/app.html', 'modal_abandon')
      const subject = "SQL Quest's founder here — I showed you a price at the wrong moment"
      const html = `
        <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
          <p style="font-size: 15px; line-height: 1.8;">Hi ${username},</p>
          <p style="font-size: 15px; line-height: 1.8;">
            I'm Göktuğ — I build SQL Quest, and I'm writing this myself to a short list.
            You solved ${solved} challenges, and somewhere around the sixth one the app
            stopped you and showed you a price. You closed it, which is the right thing
            to do when something interrupts you mid-flow.
          </p>
          <p style="font-size: 15px; line-height: 1.8;">
            That timing was my decision, not your problem, and I'm not writing to ask
            again. I'd rather tell you the useful part I skipped: ${solved} solves is
            past where most people stop, and the next thing worth your time is whichever
            skill your Skillmap has lowest — it is on your Coach tab and it costs nothing.
          </p>
          <p style="font-size: 15px; line-height: 1.8;">
            Pro exists and it is $29/mo or $99/yr. That is the last you'll hear of it
            from me — no reminder, no second email, no sequence. I don't run those.
          </p>
          <div style="text-align: center; margin: 28px 0;">
            <a href="${cta}" style="display: inline-block; padding: 12px 32px; background: linear-gradient(135deg, #7c3aed, #db2777); color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">
              Back to your next question →
            </a>
          </div>
          <p style="font-size: 15px; line-height: 1.8;">
            One question, and it's the reason I wrote: <strong>what would have made that
            moment useful instead of annoying?</strong> Hit reply — it comes to me.
          </p>
          <p style="font-size: 15px; line-height: 1.8;">— Göktuğ<br>Founder, SQL Quest</p>
        </div>
      `

      const ok = await sendAndLog(supabase, RESEND_API_KEY, {
        to: userRow.email, username, template: 'modal_abandon',
        subject, html, unsub: unsubLink(unsubToken), replyTo: REPLY_TO,
      })
      if (ok) {
        await supabase.from('users')
          .update({ data: { ...userData, modalAbandonEmailAt: new Date().toISOString() } })
          .eq('username', username)
        sent2++
      } else { skipped2++ }
    }

    return new Response(JSON.stringify({
      dry,
      checkout_clicked: {
        sent, skipped, candidates: latestByUser.size, stripe_only: stripeOnly.length,
        recovery_links: audience1.filter(a => a.recovery).length,
        audience: audience1,
      },
      modal_no_click: { sent: sent2, skipped: skipped2, candidates: shownBy.size, audience: audience2 },
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (err) {
    // `unknown` in Deno's catch — the old `err.message` failed `deno check`,
    // so this file could never be type-checked in CI.
    const message = err instanceof Error ? err.message : String(err)
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
