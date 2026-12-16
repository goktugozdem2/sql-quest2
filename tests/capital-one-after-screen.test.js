// The Capital One page says what follows the screen and which role it is for
// (C5, 2026-12-16).
//
// The page answered only "what is the screen". It took a click on "capital one
// data challenge" (docs/reads/company-pages-off-page-one-2026-12-13.md §3) and
// said nothing about a data challenge; data-scientist and business-analyst
// searchers had no line telling them their test is a different one. The
// sources are the dossier's, read 2026-12-02 (docs/reads/companies/capital-one.md),
// and the blog's #roles section says the same. This pins: the block sits in
// the sourced section, every fact in it carries a report count and a date, it
// never states the format as Capital One's own, and its link resolves to the
// blog's #roles anchor.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = rel => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');
const PAGES = [
  ['src', read('src/capital-one-sql-interview.html')],
  ['public', read('public/capital-one-sql-interview/index.html')],
];
const BLOG = read('src/blog/capital-one-codesignal-data-analyst-assessment.html');
const DOSSIER = read('docs/reads/companies/capital-one.md');

const block = html => {
  const i = html.indexOf('data-section="after-screen"');
  if (i < 0) return null;
  return html.slice(i, html.indexOf('</div>', i));
};
const text = s => s.replace(/<[^>]+>/g, ' ').replace(/&rsquo;/g, '’').replace(/\s+/g, ' ');

describe('Capital One page: after the screen, and which role', () => {
  for (const [where, html] of PAGES) {
    it(`${where}: the block is inside the sourced #codesignal section, after the stats line`, () => {
      const sec = html.indexOf('<section id="codesignal">');
      const end = html.indexOf('</section>', sec);
      const at = html.indexOf('data-section="after-screen"');
      expect(at, 'block present').toBeGreaterThan(-1);
      expect(at).toBeGreaterThan(html.indexOf('data-section="stats-items"'));
      expect(at).toBeGreaterThan(sec);
      expect(at).toBeLessThan(end);
    });

    it(`${where}: each claim carries how many reports and when`, () => {
      const t = text(block(html));
      expect(t).toMatch(/Three first-hand data analyst reports \(interviews around October 2024, and two reported in July 2026\)/);
      expect(t).toMatch(/data challenge/);
      expect(t).toMatch(/Power Day/);
      expect(t).toMatch(/four tasks in 90 minutes, in Python \(three first-hand reports, interviews May to August 2026\)/);
      expect(t).toMatch(/no SQL named \(three first-hand reports, May to July 2026\)/);
      expect(t).toMatch(/Round counts vary between reports/);
    });

    it(`${where}: the only Capital One statement is the careers page, and it names neither SQL nor CodeSignal`, () => {
      const t = text(block(html));
      expect(t).toMatch(/Capital One’s own careers page describes a Power Day[^.]*; it names neither SQL nor CodeSignal\./);
      expect(t).not.toMatch(/Capital One (uses|requires|asks|sends|runs)\b/);
      expect(t).not.toMatch(/most (common|asked|often)|frequently|usually|always/i);
    });

    it(`${where}: the link goes to the blog's #roles section`, () => {
      expect(block(html)).toContain('href="/blog/capital-one-codesignal-data-analyst-assessment/#roles"');
    });
  }

  it('the blog carries the #roles anchor the link points at', () => {
    expect(BLOG).toContain('<h2 id="roles">');
  });

  it('the dossier rows behind the block are on file, with their dates', () => {
    expect(DOSSIER).toMatch(/\| P5 \| PracHub — Capital One Data Analyst: "Power Day cases after a data challenge"/);
    expect(DOSSIER).toMatch(/\| A1 \| aced\.io — Capital One Data Analyst, L3/);
    expect(DOSSIER).toMatch(/\| C1 \| Capital One Careers/);
    expect(DOSSIER).toMatch(/3 first-hand reports — high that a data challenge and cases follow the screen/);
  });
});
