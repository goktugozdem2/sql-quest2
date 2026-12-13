#!/usr/bin/env node
/**
 * Indexable question pages — /questions/<slug>/ and the /questions/ hub.
 * Founder's SEO plan, 2026-09-13, P1.8 ("turn the challenge bank into
 * indexable question pages") and P1.9 (internal linking as a knowledge graph).
 *
 * One page per challenge in the bank: the problem, the schema of the tables
 * it uses (columns and three sample rows), difficulty, the companies whose
 * practice sets include it, the concepts it exercises (linked to the topic
 * pages), the hint (free challenges only — Pro hints stay in the app), an
 * "open it in the browser editor" link straight into the app, related
 * questions on the same skill, and the readiness test. The reference solution
 * is never published here: it is what the app shows after a solve.
 *
 * Written at build time into public/questions/ (generated output, like
 * public/weekly/), with the sitemap's question block rewritten between
 * markers. Slugs come from scripts/question-slugs.mjs so the company pages and
 * topic pages can link the same URLs.
 *
 * Run: node scripts/build-question-pages.mjs   (part of `npm run build`)
 */

import { SQL_PATTERNS, PATTERNS_FOR_CHALLENGE } from '../src/data/sql-patterns.js';
import { ROLLUP_PRACTICE, ROLLUP_SLUG } from '../src/data/sql-rollup.js';
import { JQ_CHALLENGES, JQ_SLUG } from '../src/data/sql-join-questions.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { questionSlugs, loadQuestionBank, isQuestionPageItem } from './question-slugs.mjs';
import { SKILL_PAGE } from './build-company-pages.mjs';
import { publishProblems, loadContext as loadSolutionContext, displayedSql } from './build-exercise-solutions.mjs';
import { SKILL_TO_RADAR, mapTopicToSkill, CANONICAL_SKILLS } from '../src/utils/skill-calc.js';
import { isFreePreview } from '../src/utils/challenge-order.js';
import { challengeTableData } from '../src/utils/challenge-datasets.js';
import { bankCountLabel, FREE_SOLVE_QUOTA } from '../src/utils/display-count.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUB = path.join(ROOT, 'public');
const SITE = 'https://sqlquest.app';

