// Supabase Edge Function: year-end-note
// Deploy: supabase functions deploy year-end-note
// Dry run: GET /functions/v1/year-end-note?dry=1  — resolves the audience,
// renders three samples (three different people), sends nothing.
// Cap: ?limit=N lowers the per-run cap (never raises it past MAX_PER_RUN).
// NOT scheduled. The founder runs it (bash scripts/sender-call.sh
// year-end-note [dry|send]); sending is a decision, not a default.
//
// The founder's go in chat, 2026-12-12 ("5 hariç hepsini yap"): one
// year-end email to warm non-payers with a time-limited annual offer —
// 25% off the first year of the annual plan with the Stripe promotion code
// NEWYEAR27, until 31 December 2026. Modelled on activated-note; the shared
// blocks below are inlined copies of its own.
//
// Audience (registered accounts only — a guest has no row and no address):
//   - six distinct solves or more (MIN_SOLVES), the activated.
//   - never a payer: no pro_purchase_completed/stripe_webhook row ever,
//     proStatus not true (bought, granted, trialling) and proTrial not true.
//   - an address, not opted out (emailOptOut), not internal.
//   - active in the last ACTIVE_DAYS (users.data.lastActive, which is
//     epoch-ms on some rows and an ISO string on others — both read).
//   - no stacking: nobody mailed by any campaign in the last QUIET_DAYS.
//   - once per user EVER: userData.yearEndNoteAt, AND any earlier `sent` row
//     for this template in email_events. The marker alone is not enough:
//     it is not one of sq_save_user's server-owned keys, so a browser that
//     was open with the older record can save over it.
//   - not in the free-quota holdout: an account created inside its
//     enrolment window (HOLDOUT_FROM; users.data.createdAt, else the
//     users.created_at column) may be in the arm with no quota at all, where
//     "past the 10 free solves" is false; and any username with a pro_events
//     row stamped `fqArm` is in the holdout's money read (2027-01-02), which
//     an offer would move.
//   - not hired: intent `hired` (src/utils/post-hire.js) has the job.
//   Most recently active first, MAX_PER_RUN a run. The bulk read selects only
//   the JSON paths the filter needs; the whole record is re-read at send time.
//
// No price in the email (the activated-note rule, 2026-10-01): the price a
// reader meets is decided when the modal opens — India sees its own — so the
// offer is said as a percentage only.
//
// The single CTA opens the Pro modal (?pro=1; with ?plan=annual the app
// labels the modal reason 'pricing_link' and pre-selects nothing) and the
// app carries ?promo= to checkout (sessionStorage 'sqlquest_promo' →
// buildCheckoutSessionBody → create-checkout-session resolvePromotionCode,
// or prefilled_promo_code on the Payment Link fallback). The code only
// applies if NEWYEAR27 is an ACTIVE promotion code in the Stripe dashboard.
//
// Stripe setup, the founder, before the first send (review of #691):
//   coupon: 25% off, duration `repeating`, duration_in_months = 1 — NOT
//     `once`: with checkoutTrial on, a once coupon is spent on the trial's
//     zero-amount first invoice and the day-7 charge is full price; one
//     repeating month covers the day-7 annual invoice and nothing after it.
//   applies_to: the Annual PRODUCT (covers the default and the India annual
//     prices); redeem_by 2026-12-31 23:59 UTC.
//   promotion code NEWYEAR27: active, first-time order only.
// readPromoSetup() checks this against Stripe before every real send and
// reports it in ?dry=1; a run that finds it wrong answers 500 and sends
// nothing.
//
// checkout-abandon skips anyone mailed this note in the last 14 days, so
// "the only email I will send about the offer" stays true for the people
// whose CTA click puts them in its segments.
//
// Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, SENDER_SECRET,
// STRIPE_SECRET_KEY, STRIPE_PRICE_ANNUAL (STRIPE_PRICE_ANNUAL_IN if set).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0'
import { fetchAllRows } from '../_shared/email-history.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const MIN_SOLVES = 6
const MAX_PER_RUN = 40
const QUIET_DAYS = 7
const ACTIVE_DAYS = 90
const TEMPLATE = 'year_end_note'
const PROMO_CODE = 'NEWYEAR27'
const OFFER_ENDS = '31 December 2026'
const OFFER_END_ISO = '2026-12-31T23:59:00Z'   // the code must live at least this long
const FREE_SOLVE_QUOTA = 10   // src/utils/free-tier-boundary.js (test-bound)
const BANK_LABEL = '300+'     // bankCountLabel(bank size) (test-bound)
// The free-quota holdout's enrolment start (src/utils/free-quota-holdout.js,
// FREE_QUOTA_HOLDOUT_START_ISO; test-bound).
const HOLDOUT_FROM = '2026-11-28T00:00:00Z'
const CTA_PATH = `/app/?src=year_end_note&pro=1&plan=annual&promo=${PROMO_CODE}`

