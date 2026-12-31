#!/usr/bin/env node
/**
 * The company interview page TEMPLATE (founder's SEO plan, 2026-09-13, P0.4).
 *
 * One reusable page for "{Company} SQL Interview Questions":
 *   1. hero — the company, one sourced sentence, two CTAs: start the set,
 *      check your readiness (the Skillmap door)
 *   2. how the interview runs — a table of reported facts, each row citing
 *      dated sources, disagreements stated, and the "does not publish the
 *      format" line tests/company-pages.test.js requires of a sourced page
 *   3. the SQL that comes up — topics as reported, ranked, next to the
 *      composition of our tagged set (TOPICS, computed from the bank)
 *   4. difficulty — as reported, next to our set's Easy/Medium/Hard split
 *   5. sample questions — shapes candidates report (paraphrased, cited) and
 *      the real SQL Quest challenges tagged to the company (FQ, from the bank)
 *   5b. "Topic practice" — every tagged challenge, one sentence saying what
 *      the set is (authored / matched to reports / tagged by topic), and the
 *      topic links (the canonical skills the set leans on → /challenges/*).
 *      On every page, 2026-09-29 (topicPracticeBlock / withTopicPractice).
 *   6. interactive practice + Skillmap readiness CTA
 *   7. FAQ (visible array and JSON-LD written from one source)
 *   8. the related-companies strip (scripts/build-company-crosslinks.mjs)
 *
 * Section 2 is headed "How the interview runs (sourced)" and exists only on a
 * page in SOURCED_SLUGS; the two hand-written sourced pages (Capital One,
 * Revolut) carry the same heading over their own rows. SKIP_UNTIL_READ names
 * the pages a run must not touch.
 *
 * Data: src/data/company-interviews.js. Tags: the same file's NEW_COMPANY_TAGS
 * are merged into src/data/challenge-companies.js (idempotent). Output:
 * src/<slug>-sql-interview.html, committed like every other page, so the
 * bank guards (company-pages, site-counts, faq-schema, seo-audit) read it.
 *
 * Run:  node scripts/build-company-pages.mjs && node scripts/build-company-crosslinks.mjs && npm run build
 */

import { DIALECT_SENTENCE } from '../src/utils/dialect-notes.js';
import { questionSlugs, loadQuestionBank } from './question-slugs.mjs';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { withFirstScreen, FIRST_SCREENS, pageData, pageFirstQuestion, BLOCK_RE as FIRST_SCREEN_RE } from './company-first-screen.mjs';
import { withFollowups, FOLLOWUPS } from './company-followups.mjs';
import { COMPANY_INTERVIEWS, NEW_COMPANY_TAGS, SOURCED_FORMATS } from '../src/data/company-interviews.js';
import { SKILL_TO_RADAR, mapTopicToSkill, CANONICAL_SKILLS } from '../src/utils/skill-calc.js';
import { isFreePreview } from '../src/utils/challenge-order.js';
import { bankCountLabel, FREE_SOLVE_QUOTA, COMPANY_SET_FREE_COUNT } from '../src/utils/display-count.js';
import { archetypeForCompany } from '../src/data/interview-archetypes.js';
import { companySetFreeIds, companyAuthoredSet } from '../src/utils/free-tier-boundary.js';
// Signed AND live by the committed flags — a dark member (Stripe until
// `stripeInterviewSet` flips) is not yet a signed set on the page.
import { COMMITTED_ARCHETYPES, committedFlag } from './committed-archetypes.mjs';
const signedSet = name => archetypeForCompany(name, COMMITTED_ARCHETYPES);
import { t as i18nT, setLang } from '../src/utils/i18n.js';
import { companyFirstQuestion, companyHeroCtaText } from '../src/utils/company-first-question.js';
import { SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { CASE_ROUND_MOCK_ID, freePreviewLabel } from '../src/utils/case-round.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = 'https://sqlquest.app';

// The pages are English; i18n's default follows navigator.language, which on
// a Turkish machine would render the app strings below in Turkish.
setLang('en');

// Pages the generator must not touch, each with the read that frees it.
// `injectModules` skips them whole — no readiness, topics, format or
// provenance re-injection — so a run cannot change them by accident.
// tests/company-sections.test.js pins the built HTML to git HEAD meanwhile.
// Empty since 2026-11-22: the Capital One freeze lifted with its read
// (branch 3 of docs/plans/capital-one-2026-10-12.md). Keep the set — a page
// mid-read goes here, with the date of the read that frees it.
export const SKIP_UNTIL_READ = new Set([]);

// M-02 (docs/plans/monetization-ideas-2026-11-22.md): the hero's primary
// button names the question the app's company banner opens for a cold
// visitor — "Solve <Company> question 1 now: <title> — free, no sign-up" —
// on the generated pages and on the older ones (withHeroCta). The link is
// unchanged. Set false and rebuild to put the old words back (the revert the
// ledger claim "company pages name question 1" pre-registers).
export const HERO_NAMES_FIRST_QUESTION = true;
// The app's company set gate decides which questions a company view opens;
// the pick must agree with the app, so it reads the same flag.
export const COMPANY_SET_GATE_ON = committedFlag('companySetGate');
// The SQL Interview Health Check (PR #349) — build-time flag `healthCheck`.
// Off: the readiness block, the nav and the hero keep today's copy and links,
// byte for byte. On: they open the check with src=company-<slug>.
// tests/health-check-flag.test.js renders both states.
export const HEALTH_CHECK_ON = /\n\s*healthCheck:\s*true,/.test(
  fs.readFileSync(path.join(path.resolve(import.meta.dirname, '..'), 'src/data/feature-flags.js'), 'utf8'),
);

// ── 1. tags ────────────────────────────────────────────────────────────────
const TAGS_FILE = path.join(ROOT, 'src/data/challenge-companies.js');
const TAG_MARK = '// MANUAL ADDITIONS 2026-09-13 (company template, P0.5)';

export function mergeTags() {
  let src = fs.readFileSync(TAGS_FILE, 'utf8');
  // The object carries comments between entries, so it is edited as text:
  // evaluate it to know what is there, then add a name inside an existing
  // "id": [ … ] array or append a new entry before the closing brace.
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const map = ctx.window.challengeCompanies;
  let added = 0;
  const appended = [];
  for (const [name, ids] of Object.entries(NEW_COMPANY_TAGS)) {
    for (const id of ids) {
      const k = String(id);
      if (map[k] && map[k].includes(name)) continue;
      if (map[k]) {
        const re = new RegExp(`("${k}"\\s*:\\s*\\[)([^\\]]*)(\\])`);
        src = src.replace(re, (m, a, body, c) => `${a}${body.replace(/\s*$/, '')},\n    ${JSON.stringify(name)}\n  ${c}`);
        map[k].push(name);
      } else {
        map[k] = [name];
        appended.push(k);
      }
      added++;
    }
  }
  if (appended.length) {
    const close = src.lastIndexOf('}');
    const before = src.slice(0, close).replace(/\s*$/, '');
    const entries = appended.map(k => `  "${k}": ${JSON.stringify(map[k], null, 2).replace(/\n/g, '\n  ')}`).join(',\n');
    src = `${before},\n${entries}\n${src.slice(close)}`;
  }
  if (!src.includes(TAG_MARK)) {
    const note = `${TAG_MARK}: DoorDash, Goldman Sachs,
// Walmart, TikTok, LinkedIn, Microsoft and Bloomberg. Each set is chosen
// against the SQL topics and data shape that company's dated sources report
// (src/data/company-interviews.js, docs/reads/company-research-2026-09-13.md),
// balanced Easy → Hard so a free visitor can start it: DoorDash on orders with
// window functions and month buckets; Goldman on dedup, latest record, running
// totals and salary tables; Walmart on retail joins, HAVING and top-N per
// category; TikTok on activation cohorts, day-level windows and ranking ties;
// LinkedIn on joins, HAVING, "has all of", self-joins and 30-day sign-up
// windows; Microsoft on joins, conditional aggregation and relational
// division; Bloomberg on time-bucketed financial aggregation and ranking.
// These are SQL Quest challenges matched to reported patterns, never a claim
// that the company asked them. Preserve on regeneration.
`;
    const at = src.indexOf('window.challengeCompanies');
    src = src.slice(0, at) + note + src.slice(at);
  }
  fs.writeFileSync(TAGS_FILE, src);
  return added;
}

// ── 2. the bank ────────────────────────────────────────────────────────────
export function loadBank() {
  const ctx = { window: {}, console: { log() {}, warn() {} } };
  vm.createContext(ctx);
  for (const f of ['src/data/challenges.js', 'src/data/sector-challenges.js', 'src/data/challenge-companies.js']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
  }
  const byId = new Map();
  for (const c of [...ctx.window.challengesData, ...(ctx.window.sectorChallengesData || [])]) byId.set(c.id, c);
  return { byId, tags: ctx.window.challengeCompanies };
}

const DIFF_RANK = { Easy: 0, Medium: 1, Hard: 2 };
const resolve = raw => SKILL_TO_RADAR[raw] || SKILL_TO_RADAR[mapTopicToSkill(raw || '')] || null;
const playableFree = c => c.difficulty !== 'Hard' || isFreePreview(c);

export function facts(bank, name) {
  const tagged = Object.keys(bank.tags)
    .filter(id => (bank.tags[id] || []).some(n => n.toLowerCase() === name.toLowerCase()))
    .map(id => bank.byId.get(Number(id))).filter(Boolean);
  const counts = {};
  for (const c of tagged) {
    for (const k of new Set([...(c.skills || []), c.category].filter(Boolean).map(resolve).filter(Boolean))) counts[k] = (counts[k] || 0) + 1;
  }
  const dist = Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || CANONICAL_SKILLS.indexOf(a[0]) - CANONICAL_SKILLS.indexOf(b[0]))
    .map(([skill, count]) => ({ skill, count, share: Math.round((100 * count) / tagged.length) }));
  const ordered = tagged.slice().sort((a, b) =>
    (DIFF_RANK[a.difficulty] * 2 + (a.difficulty === 'Hard' && !isFreePreview(a) ? 1 : 0))
    - (DIFF_RANK[b.difficulty] * 2 + (b.difficulty === 'Hard' && !isFreePreview(b) ? 1 : 0))
    || a.id - b.id);
  const by = d => tagged.filter(c => c.difficulty === d).length;
  return {
    n: tagged.length,
    free: tagged.filter(playableFree).length,
    previews: tagged.filter(c => c.difficulty === 'Hard' && isFreePreview(c)).length,
    bank: bankCountLabel(bank.byId.size),
    easy: by('Easy'), medium: by('Medium'), hard: by('Hard'), dist, ordered,
    // `company`: a signed company's first question comes from its authored set,
    // the same free three the app's company view opens (2026-12-04).
    // `archetypes`: the COMMITTED registry, never the default — in Node the
    // default leaves every flagged member dark, so the Stripe page named 174
    // while the app, flag on, frees 360 (#549 review).
    first: companyFirstQuestion({ order: SQL_ROADMAP_CHALLENGE_ORDER, scoped: tagged, setGateOn: COMPANY_SET_GATE_ON, company: name, archetypes: COMMITTED_ARCHETYPES }),
  };
}