const resolve = raw => SKILL_TO_RADAR[raw] || SKILL_TO_RADAR[mapTopicToSkill(raw || '')] || null;
const canon = c => [...new Set([...(c.skills || []), c.category].filter(Boolean).map(resolve).filter(Boolean))];
const playableFree = c => c.difficulty !== 'Hard' || isFreePreview(c);
const RANK = { Easy: 0, Medium: 1, Hard: 2 };
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// The bank writes emphasis as **bold** and `code`.
const md = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
const paras = s => String(s || '').split(/\n\s*\n/).map(p => `<p>${md(p.trim()).replace(/\n/g, '<br>')}</p>`).join('\n');
const plain = s => String(s || '').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
// Some on-ramp hints are the whole query. Those stay in the app: a page that
// hands over the answer is a page nobody needs to leave.
const squashWs = s => String(s || '').replace(/\s+/g, ' ').trim();
export const showHint = c => !!c.hint && !squashWs(c.hint).includes(squashWs(c.solution).slice(0, 60));
// A question page shows its reference solution (founder's Go, 2026-12-12).
//
// GSC, 28 days to 12-10: 323 of 336 question pages indexed, 266 shown, 5,147
// impressions and 46 clicks between them — about 19 impressions a page. The
// queries that reach them are the question itself ("second highest salary in
// each department sql"), asked by people who want the answer, and the pages
// had none. So an Easy or Medium page now carries the bank's own solution.
//
// Which pages: exactly the ones /sql-exercises/ may show (publishProblems in
// build-exercise-solutions.mjs) — Easy or Medium, a core challenge on a
// classic dataset; never a Hard (what Pro sells), a sector challenge, the
// Revolut set, a challenge tagged for a signed archetype's company, or a mock
// interview's answer — and never a state-graded (DML/DDL) challenge.
// tests/question-pages.test.js pins both directions.
export const solutionPublished = (c, sx) => !!c.solution && c.grade !== 'state' && publishProblems(c, sx).length === 0;
export const solutionIds = (bank, sx = loadSolutionContext()) => new Set(bank.filter(c => solutionPublished(c, sx)).map(c => c.id));
const RANKING = /\b(?:ROW_NUMBER|DENSE_RANK|RANK|NTILE|PERCENT_RANK)\s*\(/i;
export const primarySkill = c => { const skills = canon(c); return skills.find(s => s !== 'Querying Basics') || skills[0] || 'Querying Basics'; };

// Related questions — a ring, not a ranking (2026-09-23). The first version
// sorted every same-skill question by difficulty distance and took the top
// six, so the same few low-id questions were "related" to everything and
// most were related to nothing: 299 pages, median 6 inbound links, and pages
// like /questions/distinct-values/ linked from the hub alone. Bing had crawled
// almost none of the 09-13 batch ("discovered but not crawled"). Now each
// question's primary-skill group is ordered by difficulty then id, and a page
// links the three before and the three after it, wrapping round — so every
// question in a group of seven or more is linked from exactly six siblings,
// still near its own difficulty. tests/link-graph.test.js holds the floor.
// One guide per question, by primary skill, rotated by id so a skill's
// questions spread their links across its guides instead of all pointing at
// the first (2026-09-23). The guides were the weakest-linked pages on the site
// — two to five inbound links each while Bing still ranked some of them
// (sql-find-duplicates: 463 impressions on 4 links). Every target is a live
// page; tests/link-graph.test.js fails on a dead one.
export const SKILL_GUIDES = {
  'Joins': [['/blog/left-join-vs-inner-join/', 'LEFT JOIN vs INNER JOIN'], ['/blog/sql-joins-explained/', 'SQL JOINs explained'], ['/blog/sql-anti-join/', 'The anti-join, three ways']],
  'Window Functions': [['/blog/window-functions-tutorial/', 'Window functions tutorial'], ['/blog/row-number-vs-rank-vs-dense-rank/', 'ROW_NUMBER vs RANK vs DENSE_RANK'], ['/blog/sql-running-total/', 'SQL running total']],
  'Subqueries & CTEs': [['/blog/sql-cte-tutorial/', 'SQL CTE tutorial'], ['/blog/what-is-a-cte-in-sql/', 'What is a CTE?'], ['/blog/recursive-cte-explained/', 'Recursive CTE explained']],
  'Aggregation & Grouping': [['/blog/sql-group-by-tutorial/', 'SQL GROUP BY tutorial'], ['/blog/where-vs-having/', 'WHERE vs HAVING'], ['/sql-find-duplicates/', 'How to find duplicates in SQL']],
  'Conditional Logic': [['/blog/sql-case-when-tutorial/', 'SQL CASE WHEN tutorial']],
  'Date Functions': [['/blog/time-series-sql-hardware-interviews/', 'Time-series SQL: the ordering trap'], ['/blog/sql-running-total/', 'SQL running total']],
  'NULL Handling': [['/blog/is-null-vs-equals-null/', 'IS NULL vs = NULL'], ['/blog/null-handling-mistakes/', 'NULL handling mistakes']],
  'String Functions': [['/sql-cheat-sheet/', 'SQL cheat sheet']],
  'Querying Basics': [['/learn-sql-for-beginners/', 'Learn SQL for beginners'], ['/sql-tutorial/', 'SQL tutorial'], ['/practice-sql-no-setup/', 'Practice SQL with no setup']],
};
export const guideFor = c => { const g = SKILL_GUIDES[primarySkill(c)] || SKILL_GUIDES['Querying Basics']; return g[c.id % g.length]; };

export function relatedQuestions(c, bank, primary = primarySkill(c)) {
  const group = bank.filter(o => primarySkill(o) === primary)
    .sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty] || a.id - b.id);
  const i = group.findIndex(o => o.id === c.id);
  if (i < 0 || group.length < 2) return [];
  const out = [];
  for (const d of [-3, -2, -1, 1, 2, 3]) {
    const o = group[((i + d) % group.length + group.length) % group.length];
    if (o.id !== c.id && !out.includes(o)) out.push(o);
  }
  return out;
}

function loadDatasets() {
  const ctx = { window: {}, console: { log() {}, warn() {} } };
  vm.createContext(ctx);
  for (const f of ['datasets.js', 'finans-data.js', 'finans-fraud-data.js', 'neobank-data.js', 'payments-data.js', 'gayrimenkul-data.js', 'uretim-data.js']) {
    const p = path.join(ROOT, 'src/data', f);
    if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx);
  }
  return ctx.window.publicDatasetsData || {};
}

