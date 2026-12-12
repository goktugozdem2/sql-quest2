// The Terms of Service say what the gates do (2026-12-12).
//
// A curated-list maintainer declined SQL Quest (awelist/awesome-sql#48) over
// "material inconsistencies between the current product pages and the
// published Terms of Service concerning free-tier access and daily AI tutor
// limits". /terms/ §4 had said, since 2026-09-06: Free = "Easy and Medium
// challenges, limited AI tutor usage (3 calls/day), the first 10 days of the
// 30-Day Challenge, and one mock interview"; Pro = "unlimited AI tutor usage".
// The gates said 10 free challenge solves, and the tutor's server caps are
// guest 5 / free 20 / monthly 50 / annual 75 / lifetime 100 a day.
//
// tests/site-counts.test.js now reads the three policy pages too, but its
// free-tier scanner judges a sentence that says "free", and the old §4
// sentence never did ("Free Tier:" sat in its own <strong>). So the page is
// bound here directly: the §4 block must be the generator's output
// (scripts/build-terms.mjs, from the gates' own modules), and no policy page
// may carry the phrasing the pre-quota tier used.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { renderTierBlock, applyTerms, tutorDailyLimits, freeMocks, START, END } from '../scripts/build-terms.mjs';
import { FREE_SOLVE_QUOTA, THIRTY_DAY_FREE_LIMIT, COMPANY_SET_FREE_COUNT } from '../src/utils/free-tier-boundary.js';
import { TUTOR_GUEST_DAILY_LIMIT, TUTOR_FREE_DAILY_LIMIT } from '../src/utils/tutor-limits.js';
import { READINESS_SKILLS } from '../src/data/readiness-questions.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const POLICY = ['public/terms.html', 'public/refund.html', 'public/privacy.html'];
const text = html => html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

describe('/terms/ §4 is generated from the gates', () => {
  const terms = read('public/terms.html');

  it('the committed block is exactly the generator\'s output (edit scripts/build-terms.mjs, then npm run build)', () => {
    expect(terms).toContain(START);
    expect(terms).toContain(END);
    expect(applyTerms(terms), 'public/terms.html §4 differs from scripts/build-terms.mjs — run `node scripts/build-terms.mjs`').toBe(terms);
  });

  it('states the free tier with the gates\' numbers', () => {
    const block = text(renderTierBlock());
    expect(block).toContain(`${FREE_SOLVE_QUOTA} free challenge solves — any Easy or Medium challenge, or a Hard preview`);
    expect(block).toContain(`the first ${COMPANY_SET_FREE_COUNT} challenges are free to try`);
    expect(block).toContain(`The first ${THIRTY_DAY_FREE_LIMIT} days of the 30-Day Challenge are free`);
    expect(block).toMatch(/lessons, the warm-ups, the daily challenge at Easy, the Coach and the Skillmap stay free/);
    const mocks = freeMocks();
    expect(mocks.whole.length + mocks.previews.length, 'some mock is free to start').toBeGreaterThan(0);
    for (const t of mocks.whole) expect(block).toContain(`the ${t} in full`);
    for (const p of mocks.previews) expect(block).toContain(`the first ${p.n} questions of the ${p.title}`);
  });

  it('states every AI tutor cap the server enforces, and the app\'s display module agrees', () => {
    const l = tutorDailyLimits();
    expect(text(terms)).toContain(`${l.guest} calls a day without an account, ${l.free} a day on a free account, ${l.monthly} a day on Pro Monthly and ${l.annual} a day on Pro Annual (Lifetime plans: ${l.lifetime} a day)`);
    expect(l.guest).toBe(TUTOR_GUEST_DAILY_LIMIT);
    expect(l.free).toBe(TUTOR_FREE_DAILY_LIMIT);
  });

  it('the copy follows the committed flags: quota off renders the pre-quota tier, set gate off drops the set sentence', () => {
    const off = text(renderTierBlock({ quotaOn: false, setGateOn: false }));
    expect(off).not.toContain('free challenge solves');
    expect(off).not.toContain('free to try');
    expect(off).toContain('every Easy and Medium challenge and the Hard previews');
  });

  it('the daily challenge is free at Easy only, as the sentence says (app.jsx gate)', () => {
    const app = read('src/app.jsx');
    expect(app).toMatch(/case 'daily': return item !== 'Easy';/);
    expect(app).toMatch(/case '30day': return item > THIRTY_DAY_FREE_LIMIT;/);
    expect(app, 'the 30-day limit is the module\'s, not a local literal').not.toMatch(/const THIRTY_DAY_FREE_LIMIT\s*=/);
  });

  it('carries a Last updated date', () => {
    expect(terms).toMatch(/<p class="updated">Last updated: [A-Z][a-z]+ \d{1,2}, 20\d\d<\/p>/);
  });
});

describe('no policy page carries the pre-quota tier or an unlimited claim', () => {
  const limits = tutorDailyLimits();
  const caps = new Set(Object.values(limits));
  for (const p of POLICY) {
    it(p, () => {
      const t = text(read(p));
      expect(t, `${p}: "unlimited"`).not.toMatch(/\bunlimited\b/i);
      expect(t, `${p}: the pre-quota free tier`).not.toMatch(/access to Easy and Medium challenges/i);
      expect(t, `${p}: "one mock interview"`).not.toMatch(/\bone mock interview\b/i);
      for (const m of t.matchAll(/(\d+)\s*(?:AI )?(?:tutor )?calls?\s*(?:\/|a |per )\s*day/gi)) {
        expect(caps.has(Number(m[1])), `${p}: "${m[0]}" is not a cap in ai-tutor DAILY_LIMITS`).toBe(true);
      }
    });
  }
});

// The readiness test scores READINESS_SKILLS — seven of the nine Skillmap
// skills — and three pages plus three blog posts said "a Skillmap across the
// nine skills" (2026-12-12). The generated pages take the count from the module.
describe('the readiness test is never said to cover all nine skills', () => {
  const files = [
    ...fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('.html')).map(f => `src/${f}`),
    ...fs.readdirSync(path.join(ROOT, 'src/blog')).filter(f => f.endsWith('.html')).map(f => `src/blog/${f}`),
  ];
  it('no page puts "nine skills" in a sentence about the readiness test', () => {
    expect(READINESS_SKILLS.length).toBeLessThan(9);
    const bad = [];
    for (const f of files) {
      const t = text(read(f));
      for (const s of t.split(/(?<=[.!?])\s+/)) {
        if (/readiness test/i.test(s) && /\bnine (?:SQL )?skills\b/i.test(s) && !/\bnine (?:SQL )?skills (?:out )?(?:one )?a day\b/i.test(s)) bad.push(`${f}: ${s.slice(0, 160)}`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('the three generated pages say the module\'s count', () => {
    const w = { 7: 'seven' }[READINESS_SKILLS.length] || String(READINESS_SKILLS.length);
    for (const f of ['src/sql-interview-prep-plan.html', 'src/sql-mock-interview.html', 'src/data-analyst-roadmap.html']) {
      expect(text(read(f)), f).toMatch(new RegExp(`each of the ${w} (?:SQL )?skills it covers`));
    }
  });
});