// ── 3. shared pieces (also used to inject modules into the older pages) ────
export const SKILL_SUB = {
  'Querying Basics': 'SELECT, WHERE, ORDER BY, LIMIT, DISTINCT',
  'Aggregation & Grouping': 'COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING',
  'Joins': 'INNER and LEFT JOIN, self-joins, and the fan-out they cause',
  'Window Functions': 'ROW_NUMBER, RANK, LAG, LEAD and frames over PARTITION BY',
  'Subqueries & CTEs': 'WITH, derived tables, scalar and correlated subqueries, EXISTS',
  'Date Functions': 'truncation, extraction, date ranges and rolling windows',
  'Conditional Logic': 'CASE for row labels, buckets and conditional aggregation',
  'NULL Handling': 'IS NULL, COALESCE, NULLIF, and what COUNT skips',
  'String Functions': 'SUBSTR, INSTR, LIKE, TRIM and concatenation',
};
export const SKILL_PAGE = {
  'Joins': ['/challenges/joins/', 'JOIN practice'],
  'Window Functions': ['/challenges/window-functions/', 'Window function practice'],
  'Subqueries & CTEs': ['/challenges/cte/', 'CTE practice'],
  'Aggregation & Grouping': ['/challenges/aggregation/', 'GROUP BY exercises'],
  'Conditional Logic': ['/challenges/case-when/', 'CASE WHEN practice'],
  'Date Functions': ['/challenges/date-functions/', 'Date function practice'],
  'NULL Handling': ['/challenges/null-handling/', 'NULL handling practice'],
  'String Functions': ['/challenges/string-functions/', 'String function practice'],
  'Querying Basics': ['/sql-exercises/', 'SQL practice questions'],
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsq = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

// The SQL Interview Health Check door (2026-11-25, behind `healthCheck`).
// On, every readiness link on a company page carries `src=company-<slug>`, so
// the check's events say which company page sent the person (metric
// `readiness_funnel`, the company door). Off, today's link.
export const healthCheckHref = (slug, on = HEALTH_CHECK_ON) => (on
  ? `/sql-interview-readiness-test/?company=${slug}&amp;src=company-${slug}`
  : `/sql-interview-readiness-test/?company=${slug}`);
export const healthCheckLabel = (name, on = HEALTH_CHECK_ON) => (on
  ? `Check your ${name} SQL readiness — 10 minutes`
  : `Check my ${name} readiness`);
const readinessLede = on => (on
  ? 'The SQL Interview Health Check: free, ten questions, no signup. You get a readiness score weighted to the SQL this page covers, your Skillmap across joins, window functions, aggregation and the rest, and the weakest skill to practise first.'
  : 'Ten questions, no signup. You get a readiness score weighted to the SQL this page covers, your Skillmap across joins, window functions, aggregation and the rest, and the weakest skill to practise first.');

export function readinessBlock({ slug, name, src }, on = HEALTH_CHECK_ON) {
  return `<!-- company-readiness:start -->
<section id="readiness" style="border-top:1px solid rgba(255,255,255,.04);"><div class="sec" style="padding:56px 24px;text-align:center;">
  <p class="sl" style="color:#8b98ab;margin-bottom:10px;">Skillmap</p>
  <h2 class="fd" style="font-size:clamp(26px,3.2vw,38px);font-weight:800;color:#e2e8f0;margin-bottom:12px;">How ready are you for the ${esc(name)} SQL round?</h2>
  <p style="font-size:15px;color:#94a3b8;max-width:620px;margin:0 auto 26px;line-height:1.75;">${readinessLede(on)}</p>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
    <a href="${healthCheckHref(slug, on)}" class="btn bp" data-track="cta_readiness_${slug.replace(/-/g, '_')}">${esc(healthCheckLabel(name, on))}</a>
    <a href="/app/?company=${encodeURIComponent(name)}&amp;src=${src}&amp;goal=interview" class="btn bo" data-track="cta_start_set_${slug.replace(/-/g, '_')}">Start the ${esc(name)} set</a>
  </div>
</div></section>
<!-- company-readiness:end -->`;
}

let QSLUGS = null;
const qslug = id => {
  if (!QSLUGS) QSLUGS = questionSlugs(loadQuestionBank().bank);
  return QSLUGS.get(id);
};

// ── 3a. "Topic practice" — the tagged challenge list, headed and labelled ──
//
// docs/plans/company-sourced-vs-topical-2026-09-21.md, "What is left" item 1
// (founder's go 2026-09-29): the challenge list on every company page sits
// under its own heading, with one sentence saying what the set is. Three
// honest versions, decided by what the page actually holds:
//
//   signed archetype (Capital One, Revolut) — the app's `companySetSourced`
//     line plus the company-set gate's free three (M1, live 2026-09-26);
//   sourced, not signed (the template pages, Amazon, Meta) — the app's
//     `companySetMatched` line: the topics ARE what candidates report, and the
//     page cites the reports;
//   general (no dated source) — tagged by topic from the bank, not modelled
//     on the company's interview. The app's matched line says "topics
//     candidates report for {company}", which a page with no source cannot
//     say two paragraphs under a note that says no source exists.
//
// The first two come from src/utils/i18n.js so page and app cannot drift.
// How many of a signed set the company view frees, said as the gate decides
// it: the free ids of the AUTHORED set (companySetFreeIds), which are fewer
// than COMPANY_SET_FREE_COUNT only when fewer were written (review of #552,
// item 4). Without the set (`scoped` null) the count is the constant.
export function signedFreeCount(name, scoped, archetypes = COMMITTED_ARCHETYPES) {
  return Array.isArray(scoped) ? companySetFreeIds(scoped, name, archetypes).size : COMPANY_SET_FREE_COUNT;
}
export function firstFreePhrase(n) {
  return n === 1 ? 'the first one is free to try' : `the first ${n} are free to try`;
}

export function practiceSentence({ slug, name, bank, archetypes = COMMITTED_ARCHETYPES, scoped = null }) {
  if (archetypeForCompany(name, archetypes)) {
    return `${i18nT('practice', 'companySetSourced', { company: name })} In the app's ${name} set ${firstFreePhrase(signedFreeCount(name, scoped, archetypes))}.`;
  }
  if (SOURCED_SLUGS.has(slug)) return i18nT('practice', 'companySetMatched', { company: name });
  if (GENERAL_PAGE_NOTES[slug]) return GENERAL_PAGE_NOTES[slug].practice({ name, bank });
  return i18nT('practice', 'companySetGeneral', { company: name, bank });
}

export function topicPracticeBlock({ slug, name, dist, ordered = [], bank }) {
  const qs = ordered.filter(c => qslug(c.id))
    .map(c => `<a href="/questions/${qslug(c.id)}/" style="color:#c084fc;text-decoration:none;">${esc(c.title)}</a>`);
  const links = dist.filter(d => SKILL_PAGE[d.skill] && d.skill !== 'Querying Basics').slice(0, 5)
    .map(d => `<a href="${SKILL_PAGE[d.skill][0]}" style="color:#c084fc;text-decoration:none;font-weight:600;">${SKILL_PAGE[d.skill][1]}</a>`);
  return `<!-- company-topics:start -->
<section id="topic-practice" data-section="topic-practice" style="border-top:1px solid rgba(255,255,255,.04);"><div class="sec" style="padding:48px 24px;">
  <span class="sl">Topic practice</span>
  <h2 class="st fd">Every challenge in the ${esc(name)} set, by topic</h2>
  <p data-practice-kind="${signedSet(name) ? 'archetype' : SOURCED_SLUGS.has(slug) ? 'sourced' : 'general'}" style="font-size:15px;color:#94a3b8;margin:14px 0 22px;max-width:760px;line-height:1.75;">${esc(practiceSentence({ slug, name, bank, scoped: ordered }))}</p>
  <p data-dialect="note" style="font-size:13px;color:#8b98ab;margin:0 0 16px;max-width:760px;line-height:1.7;">${esc(DIALECT_SENTENCE)}</p>
  <p data-crosslink="topics" style="margin:0 0 16px;max-width:760px;padding:16px 20px;border:1px solid rgba(124,58,237,.25);border-radius:12px;background:rgba(124,58,237,.06);font-size:14px;line-height:1.8;color:#94a3b8;">Drill the skills the ${esc(name)} set leans on, one at a time: ${links.join(' · ')} — or browse every <a href="/sql-exercises/" style="color:#c084fc;text-decoration:none;font-weight:600;">SQL practice question</a>.</p>${qs.length ? `
  <p data-crosslink="questions" style="margin:0;max-width:760px;padding:0 20px;font-size:13px;line-height:1.9;color:#8b98ab;">Every question in the ${esc(name)} set, one page each with the schema and a hint: ${qs.join(' · ')}.</p>` : ''}
</div></section>
<!-- company-topics:end -->`;
}

/** Put the Topic practice section right after the page's challenge-card
 *  section (`#questions`; Meta's is `#meta-questions`), or, on a page with no
 *  such section, before the readiness block. Idempotent: the old strip (which
 *  sat before the related-companies strip) and any earlier copy are removed
 *  first, and exactly one blank line is kept on each side. */
export function withTopicPractice(html, opts) {
  let out = html.replace(/\n*<!-- company-topics:start -->[\s\S]*?<!-- company-topics:end -->\n*/, '\n\n');
  const q = out.search(/<section id="(?:[a-z]+-)?questions"/);
  let at;
  if (q >= 0) {
    at = out.indexOf('</section>', q);
    if (at < 0) return out;
    at += '</section>'.length;
  } else {
    at = out.indexOf('<!-- company-readiness:start -->');
    if (at < 0) at = out.indexOf('<section id="faq"');
    if (at < 0) return out;
  }
  const before = out.slice(0, at).replace(/\n+$/, '');
  const after = out.slice(at).replace(/^\n+/, '');
  return `${before}\n\n${topicPracticeBlock(opts)}\n\n${after}`;
}

// ── 3b. provenance, on every company page ──────────────────────────────────
//
// Founder's list item 9, 2026-09-14: "clearly distinguish general practice
// guidance from verified company information."
//
// tests/company-pages.test.js already stops an unsourced page from STATING a
// format — that was the 2026-09-07 incident. But silence is not a label: a
// reader landing on /anthropic-sql-interview/ sees topic cards and a question
// set under a company's name and has no way to tell that the emphasis is our
// editorial judgement, not a measured breakdown of their interview. Nine of
// the thirty pages carry dated sources; twenty-one do not, and until now both
// kinds looked identical.
//
// So every page says which kind it is, in its own words, above the first
// claim. Membership is SOURCED_SLUGS below — the test binds its own
// SOURCED_PAGES to it, so the two lists cannot drift.

/**
 * A general page that cites ONE dated report somewhere on it (its first
 * screen) cannot also say "we have no dated public source" (review of #682,
 * 2026-12-12). These entries replace the two generated general sentences —
 * the provenance note and the topic-practice line — for that page only; every
 * other general page keeps the shared wording. The page stays general (no
 * format section, `data-provenance="general"`). Tesla: T1 in
 * docs/reads/companies/tesla.md, one candidate report, too thin for a round.
 */
export const GENERAL_PAGE_NOTES = {
  tesla: {
    provenance: name => `we found one dated candidate report for a ${name} data role (cited in “Debug this query” above), and one report is too thin to describe how ${name} runs its SQL round, so this page does not state one — no duration, no platform, no stage list.`,
    practice: ({ name, bank }) => `These are SQL Quest challenges tagged by topic from the ${bank} bank, not modelled on ${name}'s interview — the one dated candidate report we found is too thin to describe it, so this is general practice on the kind of data ${name} works with.`,
  },
};

/** The pages that carry dated, citable sources for the company's own process. */
export const SOURCED_SLUGS = new Set([
  ...Object.keys(COMPANY_INTERVIEWS),
  ...Object.keys(SOURCED_FORMATS), // older pages given a sourced format section

  'capital-one', // dated Blind reports 2021-2025 + prep guides Aug 2025 - Feb 2026
  'revolut',     // interviewquery guide (27 reports, Q3 2026) + PracHub Feb 2026 and The Loop Apr 2026 accounts (re-read 2026-12-02)
]);

/**
 * True when an entry declares its company's own domain (`ownDomain`) and every
 * source it cites is a page on that domain. Such a page is built from the
 * company's own words, so it must not say "as candidates report it" or credit
 * "candidates and prep guides" (Monzo, C5 2026-12-07: four monzo.com posts,
 * no candidate report, and both sentences said otherwise). Computed from the
 * URLs, never asserted: add one off-domain source and the page goes back to
 * the candidate wording on the next build.
 */
export function firstPartyOnly(d) {
  if (!d || !d.ownDomain || !d.sources) return false;
  const keys = Object.keys(d.sources);
  if (!keys.length) return false;
  return keys.every(k => {
    const href = d.sources[k][1];
    if (!href) return false;
    let host;
    try { host = new URL(href).hostname.toLowerCase(); } catch { return false; }
    return host === d.ownDomain || host.endsWith(`.${d.ownDomain}`);
  });
}

export function provenanceBlock({ slug, name }) {
  const sourced = SOURCED_SLUGS.has(slug);
  // An entry whose company publishes part of its process says so in its own
  // `publishes` sentence instead of "does not publish" (Shopify, 2026-11-23).
  const entry = SOURCED_FORMATS[slug] || COMPANY_INTERVIEWS[slug] || {};
  const publishes = entry.publishes;
  const own = firstPartyOnly(entry);
  const opener = own
    ? `${esc(publishes || '')} Every specific about their process on this page comes from those posts`
    : publishes
    ? `${esc(publishes)} Every other specific about their process on this page is what candidates and prep guides described publicly`
    : `${esc(name)} does not publish its interview format, so every specific about their process on this page is what candidates and prep guides described publicly`;
  const caveat = own
    ? 'Formats change; read each one by its date.'
    : 'Formats change; treat them as reported, not official.';
  const body = sourced
    ? `<strong style="color:#e2e8f0;">What is sourced:</strong> ${opener} — each one carries its source and the date it showed. ${caveat} <strong style="color:#e2e8f0;">What is ours:</strong> the practice questions are SQL Quest challenges, picked because their SQL matches the patterns those sources report. They are not questions ${esc(name)} has asked.`
    : `<strong style="color:#e2e8f0;">What this page is:</strong> ${GENERAL_PAGE_NOTES[slug] ? esc(GENERAL_PAGE_NOTES[slug].provenance(name)) : `we have no dated public source for how ${esc(name)} runs its SQL round, so this page does not state one — no duration, no platform, no stage list.`} What follows is general SQL interview practice on the kind of data ${esc(name)} works with. <strong style="color:#e2e8f0;">What is ours:</strong> the questions are SQL Quest challenges and the topic emphasis is our editorial judgement, not a measured breakdown of ${esc(name)}'s interview. <a href="/sql-interview-prep/" style="color:#c084fc;text-decoration:none;font-weight:600;">Pages with dated sources</a> say so in this spot.`;
  return `<!-- company-provenance:start -->
<div data-provenance="${sourced ? 'sourced' : 'general'}" style="max-width:760px;margin:0 auto;padding:0 24px;">
  <p style="margin:0 0 8px;padding:14px 18px;border:1px solid rgba(124,58,237,.22);border-left:3px solid #7c3aed;border-radius:10px;background:rgba(124,58,237,.05);font-size:13.5px;line-height:1.8;color:#94a3b8;">${body}</p>
</div>
<!-- company-provenance:end -->`;
}

/** A sourced format section on an older page (founder's list item 9). */
export function withSourcedFormat(html, slug) {
  let out = html.replace(/<!-- company-format:start -->[\s\S]*?<!-- company-format:end -->\n?/, '');
  const d = SOURCED_FORMATS[slug];
  if (!d) return out;
  // Above the page's own claims about the SQL, below the provenance note.
  let at = out.indexOf('<section id="topics"');
  if (at < 0) at = out.indexOf('<section id="questions"');
  if (at < 0) return out;
  // `slug` lets an older page carry the case-round line too, when its entry
  // has `caseRound` (Stripe, 2026-12-03); an entry without one gets nothing.
  const block = `<!-- company-format:start -->\n${formatSection(d, { accessed: d.accessed || '14 Sep 2026', role: d.role, slug })}\n<!-- company-format:end -->\n`;
  return out.slice(0, at) + block + out.slice(at);
}

/** Put it above the first claim on the page: after the hero, before section two. */
export function withProvenance(html, { slug, name }) {
  // Strip the block AND the newlines around it, then put back exactly one
  // blank line: with `\n?` every run left one newline behind and each rerun
  // grew the page by a blank line (measured 2026-09-17: 44 added lines across
  // the 23 older pages per run at HEAD). The same fix is in injectModules.
  let out = html.replace(/<!-- company-provenance:start -->[\s\S]*?<!-- company-provenance:end -->\n*/, '');
  const hero = out.indexOf('<section class="hero"');
  if (hero < 0) return out;
  const next = out.indexOf('\n<section', hero + 1);
  if (next < 0) return out;
  return `${out.slice(0, next + 1).replace(/\n+$/, '\n')}${provenanceBlock({ slug, name })}\n\n${out.slice(next + 1)}`;
}

/**
 * The sourced format table. One renderer for the generated pages and for the
 * older pages that get a format section injected (founder's list item 9), so
 * a page cannot end up with a second, differently-worded version of the same
 * claim family.
 *
 * @param d     {name, format: [[label, text, [srcKeys]]], sources: {key: [label, url|null, date, 'direct'?]}, publishes?}
 *              `publishes` replaces "{name} does not publish the format." when
 *              the company publishes part of its process (a first-party row).
 *              A fourth element `'direct'` marks a source told to us rather
 *              than published (a candidate's email); the intro then says so.
 * @param opts  {accessed, role} — `role` narrows the heading when the sources
 *              only cover one job family.
 */
export function formatSection(d, { accessed, role = null, slug = null } = {}) {
  const srcKeys = Object.keys(d.sources);
  const cite = keys => keys.length
    ? keys.map(k => `<a href="#src-${k}" style="color:#8b98ab;text-decoration:none;font-size:12px;vertical-align:super;">[${srcKeys.indexOf(k) + 1}]</a>`).join('')
    : '<span style="color:#8b98ab;font-size:12px;"> (no reliable source)</span>';
  const rows = d.format.map(r => `      <tr><th scope="row" style="text-align:left;vertical-align:top;padding:14px 16px;color:#e2e8f0;font-weight:700;font-size:14px;white-space:nowrap;border-bottom:1px solid rgba(255,255,255,.06);">${esc(r[0])}</th><td style="padding:14px 16px;color:#94a3b8;font-size:14px;line-height:1.7;border-bottom:1px solid rgba(255,255,255,.06);">${esc(r[1])}${cite(r[2])}</td></tr>`).join('\n');
  const list = srcKeys.map((k, i) => {
    const [label, href, date] = d.sources[k];
    const text = `${esc(label)} (${esc(date)})`;
    return `<li id="src-${k}" style="margin:4px 0;">[${i + 1}] ${href ? `<a href="${href}" rel="nofollow noopener" target="_blank" style="color:#94a3b8;">${text}</a>` : text}</li>`;
  }).join('');
  const sentence = `Sources: ${srcKeys.map(k => `${d.sources[k][0]} (${d.sources[k][2]})`).join('; ')}.`;
  const direct = srcKeys.some(k => d.sources[k][3] === 'direct');
  const own = !direct && firstPartyOnly(d);
  // The table scrolls inside its own wrapper (inline, not a page .tbl rule):
  // this block is injected into hand-written pages that carry no .tbl CSS, and
  // its nowrap row headers ran /shopify-sql-interview/ 61 px past a 320 px
  // phone (A4, issue #308).
  // "(sourced)" in the heading itself: this section exists only on a page in
  // SOURCED_SLUGS, and the label says why (docs/plans/company-sourced-vs-topical-2026-09-21.md).
  return `<section id="format" data-section="format-sourced" style="border-top:1px solid rgba(255,255,255,.04);"><div class="sec">
  <span class="sl">How the interview runs (sourced)</span>
  <h2 class="st fd">The ${esc(d.name)} SQL interview, ${own ? `as ${esc(d.name)} describes it` : 'as candidates report it'}</h2>
  <p style="font-size:15px;color:#94a3b8;margin:14px 0 22px;max-width:760px;line-height:1.75;">${d.publishes ? esc(d.publishes) : `${esc(d.name)} does not publish the format.`} Each row is what ${own ? `${esc(d.name)} has` : d.publishes ? `${esc(d.name)}, candidates and prep guides have` : 'candidates and prep guides have'} described ${direct ? '— publicly, or to us directly —' : 'publicly,'} with its source; where sources disagree, the row says so.${direct ? ' A source marked as told to us is one candidate&#39;s account, by email; their name is withheld at their request.' : ''} ${own ? 'Formats change — read every specific by the date beside it.' : 'Formats change — treat every specific as reported, not official.'}${role ? ` The sources below describe ${esc(role)}; other teams at ${esc(d.name)} may run a different loop.` : ''}</p>
  <div class="tbl" style="overflow-x:auto;-webkit-overflow-scrolling:touch;"><table>
    <tbody>
${rows}
    </tbody>
  </table></div>
  <ol style="list-style:none;margin-top:18px;font-size:12px;color:#8b98ab;line-height:1.6;">${list}</ol>
  <p style="font-size:12px;color:#5b6577;margin-top:10px;">${esc(sentence)} Accessed ${esc(accessed)}.</p>${slug && d.caseRound ? `\n${caseRoundLine(d, slug)}` : ''}${slug && d.mock ? `\n${mockLine(d, slug)}` : ''}
</div></section>`;
}

/**
 * One line under the sourced format rows, only where the page's own dated
 * sources report a metrics or case round (2026-11-22, the Metrics & Case
 * Round mock, lanes C5/B3). `d.caseRound = { note, sources }`: `note` says
 * what the sources describe, `sources` are keys of `d.sources` and must be
 * cited. A page without `caseRound` gets nothing: never invent a round.
 * The link names Pro (tests/founder-review-2026-10-05.test.js, item 6).
 */
export const CASE_ROUND_LINE = 'Their loop reportedly includes a metrics/case round';

/** The case-round mock as the app ships it (src/data/mock-interviews.js). */
export function loadCaseRoundMock() {
  const ctx = { window: {}, console: { log() {}, warn() {} } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/data/mock-interviews.js'), 'utf8'), ctx);
  const mock = (ctx.window.mockInterviewsData || []).find(i => i.id === CASE_ROUND_MOCK_ID);
  if (!mock) throw new Error(`[company-pages] mock ${CASE_ROUND_MOCK_ID} not found in src/data/mock-interviews.js`);
  return mock;
}
let caseRoundMock;

/**
 * The free count in the link is the mock's own `freeQuestionCount`, through
 * `freePreviewLabel` (src/utils/case-round.js) — never a literal. `mock` is
 * a parameter so the test can render the line for another count.
 */
export function caseRoundLine(d, slug, mock) {
  if (!d || !d.caseRound) return '';
  const free = freePreviewLabel(mock || (caseRoundMock ||= loadCaseRoundMock()));
  if (!free) {
    throw new Error(`[company-pages] ${d.name}: the ${CASE_ROUND_MOCK_ID} mock has no free questions, so the line would offer what is not there`);
  }
  const srcKeys = Object.keys(d.sources);
  const keys = d.caseRound.sources || [];
  if (!keys.length || keys.some(k => !srcKeys.includes(k))) {
    throw new Error(`[company-pages] ${d.name}: caseRound must cite the page's own sources`);
  }
  const cite = keys.map(k => `<a href="#src-${k}" style="color:#8b98ab;text-decoration:none;font-size:12px;vertical-align:super;">[${srcKeys.indexOf(k) + 1}]</a>`).join('');
  return `<!-- case-round:start -->
  <p data-section="case-round" style="font-size:14px;color:#94a3b8;margin-top:18px;max-width:760px;line-height:1.75;padding:14px 18px;border:1px solid rgba(124,58,237,.22);border-left:3px solid #7c3aed;border-radius:10px;background:rgba(124,58,237,.05);">${esc(d.caseRound.note)}${cite} ${CASE_ROUND_LINE} &mdash; <a href="/app/?interview=${CASE_ROUND_MOCK_ID}&amp;src=${slug}" data-track="cta_case_round" style="color:#c084fc;">practise it here (${esc(free)})</a>.</p>
<!-- case-round:end -->`;
}

/**
 * The company's own Pro mock under the sourced rows (2026-12-04, Stripe).
 * `d.mock = { id, text, cta }`; the id must be a mock in the bank keyed to
 * this company, or the build fails — a link to a mock that is not there, or
 * is another company's, is a claim the page cannot keep.
 */
let bankMocks;
export function mockLine(d, slug, mocks) {
  if (!d || !d.mock) return '';
  const all = mocks || (bankMocks ||= (() => {
    const ctx = { window: {}, console: { log() {}, warn() {} } };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/data/mock-interviews.js'), 'utf8'), ctx);
    return ctx.window.mockInterviewsData || [];
  })());
  const m = all.find(x => x.id === d.mock.id);
  if (!m || m.company !== d.name) throw new Error(`[company-pages] ${d.name}: mock ${d.mock.id} is not a ${d.name} mock in src/data/mock-interviews.js`);
  return `<!-- company-mock:start -->
  <p data-section="company-mock" style="font-size:14px;color:#94a3b8;margin-top:14px;max-width:760px;line-height:1.75;padding:14px 18px;border:1px solid rgba(124,58,237,.22);border-left:3px solid #7c3aed;border-radius:10px;background:rgba(124,58,237,.05);">${esc(d.mock.text)} <a href="/app/?interview=${encodeURIComponent(m.id)}&amp;src=${slug}" data-track="cta_company_mock" style="color:#c084fc;font-weight:600;">${esc(d.mock.cta)} · Pro →</a></p>
<!-- company-mock:end -->`;
}

export function breadcrumbLd(slug, name) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'SQL Quest', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'SQL Interview Prep', item: `${SITE}/sql-interview-prep/` },
      { '@type': 'ListItem', position: 3, name: `${name} SQL Interview Questions`, item: `${SITE}/${slug}-sql-interview/` },
    ],
  };
}