// Internal accounts (inlined; keep in sync across email functions — canonical
// copy lives in lapsed-pro).
const isInternalAccount = (username: string, email?: string | null) => {
  const u = (username || '').toLowerCase()
  const e = (email || '').toLowerCase()
  return /^(test|demo|admin|qa)\d*$/i.test(u) ||
    u === 'sqlquest' ||
    u === 'elena' ||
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
    SQL Quest — SQL interview practice by company · <a href="${SITE}" style="color:#9ca3af;">sqlquest.app</a><br>
    <a href="${unsub}" style="color:#9ca3af;">Unsubscribe</a>
  </p>`

async function sendAndLog(supabase: any, apiKey: string, args: {
  to: string; username: string; template: string; subject: string;
  html: string; unsub: string; replyTo?: string;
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
      meta: ok ? {} : { status },
    })
  } catch (_) { /* measurement is best-effort */ }
  return ok
}
// ── end shared block ──

// The nine canonical skills (src/utils/skill-calc.js).
const CANONICAL = [
  'Querying Basics', 'Aggregation & Grouping', 'Joins', 'Subqueries & CTEs',
  'Conditional Logic', 'Window Functions', 'String Functions', 'Date Functions', 'NULL Handling',
]
// The person's lowest practised skill on the Skillmap, under 70 — or null.
// weaknessTracking.skillLevels is canonical and numeric on every row (the
// browser-rebuilt skillMastery is not, on a lapsed account — activated-note,
// 2026-10-01). A 0 was never practised and is left out.
function weakestSkill(userData: any): string | null {
  const levels = userData?.weaknessTracking?.skillLevels
  if (!levels || typeof levels !== 'object') return null
  let best: { name: string; value: number } | null = null
  for (const name of CANONICAL) {
    const v = levels[name]
    if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) continue
    if (!best || v < best.value) best = { name, value: v }
  }
  return best && best.value < 70 ? best.name : null
}

// users.data.lastActive / createdAt: epoch-ms (number or digit string) or an
// ISO string. 0 when unreadable.
function toMs(v: unknown): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0
  if (typeof v === 'string' && v.trim()) {
    const s = v.trim()
    const t = /^\d+$/.test(s) ? Number(s) : Date.parse(s)
    return Number.isFinite(t) ? t : 0
  }
  return 0
}

const distinctSolves = (userData: any): number =>
  Array.isArray(userData?.solvedChallenges) ? new Set(userData.solvedChallenges.map(String)).size : 0

const companyOf = (userData: any): string | null =>
  typeof userData?.prepTarget?.company === 'string' && userData.prepTarget.company.trim()
    ? userData.prepTarget.company.trim() : null

// The bulk read: the columns and JSON paths the filter and the copy use.
const USERS_SLIM_SELECT = [
  'username', 'email', 'created_at',
  'solvedChallenges:data->solvedChallenges', 'lastActive:data->lastActive', 'createdAt:data->createdAt',
  'proStatus:data->proStatus', 'proTrial:data->proTrial', 'emailOptOut:data->emailOptOut',
  'yearEndNoteAt:data->yearEndNoteAt', 'displayName:data->displayName',
  'skillLevels:data->weaknessTracking->skillLevels', 'prepTarget:data->prepTarget', 'intent:data->intent',
].join(', ')
const slimUserData = (row: any) => ({
  solvedChallenges: row.solvedChallenges, lastActive: row.lastActive, createdAt: row.createdAt,
  proStatus: row.proStatus, proTrial: row.proTrial, emailOptOut: row.emailOptOut,
  yearEndNoteAt: row.yearEndNoteAt, displayName: row.displayName,
  weaknessTracking: { skillLevels: row.skillLevels }, prepTarget: row.prepTarget, intent: row.intent,
})

// The Stripe setup the email depends on. Pure: Stripe's objects in, the
// problems out (tests run it as written). `problems` stop a real send;
// `warnings` are reported and do not.
function promoSetupProblems(codes: any[], annualProducts: string[], now = Date.now()): { problems: string[]; warnings: string[] } {
  const problems: string[] = []
  const warnings: string[] = []
  const deadline = Date.parse(OFFER_END_ISO)
  if (now > deadline) problems.push('the offer date has passed')
  if (!annualProducts.length) problems.push('annual product unknown (STRIPE_PRICE_ANNUAL)')
  const active = (Array.isArray(codes) ? codes : []).filter(c => c?.active === true && c?.code === PROMO_CODE)
  if (active.length !== 1) {
    problems.push(`expected exactly one active promotion code ${PROMO_CODE}, found ${active.length}`)
    return { problems, warnings }
  }
  const pc = active[0]
  const cp = pc.coupon && typeof pc.coupon === 'object' ? pc.coupon : {}
  if (cp.valid === false) problems.push('the coupon is not valid')
  if (cp.percent_off !== 25) problems.push(`coupon percent_off is ${cp.percent_off ?? 'unset'}, not 25`)
  if (cp.duration === 'once' || !cp.duration) {
    problems.push(`coupon duration is ${cp.duration || 'unset'}: a once coupon is spent on the trial's zero-amount invoice`)
  } else if (cp.duration === 'forever') {
    problems.push('coupon duration is forever: the email promises the first year only')
  } else if (cp.duration === 'repeating' && cp.duration_in_months !== 1) {
    warnings.push(`coupon repeats for ${cp.duration_in_months} months (1 was the setup)`)
  }
  const products = Array.isArray(cp.applies_to?.products) ? cp.applies_to.products : []
  for (const prod of annualProducts) {
    if (!products.includes(prod)) problems.push(`the coupon does not apply to the annual product ${prod}`)
  }
  const ends = [cp.redeem_by, pc.expires_at].filter(n => typeof n === 'number' && Number.isFinite(n)).map(n => n * 1000)
  if (ends.length === 0) problems.push('neither the coupon nor the code has an end date; the email says until 31 December')
  else if (Math.min(...ends) < deadline) problems.push('the code or coupon ends before 2026-12-31 23:59 UTC')
  if (pc.restrictions?.first_time_transaction !== true) warnings.push('the code is not limited to first-time orders')
  return { problems, warnings }
}

