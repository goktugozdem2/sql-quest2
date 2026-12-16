// Design rules, mechanical half (2026-12-16, design review + founder's go).
// DESIGN.md: three brand colours with fixed jobs (purple brand, yellow
// action, green success), no blue/cyan/teal in UI chrome, no gradients,
// nothing under 12px. Pass A rewrote the app to match; this keeps it there.
// The SQL syntax palette (keyword blue #7CC4FF) is brand for code and stays.
// Notes: docs/plans/design-review-2026-12-16.md.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const entries = fs.readdirSync(path.join(ROOT, 'src')).filter(d => fs.existsSync(path.join(ROOT, 'src', d, 'entry.jsx'))).map(d => `src/${d}/entry.jsx`);
const components = fs.readdirSync(path.join(ROOT, 'src/components')).filter(f => f.endsWith('.jsx')).map(f => `src/components/${f}`);
// Data files that carry class names the app renders (the 30-day week colours).
const DATA = ['src/data/thirty-day-challenge.js'];
const FILES = ['src/app.jsx', ...entries, ...components, ...DATA];

const hits = (re) => FILES.flatMap(f => {
  const out = [];
  read(f).split('\n').forEach((line, i) => { for (const m of line.matchAll(re)) out.push(`${f}:${i + 1} ${m[0]} | ${line.trim()}`); });
  return out;
});

describe('design rules over the app source', () => {
  it('scans the app, every lazy bundle entry and the components', () => {
    expect(FILES).toContain('src/app.jsx');
    expect(entries.length).toBeGreaterThanOrEqual(5);
  });
  it('nothing is set under 12px', () => {
    expect(hits(/(?<![\w-])(?:[a-z-]+:)*text-\[(?:[0-9]|1[01])(?:\.\d+)?px\]/g).map(h => h.split(" | ")[0])).toEqual([]);
  });
  it('no gradients in Tailwind classes', () => {
    expect(hits(/(?<![\w-])(?:[a-z-]+:)*bg-gradient-to-(?:r|l|t|b|br|bl|tr|tl)(?![\w-])/g).map(h => h.split(" | ")[0])).toEqual([]);
    expect(hits(/(?<![\w-])(?:[a-z-]+:)*(?:from|via|to)-(?:slate|gray|zinc|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}/g).map(h => h.split(" | ")[0])).toEqual([]);
  });
  it('no blue, cyan, sky, indigo, teal, pink, fuchsia, emerald or lime Tailwind colour in UI chrome', () => {
    expect(hits(/(?<![\w-])(?:[a-z-]+:)*(?:text|bg|border|ring|divide|outline|shadow|accent|fill|stroke|placeholder|decoration)-(?:blue|cyan|sky|indigo|teal|pink|fuchsia|emerald|lime)-\d{2,3}/g).map(h => h.split(" | ")[0])).toEqual([]);
  });
  it('orange and amber survive only as a scale (password strength, difficulty) or the certificate paper', () => {
    // Pass A1b (2026-12-16): every other orange/amber was read by hand and
    // given its job: streak, scores and warnings yellow; a wrong answer red;
    // filters, selection and headings purple.
    const SCALE = /color === 'orange'|difficulty === 'medium-hard'|bg-amber-100 rounded-xl p-8/;
    const left = hits(/(?<![\w-])(?:[a-z-]+:)*(?:text|bg|border|ring|shadow|divide|outline|fill|stroke|placeholder|accent)-(?:orange|amber)-\d{2,3}/g);
    expect(left.filter(h => !SCALE.test(h.split(' | ')[1])).map(h => h.split(' | ')[0])).toEqual([]);
    expect(left.length).toBeGreaterThan(0);
  });
  it('the old UI blue (#7CC4FF) survives only as the SQL keyword colour', () => {
    const blue = hits(/#7CC4FF|#06B6D4|rgba\(124, ?196, ?255/gi);
    for (const h of blue) expect(h).toMatch(/kw: '#7CC4FF'/);
    expect(read('src/phone-loop/entry.jsx')).toContain("kw: '#7CC4FF'");
  });
});

describe('DESIGN.md says it', () => {
  const design = read('DESIGN.md');
  it('names the three colours, the 12px floor, no gradients, icons not emoji, the hover rule', () => {
    expect(design).toMatch(/\*\*purple\*\* is the brand/);
    expect(design).toMatch(/\*\*yellow\*\* is action/);
    expect(design).toMatch(/\*\*green\*\* is success/);
    expect(design).toMatch(/Floor: 12px/);
    expect(design).toMatch(/no gradients anywhere in the UI/);
    expect(design).toMatch(/Icons, not emoji/);
    expect(design).toMatch(/Hover rule \(2026-12-16\)/);
    expect(design).toContain('--sql-keyword #7CC4FF');
  });
});
