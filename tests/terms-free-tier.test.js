// The Terms of Service say what the gates and the tutor's limits do
// (2026-12-12). A list maintainer declined SQL Quest because the Terms still
// described the old free tier ("Easy and Medium challenges", "3 calls/day",
// "unlimited AI tutor") while the product pages said 10 free solves and a
// daily tutor cap. The numbers here are read from the code that enforces them.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { FREE_SOLVE_QUOTA, COMPANY_SET_FREE_COUNT } from '../src/utils/free-tier-boundary.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const terms = fs.readFileSync(path.join(ROOT, 'public/terms.html'), 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const fn = fs.readFileSync(path.join(ROOT, 'supabase/functions/ai-tutor/index.ts'), 'utf8');
const limit = plan => Number(new RegExp(`\\b${plan}:\\s*(\\d+)`).exec(fn.slice(fn.indexOf('const DAILY_LIMITS'), fn.indexOf('};', fn.indexOf('const DAILY_LIMITS'))))[1]);

describe('Terms of Service, section 4', () => {
  it('states the free solve quota and the company-set free count the gates use', () => {
    expect(terms).toContain(`includes ${FREE_SOLVE_QUOTA} challenge solves`);
    expect(terms).toContain(`the first ${COMPANY_SET_FREE_COUNT} questions are free to try`);
    expect(terms).not.toMatch(/Provides access to Easy and Medium challenges/);
  });

  it('states the tutor limits the ai-tutor function enforces', () => {
    expect(terms).toContain(`limited to ${limit('free')} calls a day on a free account and ${limit('guest')} a day without an account`);
    expect(terms).toContain(`${limit('monthly')} calls a day on the Monthly plan and ${limit('annual')} a day on the Annual plan`);
    expect(terms).toContain(`(${limit('lifetime')} tutor calls a day)`);
  });

  it('never promises an unlimited tutor, here or on the homepage', () => {
    expect(terms).not.toMatch(/unlimited AI tutor usage/i);
    expect(terms).toContain('The AI tutor is not unlimited on any plan.');
    const home = fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8');
    expect(home).not.toMatch(/without the daily cap|unlimited (AI )?tutor/i);
    // the app says the same (2026-12-13): Pro raises the limit, it does not remove it
    const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8') + fs.readFileSync(path.join(ROOT, 'src/utils/i18n.js'), 'utf8');
    expect(app).not.toMatch(/daily cap lifted|without the (free tier\\?'s )?daily cap|unlimited AI tutor/i);
  });

  // 2026-12-14: the same maintainer found /sql-tutorial/ saying "the AI Coach
  // (10 calls per day)" while every other page said 20. Any page that puts a
  // number of daily calls beside the tutor or the Coach must use a number the
  // function enforces.
  it('no marketing page states a daily tutor allowance the function does not enforce', () => {
    const allowed = new Set(['free', 'guest', 'monthly', 'annual', 'lifetime'].map(limit));
    const dirs = ['src', 'src/blog', 'src/challenges'];
    const bad = [];
    for (const d of dirs) {
      for (const f of fs.readdirSync(path.join(ROOT, d)).filter(n => n.endsWith('.html'))) {
        const text = fs.readFileSync(path.join(ROOT, d, f), 'utf8').replace(/<[^>]+>/g, ' ');
        const re = /(?:tutor|coach)[^.]{0,40}?\b(\d+)\s+(?:AI\s+)?(?:tutor\s+)?calls?\s+(?:per|a)\s+day|\b(\d+)\s+(?:AI\s+)?(?:tutor|coach)\s+calls?\s+(?:per|a)\s+day/gi;
        let m;
        while ((m = re.exec(text))) {
          const n = Number(m[1] || m[2]);
          if (!allowed.has(n)) bad.push(`${d}/${f}: "${m[0].trim().slice(0, 80)}"`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
