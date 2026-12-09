#!/usr/bin/env node
/**
 * /after-the-sql-course/ — "Finished a DataCamp SQL track?" (2026-12-10).
 *
 * Founder's go, 2026-12-10: a section for people who finished a DataCamp SQL
 * course or track (and any other course): what the course gave them, what an
 * interview adds, and a first week after the course. Idea 5 of
 * the DataCamp read dated READ_DATE (tests/after-course-datacamp.test.js
 * names the file; the build never reads it).
 *
 *   <!-- course-next:start --> … <!-- course-next:end -->
 *
 * What may be said, and what may not (tests/after-course-datacamp.test.js
 * holds every line of this):
 *   - every sentence that names DataCamp is one of DATACAMP_SENTENCES, each
 *     tied to a row of the dated read; every number in it is in that row;
 *   - no DataCamp price, ever (row P1 of the read: the two fetchers disagree,
 *     and no figure is safe to quote);
 *   - no claim that DataCamp lacks anything — the section says what a course
 *     gives and what an interview adds, never what DataCamp does not do;
 *   - the week's challenges come from the curriculum (SQL_ROADMAP_STAGES,
 *     through SQL_ROADMAP_CHALLENGE_ORDER), never from raw bank order: for each
 *     stage in PLAN_STAGES, the first Medium in curriculum order. Never Hard
 *     (Pro), never a sector challenge, never the Revolut set;
 *   - the free amount comes from freeSolvesLabel(), never typed.
 *
 * The page is hand-written; this script owns only the text between its
 * markers. Run: node scripts/build-after-course-plan.mjs (part of
 * `npm run build`, before build-static-pages.js copies the page to public/).
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { loadQuestionBank, questionSlugs } from './question-slugs.mjs';
import { SQL_ROADMAP_STAGES, SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { freeSolvesLabel } from '../src/utils/display-count.js';

const ROOT = path.resolve(import.meta.dirname, '..');
export const PAGE = path.join(ROOT, 'src/after-the-sql-course.html');
export const READ_DATE = '2026-12-09';
export const REVOLUT_SET = [300, 311];
export const PRACTICE_POST_URL = 'https://www.datacamp.com/blog/how-to-practie-sql';
export const CTA_TRACK = 'cta_course_week_readiness';

/**
 * Every sentence on the page that names DataCamp, and the row of the read it
 * stands on. `row: null` marks a sentence that only names DataCamp as one
 * course among others — it may carry no number and no claim.
 */
export const DATACAMP_SENTENCES = [
  { key: 'heading', row: null, text: 'Finished a DataCamp SQL track? Here is the interview part.' },
  { key: 'lede', row: null, text: 'The plan below works after any SQL course: DataCamp, Udemy, Coursera or a bootcamp.' },
  { key: 'fundamentals', row: 'T1', text: "DataCamp's SQL Fundamentals skill track is 7 courses and about 26 hours, self-paced, from the introduction through joining data and window functions to database design." },
  { key: 'analyst', row: 'T2', text: 'Its Associate Data Analyst in SQL career track is 11 courses and 39 hours, with two projects.' },
  { key: 'certification', row: 'C2', text: 'Its SQL Associate certification is a timed exam of up to 2 hours and a 4-hour practical on a business problem.' },
  { key: 'practice-post', row: 'I3', text: "DataCamp's own “How to Practice SQL” post sends learners who can write joins on to practice sites." },
  { key: 'source', row: null, text: "DataCamp facts are from DataCamp's own track, certification and blog pages, read 2026-12-09; the course names are DataCamp's." },
  // The hand-written JSON-LD description, above the markers.
  { key: 'jsonld', row: null, text: "For people who finished a SQL course (Udemy, Coursera, DataCamp, bootcamp) but can't yet write queries from memory." },
];

const sentence = key => DATACAMP_SENTENCES.find(s => s.key === key).text;

/** The stages a course finisher practises in the first week, in curriculum order. */
export const PLAN_STAGES = ['aggregates', 'joins', 'cleanup', 'ctes', 'windows'];

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function loadContext() {
  const { bank } = loadQuestionBank();
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/data/sector-challenges.js'), 'utf8'), ctx);
  const sectorIds = new Set((ctx.window.sectorChallengesData || []).map(c => c.id));
  return { bank, byId: new Map(bank.map(c => [c.id, c])), slugs: questionSlugs(bank), sectorIds };
}

/** May this challenge be a free first-week step? Medium, core bank, not the Revolut set. */
export function planEligible(c, sectorIds = new Set()) {
  return !!c && c.difficulty === 'Medium' && !sectorIds.has(c.id)
    && !(c.id >= REVOLUT_SET[0] && c.id <= REVOLUT_SET[1]);
}

