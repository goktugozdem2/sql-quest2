// Alignment pass (2026-12-21, design review A6 / E8): text in boxes sat
// 2-3 px off, boxes in one row had different heights. Measured in the
// preview, the causes were four, and each is pinned here:
//   1. An icon inside running text sat on the baseline, 2.3 px above the
//      words ("Problem", "Show Hint", "Expected Output"). The icon shim's
//      wrapper now carries vertical-align: -0.125em (0.3 px after).
//   2. The interview filter's "All" chip held a purple dot on a purple
//      selected background: invisible, but it pushed "All" 10 px right.
//   3. The challenge filter chips spaced icon and word with a trailing space
//      inside a span; a flex gap now does it, the same on every chip.
//   4. On a phone the three primary tabs had different heights, and only
//      Interview kept its subtitle, so its title started on another line.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const app = read('src/app.jsx');
const html = read('src/app.html');

const between = (s, a, b) => {
  const i = s.indexOf(a);
  expect(i, `marker not found: ${a}`).toBeGreaterThan(-1);
  const j = s.indexOf(b, i);
  expect(j, `marker not found: ${b}`).toBeGreaterThan(i);
  return s.slice(i, j);
};

describe('A6 alignment: icons in running text', () => {
  it('the Lucide shim wrapper centres an icon on the text it sits in', () => {
    const wrapper = html.match(/React\.createElement\('span', \{ref: ref, style: \{([^}]*)\}\}\)/);
    expect(wrapper, 'icon wrapper span not found in src/app.html').toBeTruthy();
    expect(wrapper[1]).toMatch(/display: 'inline-flex'/);
    expect(wrapper[1]).toMatch(/verticalAlign: '-0\.125em'/);
  });
});

describe('A6 alignment: filter chips', () => {
  it('no interview filter chip carries a dot the colour of the selected chip', () => {
    const block = between(app, '{/* Interview Difficulty Filter */}', '{/* Interview List */}');
    const selected = block.match(/interviewFilter === f\.id\s*\?\s*'([^']+)'/);
    expect(selected).toBeTruthy();
    const selectedBg = selected[1].split(/\s+/).find(c => c.startsWith('bg-'));
    const colors = [...block.matchAll(/color: '([^']+)'/g)].map(m => m[1]);
    expect(colors.length).toBeGreaterThan(3);
    expect(colors).not.toContain(selectedBg);
    // a filter without a colour draws no dot at all
    expect(block).toMatch(/f\.color \? \(/);
  });

  it('challenge filter chips space icon and word with a flex gap, not a trailing space', () => {
    expect(app).not.toContain('{f.emoji && <span><Glyph value={f.emoji} /> </span>}');
    for (const v of ['difficultyFilter', 'statusFilter']) {
      const re = new RegExp('className=\\{`inline-flex items-center gap-1\\.5 [^`]*\\$\\{' + v + ' === f\\.id');
      expect(app, `${v} chips`).toMatch(re);
    }
  });
});

describe('A6 alignment: the three primary tabs', () => {
  // the JSX attribute, not the tour's selector string '[data-onboarding="nav-guide"]'
  const nav = between(app, ' data-onboarding="nav-guide"\n', 'Want guided lessons? Learning Path keeps your place.');
  it('all three tabs are columns that start at the top, so titles line up', () => {
    const cls = [...nav.matchAll(/className=\{`([^`$]*)\$\{/g)].map(m => m[1].trim());
    expect(cls.length).toBe(3);
    for (const c of cls) expect(c).toContain('flex min-h-[54px] min-w-0 flex-col justify-start');
  });
  it('no tab keeps a subtitle on a phone that the others hide', () => {
    const subs = [...nav.matchAll(/<span className="(mt-0\.5[^"]*)">/g)].map(m => m[1]);
    expect(subs.length).toBe(3);
    for (const s of subs) {
      expect(s.split(/\s+/)).toContain('hidden');
      expect(s.split(/\s+/)).toContain('sm:block');
    }
  });
});
