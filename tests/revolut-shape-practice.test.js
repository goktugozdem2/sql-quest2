// The Revolut page's "Practise each reported shape" block (C5, 2026-12-17):
// under the sourced rounds section, each shape the four cards name, linked to
// the Revolut-set challenge that practises it. Rules it must keep:
//   - every shape it names is one the sourced cards above already state
//     (no new claim about Revolut's interview);
//   - every link opens the challenge inside the Revolut company view
//     (?company=Revolut, so the company-set gate decides what is free), with
//     the page's door (src=company-revolut) and its data-track;
//   - every linked challenge is in the AUTHORED Revolut set, with the title
//     and difficulty the block states;
//   - "free to try" exactly for the set's free three, "Pro" for the rest;
//   - no frequency claim, no emoji, no accent colour;
//   - the block sits after the sources and before the mock box, in the
//     source page and the built page alike.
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
const unescape = s => s.replace(/&rsquo;/g, '’').replace(/&ldquo;|&rdquo;/g, '"').replace(/&amp;/g, '&');

const blockOf = html => (html.match(/<div data-testid="revolut-shape-practice"[\s\S]*?\n {2}<\/div>/) || [''])[0];
const rowsOf = block => [...block.matchAll(/<strong[^>]*>([^<]+):<\/strong> <a href="([^"]+)"([^>]*)>([^<]+)<\/a>(?: \(([^)]+)\))?<\/p>/g)]
  .map(m => ({ shape: unescape(m[1]), href: unescape(m[2]), attrs: m[3], title: unescape(m[4]), label: m[5] || null }));

let bank;
let authored;
let freeIds;
beforeAll(() => {
  bank = loadBank();
  const tagged = Object.keys(bank.tags)
    .filter(id => (bank.tags[id] || []).includes('Revolut'))
    .map(id => bank.byId.get(Number(id))).filter(Boolean);
  authored = tagged.filter(c => c.dataset === 'finans_neobank');
  freeIds = companySetFreeIds(companySetOrder(tagged), 'Revolut', COMMITTED_ARCHETYPES);
});

describe.each(PAGES)('Revolut shape practice: %s', (rel) => {
  const html = read(rel);
  const block = blockOf(html);
  const rows = rowsOf(block);
  const cards = (() => {
    const from = html.indexOf('How the interview runs (sourced)');
    return unescape(html.slice(from, html.indexOf('Sources:', from)));
  })();

  it('sits after the sources and before the mock box', () => {
    expect(block).not.toBe('');
    const sources = html.indexOf('Sources:', html.indexOf('How the interview runs (sourced)'));
    const at = html.indexOf('data-testid="revolut-shape-practice"');
    const mock = html.indexOf('data-track="cta_revolut_mock"');
    expect(sources).toBeGreaterThan(-1);
    expect(at).toBeGreaterThan(sources);
    expect(at).toBeLessThan(mock);
  });

  it('names only shapes the sourced cards already state', () => {
    expect(rows.length).toBe(6);
    const said = {
      'Monthly active users, completed transactions only': /monthly active users with completed transactions/,
      'Cohort and conversion': /cohort and conversion analysis/,
      'The top 10% of users by transaction volume': /the top 10% of users by transaction volume/,
      'WHERE where HAVING belongs': /WHERE where HAVING belongs/,
      'NULL treated as a value': /NULL treated as a value/,
      'A spend total inside each user’s first week': /a spend total inside each user’s first week/,
    };
    for (const r of rows) {
      expect(said[r.shape], r.shape).toBeDefined();
      expect(cards, r.shape).toMatch(said[r.shape]);
    }
  });

  it('links each challenge inside the Revolut company view, with the door', () => {
    const app = rows.filter(r => r.href.startsWith('/app/'));
    expect(app.length).toBe(5);
    for (const r of app) {
      expect(r.href, r.title).toMatch(/^\/app\/\?company=Revolut&goal=interview&challenge=\d+&src=company-revolut$/);
      expect(r.attrs, r.title).toContain('data-track="cta_shape_practice"');
      const id = Number(r.href.match(/challenge=(\d+)/)[1]);
      expect(r.attrs, r.title).toContain(`data-challenge="${id}"`);
    }
    const anchor = rows.find(r => !r.href.startsWith('/app/'));
    expect(anchor.href).toBe('#start');
    expect(html).toContain('id="start"');
  });

  it('every challenge is in the authored Revolut set, title and difficulty as stated', () => {
    for (const r of rows.filter(x => x.href.startsWith('/app/'))) {
      const id = Number(r.href.match(/challenge=(\d+)/)[1]);
      const c = authored.find(x => x.id === id);
      expect(c, `#${id}`).toBeDefined();
      expect(r.title).toBe(c.title);
      expect(r.label.split(',')[0]).toBe(c.difficulty);
    }
  });

  it('says free exactly for the set’s free three, Pro for the rest', () => {
    expect(freeIds.size).toBe(3);
    for (const r of rows.filter(x => x.href.startsWith('/app/'))) {
      const id = Number(r.href.match(/challenge=(\d+)/)[1]);
      expect(r.label, `#${id}`).toBe(`${bankDiff(id)}, ${freeIds.has(id) ? 'free to try' : 'Pro'}`);
    }
  });

  it('no frequency claim, no emoji, no accent colour', () => {
    expect(block).not.toMatch(/most[- ]asked|most common|frequently|always asked/i);
    expect(block).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(block.toLowerCase()).not.toContain('#ffe34d');
  });
});

function bankDiff(id) { return bank.byId.get(id).difficulty; }