// ── 4. the page ────────────────────────────────────────────────────────────
// What is free, said the way the gates decide it (2026-09-26, `freeQuota` +
// `companySetGate`): FREE_SOLVE_QUOTA challenge solves across the bank, and —
// only for a signed company set (archetypeForCompany) — the first
// COMPANY_SET_FREE_COUNT of that set in the company view. Never a count of
// "free challenges": under the quota there is none.
export function freeSetAnswer(d, f, archetypes = COMMITTED_ARCHETYPES) {
  const previews = f.previews ? ` or its ${f.previews} Hard preview${f.previews === 1 ? '' : 's'}` : '';
  const signed = !!archetypeForCompany(d.name, archetypes);
  const lead = signed
    ? `In the app's ${d.name} set ${firstFreePhrase(signedFreeCount(d.name, f.ordered, archetypes))}, and ${signedFreeCount(d.name, f.ordered, archetypes) === 1 ? 'it counts' : 'they count'} toward your ${FREE_SOLVE_QUOTA} free challenge solves.`
    : `Your first ${FREE_SOLVE_QUOTA} challenge solves are free, with no signup — pick them from this set's Easy and Medium challenges${previews}.`;
  return `${lead} Pro ($29/mo or $99/yr) opens all ${f.n}, and the rest of the ${f.bank} bank. Everything runs in the browser, and the readiness check on this page needs no account.`;
}

