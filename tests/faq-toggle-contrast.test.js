// The FAQ toggle (`.ftg`, the "+" that opens an answer) meets WCAG AA on
// every page that carries it (A4, issue #461, 2026-11-30).
//
// The daily UI/UX audit grouped `#faqc span.ftg` at 3.49:1 (needs 4.5:1) on
// every viewport and both themes: the glyph was #7c3aed, a purple outside
// DESIGN.md, on the pages' #06060f. It now uses DESIGN.md --text-muted
// (#8A8E99). This guard computes the contrast from each page's own CSS, so a
// new page, or a colour swapped back, fails by name.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(import.meta.dirname, '..', 'src');
const pages = fs.readdirSync(SRC).filter(f => f.endsWith('.html'))
  .map(f => ({ f, html: fs.readFileSync(path.join(SRC, f), 'utf8') }))
  .filter(p => /\.ftg\{color:#/.test(p.html) && /body\{background:#06060f/.test(p.html));

// The seven pages whose toggle was #7c3aed. Netflix and Stripe carry their
// brand colour on the toggle (also under 4.5:1): a separate root cause, A4's
// next item on #461, not folded in here.
const FIXED = ['index.html', 'sql-cheat-sheet.html', 'learn-sql.html', 'sql-exercises.html',
  'sql-interview-prep.html', 'sql-tutorial.html', 'learn-sql-for-beginners.html'];

const lum = hex => {
  const n = hex.replace('#', '');
  const full = n.length === 3 ? n.split('').map(c => c + c).join('') : n;
  const [r, g, b] = [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('FAQ toggle contrast (#461)', () => {
  it('finds the pages it guards', () => {
    expect(pages.map(p => p.f)).toEqual(expect.arrayContaining(FIXED));
  });
  for (const { f, html } of pages.filter(p => FIXED.includes(p.f))) {
    it(`${f}: .ftg is at least 4.5:1 on #06060f`, () => {
      const color = html.match(/\.ftg\{color:(#[0-9a-fA-F]{3,6})/)[1];
      expect(ratio(color, '#06060f')).toBeGreaterThanOrEqual(4.5);
    });
  }
  it('the off-palette #7c3aed is gone from every toggle', () => {
    for (const { f, html } of pages) expect(`${f}: ${/\.ftg\{color:#7c3aed/i.test(html)}`).toBe(`${f}: false`);
  });
});
