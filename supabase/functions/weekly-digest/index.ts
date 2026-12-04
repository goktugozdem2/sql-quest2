// Supabase Edge Function: weekly-digest
// Deploy: supabase functions deploy weekly-digest
// Schedule: Run once per Monday morning (e.g., 09:00 UTC) via Supabase cron / pg_cron.
//
// Sends a weekly progress-digest email to every user who:
//   1. Has an email on file
//   2. Has a latest stored weeklyReport with activity (dailyChallenges > 0 OR
//      challengesSolved > 0)
//   3. Hasn't already received a digest for that specific week
//      (tracked via userData.lastDigestSent = weekStart ISO date)
//
// The digest HTML mirrors the in-app share card: hero milestone or XP line,
// 4-column stats strip, top skill callout, deltas vs. prior week, CTA back
// to the app.
//
// Setup:
//   1. RESEND_API_KEY in Supabase secrets
//   2. Deploy this function
//   3. Schedule via pg_cron to run every Monday at 09:00 UTC:
//        SELECT cron.schedule('weekly-digest', '0 9 * * 1',
//          'SELECT net.http_post(url:=''https://<project>.supabase.co/functions/v1/weekly-digest'', ...);');
//
// This reuses the weekly-report pure function's output as stored in
// userData.weeklyReports. No recomputation needed in the edge function —
// the in-app backfill keeps that array fresh. If you extend the pure
// function's shape, the HTML here will need the matching fields.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0'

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
// `meta` (this function only, 2026-09-17): extra keys on the email_events
// row — the digest stamps `goalAsked` so the goal-capture read can split
// sends by whether the question was in the email.
async function sendAndLog(supabase: any, apiKey: string, args: {
  to: string; username: string; template: string; subject: string;
  html: string; unsub: string; replyTo?: string; meta?: Record<string, unknown>;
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
      meta: ok ? { ...(args.meta || {}) } : { status, ...(args.meta || {}) },
    })
  } catch (_) { /* email_events may not exist yet — measurement is best-effort */ }
  return ok
}
// ── end shared block ──