// Reads the promotion code and the annual prices' product from Stripe.
// `coupon` is embedded in a promotion code (API 2023-10-16, the version the
// other functions pin); its `applies_to` is returned only when expanded.
async function readPromoSetup(): Promise<{ ok: boolean; problems: string[]; warnings: string[] }> {
  const key = Deno.env.get('STRIPE_SECRET_KEY') ?? ''
  if (!key) return { ok: false, problems: ['STRIPE_SECRET_KEY not set'], warnings: [] }
  const headers = { Authorization: `Bearer ${key}`, 'Stripe-Version': '2023-10-16' }
  try {
    const annualProducts: string[] = []
    for (const envName of ['STRIPE_PRICE_ANNUAL', 'STRIPE_PRICE_ANNUAL_IN']) {
      const price = Deno.env.get(envName) ?? ''
      if (!price) continue
      const r = await fetch(`https://api.stripe.com/v1/prices/${encodeURIComponent(price)}`, { headers })
      if (!r.ok) return { ok: false, problems: [`Stripe price read failed for ${envName} (${r.status})`], warnings: [] }
      const p = await r.json()
      const prod = typeof p?.product === 'string' ? p.product : p?.product?.id
      if (prod && !annualProducts.includes(prod)) annualProducts.push(prod)
    }
    const q = new URLSearchParams({ code: PROMO_CODE, active: 'true', limit: '10' })
    q.append('expand[]', 'data.coupon.applies_to')
    const r = await fetch(`https://api.stripe.com/v1/promotion_codes?${q}`, { headers })
    if (!r.ok) return { ok: false, problems: [`Stripe promotion code read failed (${r.status})`], warnings: [] }
    const list = await r.json()
    const out = promoSetupProblems(list?.data || [], annualProducts)
    return { ok: out.problems.length === 0, ...out }
  } catch (e) {
    return { ok: false, problems: [`Stripe read failed: ${(e as Error).message}`], warnings: [] }
  }
}

