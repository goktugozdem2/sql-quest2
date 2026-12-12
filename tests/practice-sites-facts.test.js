// /best-sql-practice-sites/ against its own dated read (2026-12-12).
//
// The page was refreshed on the founder's ask of 2026-12-12 with every
// competitor fact re-read on the vendors' own pages that day
// (docs/reads/practice-sites-facts-2026-12-12.md). tests/competitor-facts
// .test.js accepts a dollar figure found in ANY dated read, so a price from a
// September read could sit on this page beside a December "Last updated" and
// still pass. This guard is narrower: every competitor dollar figure on this
// page must be listed in the 2026-12-12 read's closing section, which names
// each price with the date it was read (LeetCode's carry the 2026-09-13 date
// because LeetCode answered 403). SQL Quest's own prices come from
// PRICE_TABLE. It also holds the page's date to that read: the visible
// "Last updated" month and the JSON-LD dateModified.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { PRICE_TABLE } from '../src/utils/regional-price.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

export const READ_FILE = 'docs/reads/practice-sites-facts-2026-12-12.md';
export const READ_DATE = '2026-12-12';
const OURS = new Set(Object.values(PRICE_TABLE).flatMap(r => [r.monthly, r.annual]).map(n => `$${n}`));
const PRICE = /\$\d[\d,]*(?:\.\d+)?/g;
const HEADING = '## Every dollar figure /best-sql-practice-sites/';

// The dollar figures the read lists for this page: everything under its
// closing "Every dollar figure /best-sql-practice-sites/ quotes" heading.
export function listedPrices(readText) {
  const at = readText.indexOf(HEADING);
  if (at < 0) return new Set();
  return new Set([...readText.slice(at).matchAll(PRICE)].map(m => m[0].replace(/,$/, '')));
}

// Every dollar figure on the visible page (HTML comments stripped) that is not
// one of SQL Quest's own prices.
export function competitorPrices(html) {
  const visible = html.replace(/<!--[\s\S]*?-->/g, '');
  return [...new Set([...visible.matchAll(PRICE)].map(m => m[0].replace(/,$/, '')))]
    .filter(v => !OURS.has(v));
}

describe('the rules, on fixtures', () => {
  const readText = `# x\n$15 above the heading is not listed\n${HEADING} quotes\n- A: $24, $139\n`;
  it('lists only the prices under the closing heading', () => {
    expect([...listedPrices(readText)].sort()).toEqual(['$139', '$24']);
  });
  it('skips our own prices and comments, keeps a competitor figure', () => {
    expect(competitorPrices('<p>$29/mo and $24/mo</p><!-- $500 -->')).toEqual(['$24']);
  });
});

describe('/best-sql-practice-sites/ quotes only prices from its 2026-12-12 read', () => {
  const html = read('src/best-sql-practice-sites.html');
  const listed = listedPrices(read(READ_FILE));

  it('the read lists the page\'s prices', () => {
    expect(listed.size).toBeGreaterThan(0);
  });

  it('every competitor dollar figure on the page is listed in the read', () => {
    const missing = competitorPrices(html).filter(v => !listed.has(v));
    expect(missing, `prices on the page not in ${READ_FILE}`).toEqual([]);
  });

  it('dateModified and the visible "Last updated" match the read', () => {
    expect(html).toContain(`"dateModified": "${READ_DATE}"`);
    const month = new Date(`${READ_DATE}T00:00:00Z`).toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    expect(html).toMatch(new RegExp(`data-testid="last-updated"[^>]*>Last updated: ${month}`));
  });
});
