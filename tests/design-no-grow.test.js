// Nothing grows (2026-12-21, design review B "Challenge ekranı": "tıklanınca
// büyümesin, sadece içi dolsun"; DESIGN.md "Nothing grows"). Hover, focus,
// click or selection never changes an element's size: the challenge cards
// grew 2% on hover, the mistake chips, the speed-run buttons and the
// feedback button 5%, and the speed-run info cards grew though nothing
// happened on a click. State shows as colour and fill instead.
// The one scale left on purpose: the mock's red timer pulse (a warning).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const entries = fs.readdirSync(path.join(ROOT, 'src')).filter(d => fs.existsSync(path.join(ROOT, 'src', d, 'entry.jsx'))).map(d => `src/${d}/entry.jsx`);
const components = fs.readdirSync(path.join(ROOT, 'src/components')).filter(f => /\.jsx?$/.test(f)).map(f => `src/components/${f}`);
const FILES = ['src/app.jsx', ...entries, ...components];
const hits = re => FILES.flatMap(f => read(f).split('\n').flatMap((line, i) => [...line.matchAll(re)].map(m => `${f}:${i + 1} ${m[0]}`)));

describe('nothing grows on hover, focus, click or selection', () => {
  it('no scale under an interaction variant', () => {
    expect(hits(/(?<![\w-])(?:[a-z-]+:)*(?:hover|focus|focus-visible|active|group-hover|peer-hover|aria-selected|aria-pressed):(?:[a-z-]+:)*-?scale-(?:x-|y-)?(?:\d+|\[[^\]]+\])/g)).toEqual([]);
  });
  it('a plain scale class appears only on the mock timer warning', () => {
    const plain = hits(/(?<![\w:-])scale-(\d+)(?![\w-])/g).filter(h => Number(h.match(/scale-(\d+)$/)[1]) > 100);
    expect(plain.length).toBe(1);
    const line = read('src/app.jsx').split('\n')[Number(plain[0].split(':')[1].split(' ')[0]) - 1];
    expect(line).toMatch(/timerWarning|bg-red-500\/30 text-red-400 border border-red-500 scale-110 animate-pulse/);
  });
  it('the feedback button shows hover in colour, not size', () => {
    const fab = read('src/app.jsx').match(/className="sq-feedback-fab[^"]*"/);
    expect(fab).toBeTruthy();
    expect(fab[0]).toMatch(/hover:text-accent/);
    expect(fab[0]).not.toMatch(/scale/);
  });
});