// Interview intent recorded: the intent goal, or a prepTarget company/date.
const intentGoal = (userData: any): string | null => {
  const v = userData?.intent
  if (typeof v === 'string') return v
  return typeof v?.goal === 'string' ? v.goal : null
}
const hasInterviewTarget = (userData: any): boolean =>
  intentGoal(userData) === 'interview' ||
  (typeof userData?.prepTarget?.company === 'string' && !!userData.prepTarget.company.trim()) ||
  (typeof userData?.prepTarget?.date === 'string' && !!userData.prepTarget.date.trim())

// The greeting (coordinator, 2026-12-12): never a username ("Hi bois_126")
// and never a name guessed from an address or a handle. Only
// users.data.displayName, and only when it reads as a first name: letters
// only, at most 30, and not the username itself (or the username with its
// digits, underscores, dots and dashes taken out). Anything else is "Hi,".
// Note: the app does not write displayName today, so most rows greet "Hi,".
function greetingName(username: string, userData: any): string | null {
  const raw = userData?.displayName
  if (typeof raw !== 'string') return null
  const name = raw.trim()
  if (!name || name.length > 30 || !/^\p{L}+$/u.test(name)) return null
  const u = (username || '').toLowerCase()
  const n = name.toLowerCase()
  if (n === u || n === u.replace(/[\d_.\-]+/g, '')) return null
  return name
}

// Subjects: the founder is named in every one (CLAUDE.md, "Email voice"),
// four phrasings chosen by username so a batch never reads as one mailing
// and the same person always gets the same one.
const SUBJECTS = [
  (_n: number) => `From SQL Quest's founder — a year-end offer for your interview prep`,
  (_n: number) => `SQL Quest's founder here — before the new year`,
  (n: number) => `I build SQL Quest — after your ${n} solves, a year-end offer`,
  (_n: number) => `From the person who builds SQL Quest — 25% off the annual plan until 31 December`,
]
const pick = (username: string, len: number) => {
  let h = 0
  for (const ch of username) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h % len
}
// "for your interview prep" (the first) only for a person with an interview
// on record; everyone else picks from the other three.
const subjectFor = (username: string, solves: number, interview: boolean) => {
  const pool = interview ? SUBJECTS : SUBJECTS.slice(1)
  return pool[pick(username, pool.length)](solves)
}

// The company line names a mock only for the two signed company mocks.
const COMPANY_MOCKS = new Set(['capital one', 'revolut'])

