// The interview hub's first screen and four-stage plan (C1/C5, 2026-12-12).
//
// /sql-interview-prep/ is the best-converting door we read (90 days to
// 2026-12-12) and ranks 19.6 for "sql interview preparation course". The page
// now opens on a first screen (Start with, the readiness test, the free mock,
// one Pro line) and a plan in four stages, both written by
// scripts/interview-hub-plan.mjs through scripts/build-interview-hub.mjs.
//
// What this test holds:
//   - both blocks are what the generator writes today, the first screen sits
//     in the hero and the plan above the company grid, in src and in public/;
//   - "Start with" is a free Medium of the general bank, the first in
//     CURRICULUM order — never the first Medium by raw id (challenge 1, the
//     raw-array trap in CLAUDE.md);
//   - every /app/ link in the blocks carries src=interview-prep-start or
//     src=interview-prep-plan, and so does every readiness-test link;
//   - every number stated is the product's own (readiness questions and
//     skills, the free mock, the Pro mock count, the trap pages, the company
//     pages); no price, no frequency claim, no promise about the interview;
//   - the snippet and the H1 say "SQL interview preparation course"; the FAQ
//     answers "Is this a course?" and "How long" with no number, and its
//     JSON-LD equals the visible FAQ.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  hubFacts, hubFirstQuestion, startBlock, planBlock, START_MARKERS, PLAN_MARKERS, START_SRC, PLAN_SRC,
} from '../scripts/interview-hub-plan.mjs';
import { loadPlanContext, planEligible } from '../scripts/build-prep-plan-page.mjs';
import { QUESTIONS as READINESS_QUESTIONS } from '../src/data/readiness-questions.js';
import { FREE_MOCK_ID } from '../src/utils/free-tier-boundary.js';
import { loadMocks } from '../scripts/build-mock-interview-page.mjs';
import { canStartMock, freePreviewCount } from '../src/utils/case-round.js';
import { withoutNofollow } from '../scripts/app-links-nofollow.mjs'; // built pages carry rel="nofollow" on app links

