// The interview hub's first screen and its four-stage plan (C1/C5, 2026-12-12).
//
// Why: /sql-interview-prep/ converts better than the doors it was compared
// with (the laptop's content_funnel read to 2026-12-12; per-page numbers go
// only by mail, never into the repo), but it ranks 19–42 for its own intent:
// "sql interview preparation course" (position 19.6), "… resources" (41),
// "sql interview prep guide" (24.6). A searcher who types "course" wants a
// structured plan, and the page opened on a company grid with a "30-day plan"
// further down that promised "interview-ready in 30 days". This puts a first
// screen in the hero (the company pages' pattern, scripts/company-first-screen.mjs)
// and a plan built from what the product has, in the order a person uses it:
// the readiness test → the weakest skills → the company set → a timed mock.
//
// Rules this file keeps:
//   - Every app link carries `src=` — `interview-prep-start` from the first
//     screen, `interview-prep-plan` from the plan. The hero button keeps its
//     own `sql-interview-prep` so its series does not move.
//   - "Start with" is the first Medium of the general bank in CURRICULUM
//     order (makeChallengeComparator over SQL_ROADMAP_CHALLENGE_ORDER, the
//     prep plan's eligibility rule), never raw bank order — the bank is
//     interview-ordered and its first Medium by id is challenge 1 (CLAUDE.md,
//     "raw-array trap"). A Medium is free (it counts toward the free solves).
//   - Every number is derived: the readiness test's questions and skills, the
//     free mock's length and question count, the Pro mock count and the
//     companies the mocks are for, the trap pages, the company pages, the
//     bank (bankCountLabel), the free tier (freeSolvesLabel). Never a price.
//   - No claim about how often anything is asked, no company-format claim,
//     no promise about an interview's outcome. tests/interview-hub-plan.test.js
//     holds all of it.
//
// Written between `interview-hub-start:start/end` (inside the hero, after
// the CTA row) and `interview-hub-plan:start/end` (between the hero and the
// company grid) by render() in scripts/build-interview-hub.mjs. Idempotent.
// Do not hand-edit those blocks.

