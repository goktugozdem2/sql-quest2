// /best-sql-practice-sites/ against its own dated read (2026-12-12).
//
// The page was refreshed on the founder's ask of 2026-12-12 with every
// competitor fact re-read on the vendors' own pages that day
// (docs/reads/practice-sites-facts-2026-12-12.md). tests/competitor-facts
// .test.js accepts a dollar figure found in ANY dated read, so a price from a
// September read could sit on this page beside a December "Last updated" and
// still pass. This guard is narrower:
//   - every competitor price on this page — in $, €, £, "USD 49", "$ 7",
//     "49 dollars" or "49 euros" — must be listed in the 2026-12-12 read's
//     closing section, which names each price with the date it was read;
//   - LeetCode's prices are carried from 2026-09-13 (LeetCode answered 403),
//     so every one of them must carry that date in the same block of text;
//   - the visible "Last updated" month and the JSON-LD dateModified are the
//     read's.
// SQL Quest's own prices come from PRICE_TABLE.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { PRICE_TABLE } from '../src/utils/regional-price.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

export const READ_FILE = 'docs/reads/practice-sites-facts-2026-12-12.md';
export const READ_DATE = '2026-12-12';
export const CARRIED = { date: '2026-09-13', prices: ['$35', '$159'] };
const OURS = new Set(Object.values(PRICE_TABLE).flatMap(r => [r.monthly, r.annual]).map(n => `$${n}`));
const HEADING = '## Every dollar figure /best-sql-practice-sites/';

// Any price, normalised to symbol + number: "$ 7" → "$7", "USD 49" → "$49",
// "49 dollars" → "$49", "€19" / "19 euros" → "€19", "£12" → "£12".
const NUM = String.raw`\d[\d,]*(?:\.\d+)?`;
const PRICE = new RegExp(String.raw`([$€£])\s?(${NUM})|\b(USD|EUR|GBP)\s?(${NUM})|(${NUM})\s?(dollars?|euros?|pounds?)\b`, 'gi');
const SYMBOL = { USD: '$', EUR: '€', GBP: '£', dollar: '$', euro: '€', pound: '£' };
const clean = n => n.replace(/,$/, '').replace(/\.$/, '');
export function prices(text) {
  return [...text.matchAll(PRICE)].map(m => {
    if (m[1]) return `${m[1]}${clean(m[2])}`;
    if (m[3]) return `${SYMBOL[m[3].toUpperCase()]}${clean(m[4])}`;
    return `${SYMBOL[m[6].toLowerCase().replace(/s$/, '')]}${clean(m[5])}`;
  });
}

// The prices the read lists for this page: everything under its closing
// "Every dollar figure /best-sql-practice-sites/ quotes" heading.
export function listedPrices(readText) {
  const at = readText.indexOf(HEADING);
  return at < 0 ? new Set() : new Set(prices(readText.slice(at)));
}

const visible = html => html.replace(/<!--[\s\S]*?-->/g, '');

// Every price on the visible page that is not one of SQL Quest's own.
export function competitorPrices(html) {
  return [...new Set(prices(visible(html)))].filter(v => !OURS.has(v));
}

// Blocks of text a reader sees as one unit: an HTML paragraph, cell, item or
// heading, or one JSON / JS string (the FAQ answers).
export function blocks(html) {
  return visible(html).split(/<\/?(?:p|td|th|li|h[1-6]|div|tr|span)\b[^>]*>|"\s*[,\]}]/);
}

// Blocks quoting a carried price without its date.
export function undatedCarried(html, carried = CARRIED) {
  return blocks(html)
    .filter(b => prices(b).some(v => carried.prices.includes(v)) && !b.includes(carried.date))
    .map(b => b.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120));
}

describe('the rules, on fixtures', () => {
  const readText = `# x\n$15 above the heading is not listed\n${HEADING} quotes\n- A: $24, $139\n`;
  it('lists only the prices under the closing heading', () => {
    expect([...listedPrices(readText)].sort()).toEqual(['$139', '$24']);
  });
  it('skips our own prices and comments, keeps a competitor figure', () => {
    expect(competitorPrices('<p>$29/mo and $24/mo</p><!-- $500 -->')).toEqual(['$24']);
  });
  it('reads every spelling of a price', () => {
    expect(prices('$ 7/month, USD 49, 49 dollars, €19, 19 euros, £12, $1,297.')).toEqual(['$7', '$49', '$49', '€19', '€19', '£12', '$1,297']);
  });
  it('wants the carried date in the same block as a carried price', () => {
    expect(undatedCarried('<td>Premium $35/mo</td><p>as listed 2026-09-13</p>')).toHaveLength(1);
    expect(undatedCarried('<td>Premium $35/mo (as listed 2026-09-13)</td>')).toEqual([]);
  });
});

describe('/best-sql-practice-sites/ quotes only prices from its 2026-12-12 read', () => {
  const html = read('src/best-sql-practice-sites.html');
  const listed = listedPrices(read(READ_FILE));

  it('the read lists the page\'s prices, carried ones included', () => {
    expect(listed.size).toBeGreaterThan(0);
    for (const v of CARRIED.prices) expect(listed.has(v), v).toBe(true);
  });

  it('every competitor price on the page is listed in the read', () => {
    const missing = competitorPrices(html).filter(v => !listed.has(v));
    expect(missing, `prices on the page not in ${READ_FILE}`).toEqual([]);
  });

  it('every LeetCode price carried from 2026-09-13 says so where it is quoted', () => {
    expect(undatedCarried(html)).toEqual([]);
  });

  it('dateModified and the visible "Last updated" match the read', () => {
    expect(html).toContain(`"dateModified": "${READ_DATE}"`);
    const month = new Date(`${READ_DATE}T00:00:00Z`).toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    expect(html).toMatch(new RegExp(`data-testid="last-updated"[^>]*>Last updated: ${month}`));
  });
});
