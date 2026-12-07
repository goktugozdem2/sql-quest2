// Supabase Edge Function: welcome-back
// Deploy: supabase functions deploy welcome-back
// Schedule: Run daily via Supabase cron (pg_cron) or external scheduler
//
// This sends welcome-back emails to users who:
// 1. Haven't been active in 3+ days
// 2. Have low XP (under 100) — likely churning new users
// 3. Have an email on file
//
// Setup:
// 1. Set RESEND_API_KEY in Supabase secrets
// 2. Deploy this function
// 3. Schedule it to run daily (e.g., 10am UTC)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0'
import { fetchAllRows, countByUsername } from '../_shared/email-history.ts'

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


// ── shared email plumbing (inlined; keep in sync across email functions) ──
const SITE = 'https://sqlquest.app'
const FROM = 'SQL Quest <noreply@sqlquest.app>'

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

// Send via Resend + best-effort measurement log into email_events. Never throws.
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
  } catch (_) { /* email_events may not exist yet — measurement is best-effort */ }
  return ok
}
// ── end shared block ──

// Days of inactivity before sending welcome-back email
const INACTIVE_DAYS_THRESHOLD = 3
// Max XP — only target users who haven't engaged deeply yet
const MAX_XP_THRESHOLD = 100
// Don't re-email users who were already emailed recently (days)
const COOLDOWN_DAYS = 7

// Lifetime ceiling. A cooldown spaces sends out; it does not stop them. A user
// who signs up, lapses, and never returns clears a 7-day window every week
// forever. skill-decay hit exactly this failure on 2026-07-28 (59 people
// re-mailed in one morning when a single batch's cooldown expired together);
// this sender has the same shape and the same missing limit.
//
// checkout-abandon and lapsed-pro are "once per user EVER" on purpose. The
// automatic senders now have a ceiling too.
const MAX_LIFETIME_SENDS = 3
// Past this much silence, stop entirely — see skill-decay for the reasoning.
const MAX_DORMANT_DAYS = 90