import { loadPlanContext, planEligible, skillOrder } from './build-prep-plan-page.mjs';
import { mockRows, pageFacts, loadMocks } from './build-mock-interview-page.mjs';
import { canStartMock, freePreviewCount } from '../src/utils/case-round.js';
import { COMPANIES } from './build-company-crosslinks.mjs';
import { makeChallengeComparator } from '../src/utils/challenge-order.js';
import { SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { QUESTIONS as READINESS_QUESTIONS, READINESS_SKILLS, canonicalSkillsOf } from '../src/data/readiness-questions.js';
import { SQL_PATTERNS } from '../src/data/sql-patterns.js';
import { SKILL_TOPIC_PAGE } from '../src/data/prep-plan.js';
import { CANONICAL_SKILLS } from '../src/utils/skill-calc.js';
import { bankCountLabel, freeSolvesLabel } from '../src/utils/display-count.js';

export const START_SRC = 'interview-prep-start';
export const PLAN_SRC = 'interview-prep-plan';
export const START_MARKERS = ['<!-- interview-hub-start:start -->', '<!-- interview-hub-start:end -->'];
export const PLAN_MARKERS = ['<!-- interview-hub-plan:start -->', '<!-- interview-hub-plan:end -->'];

const NUM_WORD = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve' };
const word = n => NUM_WORD[n] || String(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The first Medium of the general bank in curriculum order. */
export function hubFirstQuestion(cx = loadPlanContext()) {
  const pool = cx.bank.filter(c => c.difficulty === 'Medium' && c.type !== 'debug' && planEligible(c, cx));
  return pool.slice().sort(makeChallengeComparator(SQL_ROADMAP_CHALLENGE_ORDER))[0] || null;
}

/** What a challenge measures, in the Skillmap's names; Querying Basics only when it is all there is. */
export function measuresOf(c) {
  const skills = canonicalSkillsOf(c);
  const rest = skills.filter(s => s !== 'Querying Basics');
  return rest.length ? rest : skills;
}

/** Everything the two blocks state, derived. */
export function hubFacts(cx = loadPlanContext()) {
  const first = hubFirstQuestion(cx);
  if (!first) throw new Error('[interview-hub-plan] no free Medium in the general bank');
  const mocks = pageFacts(mockRows());
  // A paid mock a free person can still start (canStartMock): its first
  // questions are free (freePreviewCount). Never call those "Pro" whole.
  const previews = loadMocks()
    .filter(m => !m.isFree && canStartMock(m, false))
    .map(m => ({ id: m.id, title: m.title, free: freePreviewCount(m) }));
  return {
    first,
    firstSlug: cx.slugs.get(first.id),
    measures: measuresOf(first),
    bank: bankCountLabel(cx.bank.length),
    readinessCount: READINESS_QUESTIONS.length,
    readinessSkills: READINESS_SKILLS.length,
    skills: CANONICAL_SKILLS.length,
    skillOrder: skillOrder(),
    freeMock: mocks.free,
    proMocks: mocks.proCount,
    previews,
    mockCompanies: mocks.companies,
    traps: SQL_PATTERNS.map(p => ({ slug: p.slug, h1: p.h1 })),
    companies: Object.keys(COMPANIES).length,
  };
}

const link = (href, text, track) => `<a href="${href}"${track ? ` data-track="${track}"` : ''} style="color:#c084fc;font-weight:600;">${text}</a>`;
const appHref = (query, src) => `/app/?${query ? `${query}&amp;` : ''}src=${src}`;
const readinessHref = src => `/sql-interview-readiness-test/?src=${src}`;

/** "the first 3 questions of the Metrics & Case Round" (and …), or '' when no paid mock has a free preview. */
export function previewPhrase(previews) {
  const one = p => `the first ${p.free === 1 ? 'question' : `${word(p.free)} questions`} of the ${esc(p.title)}`;
  const xs = previews.map(one);
  return xs.length <= 2 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
}

/** The first screen, inside the hero after the CTA row. */
export function startBlock(f) {
  const row = 'margin:0;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:15px;line-height:1.7;color:#94a3b8;';
  const m = f.freeMock;
  return `${START_MARKERS[0]}
    <div id="start" data-section="hub-first-screen" style="text-align:left;width:100%;max-width:820px;contain:inline-size;margin:36px auto 0;">
      <span class="sl" style="color:#c084fc;">Start here</span>
      <div style="margin-top:12px;">
        <p style="${row}"><strong style="color:#e2e8f0;">Start with:</strong> ${link(appHref(`challenge=${f.first.id}`, START_SRC), esc(f.first.title), 'cta_hub_first_question')} (${esc(f.first.difficulty)}, free). Measures: ${esc(f.measures.join(', '))}. The step every per-customer or per-month number is built on.</p>
        <p style="${row}"><strong style="color:#e2e8f0;">Readiness:</strong> ${link(readinessHref(START_SRC), 'the SQL interview readiness test', 'cta_hub_readiness')}, ${word(f.readinessCount)} questions, no sign-up, a score on each of the ${word(f.readinessSkills)} skills it covers and the weakest one named.</p>
        <p style="${row}"><strong style="color:#e2e8f0;">A timed mock:</strong> ${link(appHref(`interview=${encodeURIComponent(m.id)}`, START_SRC), `the ${esc(m.title)}`, 'cta_hub_free_mock')}, ${m.questionsCount} written SQL questions in ${m.minutes} minutes, free.</p>
        <p style="${row}border-bottom:none;"><strong style="color:#e2e8f0;">Pro, for this prep:</strong> all ${esc(f.bank)} questions without the stop at ${esc(freeSolvesLabel())}, the Hard questions past the previews, and the other ${word(f.proMocks)} mock interviews in full, including the ones for ${esc(f.mockCompanies)}${f.previews.length ? ` (${previewPhrase(f.previews)} ${f.previews.length === 1 && f.previews[0].free === 1 ? 'is' : 'are'} free to try)` : ''}.</p>
      </div>
    </div>
    ${START_MARKERS[1]}`;
}

/** The four stages, between the hero and the company grid. */
export function planBlock(f) {
  const m = f.freeMock;
  const skillLinks = f.skillOrder.map(s => `<a href="${SKILL_TOPIC_PAGE[s]}" style="color:#c084fc;">${esc(s)}</a>`).join(' · ');
  const trapLinks = f.traps.map(t => `<a href="/${t.slug}/" style="color:#c084fc;">${esc(t.h1.split(':')[0])}</a>`).join(', ');
  const stage = (n, label, h, body) => `
    <div class="step" data-hub-stage="${n}">
      <p class="d">Stage ${n} — ${label}</p>
      <h3>${h}</h3>
      ${body}
    </div>`;
  return `${PLAN_MARKERS[0]}
<section id="plan" data-section="hub-plan" style="background:linear-gradient(180deg,rgba(124,58,237,.03) 0%,transparent 100%);"><div class="sec" style="padding-top:60px;padding-bottom:60px;">
  <div style="text-align:center;margin-bottom:40px;">
    <span class="sl" style="color:#c084fc;">The course, in four stages</span>
    <h2 class="st fd">A SQL interview preparation plan <span class="gt">you can follow in order</span></h2>
    <p style="font-size:16px;color:#94a3b8;margin-top:16px;max-width:640px;margin:16px auto 0;">Each stage uses one part of SQL Quest and ends where the next one starts. Do them in order; skip a stage only when the readiness test says you already pass it.</p>
  </div>
  <div style="max-width:780px;margin:0 auto;">${stage(1, 'Measure', 'Take the readiness test', `<p>${cap(word(f.readinessCount))} questions in your browser, no sign-up. You get a score on each of the ${word(f.readinessSkills)} skills it covers and the weakest one named, with a link to a question on it. ${link(readinessHref(PLAN_SRC), 'Take the readiness test', 'cta_hub_plan_readiness')}.</p>`)}${stage(2, 'Your weakest skills', 'Work the two lowest skills first', `<p>Start on the weakest skill the test named, then the next one. Each topic page lists that skill's questions from Easy to Hard; in the app, the Coach keeps your Skillmap of the ${word(f.skills)} skills up to date from every solve, so you can see the lowest one move. ${link(appHref('goal=interview', PLAN_SRC), 'Practise in the app', 'cta_hub_plan_app')}.</p>
      <p style="margin-top:10px;">The ${word(f.skills)} skills, in the order the learning path teaches them: ${skillLinks}.</p>
      <p style="margin-top:10px;">Then read the ${word(f.traps.length)} SQL trap pages. Each is a query that runs, returns a plausible number and is wrong, with the fix beside it: ${trapLinks}.</p>`)}${stage(3, 'Your company', 'Practise the set for the company you are interviewing with', `<p>Pick the company from the ${f.companies} pages below. Each page opens the questions tagged for that company in the app. Where we hold dated candidate reports of the round, the page says how it runs and cites them; where we do not, it says so. ${link('#companies', 'Pick a company')}.</p>`)}${stage(4, 'Rehearse', 'Sit a timed mock, then review it', `<p>Sit the ${esc(m.title)} as if it were the screen: ${m.questionsCount} written SQL questions, ${m.minutes} minutes, one clock, no other tabs, no hints. It is free. Each wrong answer gets a one-sentence diagnosis; retry those questions, then take the readiness test again and compare. The other ${word(f.proMocks)} mocks, by role and for ${esc(f.mockCompanies)}, are Pro${f.previews.length ? `, except ${previewPhrase(f.previews)}, which you can sit free` : ''}. ${link(appHref(`interview=${encodeURIComponent(m.id)}`, PLAN_SRC), 'Start the free mock', 'cta_hub_plan_mock')}.</p>`)}
    <p style="font-size:15px;color:#94a3b8;line-height:1.7;margin-top:24px;">Interview on a date? The <a href="/sql-interview-prep-plan/" data-track="cta_prep_plan_page" style="color:#c084fc;font-weight:600;">2-week SQL interview prep plan</a> lays the same stages out one skill a day, with an Easy, a Medium and a Hard question for each, and the <a href="/sql-mock-interview/" data-track="cta_mock_page" style="color:#c084fc;font-weight:600;">timed SQL mock interview</a> page compares every mock.</p>
    <p style="font-size:15px;color:#94a3b8;line-height:1.7;margin-top:12px;">Still deciding what to learn besides SQL? The <a href="/data-analyst-roadmap/" data-track="cta_roadmap_page" style="color:#c084fc;font-weight:600;">data analyst roadmap</a> goes from SQL through a spreadsheet, a BI tool, Python and dbt by role, and ends at one of these company interviews.</p>
    <div style="text-align:center;margin-top:32px;"><a href="${readinessHref(PLAN_SRC)}" class="btn bp" data-track="cta_hub_plan_start">Start stage 1: the readiness test →</a></div>
  </div>
</div></section>
${PLAN_MARKERS[1]}`;
}

const between = (html, [a, b], body, name) => {
  const i = html.indexOf(a);
  const j = html.indexOf(b);
  if (i < 0 || j < i) throw new Error(`[interview-hub-plan] the ${name} markers are missing from src/sql-interview-prep.html`);
  return html.slice(0, i) + body + html.slice(j + b.length);
};

/** Both blocks written into the hub page. */
export function withHubPlan(html, f = hubFacts()) {
  return between(between(html, START_MARKERS, startBlock(f), 'first-screen'), PLAN_MARKERS, planBlock(f), 'plan');
}