function companyPages() {
  const out = {};
  for (const f of fs.readdirSync(path.join(ROOT, 'src')).filter(x => /-sql-interview\.html$/.test(x))) {
    const title = (fs.readFileSync(path.join(ROOT, 'src', f), 'utf8').match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    const name = ((title.match(/^(.+?)\s+SQL\b/) || [])[1] || '').trim();
    if (name) out[name.toLowerCase()] = { name, url: `/${f.replace(/\.html$/, '')}/` };
  }
  return out;
}

function schemaHtml(c, datasets) {
  const ds = datasets[c.dataset];
  if (!ds || !ds.tables) return '';
  // A listed table the challenge's own dataset lacks is shown from the
  // dataset the app borrows it from (challenge 27's employees).
  const tables = (c.tables && c.tables.length ? c.tables : Object.keys(ds.tables)).filter(t => challengeTableData(c, t, datasets));
  return tables.map(t => {
    const tb = challengeTableData(c, t, datasets);
    const cols = tb.columns || [];
    const rows = (tb.data || []).slice(0, 3);
    return `<div class="tbl"><p class="fm tname">${esc(t)}</p><table><thead><tr>${cols.map(col => `<th>${esc(col)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td>${v === null ? '<span class="nul">NULL</span>' : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }).join('\n');
}

const CSS = `*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}body{background:#06060f;color:#e2e8f0;font-family:'DM Sans',sans-serif;line-height:1.6}
a{color:#c084fc;text-decoration:none}a:hover{text-decoration:underline}.fd{font-family:'Space Grotesk',sans-serif}.fm,code{font-family:'JetBrains Mono',monospace}
code{font-size:.92em;color:#c084fc}.nav{border-bottom:1px solid rgba(255,255,255,.06)}.ni{max-width:1000px;margin:0 auto;padding:14px 24px;display:flex;align-items:center;justify-content:space-between}
.wrap{max-width:860px;margin:0 auto;padding:36px 24px 64px}.crumb{font-size:13px;color:#8b98ab;margin-bottom:14px}.crumb a{color:#8b98ab}
h1{font-size:clamp(28px,4vw,42px);font-weight:800;line-height:1.15;margin-bottom:14px}h2{font-size:20px;font-weight:800;margin:34px 0 12px}
.meta{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}.tag{font-size:12px;font-weight:700;padding:3px 10px;border-radius:100px;background:rgba(255,255,255,.07);color:#cbd5e1}
.tag.easy{background:rgba(34,197,94,.14);color:#22c55e}.tag.medium{background:rgba(255,176,32,.15);color:#FFB020}.tag.hard{background:rgba(192,132,252,.14);color:#c084fc}
.prob{font-size:17px;color:#cbd5e1;line-height:1.8}.prob p+p{margin-top:12px}.box{background:rgba(10,10,25,.6);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:18px 20px}
.tbl{overflow-x:auto;margin:10px 0 16px;border:1px solid rgba(255,255,255,.08);border-radius:10px}.tbl table{border-collapse:collapse;width:100%;font-size:13px}.tname{font-size:13px;color:#e2e8f0;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.06)}
.tbl th,.tbl td{padding:7px 10px;text-align:left;border-bottom:1px solid rgba(255,255,255,.05);white-space:nowrap;font-family:'JetBrains Mono',monospace}.tbl th{color:#7CC4FF;font-weight:600}.tbl td{color:#94a3b8}.nul{color:#8b98ab;font-style:italic}
.btn{display:inline-flex;align-items:center;gap:8px;border-radius:12px;font-weight:700;text-decoration:none}.bp{padding:13px 26px;font-size:15px;background:#FFE34D;color:#0E0F13}.bo{padding:12px 22px;font-size:14px;color:#c084fc;border:1px solid rgba(124,58,237,.4)}
.bp:hover,.bo:hover{text-decoration:none}.rel{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}.rel a{display:block;background:rgba(10,10,25,.5);border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:12px 14px;color:#e2e8f0;font-size:14px}
.rel a span{display:block;font-size:12px;color:#8b98ab;margin-top:2px}.ft{border-top:1px solid rgba(255,255,255,.06);padding:30px 24px;text-align:center;font-size:13px;color:#7f8da1}`;

// Bing only (founder's Go, 2026-11-20): every per-question page carries
// `bingbot: noindex, follow`. Bing clicks fell 292 → 35 a week (09-21 → 11-09)
// while Google stayed flat; 305 of the sitemap's 416 URLs are question pages,
// Bing crawled 261 of them and they drew 1 impression in four weeks. The
// hypothesis: hundreds of thin pages with no Bing demand weigh on how Bing
// rates the whole site. Google keeps indexing them (`robots` stays
// index, follow); `follow` keeps the links counting; the pages stay in the
// sitemap so Bing recrawls them and reads the tag. The hub (/questions/)
// stays indexed. Ledger: "Bing: the question pages leave Bing's index".
// Undo = delete the BINGBOT line in head() and rebuild.
export const BINGBOT_QUESTION_META = '<meta name="bingbot" content="noindex, follow">';

const head = ({ title, description, url, ld, bingNoindex = false }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <!-- GENERATED by scripts/build-question-pages.mjs from the challenge bank — do not edit. -->
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="index, follow">${bingNoindex ? `\n  ${BINGBOT_QUESTION_META}` : ''}
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="SQLQuest.app">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${SITE}/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <script defer src="/_vercel/insights/script.js"></script>
${ld.map(o => `  <script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800&family=Space+Grotesk:wght@600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
  <style>${CSS}</style>
</head>
<body>
<nav class="nav"><div class="ni"><a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#e2e8f0;"><span style="width:32px;height:32px;border-radius:9px;background:#7c3aed;display:inline-flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0;"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg></span><span class="fd" style="font-weight:800;font-size:18px;">SQL Quest</span></a><a href="/sql-interview-readiness-test/" style="font-size:14px;">Readiness test</a></div></nav>`;

const foot = `<script defer src="/track.js"></script>
<footer class="ft">SQL Quest — personalized SQL interview practice · <a href="/questions/">All SQL interview questions</a> · <a href="/sql-exercises/">Practice by difficulty</a> · <a href="/sql-interview-prep/">Company guides</a> · <a href="/sql-tools/">Free SQL tools</a>: <a href="/sql-query-checker/">query checker</a>, <a href="/sql-query-explainer/">explainer</a>, <a href="/sql-query-optimizer/">optimizer</a> · <a href="/privacy/">Privacy</a></footer>
</body>
</html>
`;

// The search snippet of a question page (2026-11-13).
//
// The 10-27 read pre-registered in docs/plans/seo-october-2026-09-29.md §3:
// "if CTR stays under 1.5% at position <= 10, the lever is the generator's
// title/description template". It did: 28 days to 11-10, 4,490 impressions at
// position 7.6, 29 clicks, 0.65%. The old template ran 70–95 characters of
// title (Google cut the difficulty and the brand) and opened the description
// with the first 138 characters of the problem — often scene-setting ("The
// maritime inquiry board needs…") cut mid-sentence by "…", so the promise
// after it never reached the visible window.
//
// Now: the title is the challenge's name + "SQL Interview Question" when it
// fits in 70 characters with the brand, a shorter tail when it does not; the
// description leads with the task sentence (the first imperative one), then
// the difficulty and topic in words a searcher uses, then what happens on the
// page. Never the solution, never the hint, never a free count
// (tests/question-pages.test.js, "snippet").
// 2026-12-12: a page that shows its solution says so in both — the searcher
// who types the question wants the answer, and the snippet is where they
// learn the page has it. The query itself still never reaches the snippet.
export const QUESTION_TITLE_MAX = 70;
export const QUESTION_DESC_MIN = 120;
export const QUESTION_DESC_MAX = 170;
const SNIPPET_TOPIC = {
  'Querying Basics': 'SELECT', 'Aggregation & Grouping': 'GROUP BY', 'Joins': 'JOIN',
  'Subqueries & CTEs': 'CTE and subquery', 'Conditional Logic': 'CASE WHEN', 'Window Functions': 'window function',
  'String Functions': 'string function', 'Date Functions': 'date function', 'NULL Handling': 'NULL handling',
};
const TASK_VERB = /^(Find|Write|Build|Calculate|Compute|Categorize|Classify|Show|List|Return|Count|Rank|Identify|Join|Select|Produce|Get|Display|Determine|Combine|Compare|Flag|Label|Group|Sum|Create|Retrieve|Pull|Report|Split|Extract|Bucket|Measure|Track|Detect|Segment|Total|Pivot|Add|Insert|Update|Delete|Replace|Convert|Format|Clean|Match|Filter|Sort|Order|Break|Tag|Assign|Mark|Estimate|Model|Summarize|Summarise|Turn)\b/;
const BRAND = ' | SQLQuest.app';
const cutWords = (s, max) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/[\s,;:—-]+\S*$/, '')}…`);

// A column list ("Show emp_a, emp_b, department…"), an ordering rule ("Sort by
// avg_rating descending."), an operator aside ("The < trick…") or a lead-in
// ending in a colon tells a searcher nothing about the question, so it is
// never the task sentence. Only the opening three sentences are candidates —
// later ones are the spec. With none left, a sentence from the title.
const SNAKE = /\b[a-z]+_[a-z0-9_]+\b/g;
const HAS_SNAKE = /\b[a-z]+_[a-z0-9_]+\b/;
const INSTRUCTION = /^(Show|Sort|Filter|Return|Order|Use|Using|Produce|Join|JOIN|Limit|Round|Include|Exclude|Output|Select|Keep|Name|Alias|Display)\b/;
export const isSpecSentence = x => x.length < 30 || /:$/.test(x) || /[<>=]/.test(x)
  || (x.match(SNAKE) || []).length >= 2
  || (INSTRUCTION.test(x) && (HAS_SNAKE.test(x) || /,/.test(x) || x.length < 60));

export function questionTasks(c) {
  const opening = plain(c.description).split(/(?<=[.!?])\s+/).filter(Boolean).slice(0, 3);
  const ok = opening.filter(x => !isSpecSentence(x));
  const strong = ok.filter(x => TASK_VERB.test(x) || /\?$/.test(x));
  return [...new Set([...strong, ...ok, `Practice ${c.title.replace(/[.!?]$/, '')} on real sample data.`])];
}
export const questionTask = c => questionTasks(c)[0];

export function questionSnippet(c, withSolution = false) {
  const tails = withSolution
    ? [' — SQL Question with Solution', ' — SQL Question & Solution', ' — with Solution', ' — SQL Question', '']
    : [' — SQL Interview Question', ' — SQL Question', ''];
  const title = tails.map(t => `${c.title}${t}${BRAND}`).find(t => t.length <= QUESTION_TITLE_MAX) || `${c.title}${BRAND}`;
  const diff = c.difficulty.toLowerCase();
  const tail = `${diff === 'easy' ? 'An' : 'A'} ${diff} ${SNIPPET_TOPIC[primarySkill(c)] || 'SQL'} question${withSolution ? ' with a worked solution: try it in the browser first' : ': write the query in the browser, graded on the result'}.`;
  const room = QUESTION_DESC_MAX - tail.length - 1;
  const tasks = questionTasks(c);
  const task = tasks.find(x => x.length <= room) || cutWords(tasks[0], room);
  let description = `${task} ${tail}`;
  if (description.length < QUESTION_DESC_MIN) description += ' No setup, no signup.';
  return { title, description };
}

// Per-page snippet overrides, keyed by slug (2026-11-19). The template's
// title/description stays the rule for every other page; an entry here is for
// a page whose generated snippet attracts the wrong searcher. Each entry needs
// a dated reason and a pin in tests/snippet-length.test.js (QUESTION_SNIPPETS).
//
// recursive-team-size-rollup: GSC, 28 days to 2026-11-14 — "rollup interview
// questions" 624 impressions at 8.9, zero clicks. Those searchers want
// GROUP BY ROLLUP subtotals; this is a recursive CTE over an org chart, and
// the bank has no ROLLUP question (SQLite has no ROLLUP). The snippet now says
// what the page is. The challenge title (and so the URL) is unchanged.
// 2026-11-22: those searchers now have a page of their own,
// /sql-rollup-interview-questions/ (scripts/build-rollup-page.mjs), and this
// page points them there above the fold (QUESTION_NOTES).
export const QUESTION_SNIPPETS = {
  'recursive-team-size-rollup': {
    title: 'Recursive CTE Question: Org Chart Team Size (Hard) | SQLQuest.app',
    description: 'A recursive roll-up, not GROUP BY ROLLUP: walk an org chart with a recursive CTE and count each manager’s direct and indirect reports. Hard, with schema and editor.',
  },
};

// A line under the H1 for a page that Google shows for a query it does not
// answer, pointing at the page that does. Keyed by slug, like QUESTION_SNIPPETS.
export const QUESTION_NOTES = {
  'recursive-team-size-rollup': { text: 'Looking for GROUP BY ROLLUP, subtotals and grand totals?', href: `/${ROLLUP_SLUG}/`, link: 'SQL rollup interview questions, worked', track: 'cta_question_rollup' },
};

export function renderQuestion(c, ctx) {
  const { slugs, datasets, companies, bank, taggedBy, solutions = new Set() } = ctx;
  const solved = solutions.has(c.id);
  const slug = slugs.get(c.id);
  const url = `${SITE}/questions/${slug}/`;
  const skills = canon(c);
  const primary = skills.find(s => s !== 'Querying Basics') || skills[0] || 'Querying Basics';
  const free = playableFree(c);
  const cos = (taggedBy[c.id] || []).map(n => companies[n.toLowerCase()]).filter(Boolean);
  const { title, description } = { ...questionSnippet(c, solved), ...(QUESTION_SNIPPETS[slug] || {}) };
  const concepts = [...new Set([...(c.skills || []), c.category].filter(Boolean))];
  const topicLinks = skills.filter(s => SKILL_PAGE[s]).map(s => `<a href="${SKILL_PAGE[s][0]}">${esc(SKILL_PAGE[s][1])}</a>`);
  if (RANKING.test(c.solution || '')) topicLinks.push('<a href="/challenges/ranking-functions/">Ranking function practice</a>');
  if (c.difficulty === 'Hard') topicLinks.push('<a href="/challenges/advanced/">Advanced SQL interview questions</a>');
  const related = relatedQuestions(c, bank, primary);
  const appUrl = `/app/?challenge=${c.id}&amp;src=question-${slug}`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'SQL Quest', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'SQL Interview Questions', item: `${SITE}/questions/` },
      { '@type': 'ListItem', position: 3, name: c.title, item: url },
    ] },
    { '@context': 'https://schema.org', '@type': 'LearningResource', name: c.title, description: plain(c.description), url,
      learningResourceType: 'Practice problem', educationalLevel: c.difficulty, isAccessibleForFree: free, inLanguage: 'en',
      teaches: skills, keywords: concepts.join(', '), provider: { '@type': 'Organization', name: 'SQL Quest', url: `${SITE}/` } },
  ];
  return `${head({ title, description, url, ld, bingNoindex: true })}
<main class="wrap">
  <p class="crumb"><a href="/">SQL Quest</a> › <a href="/questions/">SQL Interview Questions</a> › ${SKILL_PAGE[primary] ? `<a href="${SKILL_PAGE[primary][0]}">${esc(primary)}</a>` : esc(primary)}</p>
  <h1 class="fd">${esc(c.title)}</h1>
  <div class="meta"><span class="tag ${c.difficulty.toLowerCase()}">${c.difficulty}</span><span class="tag">${free ? 'Free' : 'Pro'}</span>${skills.map(s => `<span class="tag">${esc(s)}</span>`).join('')}</div>${QUESTION_NOTES[slug] ? `
  <p style="font-size:15px;color:#94a3b8;margin:4px 0 12px;" data-question-note="true">${esc(QUESTION_NOTES[slug].text)} <a href="${QUESTION_NOTES[slug].href}" data-track="${QUESTION_NOTES[slug].track}">${esc(QUESTION_NOTES[slug].link)} →</a></p>` : ''}
  <div class="prob">${paras(c.description)}</div>
  <p style="margin-top:22px;"><a class="btn bp" href="${appUrl}" data-track="cta_question_solve">Solve it in the browser editor →</a></p>
  <p style="font-size:13px;color:#8b98ab;margin-top:10px;">${c.grade === 'state'
    // A state-graded (DML/DDL) challenge: the page says how it is graded and
    // publishes the prompt only. Never the solution, the setup or the check.
    ? 'Runs on SQLite in your browser, on a fresh copy of the tables every attempt, and is graded on what the table holds after your statements. No signup. A wrong answer says how your table differs, not just "incorrect".'
    : 'Runs on SQLite in your browser, graded against the expected result, no signup. A wrong answer gets a diagnosis, not just "incorrect".'}${free ? ` Free accounts get ${FREE_SOLVE_QUOTA} free challenge solves, and this can be one of them.` : ''}</p>

  <h2 class="fd">Schema</h2>
  ${schemaHtml(c, datasets) || '<p style="color:#94a3b8;">The tables are listed in the editor.</p>'}
  ${c.example && c.example.output ? `<p style="font-size:14px;color:#94a3b8;"><strong style="color:#e2e8f0;">Expected output:</strong> ${esc(c.example.output)}</p>` : ''}

  <h2 class="fd">Hint</h2>
  <div class="box" style="font-size:15px;color:#cbd5e1;">${!free ? 'This is a Pro challenge — the hint, the step-by-step tutor and the reference solution open in the app.' : (showHint(c) || (solved && c.hint)) ? md(c.hint) : `The hint for this one spells out most of the query, so it stays in the editor. Reach for ${concepts.slice(0, 3).map(t => `<code>${esc(t)}</code>`).join(', ')}, and open the hint there if you stall.`}</div>

${solved ? `  <h2 class="fd">Solution</h2>
  <details class="box" data-solution="true">
    <summary style="cursor:pointer;font-size:15px;font-weight:700;color:#e2e8f0;" data-track="question_solution_opened">Show the reference solution</summary>
    <pre style="overflow-x:auto;margin-top:14px;font-family:'JetBrains Mono',monospace;font-size:13.5px;line-height:1.65;color:#e2e8f0;white-space:pre;"><code style="color:inherit;font-size:inherit;">${esc(displayedSql(c))}</code></pre>
    <p style="font-size:14px;color:#94a3b8;margin-top:12px;">One correct query, written for SQLite. Any query that returns the same result passes. <a href="${appUrl}" data-track="cta_question_solution_run">Run it, then change it, in the editor →</a></p>
  </details>

` : ''}  <h2 class="fd">Concepts</h2>
  <p style="font-size:15px;color:#94a3b8;">${concepts.map(t => `<code>${esc(t)}</code>`).join(' ')}</p>
  ${topicLinks.length ? `<p style="font-size:15px;color:#94a3b8;margin-top:8px;">Practise the topic: ${topicLinks.join(' · ')}</p>` : ''}
  <p style="font-size:15px;color:#94a3b8;margin-top:8px;">Read the concept: <a href="${guideFor(c)[0]}">${esc(guideFor(c)[1])}</a></p>${(PATTERNS_FOR_CHALLENGE[c.id] || []).length ? `
  <p style="font-size:15px;color:#94a3b8;margin-top:8px;">The trap to watch for: ${PATTERNS_FOR_CHALLENGE[c.id].map(s => SQL_PATTERNS.find(p => p.slug === s)).map(p => `<a href="/${p.slug}/">${esc(p.short)}</a>`).join(' · ')}</p>` : ''}${ROLLUP_PRACTICE.includes(c.id) ? `
  <p style="font-size:15px;color:#94a3b8;margin-top:8px;">Subtotals, grand totals and tree rollups: <a href="/${ROLLUP_SLUG}/">SQL rollup interview questions, worked</a></p>` : ''}${JQ_CHALLENGES.includes(c.id) ? `
  <p style="font-size:15px;color:#94a3b8;margin-top:8px;">What an interviewer tests with this one, and its trap: <a href="/${JQ_SLUG}/">SQL join interview questions</a></p>` : ''}

  ${cos.length ? `<h2 class="fd">In these company practice sets</h2>
  <p style="font-size:15px;color:#94a3b8;">${cos.map(x => `<a href="${x.url}">${esc(x.name)}</a>`).join(' · ')}</p>
  <p style="font-size:13px;color:#8b98ab;margin-top:6px;">A SQL Quest challenge matched to patterns reported for these companies — not a question any of them has published.</p>${cos.some(x => /capital one/i.test(x.name)) ? `
  <p style="font-size:14px;color:#94a3b8;margin-top:6px;">Preparing for Capital One? <a href="/blog/capital-one-codesignal-data-analyst-assessment/">How the CodeSignal data analyst assessment works</a>.</p>` : ''}` : ''}

  <h2 class="fd">Related questions</h2>
  <div class="rel">${related.map(o => `<a href="/questions/${slugs.get(o.id)}/">${esc(o.title)}<span>${o.difficulty} · ${playableFree(o) ? 'Free' : 'Pro'}</span></a>`).join('')}</div>

  <div class="box" style="margin-top:34px;text-align:center;">
    <p class="fd" style="font-size:19px;font-weight:800;margin-bottom:6px;">Where would this cost you points in an interview?</p>
    <p style="font-size:14px;color:#94a3b8;margin-bottom:14px;">Ten questions, no signup: a Skillmap across nine SQL skills and the one to fix first.</p>
    <a class="btn bo" href="/sql-interview-readiness-test/" data-track="cta_question_readiness">Take the readiness test</a>
  </div>
</main>
${foot}`;
}

export function renderHub(bank, slugs) {
  const url = `${SITE}/questions/`;
  const groups = {};
  for (const c of bank) {
    const s = canon(c).find(x => x !== 'Querying Basics') || 'Querying Basics';
    (groups[s] = groups[s] || []).push(c);
  }
  const order = CANONICAL_SKILLS.filter(s => groups[s]);
  // 2026-09-24: the bank size in words is floored to 50 (bankCountLabel);
  // numberOfItems below stays exact — it is a schema count of the list, not a sentence.
  const title = `SQL Interview Questions: ${bankCountLabel(bank.length)} Practice Problems | SQLQuest.app`;
  const description = `Every SQL Quest practice question as its own page: joins, window functions, aggregation, CTEs, CASE, dates, NULLs and strings. Easy to Hard, runnable in the browser.`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'SQL Interview Questions', url, description,
    mainEntity: { '@type': 'ItemList', numberOfItems: bank.length, itemListElement: bank.slice(0, 50).map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/questions/${slugs.get(c.id)}/`, name: c.title })) } }];
  const sections = order.map(s => {
    const list = groups[s].sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty] || a.id - b.id);
    return `<h2 class="fd" id="${s.toLowerCase().replace(/[^a-z]+/g, '-')}">${esc(s)}</h2>
  <div class="rel">${list.map(c => `<a href="/questions/${slugs.get(c.id)}/">${esc(c.title)}<span>${c.difficulty} · ${playableFree(c) ? 'Free' : 'Pro'}</span></a>`).join('')}</div>`;
  }).join('\n  ');
  return `${head({ title, description, url, ld })}
<main class="wrap" style="max-width:1000px;">
  <p class="crumb"><a href="/">SQL Quest</a> › SQL Interview Questions</p>
  <h1 class="fd">SQL Interview Questions, one page each</h1>
  <p style="font-size:17px;color:#94a3b8;max-width:720px;margin-bottom:18px;">Every practice question in the SQL Quest bank, grouped by the Skillmap skill it leans on. Each page has the problem, the schema with sample rows, a hint and a link into the browser editor.</p>
  <p style="margin-bottom:10px;"><a class="btn bp" href="/sql-interview-readiness-test/" data-track="cta_questions_hub_readiness">Find your weakest skill first</a></p>
  <p style="font-size:14px;color:#94a3b8;margin-bottom:8px;">Questions marked Free are open to free accounts — your first ${FREE_SOLVE_QUOTA} challenge solves are free — and Pro opens every question.</p>
  <p style="font-size:14px;color:#94a3b8;">Jump to: ${order.map(s => `<a href="#${s.toLowerCase().replace(/[^a-z]+/g, '-')}">${esc(s)}</a>`).join(' · ')}</p>
  <p style="font-size:14px;color:#94a3b8;margin-top:8px;">Guides: <a href="/sql-interview-questions-data-analyst/">SQL questions for data analyst interviews</a> · <a href="/blog/sql-for-ai-company-interviews/">SQL for AI-company interviews</a> · <a href="/fraud-analytics-sql/">Fraud analytics SQL</a> · <a href="/sql-for-the-ai-era/">SQL in the AI era</a> · <a href="/blog/validate-ai-generated-sql/">Validating AI-generated SQL</a> · <a href="/after-bootcamp/">After a bootcamp</a> · <a href="/after-the-sql-course/">After an SQL course</a></p>
  ${sections}
</main>
${foot}`;
}