// Users are read in pages (2026-11-23). One unpaged `select username, email,
// data` over every row with an email took 15–19 s, and on 11-22 and 11-23 the
// 10:00 run of skill-decay, welcome-back and streak-reminder hit the 8 s
// statement timeout together: 500s, and no welcome-back or skill-decay mail
// either day, while pg_cron logged "succeeded" (A3, docs/reads/errors-2026-11-23.md).
// INLINED in skill-decay, welcome-back and streak-reminder — keep in sync.
const USERS_PAGE = 200
async function loadUsersWithEmail(supabase: any): Promise<any[]> {
  const all: any[] = []
  for (let from = 0; ; from += USERS_PAGE) {
    const { data, error } = await supabase
      .from('users')
      .select('username, email, data')
      .not('email', 'is', null)
      .order('username')
      .range(from, from + USERS_PAGE - 1)
    if (error) throw error
    all.push(...(data || []))
    if (!data || data.length < USERS_PAGE) break
  }
  return all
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

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: 'RESEND_API_KEY not set' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const now = new Date()
    const cutoffDate = new Date(now.getTime() - INACTIVE_DAYS_THRESHOLD * 24 * 60 * 60 * 1000)

    // Get all users with emails
    const users = await loadUsersWithEmail(supabase)

    // Lifetime send counts, read from the send log rather than a counter on
    // the user row: email_events already holds the full history, so the
    // ceiling applies correctly to users mailed before this cap existed.
    //
    // Read WHOLE, paged and ordered (../_shared/email-history.ts): a single
    // select is cut at PostgREST's max-rows (1,000) whatever .limit() says —
    // skill-decay's cap broke that way on 2026-10-18 once its history passed
    // 1,000 rows (welcome_back held 346 on 11-30). A failed read throws, and
    // the run sends nothing (fail closed).
    const lifetimeSends = countByUsername(await fetchAllRows((from, to) => supabase
      .from('email_events')
      .select('username')
      .eq('template', 'welcome_back')
      .eq('event', 'sent')
      .order('id', { ascending: true })
      .range(from, to)))

    let sent = 0
    let skipped = 0

    for (const user of (users || [])) {
      if (!user.email) continue
      if (isInternalAccount(user.username, user.email)) continue

      const userData = user.data || {}
      const xp = userData.xp || 0
      const lastActive = userData.lastActive

      // Honor the global email opt-out (set via unsubscribe link).
      if (userData.emailOptOut === true) {
        skipped++
        continue
      }

      // Only target low-XP users (new users who haven't engaged)
      if (xp >= MAX_XP_THRESHOLD) {
        skipped++
        continue
      }

      // Skip users who are still active
      if (lastActive) {
        const lastActiveDate = new Date(lastActive)
        if (lastActiveDate >= cutoffDate) {
          skipped++
          continue
        }
        // Long-dormant: stop rather than keep knocking. See MAX_DORMANT_DAYS.
        if ((now.getTime() - lastActiveDate.getTime()) / 86400000 > MAX_DORMANT_DAYS) {
          skipped++
          continue
        }
      } else {
        // No lastActive: we cannot tell whether they are inactive, so the
        // "you've been away N days" framing below is a guess. It used to
        // default to 7 and mail them anyway. skill-decay has always skipped
        // this case; now both senders agree.
        //
        // Measured 2026-07-28: 5 of 157 emailed users, none of whom has a
        // loginCalendar either — so there is no fallback signal to use, and
        // 4 of the 5 have 0 XP, 0 solves and 0 pro_events. They are ghost
        // signups from Feb-Mar, not people who drifted away.
        skipped++
        continue
      }

      // Lifetime ceiling — the cooldown below spaces sends out, this ends them.
      if ((lifetimeSends.get(user.username) || 0) >= MAX_LIFETIME_SENDS) {
        skipped++
        continue
      }

      // Skip users who were already sent a welcome-back email recently
      const lastWelcomeBack = userData.lastWelcomeBackEmail
      if (lastWelcomeBack) {
        const lastSent = new Date(lastWelcomeBack)
        const cooloffEnd = new Date(lastSent.getTime() + COOLDOWN_DAYS * 24 * 60 * 60 * 1000)
        if (now < cooloffEnd) {
          skipped++
          continue
        }
      }

      // Determine how many days inactive
      // lastActive is guaranteed present here — the gate above skips anyone
      // without it, so the old "assume a week" fallback is gone rather than
      // left sitting as an unreachable branch.
      const daysInactive = Math.floor((now.getTime() - new Date(lastActive).getTime()) / (1000 * 60 * 60 * 24))

      // Build personalized message based on their progress
      const solvedCount = (userData.solvedChallenges || []).length
      let progressMessage: string
      let ctaText: string

      if (solvedCount === 0) {
        progressMessage = "You signed up but haven't tried your first challenge yet. It only takes 2 minutes!"
        ctaText = 'Try Your First Challenge'
      } else if (solvedCount < 3) {
        progressMessage = `You've solved ${solvedCount} challenge${solvedCount > 1 ? 's' : ''} — great start! There are 230+ more waiting for you.`
        ctaText = 'Continue Practicing'
      } else {
        progressMessage = `You've solved ${solvedCount} challenges and earned ${xp} XP. Keep the momentum going!`
        ctaText = 'Keep Going'
      }

      const subject = solvedCount === 0
        ? "Your SQL journey awaits — try your first challenge!"
        : `We miss you! Continue your SQL practice (${xp} XP earned)`

      const unsubToken = await ensureUnsubToken(supabase, user.username, userData)
      const cta = utm('/app.html', 'welcome_back')
      const html = `
        <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; width: 48px; height: 48px; border-radius: 12px; background: linear-gradient(135deg, #7c3aed, #db2777); line-height: 48px; font-size: 24px;">⚡</div>
          </div>
          <h2 style="text-align: center; color: #1f2937; margin-bottom: 8px;">Welcome back, ${user.username}!</h2>
          <p style="text-align: center; color: #6b7280; margin-bottom: 24px;">
            ${progressMessage}
          </p>
          <div style="text-align: center; margin-bottom: 24px;">
            <a href="${cta}" style="display: inline-block; padding: 14px 36px; background: linear-gradient(135deg, #7c3aed, #db2777); color: white; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
              ${ctaText} →
            </a>
          </div>
          <div style="background: #faf5ff; border: 1px solid #e9d5ff; border-radius: 8px; padding: 12px; margin-bottom: 24px;">
            <p style="color: #7c3aed; font-size: 13px; font-weight: 600; margin: 0 0 4px 0;">Quick tip:</p>
            <p style="color: #6b7280; font-size: 13px; margin: 0;">
              Start with an Easy challenge — you'll earn 15 XP in under a minute. Small wins build big skills!
            </p>
          </div>
        </div>
      `

      const ok = await sendAndLog(supabase, RESEND_API_KEY, {
        to: user.email, username: user.username, template: 'welcome_back',
        subject, html, unsub: unsubLink(unsubToken),
      })

      if (ok) {
        // Mark that we sent a welcome-back email (prevent spam)
        await supabase
          .from('users')
          .update({ data: { ...userData, lastWelcomeBackEmail: now.toISOString() } })
          .eq('username', user.username)
        sent++
      }
    }

    return new Response(JSON.stringify({ sent, skipped, total: users?.length || 0 }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
