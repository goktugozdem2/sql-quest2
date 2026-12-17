// The search snippet of the five zero-click pages (2026-09-29).
//
// docs/reads/seo-weekly-2026-09-28.md: five pages sat on Google's first or
// second page for 28 days and were clicked zero times — /practice-sql-no-setup/
// (174 impressions, position 3.9), /blog/recursive-cte-explained/ (180, 5.0),
// /blog/window-functions-tutorial/ (360, 11.7), /blog/sql-running-total/
// (258, 11.0), /challenges/aggregation/ (1,197, 15.7). Their titles ran 79–90
// characters and their descriptions 186–237, so Google cut both mid-promise.
// The rewrite (founder-approved 2026-09-29) put the searcher's words first and
// one concrete promise inside the visible window. This test keeps them there:
//
//   - <title> at most TITLE_MAX characters, brand suffix included;
//   - meta description between DESC_MIN and DESC_MAX characters;
//   - no free count in any snippet field — "228 free", "(18 Free)", "first 10
//     solves": under the free quota the tier is "10 free challenge solves"
//     and a snippet is not where it is explained (tests/site-counts.test.js
//     section 6 owns the wording; here the number is simply absent);
//   - og:title is the title (the blog posts drop the " | SQLQuest.app" suffix
//     in og:title, the other pages keep it — both forms are the title), and
//     og:description / twitter:description are the description, so what a
//     share card says is what the search result says.
//
// Read on src/ (what is edited) and on the built copy in public/ when it
// exists (what is served), so a build step that rewrote a head would show.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { QUESTION_SNIPPETS } from '../scripts/build-question-pages.mjs';

const ROOT = new URL('../', import.meta.url).pathname;

export const TITLE_MAX = 70;
export const DESC_MIN = 120;
export const DESC_MAX = 170;
export const BRAND_SUFFIX = ' | SQLQuest.app';

