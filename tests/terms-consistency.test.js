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
import {
  renderTierBlock, renderBillingBlock, renderLifetimeRefund, applyAll, tutorDailyLimits, freeMocks, START, END,
  TERMS_FILE, REFUND_FILE, LIFETIME_REFUND_DAYS, LIFETIME_REFUND_MAX_CHALLENGES,
} from '../scripts/build-terms.mjs';
import { TRIAL_TERMS, TRIAL_CARD_COPY } from '../src/utils/checkout-session.js';
import { FREE_SOLVE_QUOTA, THIRTY_DAY_RETIRES, COMPANY_SET_FREE_COUNT } from '../src/utils/free-tier-boundary.js';
import { TUTOR_GUEST_DAILY_LIMIT, TUTOR_FREE_DAILY_LIMIT } from '../src/utils/tutor-limits.js';
import { READINESS_SKILLS } from '../src/data/readiness-questions.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const POLICY = ['public/terms.html', 'public/refund.html', 'public/privacy.html'];
const text = html => html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

describe('/terms/ §4 is generated from the gates', () => {
  const terms = read('public/terms.html');

  it('every committed block is exactly the generator\'s output (edit scripts/build-terms.mjs, then npm run build)', () => {
    expect(terms).toContain(START);
    expect(terms).toContain(END);
    for (const file of [TERMS_FILE, REFUND_FILE]) {
      const html = fs.readFileSync(file, 'utf8');
      expect(applyAll(file, html), `${path.relative(ROOT, file)} differs from scripts/build-terms.mjs — run \`node scripts/build-terms.mjs\``).toBe(html);
    }
  });

  it('states the free tier with the gates\' numbers', () => {
    const block = text(renderTierBlock());
    expect(block).toContain(`${FREE_SOLVE_QUOTA} free challenge solves — any Easy or Medium challenge, or a Hard preview`);
    expect(block).toContain(`the first ${COMPANY_SET_FREE_COUNT} challenges are free to try, within your ${FREE_SOLVE_QUOTA} free solves`);
    // retiring since 2026-12-22: the Terms say until when, and offer it to nobody
    expect(block).toContain(`It stays open to Pro accounts and to accounts that have started it until ${THIRTY_DAY_RETIRES}`);
    expect(block).not.toMatch(/days of the 30-Day Challenge are free/);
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
    // a quarterly holder is Pro at the monthly cap, never the guest fallback
    const q = read('supabase/functions/ai-tutor/index.ts').match(/const DAILY_LIMITS[^=]*=\s*\{([\s\S]*?)\};/)[1].match(/\bquarterly:\s*(\d+)/);
    expect(q, 'DAILY_LIMITS has a quarterly row').toBeTruthy();
    expect(Number(q[1])).toBe(l.monthly);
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

  it('§5 states the checkout trial in the checkout\'s own words, and that prices may differ by region', () => {
    const t = text(terms);
    expect(t).toContain(`“${TRIAL_TERMS}”`);
    expect(t).toContain(`“${TRIAL_CARD_COPY.monthly}” or “${TRIAL_CARD_COPY.annual}”`);
    expect(t).toMatch(/if you have no trial on record/);
    expect(t).toContain('Prices may differ by region; the checkout page shows the price that applies to you.');
    expect(text(renderBillingBlock({ trialOn: false, regionalOn: false }))).not.toMatch(/trial|region/i);
  });

  it('the Lifetime refund rule is one sentence from one constant, on /terms/ and /refund/ alike', () => {
    const n = LIFETIME_REFUND_MAX_CHALLENGES;
    const refund = read('public/refund.html');
    expect(text(terms)).toContain(`within ${LIFETIME_REFUND_DAYS} days of purchase if you have completed ${n} or fewer challenges`);
    expect(text(refund)).toContain(`within ${LIFETIME_REFUND_DAYS} days of purchase, provided you have completed ${n} or fewer challenges`);
    expect(terms).toContain(renderLifetimeRefund('terms'));
    expect(refund).toContain(renderLifetimeRefund('refund'));
    for (const [p, h] of [['terms', terms], ['refund', refund]]) {
      expect(text(h), p).not.toMatch(/fewer than \d+ challenges|not completed more than|\d+\+ challenges completed/i);
    }
  });

  it('carries a Last updated date, and a dated "What changed" box for it (§12 promises notice)', () => {
    const m = terms.match(/<p class="updated">Last updated: ([A-Z][a-z]+) (\d{1,2}), (20\d\d)<\/p>/);
    expect(m).toBeTruthy();
    const box = terms.match(/What changed on (\d{1,2}) ([A-Z][a-z]+) (20\d\d)/);
    expect(box, 'the "What changed" box').toBeTruthy();
    expect(`${box[2]} ${box[1]}, ${box[3]}`, 'the box is dated the same day as Last updated').toBe(`${m[1]} ${m[2]}, ${m[3]}`);
    expect(read('public/refund.html')).toMatch(/<p class="updated">Last updated: [A-Z][a-z]+ \d{1,2}, 20\d\d<\/p>/);
  });
});

describe('no policy page carries the pre-quota tier or an unlimited claim', () => {
  for (const p of POLICY) {
    it(p, () => {
      const t = text(read(p));
      // The one allowed use is the denial itself ("is not unlimited on any plan").
      expect(t.replace(/\bis not unlimited on any plan\b/gi, ''), `${p}: "unlimited"`).not.toMatch(/\bunlimited\b/i);
      expect(t, `${p}: the pre-quota free tier`).not.toMatch(/access to Easy and Medium challenges/i);
      expect(t, `${p}: "one mock interview"`).not.toMatch(/\bone mock interview\b/i);
    });
  }
});

// A daily AI call count stated anywhere on the site is one the server enforces
// (review of #690: /sql-tutorial/ said "the AI Coach (10 calls per day)" in
// its FAQ and its JSON-LD while the free account's cap is 20).
describe('every "N … calls a day" on the site is a cap in ai-tutor DAILY_LIMITS', () => {
  const caps = new Set(Object.values(tutorDailyLimits()));
  const walk = dir => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(d =>
    d.isDirectory() ? walk(`${dir}/${d.name}`) : d.name.endsWith('.html') ? [`${dir}/${d.name}`] : []);
  const files = [...walk('src'), ...POLICY];
  it(`scans ${files.length} pages (src/**/*.html and the policy pages)`, () => {
    expect(files.length).toBeGreaterThan(100);
    const bad = [];
    let seen = 0;
    for (const f of files) {
      const raw = read(f);
      for (const m of raw.matchAll(/(\d+)\s*(?:free )?(?:AI )?(?:tutor |Coach )?calls?\s*(?:\/|a |per )\s*day/gi)) {
        seen++;
        if (!caps.has(Number(m[1]))) bad.push(`${f}: "${m[0]}"`);
      }
    }
    expect(seen, 'not vacuous: the site does state daily call counts').toBeGreaterThan(0);
    expect(bad).toEqual([]);
  });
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
