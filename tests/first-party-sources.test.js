// A company page built only from the company's own posts says so (C5,
// 2026-12-07). /monzo-sql-interview/ cites four monzo.com posts and no
// candidate report, yet its sourced section was headed "as candidates report
// it" and both its provenance box and its intro credited "candidates and prep
// guides". `firstPartyOnly` (scripts/build-company-pages.mjs) computes the
// condition from the source URLs and an entry's `ownDomain`; it is never
// asserted by hand.
//
// What this test holds:
//   - the helper: true only when ownDomain is set and EVERY source URL is on
//     that domain (or a subdomain); a look-alike host, a missing URL or one
//     off-domain source turns it off;
//   - every entry that declares ownDomain really is first-party only, so the
//     field cannot be left on an entry that later gains a candidate report;
//   - the built Monzo page: "as Monzo describes it", no "candidates and prep
//     guides" anywhere, no "reported, not official";
//   - a page that is not first-party only keeps today's candidate wording
//     (Wise, which publishes part of its process and cites candidates too).

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { firstPartyOnly, formatSection, provenanceBlock } from '../scripts/build-company-pages.mjs';
import { COMPANY_INTERVIEWS, SOURCED_FORMATS } from '../src/data/company-interviews.js';

const read = rel => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');

describe('firstPartyOnly', () => {
  const base = {
    ownDomain: 'monzo.com',
    sources: {
      a: ['A', 'https://monzo.com/blog/a', '1 Jan 2026'],
      b: ['B', 'https://www.monzo.com/blog/b', '1 Jan 2026'],
    },
  };

  it('is true when every source is on the declared domain or a subdomain', () => {
    expect(firstPartyOnly(base)).toBe(true);
  });

  it('is false without ownDomain', () => {
    expect(firstPartyOnly({ sources: base.sources })).toBe(false);
  });

  it('is false when one source is off the domain', () => {
    const d = { ...base, sources: { ...base.sources, c: ['C', 'https://prachub.com/x', '1 Jan 2026'] } };
    expect(firstPartyOnly(d)).toBe(false);
  });

  it('is false for a look-alike host and for a source with no URL', () => {
    expect(firstPartyOnly({ ...base, sources: { a: ['A', 'https://notmonzo.com/a', 'd'] } })).toBe(false);
    expect(firstPartyOnly({ ...base, sources: { a: ['A', null, 'd'] } })).toBe(false);
  });

  it('every entry that declares ownDomain is first-party only', () => {
    const all = { ...SOURCED_FORMATS, ...COMPANY_INTERVIEWS };
    const declared = Object.entries(all).filter(([, d]) => d && d.ownDomain);
    expect(declared.map(([k]) => k)).toContain('monzo');
    for (const [slug, d] of declared) {
      expect(firstPartyOnly(d), slug).toBe(true);
    }
  });
});

describe('the Monzo page credits Monzo, not candidates', () => {
  const html = read('src/monzo-sql-interview.html');

  it('heads its sourced section "as Monzo describes it"', () => {
    expect(html).toContain('<h2 class="st fd">The Monzo SQL interview, as Monzo describes it</h2>');
    expect(html).not.toContain('as candidates report it');
  });

  it('never credits candidates or prep guides, nor calls its sources unofficial', () => {
    expect(html).not.toMatch(/candidates and prep guides/);
    expect(html).not.toMatch(/reported, not official/);
  });

  it('the generator writes the same words (the page is not hand-edited)', () => {
    const d = COMPANY_INTERVIEWS.monzo;
    expect(formatSection(d, { accessed: d.accessed, slug: 'monzo' })).toContain('as Monzo describes it');
    const box = provenanceBlock({ slug: 'monzo', name: 'Monzo' });
    expect(box).toContain('Every specific about their process on this page comes from those posts');
    expect(box).not.toContain('candidates');
  });
});

describe('a page with candidate sources keeps the candidate wording', () => {
  it('Wise is not first-party only and still says "as candidates report it"', () => {
    const d = COMPANY_INTERVIEWS.wise;
    expect(firstPartyOnly(d)).toBe(false);
    expect(read('src/wise-sql-interview.html')).toContain('as candidates report it');
  });
});