const read = rel => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const exists = rel => fs.existsSync(new URL(`../${rel}`, import.meta.url));
const SRC = 'src/sql-interview-prep.html';
const BUILT = 'public/sql-interview-prep/index.html';
const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = html => unescape(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const slice = (html, [a, b]) => {
  const i = html.indexOf(a);
  const j = html.indexOf(b);
  return i >= 0 && j > i ? html.slice(i, j + b.length) : '';
};

const cx = loadPlanContext();
const facts = hubFacts(cx);
const page = read(SRC);
const start = slice(page, START_MARKERS);
const plan = slice(page, PLAN_MARKERS);

// No interview-frequency claim (tests/seo-consistency.test.js has the site-wide
// list; this one is stricter for copy written here) and no outcome promise.
const FREQUENCY = /most[- ](?:asked|tested|common|popular|often)|\bfrequen|\b(?:often|usually|typically|commonly|always) (?:asked|tested)\b|\b\d{1,3}% of\b|\binterviewers (?:love|always)\b/i;
const PROMISE = /\bguarantee|\binterview[- ]ready\b|\bpass (?:the|your) (?:interview|screen)\b|\bland (?:the|a) job\b|\bget (?:hired|the offer)\b|\bace (?:the|your)\b/i;
const PRICE = /\$\s?\d|\b\d+\s?\/\s?(?:mo|month|yr|year)\b|\bper month\b/i;

describe('the blocks are generated and placed', () => {
  it('src carries exactly what the generator writes today', () => {
    expect(start, 'first-screen markers missing').not.toBe('');
    expect(plan, 'plan markers missing').not.toBe('');
    expect(start).toBe(startBlock(facts));
    expect(plan).toBe(planBlock(facts));
  });

  it('the first screen is inside the hero, after the CTA row; the plan is above the company grid', () => {
    const hero = page.indexOf('<section class="hero"');
    const heroEnd = page.indexOf('</section>', hero);
    const at = page.indexOf(START_MARKERS[0]);
    expect(at).toBeGreaterThan(page.indexOf('Pick a Company', hero));
    expect(at).toBeLessThan(heroEnd);
    expect(page.indexOf(PLAN_MARKERS[0])).toBeGreaterThan(heroEnd);
    expect(page.indexOf(PLAN_MARKERS[0])).toBeLessThan(page.indexOf('<section id="companies"'));
    expect(page.match(/id="plan"/g)).toHaveLength(1);
  });

  it('the served copy carries both blocks', () => {
    if (!exists(BUILT)) return; // not built in this checkout; src is the source of truth
    const built = withoutNofollow(read(BUILT));
    expect(slice(built, START_MARKERS)).toBe(start);
    expect(slice(built, PLAN_MARKERS)).toBe(plan);
  });
});

describe('"Start with" is a free Medium, first in curriculum order', () => {
  const m = /href="\/app\/\?challenge=(\d+)&amp;src=interview-prep-start"/.exec(start);
  const id = m && Number(m[1]);
  const c = cx.bank.find(x => x.id === id);

  it('links a Medium of the general bank, free', () => {
    expect(c, 'no Start-with challenge link').toBeTruthy();
    expect(c.difficulty).toBe('Medium');
    expect(planEligible(c, cx)).toBe(true); // not a sector track, not a signed company set, no DML
    expect(c.type).not.toBe('debug');
    expect(text(start)).toContain(`${c.title} (Medium, free)`);
  });

  // Pinned by hand, not recomputed with the generator's own comparator (that
  // would pass whatever the generator does). 107 is the first general Medium
  // of the learning path on the live bank of 2026-12-12 (CLAUDE.md: "post-Medium
  // #1 → #107"). If the roadmap or the bank moves it, re-derive by hand and
  // update this number in the same commit.
  const EXPECTED_FIRST = 107;

  it('is the curriculum\'s first general Medium (107), never challenge 1 or the first Medium by raw id', () => {
    expect(id).toBe(EXPECTED_FIRST);
    expect(hubFirstQuestion(cx).id).toBe(EXPECTED_FIRST);
    expect(id, 'challenge 1 is the raw-array trap').not.toBe(1);
    const raw = cx.bank.find(x => x.difficulty === 'Medium');
    expect(id, 'raw bank order picked the Start-with question').not.toBe(raw.id);
  });
});

describe('every link into the app carries its door', () => {
  for (const [name, block, src] of [['first screen', start, START_SRC], ['plan', plan, PLAN_SRC]]) {
    it(`the ${name}: every /app/ and readiness link has src=${src}`, () => {
      const hrefs = [...block.matchAll(/href="([^"]*)"/g)].map(x => x[1]);
      const app = hrefs.filter(h => h.startsWith('/app/'));
      const readiness = hrefs.filter(h => h.startsWith('/sql-interview-readiness-test/'));
      expect(app.length).toBeGreaterThan(0);
      expect(readiness.length).toBeGreaterThan(0);
      for (const h of [...app, ...readiness]) expect(h, h).toMatch(new RegExp(`[?&](?:amp;)?src=${src}(?:&|$)`));
    });
  }

  // #686 review: a paid mock a free person can start (canStartMock — its
  // first freeQuestionCount questions) must never be called Pro whole, and a
  // mock nobody free can start must never be offered as free.
  it('the Pro wording follows canStartMock: every startable paid mock is named as free to try, no other', () => {
    const NUM = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six' };
    const mocks = loadMocks();
    const startable = mocks.filter(m => !m.isFree && canStartMock(m, false));
    for (const block of [start, plan]) {
      const t = text(block);
      for (const m of startable) {
        const n = freePreviewCount(m);
        expect(t, m.id).toContain(`the first ${n === 1 ? 'question' : `${NUM[n] || n} questions`} of the ${m.title}`);
      }
      for (const m of mocks.filter(x => !canStartMock(x, false))) {
        expect(t, `${m.id} offered as free`).not.toMatch(new RegExp(`of the ${m.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
      }
    }
    expect(text(start)).toMatch(startable.length ? /free to try/ : /mock interviews in full, including the ones for [^.(]*\./);
    expect(text(plan)).toMatch(startable.length ? /are Pro, except .* which you can sit free\./ : /are Pro\./);
  });

  it('the free mock is the one free mock', () => {
    expect(facts.freeMock.id).toBe(FREE_MOCK_ID);
    expect(start).toContain(`/app/?interview=${FREE_MOCK_ID}&amp;src=${START_SRC}`);
    expect(plan).toContain(`/app/?interview=${FREE_MOCK_ID}&amp;src=${PLAN_SRC}`);
  });
});

describe('what the blocks say', () => {
  const words = text(start + plan);

  it('every number is the product\'s own', () => {
    expect(READINESS_QUESTIONS.length).toBe(facts.readinessCount);
    expect(words).toMatch(new RegExp(`\\b${facts.freeMock.questionsCount} written SQL questions,? (?:in )?${facts.freeMock.minutes} minutes`));
    expect(words).toContain(`the ${facts.companies} pages below`);
    expect(facts.proMocks).toBeGreaterThan(0);
    // the readiness test covers fewer skills than the Skillmap has: never "nine" for it
    expect(facts.readinessSkills).toBeLessThan(facts.skills);
    expect(words).not.toMatch(/readiness test[^.]*nine skills/i);
  });

  it('no frequency claim, no outcome promise, no price', () => {
    for (const re of [FREQUENCY, PROMISE, PRICE]) expect(words).not.toMatch(re);
  });
});

describe('the snippet, the H1 and the FAQ', () => {
  const head = page.slice(0, page.indexOf('</head>'));
  const title = unescape(/<title>([^<]*)<\/title>/.exec(head)[1]);
  const desc = unescape(/<meta name="description" content="([^"]*)"/.exec(head)[1]);
  const h1 = text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(page)[1]);

  it('say "SQL interview preparation course", plan and guide, with the brand', () => {
    expect(title).toMatch(/^SQL Interview Preparation Course: /);
    expect(title).toMatch(/Plan/);
    expect(title).toMatch(/\| SQLQuest\.app$/);
    expect(desc).toMatch(/^A SQL interview preparation course and guide in four stages/);
    expect(h1).toMatch(/SQL Interview Preparation Course/);
    for (const s of [title, desc]) for (const re of [FREQUENCY, PROMISE, PRICE]) expect(s).not.toMatch(re);
  });

  // The FAQ is rendered from `const FAQS` in the page's script; the JSON-LD
  // must say exactly what is shown (Google's rule; assistants read the schema).
  const ld = JSON.parse(/<script type="application\/ld\+json">\s*(\{\s*"@context": "https:\/\/schema\.org",\s*"@type": "FAQPage"[\s\S]*?)<\/script>/.exec(page)[1]);
  const schema = ld.mainEntity.map(q => [q.name, q.acceptedAnswer.text]);
  const visible = (() => {
    const src = /const FAQS=(\[[\s\S]*?\n\]);/.exec(page)[1];
    return vm.runInNewContext(src);
  })();

  it('the FAQ JSON-LD equals the visible FAQ', () => {
    expect(schema).toEqual(visible.map(([q, a]) => [q, a]));
  });

  it('answers "Is this a course?", "How long", "How many" and "hardest" honestly: no number, no company ranking', () => {
    const byQ = Object.fromEntries(visible);
    const course = byQ['Is this a SQL interview preparation course?'];
    expect(course).toMatch(/not a video course/);
    const long = byQ['How long does it take to prepare for a SQL interview?'];
    expect(long).toMatch(/we have not measured/);
    expect(long).not.toMatch(/\d/);
    // "How many" (it gave 60-80 / 100+ / 150+ problems, unsourced) answers by
    // the plan; "Which companies ask the hardest" (it ranked thirteen
    // companies in tiers, unsourced) names no company.
    const many = byQ['How many SQL questions should I practice before an interview?'];
    expect(many).not.toMatch(/\d/);
    expect(many).toMatch(/readiness test/);
    const hardest = byQ['Which companies ask the hardest SQL interviews?'];
    expect(hardest).toMatch(/We do not rank companies/);
    expect(hardest).not.toMatch(/\b(?:Meta|Google|Amazon|Stripe|Databricks|Netflix|Uber|Airbnb|Apple|JPMorgan|Shopify|Spotify)\b/);
    for (const q of ['How do I prepare for a SQL interview?', 'Is this a SQL interview preparation course?', 'How long does it take to prepare for a SQL interview?', 'How many SQL questions should I practice before an interview?', 'Which companies ask the hardest SQL interviews?']) {
      for (const re of [FREQUENCY, PROMISE, PRICE]) expect(byQ[q], q).not.toMatch(re);
    }
  });
});
