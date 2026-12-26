// The Revolut page's search snippet and hero line (C5, 2026-12-25).
// Until this date the meta description read "Practice the SQL patterns
// Revolut screens for in data interviews: cohort retention, activity streaks,
// running balances, and conversion funnels" — a claim about Revolut's screen
// that no source on the page makes (the sourced rounds name monthly active
// users on completed transactions, the top 10% by volume, cohort and
// conversion, WHERE vs HAVING, NULL handling). The hero repeated it. Rules:
//   - description, og:description and twitter:description are one text;
//   - neither the snippet nor the hero says what Revolut screens for or asks,
//     and neither names streaks or running balances;
//   - every shape the snippet names is a Revolut-set challenge (300-311) on
//     the neobank ledger, by its bank title;
//   - "the first N" is the set gate's free count, "Twelve" the authored set,
//     "the other N" the rest of the tagged set;
//   - the hero's "sourced below" has a sourced section below it.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadBank } from '../scripts/build-company-pages.mjs';
import { COMMITTED_ARCHETYPES } from '../scripts/committed-archetypes.mjs';
import { companySetFreeIds, companySetOrder } from '../src/utils/free-tier-boundary.js';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const read = rel => readFileSync(here(rel), 'utf8');
const PAGES = ['../src/revolut-sql-interview.html', '../public/revolut-sql-interview/index.html'];
const unescape = s => s.replace(/&rsquo;/g, '’').replace(/&amp;/g, '&');
const meta = (html, attr, name) => {
  const m = html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`));
  return m ? unescape(m[1]) : null;
};
const heroLine = html => {
  const m = html.match(/<h1[\s\S]*?<\/h1>\s*<p[^>]*>([\s\S]*?)<\/p>/);
  return m ? unescape(m[1]) : '';
};

// Each shape the snippet names, and the set challenge it stands for. The
// snippet follows them with "The first 3 of the 12 are free to try.", so a
// searcher reads them as the free three: every id here must be in the gate's
// own free set (companySetFreeIds), never a Pro one (2026-12-26, Q1 on #806:
// 302 was named and is Pro).
const SHAPES = [
  ['card spend by category', 300, /^Card Spend by Category/],
  ['monthly active users', 301, /^Monthly Active Users$/],
  ['cohort activation', 303, /^Signup Cohort Activation/],
];

let bank;
let tagged;
let freeCount;
let freeIds;
beforeAll(() => {
  bank = loadBank();
  tagged = Object.keys(bank.tags)
    .filter(id => (bank.tags[id] || []).includes('Revolut'))
    .map(id => bank.byId.get(Number(id))).filter(Boolean);
  freeIds = companySetFreeIds(companySetOrder(tagged), 'Revolut', COMMITTED_ARCHETYPES);
  freeCount = freeIds.size;
});

describe.each(PAGES)('Revolut snippet and hero: %s', (rel) => {
  const html = read(rel);
  const desc = meta(html, 'name', 'description');
  const hero = heroLine(html);

  it('description, og and twitter carry one text', () => {
    expect(desc).toBeTruthy();
    expect(meta(html, 'property', 'og:description')).toBe(desc);
    expect(meta(html, 'name', 'twitter:description')).toBe(desc);
  });

  it('makes no claim about what Revolut screens for', () => {
    for (const text of [desc, hero]) {
      expect(text).not.toMatch(/Revolut (screens|asks|tests)/i);
      expect(text).not.toMatch(/streak|running balance/i);
    }
  });

  it('names only Revolut-set challenges on the neobank ledger', () => {
    const ids = new Set(tagged.map(c => c.id));
    for (const [phrase, id, title] of SHAPES) {
      expect(desc.toLowerCase()).toContain(phrase);
      const c = bank.byId.get(id);
      expect(ids.has(id)).toBe(true);
      expect(id >= 300 && id <= 311).toBe(true);
      expect(c.title).toMatch(title);
    }
  });

  it('names only the gate\'s free challenges next to the free sentence', () => {
    expect(SHAPES.length).toBe(freeCount);
    for (const [phrase, id] of SHAPES) {
      expect(desc.toLowerCase()).toContain(phrase);
      expect(freeIds.has(id), `challenge ${id} is named as free but the gate walls it`).toBe(true);
    }
  });

  it('states the gate\'s free count and the set\'s split', () => {
    expect(desc).toContain(`The first ${freeCount} of the 12 are free to try.`);
    const authored = tagged.filter(c => c.id >= 300 && c.id <= 311).length;
    expect(authored).toBe(12);
    expect(hero).toMatch(/^Twelve questions written on a synthetic multi-currency neobank ledger/);
    expect(hero).toContain(`The other ${tagged.length - authored} in the set`);
  });

  it('points "sourced below" at a sourced section below the hero', () => {
    expect(hero).toContain('(sourced below)');
    const at = html.indexOf('(sourced below)');
    expect(html.indexOf('How the interview runs (sourced)', at)).toBeGreaterThan(at);
  });
});