function renderBody(args: { username: string; userData?: any; solves: number; weakest: string | null; company: string | null; cta: string }): string {
  const { username, userData, solves, weakest, company, cta } = args
  const name = greetingName(username, userData)
  const openers = [
    `I'm Göktuğ, and I build SQL Quest. I'm writing this myself, one at a time, to a short list of people who put real work into the app this year and have not upgraded.`,
    `This is Göktuğ, the founder of SQL Quest. Before the year ends I'm writing by hand to a short list of people, and you are on it because of the work you have done in the app.`,
    `I'm the person who builds SQL Quest — Göktuğ. I'm writing this myself, to a short list, and it is not part of a sequence.`,
  ]
  const opener = openers[pick(username + '#opener', openers.length)]

  const parts = [`You have solved <strong>${solves}</strong> challenges on SQL Quest`]
  if (weakest) parts.push(`the lowest line on your Skillmap is <strong>${weakest}</strong>`)
  if (company) parts.push(`you named <strong>${company}</strong> as the interview you are preparing for`)
  const progress = parts.length === 1 ? `${parts[0]}.`
    : parts.length === 2 ? `${parts[0]}, and ${parts[1]}.`
    : `${parts[0]}, ${parts[1]}, and ${parts[2]}.`

  const quota = solves >= FREE_SOLVE_QUOTA
    ? `You are past the ${FREE_SOLVE_QUOTA} free challenge solves, so the challenges you have not solved yet are behind Pro now.`
    : `Free accounts get ${FREE_SOLVE_QUOTA} challenge solves; after ten, the challenges you have not solved are behind Pro.`

  const companyLine = company
    ? (COMPANY_MOCKS.has(company.toLowerCase())
      ? ` For ${company} that includes the rest of its set and the timed ${company} mock, built to the format candidates report.`
      : ` For ${company} that includes the rest of the questions tagged to it.`)
    : ''

  return `
    <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
      <p style="font-size: 15px; line-height: 1.8;">${name ? `Hi ${name},` : 'Hi,'}</p>
      <p style="font-size: 15px; line-height: 1.8;">${opener}</p>
      <p style="font-size: 15px; line-height: 1.8;">${progress} ${quota}</p>
      <p style="font-size: 15px; line-height: 1.8;">
        The offer, plainly: until ${OFFER_ENDS}, the code <strong>${PROMO_CODE}</strong> takes 25% off the first year of the annual plan.
        The link below opens the plans with the code applied at checkout, and you see your own price before you pay.
      </p>
      <p style="font-size: 15px; line-height: 1.8;">
        Pro opens all ${BANK_LABEL} challenges past the ${FREE_SOLVE_QUOTA} free solves, the Hard set included, and the full timed mock interviews.${companyLine}
      </p>
      <div style="text-align: center; margin: 28px 0;">
        <a href="${cta}" style="display: inline-block; padding: 12px 32px; background: linear-gradient(135deg, #7c3aed, #db2777); color: white; text-decoration: none; border-radius: 8px; font-weight: 700;">
          See the annual plan with ${PROMO_CODE} →
        </a>
      </div>
      <p style="font-size: 15px; line-height: 1.8;">
        If you stay on the free tier, nothing changes: what you have solved stays open, and the lessons, warm-ups, the daily challenge, the Coach and the Skillmap stay free.
        This is the only email I will send about the offer — no follow-ups. If something stopped you, hit reply; it comes straight to me.
      </p>
      <p style="font-size: 15px; line-height: 1.8;">Göktuğ<br><span style="color:#6b7280;">Founder, SQL Quest</span></p>
    </div>`
}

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
    const params = new URL(req.url).searchParams
    const dry = params.get('dry') === '1'
    const asked = Number.parseInt(params.get('limit') || '', 10)
    const cap = Number.isFinite(asked) && asked > 0 ? Math.min(asked, MAX_PER_RUN) : MAX_PER_RUN
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
    if (!RESEND_API_KEY && !dry) {
      return new Response(JSON.stringify({ error: 'RESEND_API_KEY not set' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // The offer must exist in Stripe as the email states it, or nobody is
    // mailed. A dry run reports the same check and still renders.
    const promo = await readPromoSetup()
    if (!dry && !promo.ok) {
      return new Response(JSON.stringify({ error: 'promo setup not ready — nothing sent', promo }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Every read that decides who is mailed is read WHOLE
    // (../_shared/email-history.ts); a failed read throws and nothing is sent.
    // Registered accounts with an address, paged too: one select is cut at
    // PostgREST's max-rows (1,000), and the accounts table is past that.
    // Guests have no row and no channel. Only the JSON paths the filter and
    // the copy need are read; the whole record is re-read at send time.
    const rows = await fetchAllRows((from, to) => supabase
      .from('users')
      .select(USERS_SLIM_SELECT)
      .not('username', 'like', 'guest_%')
      .not('email', 'is', null)
      .order('username', { ascending: true })
      .range(from, to))

    // Payers, by the only money truth.
    const paidRows = await fetchAllRows((from, to) => supabase
      .from('pro_events')
      .select('username')
      .eq('event', 'pro_purchase_completed')
      .eq('reason', 'stripe_webhook')
      .order('id', { ascending: true })
      .range(from, to))
    const paid = new Set((paidRows || []).map((r: any) => r.username))

    // Anyone mailed by any campaign in the last QUIET_DAYS waits.
    const quietSince = new Date(Date.now() - QUIET_DAYS * 86400000).toISOString()
    const recent = await fetchAllRows((from, to) => supabase
      .from('email_events')
      .select('username')
      .eq('event', 'sent')
      .gte('created_at', quietSince)
      .order('id', { ascending: true })
      .range(from, to))
    const recentlyMailed = new Set((recent || []).map((r: any) => r.username))

    // Once ever, from the send log as well as the marker.
    const priorSends = await fetchAllRows((from, to) => supabase
      .from('email_events')
      .select('username')
      .eq('template', TEMPLATE)
      .eq('event', 'sent')
      .order('id', { ascending: true })
      .range(from, to))
    const alreadySent = new Set((priorSends || []).map((r: any) => r.username))

    // The free-quota holdout's people: any signed-in event stamped with an
    // arm (src/utils/free-quota-holdout.js, freeQuotaEventStamp).
    const armRows = await fetchAllRows((from, to) => supabase
      .from('pro_events')
      .select('username')
      .not('metadata->>fqArm', 'is', null)
      .not('username', 'like', 'guest%')
      .order('id', { ascending: true })
      .range(from, to))
    const inHoldoutTest = new Set((armRows || []).map((r: any) => r.username))

    const activeSince = Date.now() - ACTIVE_DAYS * 86400000
    const holdoutFrom = Date.parse(HOLDOUT_FROM)

    type Candidate = { username: string; email: string; userData: any; solves: number; weakest: string | null; company: string | null; activeAt: number }
    const audience: Candidate[] = []
    let skipped = 0
    for (const row of (rows || [])) {
      const username = row.username as string
      const email = (row.email || '').trim()
      const userData = slimUserData(row)
      const solves = distinctSolves(userData)
      const activeAt = toMs(userData.lastActive)
      if (!email || !email.includes('@')) { skipped++; continue }
      if (isInternalAccount(username, email)) { skipped++; continue }
      if (solves < MIN_SOLVES) { skipped++; continue }
      if (paid.has(username) || userData.proStatus === true || userData.proTrial === true) { skipped++; continue }
      if (userData.emailOptOut === true) { skipped++; continue }
      if (userData.yearEndNoteAt || alreadySent.has(username)) { skipped++; continue }   // once ever
      if (activeAt < activeSince) { skipped++; continue }                                // active in 90 days
      const createdAt = toMs(userData.createdAt) || toMs(row.created_at)
      if (createdAt >= holdoutFrom || inHoldoutTest.has(username)) { skipped++; continue } // holdout
      if (intentGoal(userData) === 'hired') { skipped++; continue }                       // has the job
      if (recentlyMailed.has(username)) { skipped++; continue }                          // no stacking
      audience.push({ username, email, userData, solves, weakest: weakestSkill(userData), company: companyOf(userData), activeAt })
    }
    // Most recent activity first: the people most likely to be mid-prep.
    audience.sort((a, b) => b.activeAt - a.activeAt)
    const batch = audience.slice(0, cap)
    const cta = utm(CTA_PATH, TEMPLATE)

    if (dry) {
      return new Response(JSON.stringify({
        dry: true, promo, candidates: audience.length, batch: batch.length, cap, skipped,
        preview: batch.map(c => ({ username: c.username, solves: c.solves, weakest: c.weakest, company: c.company })),
        samples: batch.slice(0, 3).map(c => ({
          username: c.username,
          subject: subjectFor(c.username, c.solves, hasInterviewTarget(c.userData)),
          html: renderBody({ ...c, cta }),
        })),
      }, null, 2), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    let sent = 0
    for (const c of batch) {
      // Once ever, checked again at the moment of sending (a second run
      // started meanwhile would otherwise mail the same person twice), and
      // the record re-read so the marker is written over the CURRENT data,
      // not the copy this run read when it began.
      const { data: fresh } = await supabase
        .from('users')
        .select('data')
        .eq('username', c.username)
        .maybeSingle()
      const freshData = fresh?.data
      if (!freshData || typeof freshData !== 'object') { skipped++; continue }
      if (freshData.yearEndNoteAt || freshData.emailOptOut === true || freshData.proStatus === true || freshData.proTrial === true) { skipped++; continue }
      // …and the send log, right before the send.
      const { data: logged, error: logErr } = await supabase
        .from('email_events')
        .select('id')
        .eq('template', TEMPLATE)
        .eq('username', c.username)
        .eq('event', 'sent')
        .limit(1)
      if (logErr || (Array.isArray(logged) && logged.length > 0)) { skipped++; continue }
      const unsubToken = await ensureUnsubToken(supabase, c.username, freshData)
      const subject = subjectFor(c.username, c.solves, hasInterviewTarget(c.userData))
      const html = renderBody({ ...c, cta })
      const ok = await sendAndLog(supabase, RESEND_API_KEY!, {
        to: c.email, username: c.username, template: TEMPLATE, subject, html,
        unsub: unsubLink(unsubToken), replyTo: REPLY_TO,
      })
      if (ok) {
        await supabase
          .from('users')
          .update({ data: { ...freshData, yearEndNoteAt: new Date().toISOString() } })
          .eq('username', c.username)
        sent++
      } else {
        skipped++
      }
    }

    return new Response(JSON.stringify({ sent, skipped, candidates: audience.length, remaining: Math.max(0, audience.length - sent) }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