export const SNIPPET_PAGES = [
  // 2026-11-20 batch (ledger "four more snippets that fit the window"):
  // ranked 6.6–8.3 with titles of 78–87 characters and CTR 0.1–1.6%.
  { src: 'src/best-sql-practice-sites.html', built: 'public/best-sql-practice-sites/index.html' },
  { src: 'src/sql-practice-comparison.html', built: 'public/sql-practice-comparison/index.html' },
  { src: 'src/blog/row-number-vs-rank-vs-dense-rank.html', built: 'public/blog/row-number-vs-rank-vs-dense-rank/index.html' },
  { src: 'src/blog/null-handling-mistakes.html', built: 'public/blog/null-handling-mistakes/index.html' },
  { src: 'src/practice-sql-no-setup.html', built: 'public/practice-sql-no-setup/index.html' },
  { src: 'src/blog/recursive-cte-explained.html', built: 'public/blog/recursive-cte-explained/index.html' },
  { src: 'src/blog/window-functions-tutorial.html', built: 'public/blog/window-functions-tutorial/index.html' },
  { src: 'src/blog/sql-running-total.html', built: 'public/blog/sql-running-total/index.html' },
  { src: 'src/challenges/aggregation.html', built: 'public/challenges/aggregation/index.html' },
  // 2026-10-11: "datalemur" — 381 impressions at 5.2, zero clicks (GSC
  // weekly 09-28 → 10-04); the title ran 81 characters and the description 300.
  { src: 'src/vs-datalemur.html', built: 'public/vs-datalemur/index.html' },
  // 2026-12-12 (C1): "is stratascratch free" 4.8, 73 impressions, 0 clicks and
  // "stratascratch pricing" 5.4, 47, 0 (GSC, 90 days); the title ran 83
  // characters and og:title had drifted from it. Answer pinned in
  // tests/competitor-answers.test.js.
  { src: 'src/vs-stratascratch.html', built: 'public/vs-stratascratch/index.html' },
  // 2026-11-19, striking distance (GSC, 28 days to 2026-11-14): "sql join
  // examples" 506 impressions at 27.7; "how to govern ai-generated sql before
  // it reaches production" 158 at 3.4, zero clicks; "sqlbolt" 283 at 14.6 and
  // "how many lessons does sqlbolt have" 57 at 6.1. Pinned further below.
  { src: 'src/blog/sql-joins-explained.html', built: 'public/blog/sql-joins-explained/index.html' },
  { src: 'src/blog/validate-ai-generated-sql.html', built: 'public/blog/validate-ai-generated-sql/index.html' },
  { src: 'src/vs-sqlbolt.html', built: 'public/vs-sqlbolt/index.html' },
  // 2026-11-22, the Capital One read (docs/plans/capital-one-2026-10-12.md,
  // branch 3): the blog owns the query family (641 impressions, 39 clicks in
  // 28 days); the company page goes transactional — year + count + the mock.
  { src: 'src/capital-one-sql-interview.html', built: 'public/capital-one-sql-interview/index.html' },
  // 2026-11-22: "rollup interview questions" — 657 impressions at 8.9, zero
  // clicks, on a question page that does not answer it. The new page that does.
  { src: 'src/sql-rollup-interview-questions.html', built: 'public/sql-rollup-interview-questions/index.html' },
  // 2026-11-22, the G1 GEO read: no page answered "2-week SQL interview prep
  // plan" or "timed SQL mock interview online" (panel prompts #13 and #11).
  { src: 'src/sql-interview-prep-plan.html', built: 'public/sql-interview-prep-plan/index.html' },
  { src: 'src/sql-mock-interview.html', built: 'public/sql-mock-interview/index.html' },
  // 2026-12-07 (C1, docs/reads/c1-search-week-2026-12-07.md): three blog posts
  // on Google's first or second page, clicked 0–2 times in 28 days to 12-05 —
  // /blog/left-join-vs-inner-join/ 763 impressions at 9.9 (2 clicks),
  // /blog/is-null-vs-equals-null/ 522 at 10.4 (0), /blog/sql-anti-join/ 338 at
  // 12.2 (0), against a site median CTR of 0.75–1.13% at that position. Titles
  // ran 73–86 characters and descriptions 194–211. Pinned further below.
  { src: 'src/blog/left-join-vs-inner-join.html', built: 'public/blog/left-join-vs-inner-join/index.html' },
  { src: 'src/blog/is-null-vs-equals-null.html', built: 'public/blog/is-null-vs-equals-null/index.html' },
  { src: 'src/blog/sql-anti-join.html', built: 'public/blog/sql-anti-join/index.html' },
  // 2026-12-09: the join interview questions page (founder's request; GSC
  // "anti join sql" 29 impressions at 7.8, "join fan out" 9 at 7.3, 0 clicks).
  { src: 'src/sql-join-interview-questions.html', built: 'public/sql-join-interview-questions/index.html' },
  // 2026-12-10: the data analyst roadmap (founder's go; G1 2026-12-09: "what to
  // learn after sql" is answered only by course vendors and career blogs).
  { src: 'src/data-analyst-roadmap.html', built: 'public/data-analyst-roadmap/index.html' },
  // 2026-12-12 (C5): the Capital One guide owns the assessment query family
  // (GSC 90 days: "capital one codesignal" 28 impressions at 8.6, "capital one
  // data analyst assessment" 13 at 6.7, "capital one data science assessment"
  // 24 at 7.1); its 117-character title was cut before "Assessment".
  { src: 'src/blog/capital-one-codesignal-data-analyst-assessment.html', built: 'public/blog/capital-one-codesignal-data-analyst-assessment/index.html' },
  // 2026-12-12 (C5/C1): two company pages on Google's first page below the top
  // 3 (90 days: "tesla sql interview questions" 5.3, 2 clicks; "apple sql
  // interview questions" 8.8, 48 impressions, 0 clicks) with titles of 83–84
  // characters. Their wording is pinned in tests/tesla-apple-first-screen.test.js.
  { src: 'src/tesla-sql-interview.html', built: 'public/tesla-sql-interview/index.html' },
  { src: 'src/apple-sql-interview.html', built: 'public/apple-sql-interview/index.html' },
  // 2026-12-12 (C1/C5): the interview hub, our best-converting door, ranks
  // 19.6 for "sql interview preparation course" (63 impressions, 0 clicks),
  // 24.6 for "sql interview prep guide", 41 for "… resources" (GSC, 90 days).
  // Its words are pinned in tests/interview-hub-plan.test.js.
  { src: 'src/sql-interview-prep.html', built: 'public/sql-interview-prep/index.html' },
  // 2026-12-14 (C5, docs/reads/company-pages-off-page-one-2026-12-13.md §2):
  // third on "stripe sql interview questions" for eight weeks, page CTR 6.3%
  // (11 / 176) against Shopify's 9.8% with a year-and-count title; the 77-char
  // title and the "Free." description predated the 12-04 sourced rewrite.
  // Its words are pinned in tests/stripe-snippet.test.js.
  { src: 'src/stripe-sql-interview.html', built: 'public/stripe-sql-interview/index.html' },
];