function faqFor(key, d, f) {
  const src = Object.values(d.sources);
  const newest = src.map(s => s[2]).filter(x => /20\d\d/.test(x)).map(x => Number(x.match(/20\d\d/)[0])).sort().pop();
  const top = f.dist.slice(0, 4).map(x => `${x.skill} (${x.count})`).join(', ');
  return [
    [`How does the ${d.name} SQL interview work?`, `${d.publishes ? `${d.publishes} Every fact on this page carries its public source and the date beside it.` : `${d.name} does not publish the format, so everything on this page is what candidates and prep guides have described publicly, with the source and date beside each fact.`} In short: ${d.format.map(r => r[1]).join(' ')} Sources are dated up to ${newest}; formats change, so ${firstPartyOnly(d) ? 'read every specific by the date beside it' : 'treat every specific as reported, not official'}.`],
    [`What SQL topics come up in ${d.name} interviews?`, `${d.topicsLabel || 'Reported most often'}: ${d.reportedTopics.slice(0, 5).join('; ')}. ${d.difficulty}`],
    [`Are these the real ${d.name} interview questions?`, `No. The question shapes on this page are paraphrased from the public sources cited beside them, and the practice set is ${f.n} SQL Quest challenges chosen because their SQL matches those reported patterns — not questions ${d.name} has asked. By skill, the set leans on ${top}.`],
    [`Is the ${d.name} practice set free?`, freeSetAnswer(d, f)],
  ];
}

