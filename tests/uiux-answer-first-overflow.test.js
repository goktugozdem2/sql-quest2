// The answer-first block ran off a phone's screen (A4 UI/UX audit, issue
// #461, 2026-12-12 run, critical U2, Chrome and Safari, both themes).
//
// - /sql-practice-comparison/ and /vs-stratascratch/ put the block (#684 /
//   #687) inside `.hero`, a flex row. The hero's `.sec` is a flex item with
//   the default `min-width:auto`, so it could not shrink below its content's
//   min-content width: the dated answer table on the comparison page made it
//   770 px wide at 375, the block ran to x 746 and its CTA, the two hero
//   buttons and the head-to-head links sat off screen. The hero's
//   `overflow:hidden` clipped them, so `scrollWidth` read clean.
//   `.hero>.sec{flex:1 1 0;min-width:0}` fixes it: the item takes the row,
//   never more, and the table scrolls in its own `.qa-tw` box.
// - The block quotes its source as "(platform.stratascratch.com/pricing," —
//   a 36-character token with no break point, wider than the block's box
//   on a 320 px phone (/stratascratch-alternatives/ ran 329 px).
//   `overflow-wrap:anywhere` on the block's class (`.answer-first` on the
//   hand-written pages, `.answer` from build-alternatives-pages.mjs) lets
//   it break. Selectors stay on the class: other tests find the block by
//   the first `data-testid="answer-first"` in the file.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const AF_TAG = /<(\w+)\b[^>]*\sdata-testid="answer-first"/;
const SRC = path.resolve(import.meta.dirname, '..', 'src');
const pages = fs.readdirSync(SRC).filter(f => f.endsWith('.html'))
  .map(f => ({ f, html: fs.readFileSync(path.join(SRC, f), 'utf8') }))
  .filter(p => AF_TAG.test(p.html));
const css = (html) => [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\s+/g, '');

function answerFirst(html) {
  const m = html.match(AF_TAG);
  const start = m.index, tag = m[1], i = start + m[0].length;
  const end = html.indexOf(`</${tag}>`, i);
  const cls = (m[0].match(/class="([\w-]+)/) || [])[1];
  return { start, cls, html: html.slice(start, end) };
}
const longestToken = (s) => Math.max(...s.replace(/<[^>]*>/g, ' ').split(/[\s—–-]+/).map(t => t.length));

// The hero's opening tag that encloses position `at`, if any.
function inFlexHero(html, at) {
  const open = html.lastIndexOf('<section class="hero"', at);
  if (open < 0 || html.indexOf('</section>', open) < at) return false;
  return /\.hero\{[^}]*display:flex/.test(css(html));
}

describe('the answer-first block fits every phone width (#461, 2026-12-12)', () => {
  it('finds the pages that carry the block', () => {
    const names = pages.map(p => p.f);
    for (const f of ['vs-stratascratch.html', 'sql-practice-comparison.html', 'stratascratch-alternatives.html']) expect(names).toContain(f);
  });

  it('inside a flex hero, the hero column may shrink to the screen (min-width:0)', () => {
    const inHero = pages.filter(p => inFlexHero(p.html, answerFirst(p.html).start));
    expect(inHero.map(p => p.f)).toEqual(expect.arrayContaining(['vs-stratascratch.html', 'sql-practice-comparison.html']));
    for (const p of inHero) expect(css(p.html), `${p.f}: .hero>.sec needs min-width:0`).toMatch(/\.hero>\.sec\{[^}]*min-width:0/);
  });

  it('a block holding an unbreakable token longer than 24 characters may break it', () => {
    const risky = pages.filter(p => longestToken(answerFirst(p.html).html) > 24);
    expect(risky.map(p => p.f)).toContain('stratascratch-alternatives.html');
    for (const p of risky) {
      const { cls } = answerFirst(p.html);
      expect(cls, `${p.f}: the block needs a class to style`).toBeTruthy();
      expect(css(p.html), `${p.f}: .${cls} needs overflow-wrap:anywhere`).toContain(`.${cls}{overflow-wrap:anywhere}`);
    }
  });
});