function writeSitemap(slugs) {
  const file = path.join(PUB, 'sitemap.xml');
  let xml = fs.readFileSync(file, 'utf8');
  xml = xml.replace(/\s*<!-- questions:start -->[\s\S]*?<!-- questions:end -->/, '');
  const today = '2026-09-13';
  const urls = [`${SITE}/questions/`, ...[...slugs.values()].map(s => `${SITE}/questions/${s}/`)];
  // The date here is a placeholder: scripts/sitemap-lastmod.mjs runs last in
  // the build and rewrites every <lastmod> from the built page's content hash,
  // so a question page that did not change keeps the date it had. Stamping
  // today on all 299 every build was half of the reason that file existed.
  const block = `\n  <!-- questions:start -->\n${urls.map(u => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${u.endsWith('/questions/') ? '0.8' : '0.6'}</priority>\n  </url>`).join('\n')}\n  <!-- questions:end -->`;
  xml = xml.replace('</urlset>', `${block}\n</urlset>`);
  fs.writeFileSync(file, xml);
  return urls.length;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const loaded = loadQuestionBank();
  // No page and no sitemap URL for a Debug item (design PR #248, S1 RED).
  const bank = loaded.bank.filter(isQuestionPageItem);
  const tags = loaded.tags;
  const slugs = questionSlugs(bank);
  const taggedBy = {};
  for (const [id, names] of Object.entries(tags)) taggedBy[id] = names;
  const ctx = { slugs, datasets: loadDatasets(), companies: companyPages(), bank, taggedBy, solutions: solutionIds(bank) };
  const dir = path.join(PUB, 'questions');
  fs.rmSync(dir, { recursive: true, force: true });
  for (const c of bank) {
    const out = path.join(dir, slugs.get(c.id));
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'index.html'), renderQuestion(c, ctx));
  }
  fs.writeFileSync(path.join(dir, 'index.html'), renderHub(bank, slugs));
  const n = writeSitemap(slugs);
  console.log(`[question-pages] ${bank.length} question pages (${ctx.solutions.size} with a solution) + hub · sitemap block ${n} URLs`);
}
