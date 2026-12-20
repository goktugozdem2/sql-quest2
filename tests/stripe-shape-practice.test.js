// The Stripe page's "Practise each reported shape" block (C5, 2026-12-18):
// right after the sourced format section, each SQL shape a dated source
// names, linked to the Stripe-set challenge that practises it. Rules it keeps:
//   - every shape is either stated in the sourced section above or quoted in
//     the dated re-read docs/reads/companies/stripe-recheck-2026-12-18.md;
//   - every link opens the challenge inside the Stripe company view
//     (?company=Stripe, so the company-set gate decides what is free), with
//     the page's door (src=company-stripe) and its data-track;
//   - every linked challenge is in the AUTHORED Stripe set (finans_payments),
//     with the title and difficulty the block states;
//   - "free to try" exactly for the set's free three, "Pro" for the rest, and
//     the free count in the intro is COMPANY_SET_FREE_COUNT;
//   - the mock is never called Stripe's format; no frequency claim, no emoji,
//     no accent colour;
//   - the block sits after the topic cards and before the question cards, in
//     the source page and the built page alike: the generator strips the
//     format section and puts it back right before <section id="topics">, so
//     anything placed between the two is moved above it.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadBank } from '../scripts/build-company-pages.mjs';
import { COMMITTED_ARCHETYPES } from '../scripts/committed-archetypes.mjs';
import { companySetFreeIds, companySetOrder, COMPANY_SET_FREE_COUNT } from '../src/utils/free-tier-boundary.js';
import { withoutNofollow } from '../scripts/app-links-nofollow.mjs';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const read = rel => withoutNofollow(readFileSync(here(rel), 'utf8'));
const PAGES = ['../src/stripe-sql-interview.html', '../public/stripe-sql-interview/index.html'];
const unescape = s => s.replace(/&rsquo;/g, '’').replace(/&ldquo;|&rdquo;/g, '"').replace(/&amp;/g, '&');

const blockOf = html => (html.match(/<div data-testid="stripe-shape-practice"[\s\S]*?\n {2}<\/div>/) || [''])[0];
const rowsOf = block => [...block.matchAll(/<strong[^>]*>([^<]+):<\/strong> <a href="([^"]+)"([^>]*)>([^<]+)<\/a> \(([^)]+)\)<\/p>/g)]
  .map(m => ({ shape: unescape(m[1]), href: unescape(m[2]), attrs: m[3], title: unescape(m[4]), label: m[5] }));

const recheck = readFileSync(here('../docs/reads/companies/stripe-recheck-2026-12-18.md'), 'utf8');

let bank;
let authored;
let freeIds;
beforeAll(() => {
  bank = loadBank();
  const tagged = Object.keys(bank.tags)
    .filter(id => (bank.tags[id] || []).includes('Stripe'))
    .map(id => bank.byId.get(Number(id))).filter(Boolean);
  authored = tagged.filter(c => c.dataset === 'finans_payments');
  freeIds = companySetFreeIds(companySetOrder(tagged), 'Stripe', COMMITTED_ARCHETYPES);
});

describe.each(PAGES)('Stripe shape practice: %s', (rel) => {
  const html = read(rel);
  const block = blockOf(html);
  const rows = rowsOf(block);
  const sourced = (() => {
    const from = html.indexOf('How the interview runs (sourced)');
    return unescape(html.slice(from, html.indexOf('<!-- company-format:end -->', from)));
  })();

  it('sits after the format section and the topic cards, before the question cards', () => {
    expect(block).not.toBe('');
    const end = html.indexOf('<!-- company-format:end -->');
    const at = html.indexOf('data-testid="stripe-shape-practice"');
    const topics = html.indexOf('<section id="topics">');
    const questions = html.indexOf('<section id="questions"');
    expect(end).toBeGreaterThan(-1);
    expect(at).toBeGreaterThan(end);
    expect(at).toBeGreaterThan(topics);
    expect(at).toBeLessThan(questions);
  });

  it('names only shapes a dated source states', () => {
    expect(rows.length).toBe(4);
    const said = {
      'Daily payment approval and decline rates': [recheck, /daily payment approval and decline rates/],
      'Merchants by chargeback rate over the last 30 days, payments joined to disputes': [recheck, /merchants with the highest chargeback rates over the last 30 days/],
      'A metric that looked abnormal, and why': [sourced, /designing the metric and explaining why it looked abnormal/],
      'Investigating a data discrepancy': [recheck, /investigate a data discrepancy/],
    };
    for (const r of rows) {
      expect(said[r.shape], r.shape).toBeDefined();
      const [text, re] = said[r.shape];
      expect(text, r.shape).toMatch(re);
    }
  });

  it('links each challenge inside the Stripe company view, with the door', () => {
    for (const r of rows) {
      expect(r.href, r.title).toMatch(/^\/app\/\?company=Stripe&goal=interview&challenge=\d+&src=company-stripe$/);
      expect(r.attrs, r.title).toContain('data-track="cta_shape_practice"');
      const id = Number(r.href.match(/challenge=(\d+)/)[1]);
      expect(r.attrs, r.title).toContain(`data-challenge="${id}"`);
    }
  });

  it('every challenge is in the authored Stripe set, title and difficulty as stated', () => {
    for (const r of rows) {
      const id = Number(r.href.match(/challenge=(\d+)/)[1]);
      const c = authored.find(x => x.id === id);
      expect(c, `#${id}`).toBeDefined();
      expect(r.title).toBe(c.title);
      expect(r.label.split(',')[0]).toBe(c.difficulty);
    }
  });

  it('says free exactly for the set’s free three, Pro for the rest', () => {
    expect(freeIds.size).toBe(COMPANY_SET_FREE_COUNT);
    expect(unescape(block)).toContain(`In the app’s Stripe set the first ${COMPANY_SET_FREE_COUNT} are free to try; Pro opens the rest.`);
    for (const r of rows) {
      const id = Number(r.href.match(/challenge=(\d+)/)[1]);
      expect(r.label, `#${id}`).toBe(`${bank.byId.get(id).difficulty}, ${freeIds.has(id) ? 'free to try' : 'Pro'}`);
    }
  });

  it('cites sources that exist on the page; no format, frequency, emoji or accent', () => {
    for (const m of block.matchAll(/href="#(src-[^"]+)"/g)) expect(html, m[1]).toContain(`id="${m[1]}"`);
    expect(block).not.toMatch(/Stripe['’]s format|Stripe&rsquo;s format/i);
    expect(block).not.toMatch(/most[- ]asked|most common|frequently|often|always asked/i);
    expect(block).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(block.toLowerCase()).not.toContain('#ffe34d');
  });
});
