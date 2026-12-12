// /weekly/ shows the current ISO week on the live site (2026-12-12).
//
// On 2026-12-12 (W50) the live /weekly/ still showed W47, with W48 as "next
// week" — a list maintainer declined SQL Quest for it (awelist/awesome-sql#48:
// "does not demonstrate the stated ongoing weekly publication cadence").
// Root cause: on 11-22 (#83) build-weekly.js left `npm run build` so a local
// rebuild would leave the tree clean, and moved to `npm run build:weekly`,
// which nothing runs. The deploy build is `npm run build`, so production kept
// serving the committed snapshot. The weekly pick itself never runs dry: it is
// a deterministic rotation over the Easy/Medium bank, not an authored list.
//
// Now: vercel.json builds with `npm run build:deploy` = the everyday build,
// then the weekly pages, rendered for the week the deployment is made in
// (never committed); scripts/deploy-decide.sh redeploys a live build from an
// earlier ISO week (tests/deploy-prod.test.js); and the week stepping honours
// 53-week years (2026 has a W53).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  getISOWeek, formatWeekLabel, selectWeeklyChallenge, eligibleWeeklyChallenges, shiftISOWeek, isoWeeksInYear,
} from '../src/utils/weekly-challenge.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const pkg = JSON.parse(read('package.json'));
const vercel = JSON.parse(read('vercel.json'));

const bank = (() => {
  const sandbox = { window: {} };
  vm.runInNewContext(read('src/data/challenges.js'), sandbox, { filename: 'challenges.js' });
  return sandbox.window.challengesData;
})();

describe('the deploy build renders /weekly/ for the week it runs in', () => {
  const deploy = pkg.scripts['build:deploy'] || '';

  it('vercel.json builds with build:deploy', () => {
    expect(vercel.buildCommand).toBe('npm run build:deploy');
  });

  it('build:deploy = the everyday build, then the weekly pages and their post-steps', () => {
    const steps = deploy.split('&&').map(s => s.trim());
    expect(steps[0]).toBe('npm run build');
    const at = steps.indexOf('node scripts/build-weekly.js');
    expect(at, 'build:deploy renders the weekly pages').toBeGreaterThan(0);
    for (const post of ['node scripts/stamp-app-src.mjs --weekly', 'node scripts/footer-partner-link.mjs', 'node scripts/phone-fit.mjs --weekly']) {
      expect(steps.indexOf(post), post).toBeGreaterThan(at);
    }
  });

  it('build:deploy leaves the sitemap as committed (smoke and IndexNow wait for the served sitemap to equal it)', () => {
    expect(deploy).not.toMatch(/sitemap-lastmod|build-llms-txt|cachebust/);
  });

  it('the everyday build still leaves /weekly/ alone (a rebuild leaves the tree clean)', () => {
    expect(pkg.scripts.build).not.toMatch(/build-weekly/);
  });

  it('build-weekly.js renders the current ISO week from the clock, and steps weeks with shiftISOWeek', () => {
    const src = read('scripts/build-weekly.js');
    expect(src).toMatch(/const currentYW = getISOWeek\(new Date\(\)\);/);
    expect(src).toMatch(/const shiftWeek = shiftISOWeek;/);
    expect(src).not.toMatch(/week > 52|week = 52/);
  });
});

describe('the weekly rotation covers the weeks ahead', () => {
  it('the eligible pool is the live bank\'s Easy/Medium generic challenges, and not small', () => {
    expect(eligibleWeeklyChallenges(bank).length).toBeGreaterThanOrEqual(12);
  });

  it('this week and the next 8 each get a challenge, consecutive labels, no week skipped', () => {
    let yw = getISOWeek(new Date());
    const labels = [];
    const picks = [];
    for (let i = 0; i <= 8; i++) {
      const c = selectWeeklyChallenge(yw, bank);
      expect(c, `no challenge for ${formatWeekLabel(yw)}`).toBeTruthy();
      expect(['Easy', 'Medium']).toContain(c.difficulty);
      labels.push(formatWeekLabel(yw));
      picks.push(c.id);
      const next = shiftISOWeek(yw, 1);
      // consecutive: 4 January is always in W1, so 4 Jan + 7(w-1) days is in week w; a week on is in `next`
      const day = new Date(Date.UTC(yw.year, 0, 4 + (yw.week - 1) * 7));
      const probe = getISOWeek(new Date(day.getTime() + 7 * 86400000));
      expect(formatWeekLabel(next), `after ${labels[i]}`).toBe(formatWeekLabel(probe));
      yw = next;
    }
    expect(new Set(picks.slice(0, 5)).size, 'this week and the next four are five different challenges').toBe(5);
  });

  it('53-week years: 2026 has a W53 and the stepping visits it both ways', () => {
    expect(isoWeeksInYear(2026)).toBe(53);
    expect(isoWeeksInYear(2025)).toBe(52);
    expect(shiftISOWeek({ year: 2026, week: 52 }, 1)).toEqual({ year: 2026, week: 53 });
    expect(shiftISOWeek({ year: 2026, week: 53 }, 1)).toEqual({ year: 2027, week: 1 });
    expect(shiftISOWeek({ year: 2027, week: 1 }, -1)).toEqual({ year: 2026, week: 53 });
    expect(shiftISOWeek({ year: 2025, week: 52 }, 1)).toEqual({ year: 2026, week: 1 });
    expect(shiftISOWeek({ year: 2026, week: 1 }, -1)).toEqual({ year: 2025, week: 52 });
    expect(shiftISOWeek({ year: 2026, week: 50 }, -12)).toEqual({ year: 2026, week: 38 });
  });
});
