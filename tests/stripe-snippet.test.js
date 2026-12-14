// The Stripe page's search snippet (C5, 2026-12-14).
//
// docs/reads/company-pages-off-page-one-2026-12-13.md §2: the page sits third
// on "stripe sql interview questions" and its content beats what ranks above
// it; what lagged was the result itself. The title ("— Practice Payments &
// Revenue") and the description ("MRR, churn … with AI tutoring. Free.") were
// written before the page became sourced on 12-04. The rewrite says what the
// page now is: a year, the count of its set, and the reported shape of the
// round, always as candidates report it.
//
// Pinned here, on src/ and on the built copy:
//   - the title leads with the head query, carries the year and a count, and
//     the count is the live number of Stripe-tagged challenges (not typed);
//   - the description says the shapes are reported by candidates with dated
//     sources, never Stripe's own format, and names no free count or price;
//   - the page body states the same count, so snippet and page agree.
// Length, og/twitter parity and the free-count rule: tests/snippet-length.test.js.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { collectBankFacts } from '../scripts/build-llms-txt.js';

// The head parser, kept local: importing tests/snippet-length.test.js would
// run its whole suite a second time inside this file.
const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
function snippetFields(html) {
  const head = html.slice(0, html.indexOf('</head>'));
  const t = /<title>([^<]*)<\/title>/i.exec(head);
  const d = /<meta name="description" content="([^"]*)"/.exec(head);
  return { title: t ? decode(t[1]).trim() : '', description: d ? decode(d[1]) : '' };
}

const ROOT = new URL('../', import.meta.url).pathname;
const BANK = collectBankFacts(ROOT);
const stripe = BANK.companies.find(c => c.slug === 'stripe-sql-interview');
const FILES = ['src/stripe-sql-interview.html', 'public/stripe-sql-interview/index.html'];

describe('the Stripe page snippet says what the sourced page is', () => {
  it('finds the Stripe set in the live bank', () => {
    expect(stripe).toBeTruthy();
    expect(stripe.taggedChallenges).toBeGreaterThan(0);
  });

  for (const rel of FILES) {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    const f = snippetFields(html);

    it(`${rel}: title leads with the query, carries a year and the live set count`, () => {
      expect(f.title.startsWith('Stripe SQL Interview Questions')).toBe(true);
      expect(f.title).toMatch(/\(20\d\d\)/);
      const m = f.title.match(/(\d+) Problems/);
      expect(m, f.title).toBeTruthy();
      expect(Number(m[1])).toBe(stripe.taggedChallenges);
      expect(f.title.endsWith(' | SQLQuest.app')).toBe(true);
    });

    it(`${rel}: description reports the round as candidates describe it, with the live count`, () => {
      expect(f.description).toMatch(/as candidates report/i);
      expect(f.description).toMatch(/dated/i);
      expect(f.description).toContain(`${stripe.taggedChallenges} runnable practice problems`);
      expect(f.description).not.toMatch(/\bfree\b|\$\d/i);
      expect(f.description).not.toMatch(/Stripe(?:'s)? (?:asks|uses|official)|real Stripe questions|most[- ]asked/i);
    });

    it(`${rel}: the page body states the same count as the snippet`, () => {
      expect(html).toContain(`all ${stripe.taggedChallenges} Stripe-tagged challenges in the app`);
    });
  }
});
