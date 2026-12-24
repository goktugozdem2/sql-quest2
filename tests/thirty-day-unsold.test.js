// The 30-Day Challenge is sold nowhere (founder, 2026-12-22). Read first: 7
// accounts ever finished a day of it and none was active in the last 90
// days, yet the Terms, the homepage's structured data, three comparison
// pages, llms.txt, the Pro modal (four lines) and a trial email named it as
// part of Pro. It is taken off sale now and removed on THIRTY_DAY_RETIRES,
// so nobody loses it without notice. Nobody new is offered it either: a
// path of thirty days started today would be deleted before it ends.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { THIRTY_DAY_RETIRES, showThirtyDayDoor } from '../src/utils/free-tier-boundary.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
const SELLS = /30[- ]day (?:challenge|path|habit)|thirty[- ]day challenge|30 günlük (?:challenge|yol)/i;
const strip = html => html.replace(/<!--[\s\S]*?-->/g, ' ');

describe('no page or email sells it', () => {
  it('every page under src/, the llms template and the mail senders', () => {
    const files = [...walk('src').filter(f => f.endsWith('.html')), 'src/llms.template.md', ...walk('supabase/functions').filter(f => f.endsWith('.ts'))];
    expect(files.length).toBeGreaterThan(60);
    expect(files.filter(f => SELLS.test(strip(read(f))))).toEqual([]);
  });
  it('the Terms name it only to say it ends, with the date', () => {
    const lines = read('public/terms.html').split('\n').filter(l => SELLS.test(l));
    expect(lines.length).toBe(2); // the "what changed" entry and §4
    for (const l of lines) { expect(l).toContain(THIRTY_DAY_RETIRES); expect(l).toMatch(/no longer/); }
    expect(read('public/terms.html')).not.toMatch(/full 30-Day Challenge/);
  });
  it('the Pro modal does not list it', () => {
    const app = read('src/app.jsx');
    expect(app).not.toMatch(/30-day habit|A 30-day path that builds|the full 30-day path/);
    const i = app.indexOf('const renderProFeatureList = ');
    expect(i).toBeGreaterThan(-1);
    expect(app.slice(i, i + 4500)).not.toMatch(SELLS);
  });
});

describe('until it is removed', () => {
  it('Pro accounts and whoever started it keep the door; nobody new gets one', () => {
    expect(showThirtyDayDoor({ isGuest: false, isPro: true, startDate: null })).toBe(true);
    expect(showThirtyDayDoor({ isGuest: false, isPro: false, startDate: '2026-05-01' })).toBe(true);
    expect(showThirtyDayDoor({ isGuest: false, isPro: false, startDate: null })).toBe(false);
    expect(showThirtyDayDoor({ isGuest: true, isPro: false, startDate: '2026-05-01' })).toBe(false);
  });
  it('the app draws the door through that rule, and the screen states the date', () => {
    const app = read('src/app.jsx');
    expect(app).toMatch(/\{showThirtyDayDoor\(\{ isGuest, isPro, startDate: [^\n]*\}\) && \(\s*<button\s*data-testid="thirty-day-door"/);
    expect(app).toMatch(/data-testid="thirty-day-retires"[^\n]*\{THIRTY_DAY_RETIRES\}/);
  });
});