/** For each stage in PLAN_STAGES, the first eligible Medium in curriculum order. */
export function pickPlan(cx = loadContext()) {
  return PLAN_STAGES.map(stageId => {
    const stage = SQL_ROADMAP_STAGES.find(s => s.id === stageId);
    if (!stage) throw new Error(`build-after-course-plan: no roadmap stage "${stageId}"`);
    const ids = stage.challengeIds.slice()
      .sort((a, b) => SQL_ROADMAP_CHALLENGE_ORDER.get(a) - SQL_ROADMAP_CHALLENGE_ORDER.get(b));
    const id = ids.find(i => planEligible(cx.byId.get(i), cx.sectorIds));
    if (id == null) throw new Error(`build-after-course-plan: stage "${stageId}" has no free Medium`);
    const c = cx.byId.get(id);
    return { stageId, skill: stage.skills[0], id, title: c.title, slug: cx.slugs.get(id) };
  });
}

export function renderSection(cx = loadContext()) {
  const plan = pickPlan(cx);
  const days = plan.map((p, i) => `
      <li><span class="ac-day">Day ${i + 2}</span><span class="ac-what">${esc(p.skill)}: <a href="/questions/${p.slug}/">${esc(p.title)}</a> <span class="ac-diff">Medium</span></span></li>`).join('');
  return `
<!-- GENERATED by scripts/build-after-course-plan.mjs — do not edit between the markers. -->
<section class="after-course" id="after-your-course" data-testid="after-course-datacamp"><div class="wrap">
  <h2 class="fd">${esc(sentence('heading'))}</h2>
  <p class="lede">${esc(sentence('lede'))} A course and an interview are different jobs, and you need both.</p>
  <div class="ac-two">
    <div class="ac-card">
      <h3>What the course gave you</h3>
      <p>${esc(sentence('fundamentals'))}</p>
      <p>${esc(sentence('analyst'))}</p>
      <p>${esc(sentence('certification'))}</p>
      <p>That is the groundwork an SQL interview assumes: the syntax, learned in order, one lesson at a time.</p>
    </div>
    <div class="ac-card">
      <h3>What the interview adds</h3>
      <p><strong>A company.</strong> Each company asks in its own shapes, on its own kind of data. Where a dated source exists, our company page for it says what is reported.</p>
      <p><strong>A date.</strong> Your screen is on a set day, so the days left decide what to practise next, not the next chapter.</p>
      <p><strong>A clock.</strong> The round is timed, and no question tells you which lesson it came from.</p>
      <p><strong>Graded on output.</strong> An unseen question is checked on the rows your query returns, not on whether it looks right.</p>
    </div>
  </div>
  <p class="ac-bridge"><a href="${PRACTICE_POST_URL}" rel="noopener">${esc(sentence('practice-post'))}</a> SQL Quest is a practice site built around the interview: every query runs in your browser and is graded on its output.</p>
  <h3 class="ac-week-h">Your first week after the course</h3>
  <ol class="ac-week">
      <li><span class="ac-day">Day 1</span><span class="ac-what">Take the <a href="/sql-interview-readiness-test/" class="btn ghost ac-cta" data-track="${CTA_TRACK}">SQL interview readiness test</a> &mdash; ten questions, no signup. It draws your Skillmap across nine skills and names the weakest one.</span></li>${days}
      <li><span class="ac-day">Day 7</span><span class="ac-what">Find your company on the <a href="/sql-interview-prep/">interview prep hub</a> and take the readiness test again from its page: the score is then weighted by that company's tagged questions.</span></li>
  </ol>
  <p class="ac-note">Days 2 to 6 come from the learning path, in its order, one stage a day. They use five of your ${esc(freeSolvesLabel())}; no card needed.</p>
  <p class="ac-source">${esc(sentence('source'))}</p>
</div></section>
`;
}

export function replaceBlock(html, name, body) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const a = html.indexOf(start);
  const b = html.indexOf(end);
  if (a < 0 || b < a) throw new Error(`build-after-course-plan: markers ${start} … ${end} not found in src/after-the-sql-course.html`);
  return html.slice(0, a + start.length) + body + html.slice(b);
}

export function renderPage(html, cx = loadContext()) {
  return replaceBlock(html, 'course-next', renderSection(cx));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const before = fs.readFileSync(PAGE, 'utf8');
  const after = renderPage(before);
  if (after !== before) fs.writeFileSync(PAGE, after);
  const plan = pickPlan();
  console.log(`after-the-sql-course: first week ${plan.map(p => `#${p.id}`).join(', ')}${after === before ? ' — unchanged' : ''}`);
}
