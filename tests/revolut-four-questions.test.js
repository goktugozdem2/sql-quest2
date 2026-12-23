// The Revolut page's "The other three of the four" block (C5, 2026-12-21):
// the sourced card "Two of the four: define it, then write it" names four
// questions from one candidate's account of the live round. The first-week
// spend total already maps to the page's debug item; this block maps the other
// three to the closest practice in the bank. Rules it must keep:
//   - exactly the three questions the sourced card names besides the first-week
//     total, in the card's own words (no new claim about Revolut's interview);
//   - the block says the ledger has no product events or subscription launches,
//     so a reader is not told the practice is the same table;
//   - an in-set challenge opens inside the Revolut company view (the set gate
//     decides what is free) and is labelled Pro unless it is one of the set's
//     free three; an out-of-set challenge says "outside the Revolut set" and
//     opens without ?company= (the company view would hide it);
//   - title and difficulty as the bank has them; every link carries the door
//     and its data-track;
//   - no frequency claim, no emoji, no accent colour;
//   - it sits after the shape block and before the mock box, in the source and
//     built pages alike.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadBank } from '../scripts/build-company-pages.mjs';
import { COMMITTED_ARCHETYPES } from '../scripts/committed-archetypes.mjs';
import { companySetFreeIds, companySetOrder } from '../src/utils/free-tier-boundary.js';
import { withoutNofollow } from '../scripts/app-links-nofollow.mjs';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const read = rel => withoutNofollow(readFileSync(here(rel), 'utf8'));
const PAGES = ['../src/revolut-sql-interview.html', '../public/revolut-sql-interview/index.html'];
const unescape = s => s.replace(/&rsquo;/g, '’').replace(/&ldquo;|&rdquo;/g, '"').replace(/&mdash;/g, '—').replace(/&amp;/g, '&');

const blockOf = html => (html.match(/<div data-testid="revolut-four-questions"[\s\S]*?\n {2}<\/div>/) || [''])[0];
const rowsOf = block => [...block.matchAll(/<strong[^>]*>([^<]+):<\/strong> <a href="([^"]+)"([^>]*)>([^<]+)<\/a> \(([^)]+)\)\./g)]
  .map(m => ({ question: unescape(m[1]), href: unescape(m[2]), attrs: m[3], title: unescape(m[4]), label: m[5] }));

let bank;
let revolutIds;
let freeIds;
beforeAll(() => {
  bank = loadBank();
  const tagged = Object.keys(bank.tags)
    .filter(id => (bank.tags[id] || []).includes('Revolut'))
    .map(id => bank.byId.get(Number(id))).filter(Boolean);
  revolutIds = new Set(tagged.map(c => c.id));
  freeIds = companySetFreeIds(companySetOrder(tagged), 'Revolut', COMMITTED_ARCHETYPES);
});

describe.each(PAGES)('Revolut four questions: %s', (rel) => {
  const html = read(rel);
  const block = blockOf(html);
  const rows = rowsOf(block);
  const card = (() => {
    const m = html.match(/data-testid="revolut-open-questions"[\s\S]*?<\/div>/);
    return m ? unescape(m[0]) : '';
  })();

  it('sits after the shape block and before the mock box', () => {
    expect(block).not.toBe('');
    const shapes = html.indexOf('data-testid="revolut-shape-practice"');
    const at = html.indexOf('data-testid="revolut-four-questions"');
    const mock = html.indexOf('data-track="cta_revolut_mock"');
    expect(shapes).toBeGreaterThan(-1);
    expect(at).toBeGreaterThan(shapes);
    expect(at).toBeLessThan(mock);
  });

  it('names exactly the card’s other three questions, in its words', () => {
    expect(card).not.toBe('');
    expect(card).toMatch(/a spend total inside each user’s first week/);
    const said = {
      'The product with the best click-through rate': /the product with the best click-through rate/,
      'Judge a new subscription plan’s launch': /judge a new subscription plan’s launch/,
      'Turn "suspicious" into rules': /turn "suspicious" into rules/,
    };
    expect(rows.map(r => r.question)).toEqual(Object.keys(said));
    for (const r of rows) expect(card, r.question).toMatch(said[r.question]);
  });

  it('says the ledger has no events or launches', () => {
    expect(unescape(block)).toMatch(/no product events or subscription launches/);
  });

  it('each challenge exists with the title and difficulty stated', () => {
    for (const r of rows) {
      const id = Number(r.href.match(/challenge=(\d+)/)[1]);
      expect(r.attrs, r.title).toContain(`data-challenge="${id}"`);
      expect(r.attrs, r.title).toContain('data-track="cta_open_question_practice"');
      expect(r.href, r.title).toMatch(/&src=company-revolut$/);
      const c = bank.byId.get(id);
      expect(c, `#${id}`).toBeDefined();
      expect(r.title).toBe(c.title);
      expect(r.label.split(',')[0]).toBe(c.difficulty);
    }
  });

  it('in-set opens in the company view with the gate’s label; out-of-set says so', () => {
    for (const r of rows) {
      const id = Number(r.href.match(/challenge=(\d+)/)[1]);
      if (revolutIds.has(id)) {
        expect(r.href, `#${id}`).toBe(`/app/?company=Revolut&goal=interview&challenge=${id}&src=company-revolut`);
        expect(r.label, `#${id}`).toBe(`${bank.byId.get(id).difficulty}, ${freeIds.has(id) ? 'free to try' : 'Pro'}`);
      } else {
        expect(r.href, `#${id}`).toBe(`/app/?challenge=${id}&src=company-revolut`);
        expect(r.label, `#${id}`).toBe(`${bank.byId.get(id).difficulty}, outside the Revolut set`);
      }
    }
  });

  it('no frequency claim, no emoji, no accent colour', () => {
    expect(block).not.toMatch(/most[- ]asked|most common|frequently|always asked/i);
    expect(block).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(block.toLowerCase()).not.toContain('#ffe34d');
  });
});
