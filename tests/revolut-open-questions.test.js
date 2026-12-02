// The Revolut page's fourth "How the interview runs" card (C5, 2026-12-02,
// B6 routing item S3 / R1-5): the four-question live round as two dated
// first-hand accounts describe it, two of the questions open ("define it,
// then write it"). Rules it must keep:
//   - every account it rests on is cited with its URL and its dates, and a
//     read date (re-fetched, never a search snippet);
//   - no length for the live round: the publisher's own pages say 45 and 60;
//   - shapes in our words only, never the source's question text.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../src/revolut-sql-interview.html', import.meta.url), 'utf8');
const card = (html.match(/<div class="fc" data-testid="revolut-open-questions"[\s\S]*?<\/p><\/div>/) || [''])[0];
const sources = (html.match(/<p[^>]*>Sources:[^\n]*<\/p>/) || [''])[0];

describe('Revolut page: the open-questions card', () => {
  it('sits in the sourced rounds section', () => {
    expect(card).not.toBe('');
    const rounds = html.indexOf('How the interview runs (sourced)');
    const at = html.indexOf('data-testid="revolut-open-questions"');
    expect(rounds).toBeGreaterThan(-1);
    expect(at).toBeGreaterThan(rounds);
    expect(at).toBeLessThan(html.indexOf('Sources:', rounds));
  });

  it('cites both accounts with URL, dates and the read date', () => {
    expect(sources).toContain('https://prachub.com/interview-experiences/revolut-data-analyst-interview-experience-a-brutal-four-question-sql-round');
    expect(sources).toMatch(/interview February 2026, published 25 August 2026, read 2 December 2026/);
    expect(sources).toContain('https://theloop.interviewquery.com/r/revoluts-live-sql-round-gives-you-three-tables-four-questions');
    expect(sources).toMatch(/7 April 2026, read 2 December 2026/);
  });

  it('states no length for the live round', () => {
    expect(card).not.toMatch(/\d+\s*(min|minute|hour)/i);
  });

  it('paraphrases: none of the source\'s question text', () => {
    for (const verbatim of ['£', 'Ultra', 'crypto', 'Fincrime', 'clicks / views', 'IP address', '7 days of account opening']) {
      expect(card, verbatim).not.toContain(verbatim);
    }
    expect(card).not.toMatch(/most[- ]asked|most common|frequently asked/i);
  });
});
