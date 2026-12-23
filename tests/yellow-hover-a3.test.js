// Design review A3 (2026-12-16/17): "on hover, everything clickable turns
// yellow". DESIGN.md: yellow is the hover/focus state of a link or text
// button. Filled buttons keep their own hover; red delete links stay red.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('../', import.meta.url).pathname;
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'src/input.css'), 'utf8');
const tw = fs.readFileSync(path.join(ROOT, 'tailwind.config.js'), 'utf8');

// The opening tag a className sits in, braces balanced.
const openingTag = (pos) => {
  const i = app.lastIndexOf('<', pos);
  let j = pos; let depth = 0;
  for (; j < app.length; j++) {
    const ch = app[j];
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (ch === '>' && depth <= 0) break;
  }
  return app.slice(i, j);
};
const lineOf = (pos) => app.slice(0, pos).split('\n').length;

describe('every hover text colour in the app is the accent (or red for delete)', () => {
  it('no hover:text-<other colour> is left', () => {
    const others = [...app.matchAll(/hover:text-([\w[\]#/-]+)/g)]
      .map(m => m[1])
      .filter(c => c !== 'accent' && !/^red-/.test(c));
    expect(others).toEqual([]);
  });

  it('`accent` is the DESIGN.md yellow in the Tailwind theme', () => {
    expect(tw).toContain("accent: '#FFE34D',");
  });

  it('keyboard focus gets the same yellow as hover', () => {
    expect(css).toContain('.hover\\:text-accent:focus-visible { color: #FFE34D; }');
  });

  it('a text button coloured inline gets the yellow through sq-hover-accent, which beats the inline colour', () => {
    expect(css).toContain('.sq-hover-accent:hover, .sq-hover-accent:focus-visible { color: #FFE34D !important; }');
    for (const m of app.matchAll(/sq-hover-accent/g)) {
      const tag = openingTag(m.index);
      expect(/^<(button|a)\b/.test(tag), `line ${lineOf(m.index)} is a button or link`).toBe(true);
    }
  });
});

describe('the yellow never lands on yellow', () => {
  it('no element with a yellow fill carries the yellow hover', () => {
    const bad = [];
    for (const m of app.matchAll(/hover:text-accent|sq-hover-accent/g)) {
      const tag = openingTag(m.index);
      if (/#FFE34D'|bg-\[#FFE34D\](?!\/)|bg-yellow-[3-5]00(?!\/)|bg-accent(?!\/)|sq-accent-btn|primaryCtaClass/.test(tag)) bad.push(lineOf(m.index));
    }
    expect(bad).toEqual([]);
  });
});

describe('text links have a hover at all', () => {
  it('every underlined <a>/<button> changes colour on hover', () => {
    const missing = [];
    for (const m of app.matchAll(/className=("[^"]*"|\{`[^`]*`\})/g)) {
      const c = m[1];
      if (!/\bunderline\b/.test(c) || /no-underline/.test(c)) continue;
      const tag = openingTag(m.index);
      if (!/^<(button|a)\b/.test(tag)) continue;
      if (/hover:|sq-hover-accent/.test(c)) continue;
      // a fill makes it a button with its own hover, not a text link
      if (/style=\{\{[^}]*background/.test(tag)) continue;
      missing.push(lineOf(m.index));
    }
    expect(missing).toEqual([]);
  });
});
