// The Monzo page's topic list is not a ranking (C5, 2026-12-13).
//
// Monzo's topics come from Monzo's own blog posts, which give no counts and
// no order. Without a `topicsLabel` the generator heads the list "Reported
// most often, in order", numbers it 1..n, and opens the FAQ answer with
// "Reported most often" — a frequency claim CLAUDE.md forbids ("no claim
// about how often something is asked"). This pins the label on the entry and
// on the built page, src and public, visible list and FAQ JSON-LD alike.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COMPANY_INTERVIEWS } from '../src/data/company-interviews.js';

const read = rel => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');
const LABEL = "What Monzo's own posts describe, in no order";
const PAGES = [
  ['src', read('src/monzo-sql-interview.html')],
  ['public', read('public/monzo-sql-interview/index.html')],
];
const TOPICS_Q = 'What SQL topics come up in Monzo interviews?';

describe('Monzo topics: labelled as unranked, never "most often"', () => {
  it('the data entry carries the label', () => {
    expect(COMPANY_INTERVIEWS.monzo.topicsLabel).toBe(LABEL);
  });

  for (const [where, html] of PAGES) {
    it(`${where}: no "most often" anywhere on the page`, () => {
      expect(html).not.toMatch(/most often/i);
    });

    it(`${where}: the list is headed by the label and carries no rank numbers`, () => {
      const i = html.indexOf(`>${LABEL}</p>`);
      expect(i, 'label heading').toBeGreaterThan(-1);
      const list = html.slice(i, html.indexOf('</ul>', i));
      expect(list).toContain(COMPANY_INTERVIEWS.monzo.reportedTopics[1]);
      expect(list).not.toMatch(/<span class="fm"[^>]*>\d+<\/span>/);
    });

    it(`${where}: the FAQ JSON-LD answer opens with the label`, () => {
      const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map(m => JSON.parse(m[1]))
        .find(j => j['@type'] === 'FAQPage');
      const a = ld.mainEntity.find(q => q.name === TOPICS_Q).acceptedAnswer.text;
      expect(a.startsWith(`${LABEL}: `)).toBe(true);
    });
  }
});