export function renderPage(key, d, f, { healthCheck = HEALTH_CHECK_ON } = {}) {
  const slug = `${key}-sql-interview`;
  const url = `${SITE}/${slug}/`;
  const title = `${d.title} | SQLQuest.app`;
  const faqs = faqFor(key, d, f);
  const srcKeys = Object.keys(d.sources);
  const cite = keys => keys.length
    ? keys.map(k => `<a href="#src-${k}" style="color:#8b98ab;text-decoration:none;font-size:12px;vertical-align:super;">[${srcKeys.indexOf(k) + 1}]</a>`).join('')
    : '<span style="color:#8b98ab;font-size:12px;"> (no reliable source)</span>';
  const shapes = d.shapes.map(s => `      <li style="margin:0 0 12px;line-height:1.7;">${esc(s[0])}${cite([s[1]])}</li>`).join('\n');
  // `topicsLabel` (2026-11-23): an entry whose topics carry no counts, or come
  // from practice guides rather than reports, names what the list is and drops
  // the rank numbers — "Reported most often, in order" is a frequency claim.
  const reported = d.reportedTopics.map((t, i) => `<li style="margin:0 0 8px;">${d.topicsLabel ? '' : `<span class="fm" style="color:#8b98ab;margin-right:8px;">${i + 1}</span>`}${esc(t)}</li>`).join('');
  const topicsJs = f.dist.map((x, i) => `  ['${x.share}%','${jsq(x.skill)}','${x.count} of the ${f.n} · ${jsq(SKILL_SUB[x.skill] || '')}','${['#c084fc', '#a78bfa', '#7c3aed', '#c084fc'][i % 4]}']`).join(',\n');
  const fq = f.ordered.slice(0, 6);
  const fqJs = fq.map(c => `  {id:${c.id},q:'${jsq(c.title)}',d:'${c.difficulty}',free:${playableFree(c)},t:[${(c.skills || []).slice(0, 3).map(t => `'${jsq(t)}'`).join(',')}]}`).join(',\n');
  const faqJs = faqs.map(([q, a]) => `  ['${jsq(q)}','${jsq(a)}']`).join(',\n');

  const ld = [
    breadcrumbLd(key, d.name),
    {
      '@context': 'https://schema.org', '@type': 'LearningResource',
      name: `${d.name} SQL Interview Questions`,
      description: d.description,
      url, inLanguage: 'en', isAccessibleForFree: true,
      learningResourceType: 'Practice problems',
      educationalLevel: 'Intermediate',
      teaches: f.dist.map(x => x.skill),
      provider: { '@type': 'Organization', name: 'SQL Quest', url: `${SITE}/` },
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ].map(o => `  <script type="application/ld+json">\n  ${JSON.stringify(o, null, 2).replace(/\n/g, '\n  ')}\n  </script>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <!-- GENERATED by scripts/build-company-pages.mjs from src/data/company-interviews.js — edit the data, not this file. -->
  <script src="/ref-track.js"></script>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(d.description)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="SQLQuest.app">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(d.description)}">
  <meta property="og:image" content="${SITE}/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(d.description)}">
  <meta name="twitter:image" content="${SITE}/og-image.png">
  <script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
  <script defer src="/_vercel/insights/script.js"></script>
${ld}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800&family=Space+Grotesk:wght@400;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
  <style>
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}html{scroll-padding-top:80px}@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}body{background:#06060f;color:#e2e8f0;font-family:'DM Sans',sans-serif;overflow-x:hidden}
    .fd{font-family:'Space Grotesk',sans-serif}.fm{font-family:'JetBrains Mono',monospace}
    .nav{position:fixed;top:0;left:0;right:0;z-index:100;background:rgba(6,6,15,.92);backdrop-filter:blur(20px);border-bottom:1px solid rgba(255,255,255,.06)}.ni{max-width:1200px;margin:0 auto;padding:14px 24px;display:flex;align-items:center;justify-content:space-between}.nl{display:flex;align-items:center;gap:22px}.nl a:not(.btn):not(.bp){color:#94a3b8;text-decoration:none;font-size:14px;font-weight:500}.nl a:not(.btn):not(.bp):hover{color:#e2e8f0}
    .btn{display:inline-flex;align-items:center;gap:8px;border-radius:12px;font-weight:700;cursor:pointer;text-decoration:none;border:none;transition:transform .15s ease-out}.bp{padding:13px 28px;font-size:15px;background:#FFE34D;color:#0E0F13}.bp:hover{transform:translateY(-1px)}.bo{padding:12px 24px;font-size:14px;background:transparent;color:#c084fc;border:1px solid rgba(124,58,237,.4)}
    .sec{max-width:1100px;margin:0 auto;padding:56px 24px}.sl{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#8b98ab}.st{font-size:clamp(26px,3.2vw,40px);font-weight:800;margin-top:10px;line-height:1.15}
    .qg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:14px}.qc{background:rgba(10,10,25,.5);border:1px solid rgba(255,255,255,.06);border-radius:14px;padding:18px}.qc:hover{border-color:rgba(192,132,252,.35)}
    .db{font-size:12px;font-weight:700;padding:3px 10px;border-radius:100px}.dh{background:rgba(192,132,252,.14);color:#c084fc}.dm{background:rgba(255,227,77,.12);color:#FFE34D}.de{background:rgba(34,197,94,.15);color:#22c55e}.dp{background:rgba(255,255,255,.08);color:#94a3b8}.tt{font-size:12px;padding:3px 10px;border-radius:100px;background:rgba(124,58,237,.1);color:#a78bfa;font-weight:600}
    .tg{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}.tc{background:rgba(10,10,25,.6);border:1px solid rgba(255,255,255,.06);border-radius:14px;padding:20px 18px}
    .tbl{overflow-x:auto;border:1px solid rgba(255,255,255,.08);border-radius:14px;background:rgba(10,10,25,.55)}.tbl table{width:100%;border-collapse:collapse;min-width:560px}
    .fi{border-bottom:1px solid rgba(255,255,255,.06);padding:18px 0;cursor:pointer}.fh{display:flex;justify-content:space-between;align-items:center}.ftg{color:#c084fc;font-size:22px;flex-shrink:0}.fa{max-height:0;overflow:hidden;transition:max-height .3s ease}.fi.o .fa{max-height:600px}
    .qc.qa{display:block;text-decoration:none}
    .ft{border-top:1px solid rgba(255,255,255,.06);padding:40px 24px;text-align:center}.flk{margin-top:16px;display:flex;justify-content:center;gap:22px;flex-wrap:wrap}.flk a{color:#8b98ab;text-decoration:none;font-size:13px}
    @media(max-width:768px){.nl a:not(.btn){display:none}}
  </style>
</head>
<body>

<nav class="nav" id="nav"><div class="ni">
  <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit;"><div style="width:34px;height:34px;border-radius:10px;background:#7c3aed;display:flex;align-items:center;justify-content:center;color:#fff;"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg></div><span class="fd" style="font-size:19px;font-weight:800;">SQL Quest</span></a>
  <div class="nl"><a href="#format">Format</a><a href="#topics">Topics</a><a href="#questions">Questions</a><a href="#faq">FAQ</a><a href="${healthCheckHref(key, healthCheck)}" class="btn bp" style="font-size:13px;padding:9px 18px;">Check readiness</a></div>
</div></nav>

<section class="hero"><div class="sec" style="padding-top:128px;padding-bottom:40px;">
  <p style="font-size:13px;color:#8b98ab;margin-bottom:14px;"><a href="/" style="color:#8b98ab;text-decoration:none;">SQL Quest</a> › <a href="/sql-interview-prep/" style="color:#8b98ab;text-decoration:none;">SQL Interview Prep</a> › ${esc(d.name)}</p>
  <h1 class="fd" style="font-size:clamp(36px,5vw,58px);font-weight:800;line-height:1.08;margin-bottom:18px;">${esc(d.name)} SQL Interview <span style="color:#FFE34D;">Questions</span></h1>
  <p style="font-size:18px;line-height:1.75;color:#94a3b8;max-width:720px;margin-bottom:28px;">${esc(d.hero)}</p>
  <div style="display:flex;gap:12px;flex-wrap:wrap;">
    <a href="${heroHref(`/app/?company=${encodeURIComponent(d.name)}&amp;src=${slug}&amp;goal=interview`, pageFirstQuestion(key, f, d), f.first)}" class="btn bp" data-track="cta_hero_primary">${heroCtaLabel(d.name, pageFirstQuestion(key, f, d))}</a>
    <a href="${healthCheckHref(key, healthCheck)}" class="btn bo" data-track="cta_hero_readiness">Check my readiness</a>
  </div>
  <p style="font-size:13px;color:#8b98ab;margin-top:18px;">${f.n} practice challenges · ${f.easy} Easy / ${f.medium} Medium / ${f.hard} Hard · your first ${FREE_SOLVE_QUOTA} solves free · runs in the browser</p>
</div></section>

${formatSection(d, { accessed: d.accessed || '13 Sep 2026', slug })}

<section id="topics" style="border-top:1px solid rgba(255,255,255,.04);"><div class="sec">
  <span class="sl">The SQL that comes up</span>
  <h2 class="st fd">What ${esc(d.name)} SQL questions test</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:28px;margin-top:22px;">
    <div>
      <p style="font-size:14px;color:#e2e8f0;font-weight:700;margin-bottom:12px;">${esc(d.topicsLabel || 'Reported most often, in order')}</p>
      <ul style="list-style:none;font-size:15px;color:#94a3b8;line-height:1.6;">${reported}</ul>
      <p style="font-size:14px;color:#94a3b8;margin-top:16px;line-height:1.7;"><strong style="color:#e2e8f0;">Difficulty:</strong> ${esc(d.difficulty)} The data is ${esc(d.dataShape)}.</p>
    </div>
    <div>
      <p style="font-size:14px;color:#e2e8f0;font-weight:700;margin-bottom:12px;">Our ${esc(d.name)} practice set, by skill</p>
      <p style="font-size:13px;color:#8b98ab;line-height:1.6;margin-bottom:12px;">The ${f.n} SQL Quest challenges tagged ${esc(d.name)}, resolved onto the nine Skillmap skills. A challenge exercises several skills, so shares do not sum to 100%. This is the composition of the practice set on this page, not a measurement of ${esc(d.name)}&rsquo;s interview.</p>
      <div class="tg" id="topic-cards"></div>
    </div>
  </div>
</div></section>

<section id="questions" style="border-top:1px solid rgba(255,255,255,.04);"><div class="sec">
  <span class="sl">Sample questions</span>
  <h2 class="st fd">${esc(d.name)} SQL question shapes, and where to practise them</h2>
  <p style="font-size:14px;color:#e2e8f0;font-weight:700;margin:22px 0 12px;">Shapes candidates and guides report (paraphrased)</p>
  <ul style="font-size:15px;color:#94a3b8;padding-left:20px;max-width:820px;">
${shapes}
  </ul>
  <p style="font-size:14px;color:#e2e8f0;font-weight:700;margin:26px 0 12px;">Practise now — SQL Quest challenges matched to those patterns</p>
  <p style="font-size:13px;color:#8b98ab;margin-bottom:14px;max-width:760px;line-height:1.6;">Our challenges, chosen because their SQL matches the shapes above; not questions ${esc(d.name)} has asked. Each card opens the challenge in the browser — no signup; a card marked Free can be one of your ${FREE_SOLVE_QUOTA} free challenge solves.</p>
  <div class="qg" id="question-cards"></div>
  <div style="margin-top:22px;"><a href="/app/?company=${encodeURIComponent(d.name)}&amp;src=${slug}&amp;goal=interview" class="btn bo" data-track="cta_questions_all">Open all ${f.n} ${esc(d.name)} practice challenges →</a></div>
</div></section>

${topicPracticeBlock({ slug: key, name: d.name, dist: f.dist, ordered: f.ordered, bank: f.bank })}

${readinessBlock({ slug: key, name: d.name, src: slug }, healthCheck)}

<section id="faq" style="border-top:1px solid rgba(255,255,255,.04);"><div class="sec" style="max-width:760px;" id="faqc">
  <h2 class="fd" style="font-size:30px;font-weight:800;text-align:center;margin-bottom:28px;">Frequently asked</h2>
</div></section>

<section class="cs"><div class="sec" style="text-align:center;padding:64px 24px;border-top:1px solid rgba(255,255,255,.04);">
  <h2 class="fd" style="font-size:clamp(28px,4vw,44px);font-weight:800;line-height:1.15;margin-bottom:14px;">Ready for the ${esc(d.name)} SQL round?</h2>
  <p style="font-size:16px;color:#94a3b8;max-width:560px;margin:0 auto 26px;">No signup, no card. Your first ${FREE_SOLVE_QUOTA} challenge solves are free; the Skillmap shows what to fix before the interview.</p>
  <a href="/app/?company=${encodeURIComponent(d.name)}&amp;src=${slug}&amp;goal=interview" class="btn bp" data-track="cta_closing">Start the ${esc(d.name)} set — free</a>
</div></section>

<footer class="ft"><p class="fd" style="font-size:16px;font-weight:800;">SQL Quest</p><p style="font-size:13px;color:#7f8da1;margin-top:6px;">Personalized SQL interview practice.</p>
<div class="flk"><a href="/sql-interview-prep/">SQL Interview Prep</a><a href="/sql-exercises/">SQL Practice Questions</a><a href="/sql-interview-readiness-test/">Readiness Test</a><a href="/best-sql-practice-sites/">Best SQL Practice Sites</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/refund/">Refund Policy</a></div><p style="font-size:12px;color:#79879b;margin-top:20px;">© 2026 SQL Quest</p></footer>

<script>
// GENERATED FROM THE BANK — do not hand-edit. Bound by tests/company-pages.test.js.
const TOPICS=[
${topicsJs}
];
document.getElementById('topic-cards').innerHTML=TOPICS.map(t=>\`<div class="tc"><p class="fd" style="font-size:28px;font-weight:800;color:\${t[3]}">\${t[0]}</p><p style="font-size:13px;font-weight:700;color:#e2e8f0;margin-top:4px">\${t[1]}</p><p style="font-size:12px;color:#8b98ab;margin-top:6px;line-height:1.5">\${t[2]}</p></div>\`).join('');

// GENERATED FROM THE BANK — real SQL Quest challenges tagged ${d.name}, Easy → Hard.
const FQ=[
${fqJs}
];
document.getElementById('question-cards').innerHTML=FQ.map(f=>\`<a class="qc qa" href="/app/?src=${slug}&challenge=\${f.id}"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:8px"><span style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#8b98ab">SQL Quest challenge #\${f.id}</span><span style="display:flex;gap:6px"><span class="db \${f.d==='Hard'?'dh':f.d==='Easy'?'de':'dm'}">\${f.d}</span><span class="db \${f.free?'de':'dp'}">\${f.free?'Free':'Pro'}</span></span></div><p style="font-size:15px;font-weight:700;color:#e2e8f0;line-height:1.5;margin-bottom:10px">\${f.q}</p><div style="display:flex;gap:6px;flex-wrap:wrap">\${f.t.map(t=>\`<span class="tt">\${t}</span>\`).join('')}</div></a>\`).join('');

// GENERATED — mirrors the FAQPage JSON-LD in <head> exactly.
const FAQS=[
${faqJs}
];
const faqc=document.getElementById('faqc');
FAQS.forEach(f=>{const d=document.createElement('div');d.className='fi';d.innerHTML=\`<div class="fh"><p style="font-size:16px;font-weight:700;color:#e2e8f0;padding-right:16px">\${f[0]}</p><span class="ftg">+</span></div><div class="fa"><p style="font-size:14px;line-height:1.8;color:#94a3b8;padding-top:12px">\${f[1]}</p></div>\`;d.addEventListener('click',()=>d.classList.toggle('o'));faqc.appendChild(d);});
</script>
</body>
</html>
`;
}

// The hero button's words (M-02). Escaped here, once, for every caller.
// `first` is the page's ONE first question (pageFirstQuestion: the first
// screen's "Start with" on a page that has one, else the banner's pick).
export function heroCtaLabel(name, first) {
  if (HERO_NAMES_FIRST_QUESTION && first) return esc(companyHeroCtaText(name, first));
  return `Start the ${esc(name)} set — free`;
}

// The hero button's link (2026-12-12, one first question per page). A
// `?company=` link lands on the company banner, which opens the banner's
// pick (`f.first`). When the page's first question is that pick, the link is
// left exactly as it was, so the arrival still counts in the banner claim and
// in `company_direct_v1`. When it is not (a first screen whose "Start with"
// was chosen per dossier), the link adds `challenge=<id>` right after the
// company, so the button opens the question it names. Idempotent: an old
// `challenge=` is taken out first. `src`, `goal` and the tracking never move.
export function heroHref(href, first, bannerFirst) {
  const base = href.replace(/&amp;challenge=\d+/g, '');
  // HERO_NAMES_FIRST_QUESTION off (the M-02 revert): the words go back, so
  // the link goes back to the plain company link too.
  if (!HERO_NAMES_FIRST_QUESTION || !first || (bannerFirst && first.id === bannerFirst.id)) return base;
  return base.replace(/^(\/app\/\?company=[^&"]*)/, `$1&amp;challenge=${first.id}`);
}

// The older pages' hero button: the first `btn bp` link into the app inside
// <section class="hero">. Its href is kept as it is (the page's arrival
// source must not move under the 12-18 banner read) unless the page's first
// question is not the banner's pick (heroHref); it gains the template's
// `cta_hero_primary` tracking and the words that name question 1. Pages whose
// hero button is not a plain company link (Capital One's opens challenge 275
// directly) are left alone. Idempotent.
const HERO_CTA_RE = /<a href="(\/app\/\?company=[^"]*)" class="btn bp"(?: data-track="cta_hero_primary")?>([^<]*)<\/a>/;
export function withHeroCta(html, { name, first, bannerFirst = first, original = null }) {
  const at = html.indexOf('<section class="hero"');
  if (at < 0) return html;
  const end = html.indexOf('</section>', at);
  const hero = html.slice(at, end);
  const m = hero.match(HERO_CTA_RE);
  if (!m) return html;
  const words = HERO_NAMES_FIRST_QUESTION && first ? heroCtaLabel(name, first) : (original ?? m[2]);
  const href = heroHref(m[1], first, bannerFirst);
  const next = hero.replace(HERO_CTA_RE, `<a href="${href}" class="btn bp" data-track="cta_hero_primary">${words}</a>`);
  return html.slice(0, at) + next + html.slice(end);
}

// ── 4b. the "only Capital One has sources" sentence, retired (2026-11-23) ──
//
// The older pages' FAQ ("Does this page know what SQL questions X asks?") and
// their general-guidance card ended on "The one page on this site that does
// carry dated public sources for a company's screen is the Capital One page."
// True in September; by November sixteen pages carried a sourced section, so
// it was false on every page that said it (R1 dossiers tesla.md, apple.md).
// The sentence was hand-copied into each page, so it is rewritten here, in
// one place, on every run — and tests/company-pages.test.js fails on the old
// wording anywhere under src/ or public/. The new wording is the one #209
// gave Google and Databricks. A general page must not name the "How the
// interview runs (sourced)" heading (tests/company-sections.test.js).
export const STALE_SOURCES_POINTER = [
  // FAQ, JSON-LD copy and the visible array's single-quoted copy
  ["The one page on this site that does carry dated public sources for a company's screen is the Capital One page.",
    "Pages that do carry dated public sources for a company's screen, such as the Capital One page, list them on the page with their dates."],
  ["The one page on this site that does carry dated public sources for a company\\'s screen is the Capital One page.",
    "Pages that do carry dated public sources for a company\\'s screen, such as the Capital One page, list them on the page with their dates."],
  // the general-guidance card
  [/The one page on this site with dated public sources for a company’s screen is the (<a href="\/capital-one-sql-interview\/"[^>]*>Capital One CodeSignal page<\/a>)\./g,
    'Pages that do have dated public sources for a company’s screen, such as the $1, list them.'],
];
export function withCurrentSourcesPointer(html) {
  let out = html;
  for (const [from, to] of STALE_SOURCES_POINTER) out = typeof from === 'string' ? out.split(from).join(to) : out.replace(from, to);
  return out;
}

// ── 4c. a hand-written page's "practice challenges free?" FAQ, by the flag ──
//
// The older pages keep their own FAQ, but one answer depends on whether the
// company is a signed set under `companySetGate` (2026-12-04, the Stripe flip
// review): flag on, the company view frees the authored set's first three and
// walls the rest; flag off, the general 10-solve quota is the whole story.
// Written here from the committed flags so that "flag false + `npm run build`"
// is a rollback. Only the pages listed; the answer's tail (from "Every
// challenge runs …") stays the page's own. JSON-LD and the visible array.
export const FREE_FAQ_PAGES = { stripe: { mockNoun: 'the timed practice screen' } };

export function freeFaqAnswer(name, f, { mockNoun, archetypes = COMMITTED_ARCHETYPES, gateOn = COMPANY_SET_GATE_ON } = {}) {
  const signed = gateOn && !!archetypeForCompany(name, archetypes);
  if (signed) {
    const authored = companyAuthoredSet(f.ordered, name, archetypes).length;
    const free = signedFreeCount(name, f.ordered, archetypes);
    return `In the ${name} set in the app, the first ${free} of the ${authored} written for its reported screen are free to try, with no signup — they count toward your ${FREE_SOLVE_QUOTA} free challenge solves. Pro ($29/mo or $99/yr) opens all ${f.n}, ${mockNoun} and the rest of the ${f.bank} bank.`;
  }
  const previews = f.previews ? ` or its ${f.previews} Hard preview${f.previews === 1 ? '' : 's'}` : '';
  return `Your first ${FREE_SOLVE_QUOTA} challenge solves are free, with no signup — pick them from the Easy and Medium challenges in this set${previews}. Pro ($29/mo or $99/yr) opens all ${f.n}, and the rest of the ${f.bank} bank.`;
}

const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The page with its free-set FAQ answer as the committed flags say; unchanged for an unlisted page. */
export function withFreeFaq(html, key, name, f, opts = {}) {
  const cfg = FREE_FAQ_PAGES[key];
  if (!cfg) return html;
  const answer = freeFaqAnswer(name, f, { ...cfg, ...opts });
  const q = reEsc(`Are the ${name} practice challenges free?`);
  const tail = ' Every challenge runs in the browser';
  const json = new RegExp(`("name": "${q}",\\s*"acceptedAnswer": \\{\\s*"@type": "Answer",\\s*"text": ")[^"]*?(${tail})`);
  const arr = new RegExp(`(\\['${q}',')(?:[^'\\\\]|\\\\.)*?(${tail})`);
  if (!json.test(html) || !arr.test(html)) throw new Error(`[company-pages] ${key}: the free-set FAQ answer is not where withFreeFaq looks`);
  return html.replace(json, (_, a, b) => a + answer.replace(/"/g, '\\"') + b).replace(arr, (_, a, b) => a + jsq(answer) + b);
}

// ── 5. shared modules for the pages that predate the template ─────────────
// The 23 older company pages keep their copy (several rank and convert); they
// get the template's readiness/Skillmap block after their question cards and
// the topic-links strip before the related-companies strip. Idempotent.
/** One older page's html after the shared modules, or the same html when it
 *  has no FAQ section to anchor on (then the file is not written). */
export function olderPage(raw, key, bank) {
  // The first-screen block (if any) comes off first and goes back on last
  // (pageOutputs), so withProvenance's "next section after the hero" never
  // lands inside it.
  let html = raw.replace(FIRST_SCREEN_RE, '');
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const name = ((title.match(/^(.+?)\s+SQL\b/) || [])[1] || key).trim();
  const fx = facts(bank, name);
  html = html.replace(/<!-- company-readiness:start -->[\s\S]*?<!-- company-readiness:end -->\n*/, '');
  const faqAnchor = html.indexOf('<section id="faq"');
  if (faqAnchor < 0) return raw;
  html = html.slice(0, faqAnchor).replace(/\n+$/, '\n\n') + readinessBlock({ slug: key, name, src: `${key}-sql-interview` }) + '\n\n' + html.slice(faqAnchor);
  html = withTopicPractice(html, { slug: key, name, dist: fx.dist, ordered: fx.ordered, bank: fx.bank });
  html = withSourcedFormat(html, key);
  html = withProvenance(html, { slug: key, name });
  html = withHeroCta(html, { name, first: pageFirstQuestion(key, fx, pageData(key) || { name }), bannerFirst: fx.first });
  html = withFreeFaq(html, key, name, fx);
  html = withCurrentSourcesPointer(html);
  return html;
}

/** The older company pages the run touches (not generated, not skipped). */
export const olderPageKeys = () => fs.readdirSync(path.join(ROOT, 'src'))
  .filter(x => /-sql-interview\.html$/.test(x))
  .map(f => f.replace(/-sql-interview\.html$/, ''))
  .filter(key => !COMPANY_INTERVIEWS[key] && !SKIP_UNTIL_READ.has(key));

/** One generated page as the run writes it: the template, the committed
 *  related-companies strip kept (build-company-crosslinks.mjs owns it), then
 *  the provenance note. The first screen is added by pageOutputs. */
export function generatedPage(key, d, f, old) {
  let html = renderPage(key, d, f);
  if (old != null) {
    const m = old.match(/<!-- related-companies:start -->[\s\S]*?<!-- related-companies:end -->\n?/);
    if (m) html = html.replace('<section class="cs"', `${m[0]}<section class="cs"`);
  }
  return withProvenance(html, { slug: key, name: d.name });
}

/**
 * Every company page this generator owns, as the run would write it, in
 * memory: Map<key, { file, before, after }>. The first-screen block goes on
 * last, from FIRST_SCREENS only — a hand-written block is stripped
 * (olderPage) and comes back only if the map has an entry for that page.
 * tests/company-template.test.js asserts after === before for every page.
 */
export function pageOutputs(bank = loadBank()) {
  const out = new Map();
  for (const [key, d] of Object.entries(COMPANY_INTERVIEWS)) {
    const file = path.join(ROOT, 'src', `${key}-sql-interview.html`);
    const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    const f = facts(bank, d.name);
    out.set(key, { file, before, after: withFirstScreen(generatedPage(key, d, f, before), key, f) });
  }
  for (const key of olderPageKeys()) {
    const file = path.join(ROOT, 'src', `${key}-sql-interview.html`);
    const before = fs.readFileSync(file, 'utf8');
    let after = olderPage(before, key, bank);
    const d = pageData(key);
    if (FIRST_SCREENS[key] && d) after = withFirstScreen(after, key, facts(bank, d.name));
    // The payments-practice block (company-followups.mjs) goes on last, before the FAQ.
    const fu = FOLLOWUPS[key];
    after = withFollowups(after, key, bank.byId, fu ? new Set(facts(bank, fu.name).ordered.map(c => c.id)) : undefined);
    out.set(key, { file, before, after });
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const added = mergeTags();
  console.log(`[company-pages] ${added} new tags merged`);
  const bank = loadBank();
  for (const d of Object.values(COMPANY_INTERVIEWS)) {
    const f = facts(bank, d.name);
    console.log(`[company-pages] ${d.name}: ${f.n} tagged (E${f.easy}/M${f.medium}/H${f.hard}, ${f.previews} Hard previews)`);
  }
  let written = 0;
  for (const [key, { file, before, after }] of pageOutputs(bank)) {
    if (after === before) continue;
    fs.writeFileSync(file, after);
    written++;
    console.log(`[company-pages] wrote ${key}`);
  }
  console.log(`[company-pages] ${written} page(s) changed; first screens: ${Object.keys(FIRST_SCREENS).join(', ')}`);
}