// "228 free", "300+ free", "(18 Free)", "first 10 solves", "10 free challenge
// solves" — any number standing next to "free", or a "first N" in a field
// that also says free. A snippet names no free count in either flag state.
const FREE_COUNT = /(?<![\w$.,~-])\d+\+?\s+free\b|\bfree\s+\d+\b|\(\d+ Free\)/i;
const FIRST_N = /\bfirst \d+\b/i;

const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (html, attr, name) => {
  const m = new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`).exec(html);
  return m ? decode(m[1]) : null;
};
const stripBrand = t => (t.endsWith(BRAND_SUFFIX) ? t.slice(0, -BRAND_SUFFIX.length) : t);

export function snippetFields(html) {
  const head = html.slice(0, html.indexOf('</head>') > 0 ? html.indexOf('</head>') : html.length);
  const t = /<title>([^<]*)<\/title>/i.exec(head);
  return {
    title: t ? decode(t[1]).trim() : null,
    description: meta(head, 'name', 'description'),
    ogTitle: meta(head, 'property', 'og:title'),
    ogDescription: meta(head, 'property', 'og:description'),
    twitterTitle: meta(head, 'name', 'twitter:title'),
    twitterDescription: meta(head, 'name', 'twitter:description'),
  };
}

export function snippetProblems(html) {
  const f = snippetFields(html);
  const problems = [];
  if (f.title == null) problems.push('no <title>');
  else if (f.title.length > TITLE_MAX) problems.push(`title is ${f.title.length} chars, max ${TITLE_MAX}: "${f.title}"`);
  if (f.description == null) problems.push('no meta description');
  else if (f.description.length < DESC_MIN || f.description.length > DESC_MAX) {
    problems.push(`description is ${f.description.length} chars, wanted ${DESC_MIN}–${DESC_MAX}: "${f.description}"`);
  }
  for (const [name, value] of Object.entries(f)) {
    if (value == null) continue;
    if (FREE_COUNT.test(value)) problems.push(`${name} states a free count: "${value}"`);
    if (/\bfree\b/i.test(value) && FIRST_N.test(value)) problems.push(`${name} says "first N" next to free: "${value}"`);
  }
  if (f.title != null && f.ogTitle != null && stripBrand(f.ogTitle) !== stripBrand(f.title)) {
    problems.push(`og:title differs from <title>: "${f.ogTitle}" vs "${f.title}"`);
  }
  if (f.title != null && f.twitterTitle != null && stripBrand(f.twitterTitle) !== stripBrand(f.title)) {
    problems.push(`twitter:title differs from <title>: "${f.twitterTitle}" vs "${f.title}"`);
  }
  if (f.description != null && f.ogDescription != null && f.ogDescription !== f.description) {
    problems.push(`og:description differs from the meta description: "${f.ogDescription}"`);
  }
  if (f.description != null && f.twitterDescription != null && f.twitterDescription !== f.description) {
    problems.push(`twitter:description differs from the meta description: "${f.twitterDescription}"`);
  }
  return problems;
}

describe('the rules, on fixtures whose verdict is known', () => {
  const page = ({ title, desc, og = title, ogd = desc }) =>
    `<html><head><title>${title}</title><meta name="description" content="${desc}">` +
    `<meta property="og:title" content="${og}"><meta property="og:description" content="${ogd}"></head><body>${'x'.repeat(50)} free 228</body></html>`;
  const desc = 'A description long enough to clear the floor and short enough to stay under the ceiling, saying one concrete thing the page delivers.';

  it('accepts a title within the cap and a description inside the band, brand suffix on or off og:title', () => {
    expect(snippetProblems(page({ title: 'Recursive CTE Explained — Org Chart Example | SQLQuest.app', desc }))).toEqual([]);
    expect(snippetProblems(page({ title: 'Recursive CTE Explained — Org Chart Example | SQLQuest.app', desc, og: 'Recursive CTE Explained — Org Chart Example' }))).toEqual([]);
  });

  it('fails a title over the cap and a description outside the band', () => {
    expect(snippetProblems(page({ title: 'x'.repeat(TITLE_MAX + 1), desc }))[0]).toMatch(/^title is 71 chars/);
    expect(snippetProblems(page({ title: 'ok', desc: 'short' }))[0]).toMatch(/^description is 5 chars/);
    expect(snippetProblems(page({ title: 'ok', desc: 'y'.repeat(DESC_MAX + 1) }))[0]).toMatch(/^description is 171 chars/);
  });

  it('fails a free count in any field, in either spelling', () => {
    for (const bad of ['228 free challenges and more', 'the 300+ free bank', '52 Challenges (18 Free)', 'your first 10 solves free', 'free 228 of them']) {
      const problems = snippetProblems(page({ title: 'ok', desc: `${bad} ${'z'.repeat(DESC_MIN)}` }));
      expect(problems.some(p => /free/.test(p)), `${bad}: ${problems.join(' | ')}`).toBe(true);
    }
    // "free" without a number is allowed — "Start free", "no signup, free"
    expect(snippetProblems(page({ title: 'ok', desc: `Start free, no signup. ${'z'.repeat(DESC_MIN)}` }))).toEqual([]);
  });

  it('fails an og:title or og:description that drifted from the head', () => {
    expect(snippetProblems(page({ title: 'ok', desc, og: 'other' }))[0]).toMatch(/^og:title differs/);
    expect(snippetProblems(page({ title: 'ok', desc, ogd: `${desc} and more` }))[0]).toMatch(/^og:description differs/);
  });
});

describe('the five zero-click pages carry a snippet that fits the result', () => {
  for (const { src, built } of SNIPPET_PAGES) {
    it(`${src} — title ≤ ${TITLE_MAX}, description ${DESC_MIN}–${DESC_MAX}, no free count, share tags agree`, () => {
      const html = fs.readFileSync(path.join(ROOT, src), 'utf8');
      expect(snippetProblems(html)).toEqual([]);
    });

    it(`${built} — the served copy carries the same snippet`, () => {
      const builtPath = path.join(ROOT, built);
      if (!fs.existsSync(builtPath)) return; // not built in this checkout; src is the source of truth
      const a = snippetFields(fs.readFileSync(path.join(ROOT, src), 'utf8'));
      const b = snippetFields(fs.readFileSync(builtPath, 'utf8'));
      expect(b.title).toBe(a.title);
      expect(b.description).toBe(a.description);
      expect(snippetProblems(fs.readFileSync(builtPath, 'utf8'))).toEqual([]);
    });
  }
});

// Bing, 2026-09-30: /sql-exercises/ carries 64% of Bing clicks and its title
// was 86 characters ("Title too long", high severity in Webmaster Tools).
// Founder's option A: shorten this one title, leading words unchanged.
describe('/sql-exercises/ title fits Bing', () => {
  const titleOf = (p) => (fs.readFileSync(path.join(ROOT, p), 'utf8').match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  it('is at most 70 characters, leads with the searched phrase, in src and in the served copy', () => {
    const src = titleOf('src/sql-exercises.html');
    expect(src.length).toBeLessThanOrEqual(70);
    expect(src).toMatch(/^SQL Practice Questions /);
    expect(titleOf('public/sql-exercises/index.html')).toBe(src);
  });

  // 2026-11-14: Bing clicks on this page fell 227 -> 46 a week (10-02 -> 11-06)
  // at about the same position; "sql practice exercises" lost CTR hardest
  // (14% -> 7% at position ~3), and Google's best-clicked query for the page
  // is "sql practice exercises with solutions". The title names both nouns and
  // the "with solutions" phrase; the H1 keeps "SQL Practice Questions".
  it('names questions AND exercises, and says "With Solutions"', () => {
    const src = titleOf('src/sql-exercises.html');
    expect(src).toMatch(/Questions/);
    expect(src).toMatch(/Exercises With Solutions/);
  });
});

// 2026-11-19: the four striking-distance snippets say what the searcher typed,
// and say it honestly. Each assertion is the reason the snippet was rewritten,
// so a later edit that drifts back fails here by name.
describe('the 2026-11-19 striking-distance snippets answer their query', () => {
  const fieldsOf = p => snippetFields(fs.readFileSync(path.join(ROOT, p), 'utf8'));

  it('/blog/sql-joins-explained/ leads with "SQL JOIN Examples" and names the anti-join and self join', () => {
    const f = fieldsOf('src/blog/sql-joins-explained.html');
    expect(f.title).toMatch(/^SQL JOIN Examples: /);
    expect(f.title).toMatch(/Anti-Join/);
    expect(f.title).toMatch(/Self Join/);
    expect(f.description).toMatch(/^SQL JOIN examples /);
    expect(f.description).toMatch(/LEFT JOIN … IS NULL/);
    // the body carries the example every snippet word promises
    const html = fs.readFileSync(path.join(ROOT, 'src/blog/sql-joins-explained.html'), 'utf8');
    for (const id of ['inner', 'left', 'anti-join', 'self']) expect(html).toContain(`<h2 id="${id}">`);
  });

  it('/blog/validate-ai-generated-sql/ answers "govern AI-generated SQL before production"', () => {
    const f = fieldsOf('src/blog/validate-ai-generated-sql.html');
    expect(f.title).toMatch(/^Govern AI-Generated SQL Before Production/);
    expect(f.description).toMatch(/AI-generated SQL before production/);
    expect(f.description).toMatch(/seven checks/);
  });

  it('/vs-sqlbolt/ states the lesson count, only as the dated read has it, and answers it in the FAQ', () => {
    const f = fieldsOf('src/vs-sqlbolt.html');
    const read = fs.readFileSync(path.join(ROOT, 'docs/reads/sqlbolt-2026-11-19.md'), 'utf8');
    const lessons = Number((/\*\*(\d+) lessons\*\*/.exec(read) || [])[1]);
    const tasks = Number((/\*\*(\d+) exercise tasks\*\*/.exec(read) || [])[1]);
    expect(lessons).toBeGreaterThan(0);
    expect(tasks).toBeGreaterThan(0);
    expect(f.title).toMatch(new RegExp(`^SQLBolt: ${lessons} Lessons, ${tasks} Exercises`));
    expect(f.description).toContain(`${lessons} lessons and ${tasks} exercise tasks`);
    expect(f.description).toMatch(/SQL Bolt/);
    const html = fs.readFileSync(path.join(ROOT, 'src/vs-sqlbolt.html'), 'utf8');
    // in the FAQPage JSON-LD and in the visible list, which mirrors it
    expect(html.match(/How many lessons does SQLBolt have\?/g)).toHaveLength(2);
  });

  it('/questions/recursive-team-size-rollup/ says it is a recursive CTE, not GROUP BY ROLLUP', () => {
    const o = QUESTION_SNIPPETS['recursive-team-size-rollup'];
    expect(o).toBeTruthy();
    expect(o.title).toMatch(/Recursive CTE/);
    expect(o.title).not.toMatch(/rollup/i);
    expect(o.description).toMatch(/not GROUP BY ROLLUP/);
    const built = path.join(ROOT, 'public/questions/recursive-team-size-rollup/index.html');
    if (!fs.existsSync(built)) return; // not built in this checkout
    const html = fs.readFileSync(built, 'utf8');
    expect(snippetProblems(html)).toEqual([]);
    const f = snippetFields(html);
    expect(f.title).toBe(o.title);
    expect(f.description).toBe(o.description);
  });

  it('an override touches only its own page — a neighbour keeps the template snippet', () => {
    const dir = path.join(ROOT, 'public/questions');
    if (!fs.existsSync(dir)) return;
    const others = fs.readdirSync(dir).filter(d => d !== 'recursive-team-size-rollup' && fs.existsSync(path.join(dir, d, 'index.html')));
    expect(others.length).toBeGreaterThan(100);
    // The template itself is pinned in tests/question-pages.test.js ("is what the
    // template produces"); here only: no neighbour carries the override's words.
    const o = QUESTION_SNIPPETS['recursive-team-size-rollup'];
    const bad = others.filter(d => {
      const f = snippetFields(fs.readFileSync(path.join(dir, d, 'index.html'), 'utf8'));
      return f.title === o.title || f.description === o.description || !/ \| SQLQuest\.app$/.test(f.title);
    });
    expect(bad).toEqual([]);
  });
});

// 2026-12-07: the three blog snippets lead with the searcher's own words (GSC
// query slice, 28 days to 12-05: "inner join vs left join" 113 at 9.5, "left
// join vs inner join" 87 at 9.0; "is null vs = null sql" 16 at 6.0, "= null vs
// is null sql" 12 at 5.8; "anti join sql" 22 at 7.8, "sql anti join" 18 at
// 8.5), and every number a snippet states is one the page's body shows.
describe('the 2026-12-07 blog snippets say the query and only numbers the body shows', () => {
  const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const bodyText = html => decode(html.slice(html.indexOf('<body')).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

  it('/blog/left-join-vs-inner-join/ leads with the comparison and states the 40 and 46 the page runs', () => {
    const html = read('src/blog/left-join-vs-inner-join.html');
    const f = snippetFields(html);
    expect(f.title).toMatch(/^LEFT JOIN vs INNER JOIN: /);
    expect(f.description).toMatch(/^LEFT JOIN vs INNER JOIN /);
    expect(f.description).toMatch(/INNER returns 40 rows, LEFT returns 46/);
    expect(f.description).toMatch(/the 6 extra are customers with no orders/);
    const body = bodyText(html);
    expect(body).toContain('INNER JOIN — 40 rows');
    expect(body).toContain('LEFT JOIN — 46 rows');
    expect(body).toMatch(/6 of the 16 customers have never placed an order/);
  });

  it('/blog/is-null-vs-equals-null/ leads with the comparison and states the 7 and 0 the page runs', () => {
    const html = read('src/blog/is-null-vs-equals-null.html');
    const f = snippetFields(html);
    expect(f.title).toMatch(/^IS NULL vs = NULL in SQL: /);
    expect(f.description).toMatch(/^IS NULL vs = NULL in SQL /);
    expect(f.description).toMatch(/IS NULL returns 7 rows, = NULL returns 0/);
    const body = bodyText(html);
    expect(body).toMatch(/WHERE manager_id IS NULL returns 7 rows/);
    expect(body).toMatch(/WHERE manager_id = NULL returns 0 rows/);
  });

  it('/blog/sql-anti-join/ leads with "anti join" and states the 6 the page runs', () => {
    const html = read('src/blog/sql-anti-join.html');
    const f = snippetFields(html);
    expect(f.title).toMatch(/^SQL Anti Join: /);
    expect(f.description).toMatch(/^Anti join in SQL: /);
    expect(f.description).toMatch(/all return 6/);
    for (const spelling of ['LEFT JOIN … IS NULL', 'NOT EXISTS', 'NOT IN']) expect(f.description).toContain(spelling);
    expect(bodyText(html)).toMatch(/all three return the same 6 customers/);
  });

  it('the Article headline is the title, so the share card and the result agree', () => {
    for (const p of ['left-join-vs-inner-join', 'is-null-vs-equals-null', 'sql-anti-join']) {
      const html = read(`src/blog/${p}.html`);
      const headline = (/"@type":"Article","headline":"([^"]*)"/.exec(html) || [])[1];
      expect(headline, p).toBe(stripBrand(snippetFields(html).title));
    }
  });
});

// The count in the Capital One title is the set's, not a typed number.
describe('the Capital One title states the tagged set it opens', () => {
  it('N in "N Questions" equals the challenges tagged Capital One', async () => {
    const vm = await import('node:vm');
    const ctx = { window: {} };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/data/challenge-companies.js'), 'utf8'), ctx);
    const tagged = Object.values(ctx.window.challengeCompanies).filter(v => Array.isArray(v) && v.includes('Capital One')).length;
    const { title, description } = snippetFields(fs.readFileSync(path.join(ROOT, 'src/capital-one-sql-interview.html'), 'utf8'));
    expect(title).toMatch(/\(\d{4}\)/);
    // 2026-12-01 (C5, B6 S2): the title spends its room on "Data Analyst" and
    // "CodeSignal"; the count moved to the description. A count, if one comes
    // back to the title, is still the set's.
    const inTitle = title.match(/(\d+) Questions/);
    if (inTitle) expect(Number(inTitle[1])).toBe(tagged);
    expect(Number(description.match(/(\d+) runnable questions/)[1])).toBe(tagged);
  });
});

// 2026-12-17: Bing's URL Inspection flagged "Title too long" and "Meta
// Description too long or too short" on both Capital One pages. Bing does not
// publish its numbers; the figures third-party tools agree on are a title of
// at most 65 characters and a description of at most 160, so the two pages
// Bing flagged are held to that, inside this file's own 120 floor. The
// company page's title is the one exception, and only until the 12-22 read of
// #505 (company-pages-off-page-one-2026-12-13.md §3 holds it until then): its
// 67 characters fit TITLE_MAX; shorten it after that read and drop the entry.
export const BING_TITLE_MAX = 65;
export const BING_DESC_MAX = 160;
const BING_TITLE_HELD = new Set(['src/capital-one-sql-interview.html']);
describe('the two Capital One pages fit Bing\'s snippet window', () => {
  for (const src of ['src/capital-one-sql-interview.html', 'src/blog/capital-one-codesignal-data-analyst-assessment.html']) {
    it(src, () => {
      const { title, description } = snippetFields(fs.readFileSync(path.join(ROOT, src), 'utf8'));
      if (!BING_TITLE_HELD.has(src)) expect(title.length, title).toBeLessThanOrEqual(BING_TITLE_MAX);
      expect(description.length, description).toBeLessThanOrEqual(BING_DESC_MAX);
      expect(description.length, description).toBeGreaterThanOrEqual(DESC_MIN);
    });
  }
});

// B6 S2 (competitors-2026-11-30 §8): the page was invisible on "Capital One
// SQL interview" while guides naming the data-analyst CodeSignal screen
// ranked. Title and H1 name the role and the platform; the platform only as
// candidates report it (CLAUDE.md: never as Capital One's own statement).
describe('the Capital One title and H1 name the data-analyst CodeSignal screen', () => {
  const html = fs.readFileSync(path.join(ROOT, 'src/capital-one-sql-interview.html'), 'utf8');
  const { title } = snippetFields(html);
  const h1 = decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  it('the title names Capital One, Data Analyst, SQL and CodeSignal', () => {
    for (const w of ['Capital One', 'Data Analyst', 'SQL', 'CodeSignal']) expect(title, w).toContain(w);
  });

  it('the H1 names the role and the platform, framed as what candidates report', () => {
    expect(h1).toContain('Capital One SQL Interview');
    expect(h1).toMatch(/Data Analyst CodeSignal assessment, as candidates report it/);
  });

  it('neither says CodeSignal is Capital One\'s own statement', () => {
    for (const t of [title, h1]) {
      expect(t).not.toMatch(/Capital One(?:'s)? (?:uses|says|requires|official)|official Capital One|Capital One's CodeSignal/i);
    }
  });
});

// Every company page and every blog post (new-content QA 2026-11-23, D5).
// PayPal 82, Chime 78, Coinbase 77, Monzo 75 and the Revolut blog post 78
// shipped over TITLE_MAX in November because nothing checked a page that was
// not in SNIPPET_PAGES. A ratchet: every page in the two families stays at
// or under TITLE_MAX, except the ones listed here, which were over it on
// 2026-11-23 and get shortened one read at a time. The list may only shrink:
// a listed page that now fits must leave it.
export const TITLE_OVER_CAP_2026_11_23 = new Set([
  'airbnb-sql-interview.html',
  'anthropic-sql-interview.html',
  'bloomberg-sql-interview.html',
  'doordash-sql-interview.html',
  'goldman-sachs-sql-interview.html',
  'google-sql-interview.html',
  'jpmorgan-sql-interview.html',
  'linkedin-sql-interview.html',
  'meta-sql-interview.html',
  'microsoft-sql-interview.html',
  'morgan-stanley-sql-interview.html',
  'netflix-sql-interview.html',
  'nvidia-sql-interview.html',
  'openai-sql-interview.html',
  'ramp-sql-interview.html',
  'shopify-sql-interview.html',
  'snowflake-sql-interview.html',
  'spotify-sql-interview.html',
  'tiktok-sql-interview.html',
  'uber-sql-interview.html',
  'walmart-sql-interview.html',
  'wise-sql-interview.html',
  'blog/sql-case-when-tutorial.html',
  'blog/sql-cte-tutorial.html',
  'blog/sql-for-ai-company-interviews.html',
  'blog/sql-for-fraud-analytics.html',
  'blog/sql-group-by-tutorial.html',
  'blog/sql-join-nedir.html',
  'blog/time-series-sql-hardware-interviews.html',
  'blog/what-is-a-cte-in-sql.html',
  'blog/where-vs-having.html',
]);

describe('every company page and blog post: title within the cap (ratchet)', () => {
  const pages = [
    ...fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('-sql-interview.html')),
    ...fs.readdirSync(path.join(ROOT, 'src/blog')).filter(f => f.endsWith('.html')).map(f => `blog/${f}`),
  ];
  it('finds both families', () => {
    expect(pages.filter(p => p.startsWith('blog/')).length).toBeGreaterThan(10);
    expect(pages.filter(p => !p.startsWith('blog/')).length).toBeGreaterThan(20);
  });
  it(`no page outside the 2026-11-23 list has a title over ${TITLE_MAX} characters`, () => {
    const over = pages
      .map(p => [p, snippetFields(fs.readFileSync(path.join(ROOT, 'src', p), 'utf8')).title || ''])
      .filter(([p, t]) => t.length > TITLE_MAX && !TITLE_OVER_CAP_2026_11_23.has(p))
      .map(([p, t]) => `${p}: ${t.length} "${t}"`);
    expect(over).toEqual([]);
  });
  it('the list only shrinks: every listed page exists and is still over the cap', () => {
    const stale = [...TITLE_OVER_CAP_2026_11_23].filter(p => {
      const f = path.join(ROOT, 'src', p);
      return !fs.existsSync(f) || (snippetFields(fs.readFileSync(f, 'utf8')).title || '').length <= TITLE_MAX;
    });
    expect(stale).toEqual([]);
  });
  it('the five pages the QA found are not on the list', () => {
    for (const p of ['paypal-sql-interview.html', 'chime-sql-interview.html', 'coinbase-sql-interview.html', 'monzo-sql-interview.html', 'blog/revolut-data-analyst-sql-screen.html']) {
      expect(pages).toContain(p);
      expect(TITLE_OVER_CAP_2026_11_23.has(p)).toBe(false);
    }
  });
});

describe('C1 12-07 snippets: the Article JSON-LD says what the meta says, and no engine-universal claim', () => {
  // Q1 on #588 (2026-12-07): the Article description still held the old
  // text on all three pages, and "= NULL returns 0, on every engine" is
  // false (SQL Server with ANSI_NULLS OFF).
  for (const slug of ['left-join-vs-inner-join', 'is-null-vs-equals-null', 'sql-anti-join']) {
    it(`${slug}: Article description equals the meta description`, () => {
      const html = fs.readFileSync(path.join(ROOT, `src/blog/${slug}.html`), 'utf8');
      const meta = html.match(/<meta name="description" content="([^"]*)"/)[1];
      const art = html.match(/"@type":"Article"[^}]*?"description":"([^"]*)"/);
      expect(art, 'Article JSON-LD description missing').toBeTruthy();
      expect(art[1]).toBe(meta);
      expect(html).not.toMatch(/on every engine/i);
    });
  }
});
