// The 30-Day screen's data (2026-12-09). Two files define it:
// window.sqlChallenge30Days (thirty-day-complete-1.js + -2.js: 30 days, five
// questions each) and window.thirtyDayChallenge (thirty-day-challenge.js).
// app.jsx takes sqlChallenge30Days first and reaches into thirtyDayChallenge
// only for `weeks` and `rewards`, which sqlChallenge30Days lacks. The older
// 30-day list inside thirtyDayChallenge was never shown and was ~14 kB of
// data.js gzipped; it came out to make room for the joins and records pack
// (challenges 372-379) inside the data.js budget. This pins the three facts
// that made that safe, so neither file can drift into needing the other's
// days.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const sb = { window: {}, console: { log() {}, warn() {} } };
vm.createContext(sb);
for (const f of ['thirty-day-challenge.js', 'thirty-day-complete-1.js', 'thirty-day-complete-2.js']) {
  vm.runInContext(read(`src/data/${f}`), sb);
}
const { sqlChallenge30Days: full, thirtyDayChallenge: meta } = sb.window;
const app = read('src/app.jsx');

describe('30-Day data', () => {
  it('app.jsx reads sqlChallenge30Days first, and thirtyDayChallenge only for weeks and rewards', () => {
    expect(app).toContain('const thirtyDayData = window.sqlChallenge30Days || window.thirtyDayChallenge ||');
    const reads = [...app.matchAll(/window\.thirtyDayChallenge\??\.(\w+)/g)].map(m => m[1]);
    expect([...new Set(reads)].sort()).toEqual(['rewards', 'weeks']);
  });

  it('sqlChallenge30Days carries all 30 days and no weeks or rewards of its own', () => {
    expect(full.days).toHaveLength(30);
    expect(full.days.map(d => d.day)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(full.weeks).toBeUndefined();
    expect(full.rewards).toBeUndefined();
  });

  it('thirtyDayChallenge carries the weeks and rewards, and no days list', () => {
    expect(meta.weeks).toHaveLength(5);
    expect(meta.rewards).toMatchObject({ daily: 25, weekComplete: 100, challengeComplete: 500 });
    expect(meta.days).toBeUndefined();
  });
});