// Format seconds to MM:SS (mirrors the client-side formatTime helper).
const formatTime = (seconds: number): string => {
  if (!seconds || seconds <= 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

// ── the goal question (founder's directive, 2026-09-17: ask every person
// their goal; docs/plans/goal-capture-2026-09-17.md) ──────────────────────
//
// Does this account have a goal on record? The server reads the four places
// a goal reaches the row: the declared intent (`userData.intent`, written by
// setUserIntent since 2026-09-17 as `{ goal, source, at }` — every answer to
// the post-solve ask, the intake, the ?goal= link and the returning ask), the
// intake record's `goal`, a Coach goal (`coachState.goalId`), and a prep
// target (a company or a date). `userIntent` and a bare-string `intent` are
// the older shapes and are still read. Someone who
// answered "just exploring" is indistinguishable from someone never asked
// and is asked again here — one link, no form, so the cost is a line.
function goalOnRecord(userData: any): boolean {
  const d = userData || {}
  // `userData.intent` is the object `{ goal, source, at }` that setUserIntent
  // in src/app.jsx has written since 2026-09-17; a bare string is the older
  // shape. Until 2026-11-25 only the string was read, so every answer given
  // through the app missed here and those people were asked again.
  // 'exploring' is not a goal; 'hired' is a status the person declared.
  const raw = d.intent || d.userIntent
  const intent = raw && typeof raw === 'object' ? raw.goal : raw
  if (intent === 'interview' || intent === 'job_ready' || intent === 'learning' || intent === 'hired') return true
  if (d.intake && typeof d.intake === 'object' && d.intake.goal) return true
  if (d.coachState && typeof d.coachState === 'object' && d.coachState.goalId) return true
  const t = d.prepTarget && typeof d.prepTarget === 'object' ? d.prepTarget : null
  if (t && (t.company || t.date)) return true
  return false
}

// The block that opens the digest for a person with no goal on record. It
// sits ABOVE the report. Three links, each `/app/?src=digest_goal&goal=…`,
// which the app records on arrival when no goal is recorded yet. Written in
// the founder's voice inside the digest — no second sign-off, no Pro, no
// price; the ask is one click.
function goalAskBlock(): string {
  const link = (goal: string, label: string) =>
    `<a href="${utm(`/app/?src=digest_goal&goal=${goal}`, 'digest_goal')}" style="color: #a78bfa; font-weight: 600; text-decoration: none;">${label}</a>`
  return `
      <div style="background: #1e293b; border-left: 3px solid #8b5cf6; border-radius: 8px; padding: 14px 16px; margin: 20px 0 4px;">
        <p style="margin: 0 0 6px; color: #f1f5f9; font-weight: 700; font-size: 15px;">One question from me: what are you preparing for?</p>
        <p style="margin: 0 0 10px; color: #94a3b8; font-size: 13px; line-height: 1.6;">I build SQL Quest, and I would rather ask than guess from the data. You have never told us what you practise for, and the answer changes what the Coach puts in front of you next week. One click, nothing to fill in:</p>
        <p style="margin: 0; font-size: 14px; line-height: 2;">
          ${link('interview', 'An interview')} &nbsp;·&nbsp; ${link('job_ready', 'Getting job-ready')} &nbsp;·&nbsp; ${link('learning', 'SQL in general')}
        </p>
      </div>`
}

// Build the HTML body for a single user's digest. Pure — easy to iterate on copy.
function buildDigestHtml({
  username,
  report,
  previousReport,
  dailyStreak,
  skillMastery = null,
  previousSnapshot = null,
  askGoal = false,
}: {
  username: string
  report: any
  previousReport: any
  dailyStreak: number
  skillMastery?: any
  previousSnapshot?: any
  askGoal?: boolean
}): { subject: string; html: string } {
  const summary = report.summary || {}
  const pSum = previousReport?.summary || {}
  const xp = summary.xpEarned || 0
  const solved = summary.challengesSolved || 0
  const daily = summary.dailyChallenges || 0
  const avgT = summary.avgSolveTime || 0

  // Hero line — top milestone if present (stored weeklyReports don't carry
  // milestones yet; we detect a simple one inline), otherwise XP earned.
  let hero = `+${xp} XP earned this week`
  if (solved >= 10) hero = `💪 ${solved} challenges solved this week`
  else if (xp > (pSum.xpEarned ?? 0) * 1.5 && (pSum.xpEarned ?? 0) > 0) hero = `🚀 ${xp} XP — your biggest week yet!`

  // Top skill — pick the highest-rate entry from skillStats.
  let topSkillLine = ''
  if (Array.isArray(report.skillStats) && report.skillStats.length > 0) {
    const top = report.skillStats[report.skillStats.length - 1]
    if (top && typeof top.rate === 'number') {
      topSkillLine = `<p style="margin: 16px 0 0; color: #22c55e; font-weight: 600;">💪 Strongest this week: ${top.skill} — ${top.rate}%</p>`
    }
  }

  // Mastery change + ONE recommendation (P2, 2026-09-12). `skillMastery` is
  // the canonical user_skill row on users.data (mastery 0–100 per skill,
  // written by the client from 2026-09-12); a row without a numeric
  // `mastery` is the old fourteen-name record and is ignored. The previous
  // week's snapshot is the prior report's skillLevelsSnapshot when present.
  let movedLine = ''
  let oneThingLine = ''
  const rows: Array<[string, any]> = skillMastery && typeof skillMastery === 'object'
    ? Object.entries(skillMastery).filter(([, r]: any) => r && typeof r.mastery === 'number')
    : []
  if (rows.length > 0) {
    const prev = previousSnapshot && typeof previousSnapshot === 'object' ? previousSnapshot : null
    if (prev) {
      const moves = rows
        .map(([s, r]) => ({ s, now: Math.round(Number(r.mastery) || 0), before: Math.round(Number(prev[s]) || 0) }))
        .map(m => ({ ...m, d: m.now - m.before }))
        .filter(m => m.d !== 0)
        .sort((a, b) => Math.abs(b.d) - Math.abs(a.d))
      if (moves.length > 0) {
        const m = moves[0]
        movedLine = `<p style="margin: 12px 0 0; color: ${m.d > 0 ? '#22c55e' : '#f59e0b'}; font-weight: 600;">${m.d > 0 ? '📈' : '📉'} Moved most: ${m.s} ${m.d > 0 ? '+' : ''}${m.d} (${m.before} → ${m.now})</p>`
      }
    }
    const practised = rows.filter(([, r]) => Number(r.totalAttempts) > 0)
    const weakest = (practised.length > 0 ? practised : rows)
      .slice()
      .sort((a, b) => (Number(a[1].mastery) || 0) - (Number(b[1].mastery) || 0))[0]
    if (weakest) {
      oneThingLine = `<p style="margin: 12px 0 0; color: #e2e8f0;">🎯 One thing this week: three challenges on <strong>${weakest[0]}</strong> (${Math.round(Number(weakest[1].mastery) || 0)}/100). <a href="${utm('/app.html', 'weekly_digest_one_thing')}" style="color: #a78bfa;">Open the Coach →</a></p>`
    }
  }

  // Deltas
  const deltaLine = (label: string, curr: number, prev: number, unit = '', invertSign = false) => {
    const diff = curr - prev
    if (diff === 0) return `<span style="color:#9ca3af;">${label}: ${curr}${unit}</span>`
    const isGood = invertSign ? diff < 0 : diff > 0
    const color = isGood ? '#22c55e' : '#ef4444'
    const sign = diff > 0 ? '+' : ''
    return `<span style="color:${color};">${label}: ${curr}${unit} (${sign}${diff}${unit})</span>`
  }

  const deltas = previousReport
    ? `<p style="color:#9ca3af; font-size: 13px; margin: 12px 0;">vs. last week — ${deltaLine('XP', xp, pSum.xpEarned ?? 0, ' XP')} · ${deltaLine('Daily', daily, pSum.dailyChallenges ?? 0)} · ${deltaLine('Avg time', avgT, pSum.avgSolveTime ?? 0, 's', true)}</p>`
    : ''

  const subject = solved >= 10
    ? `💪 Your SQL Quest week: ${solved} challenges crushed`
    : daily >= 5
      ? `🔥 Your SQL Quest week in review`
      : `📊 Your SQL Quest weekly digest`

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #0f172a; color: #cbd5e1;">
      <div style="border-top: 4px solid #8b5cf6; border-radius: 4px 4px 0 0; padding-top: 20px; padding-bottom: 4px;">
        <p style="margin: 0; color: #a78bfa; font-weight: 700; font-size: 16px;">SQL Quest</p>
        <p style="margin: 2px 0 0; color: #64748b; font-size: 13px;">Week of ${report.weekStart} — ${report.weekEnd}</p>
      </div>
      ${askGoal ? goalAskBlock() : ''}

      <h1 style="color: #f1f5f9; font-size: 28px; margin: 24px 0 8px; line-height: 1.25;">${hero}</h1>
      ${username ? `<p style="color: #94a3b8; font-size: 14px; margin: 0 0 24px;">Hi @${username}, here's your week at SQL Quest.</p>` : ''}
      ${deltas}

      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 24px 0;">
        <tr>
          <td style="background: #1e293b; border-radius: 10px; padding: 14px; text-align: center; width: 25%;">
            <p style="margin: 0; color: #a78bfa; font-size: 28px; font-weight: 700;">${solved}</p>
            <p style="margin: 4px 0 0; color: #94a3b8; font-size: 12px;">Solved</p>
          </td>
          <td style="width: 2%;"></td>
          <td style="background: #1e293b; border-radius: 10px; padding: 14px; text-align: center; width: 25%;">
            <p style="margin: 0; color: #a78bfa; font-size: 28px; font-weight: 700;">${daily}</p>
            <p style="margin: 4px 0 0; color: #94a3b8; font-size: 12px;">Daily</p>
          </td>
          <td style="width: 2%;"></td>
          <td style="background: #1e293b; border-radius: 10px; padding: 14px; text-align: center; width: 25%;">
            <p style="margin: 0; color: #a78bfa; font-size: 28px; font-weight: 700;">${dailyStreak}d</p>
            <p style="margin: 4px 0 0; color: #94a3b8; font-size: 12px;">Streak</p>
          </td>
          <td style="width: 2%;"></td>
          <td style="background: #1e293b; border-radius: 10px; padding: 14px; text-align: center; width: 25%;">
            <p style="margin: 0; color: #a78bfa; font-size: 28px; font-weight: 700;">${formatTime(avgT)}</p>
            <p style="margin: 4px 0 0; color: #94a3b8; font-size: 12px;">Avg</p>
          </td>
        </tr>
      </table>

      ${topSkillLine}
      ${movedLine}
      ${oneThingLine}

      <div style="text-align: center; margin: 32px 0 24px;">
        <a href="${utm('/app.html', 'weekly_digest')}"
           style="display: inline-block; padding: 12px 28px; background: linear-gradient(135deg, #8b5cf6, #ec4899); color: white; text-decoration: none; border-radius: 10px; font-weight: 700;">
          See full report →
        </a>
      </div>
    </div>
  `

  return { subject, html }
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
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: users, error } = await supabase
      .from('users')
      .select('username, email, data')
      .not('email', 'is', null)

    if (error) throw error

    let sent = 0
    let skippedNoActivity = 0
    let skippedAlreadySent = 0
    let skippedNoEmail = 0
    let skippedStale = 0
    let failed = 0

    // Dry-run: ?dry=1 computes the would-send list without sending or
    // stamping — used to test targeting against live data safely.
    const dryRun = new URL(req.url).searchParams.get('dry') === '1'
    const wouldSend: Array<{ username: string; weekStart: string; goalAsked: boolean }> = []

    for (const user of users || []) {
      if (!user.email) {
        skippedNoEmail++
        continue
      }

      const userData = user.data || {}
      if (isInternalAccount(user.username, user.email)) continue

      // Honor opt-outs: the digest-specific in-app toggle AND the global
      // email opt-out set via the unsubscribe link.
      if (userData.weeklyDigestOptOut === true) continue
      if (userData.emailOptOut === true) continue

      const reports: any[] = Array.isArray(userData.weeklyReports) ? userData.weeklyReports : []
      if (reports.length === 0) {
        skippedNoActivity++
        continue
      }

      // The latest stored week. Reports are generated CLIENT-SIDE when the
      // user opens the app — so for a dormant user, "latest" can be months
      // old. First-run incident (2026-07-20): 31 of 34 digests mailed a
      // stale week ("24 challenges solved this week" from mid-May) because
      // this assumed latest == just-ended week.
      const sorted = reports.slice().sort((a: any, b: any) => a.weekStart.localeCompare(b.weekStart))
      const latest = sorted[sorted.length - 1]
      const previous = sorted.length > 1 ? sorted[sorted.length - 2] : null

      // FRESHNESS GATE: only mail a report for the week that just ended.
      // On a Monday-09:00-UTC run that weekStart is 7 days ago; 8 days of
      // slack covers timezone drift. A stale report = a dormant user — the
      // win-back lane (welcome_back / skill_decay) owns them, not a digest
      // claiming "this week".
      const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      if (!latest.weekStart || latest.weekStart < eightDaysAgo) {
        skippedStale++
        continue
      }

      // Has activity?
      const summary = latest.summary || {}
      if ((summary.dailyChallenges || 0) === 0 && (summary.challengesSolved || 0) === 0) {
        skippedNoActivity++
        continue
      }

      // Already sent for this week?
      if (userData.lastDigestSent && userData.lastDigestSent >= latest.weekStart) {
        skippedAlreadySent++
        continue
      }

      // The goal question opens the digest for anyone with no goal on record.
      const askGoal = !goalOnRecord(userData)

      if (dryRun) {
        wouldSend.push({ username: user.username, weekStart: latest.weekStart, goalAsked: askGoal })
        continue
      }

      const { subject, html } = buildDigestHtml({
        username: user.username || '',
        report: latest,
        previousReport: previous,
        dailyStreak: userData.dailyStreak || 0,
        // P2: mastery change + one recommendation from the user_skill rows.
        skillMastery: userData.skillMastery || null,
        previousSnapshot: previous?.skillLevelsSnapshot || null,
        askGoal,
      })

      const unsubToken = await ensureUnsubToken(supabase, user.username, userData)
      const ok = await sendAndLog(supabase, RESEND_API_KEY, {
        to: user.email, username: user.username, template: 'weekly_digest',
        subject, html, unsub: unsubLink(unsubToken),
        meta: { goalAsked: askGoal },
      })
      if (ok) {
        // Mark as sent so we don't re-send this week.
        await supabase
          .from('users')
          .update({ data: { ...userData, lastDigestSent: latest.weekStart } })
          .eq('username', user.username)
        sent++
      } else {
        failed++
      }
    }

    return new Response(
      JSON.stringify({
        sent,
        skippedNoActivity,
        skippedAlreadySent,
        skippedNoEmail,
        skippedStale,
        failed,
        total: users?.length || 0,
        ...(dryRun ? { dryRun: true, wouldSend } : {}),
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
