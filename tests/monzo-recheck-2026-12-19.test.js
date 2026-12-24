// The Monzo page's two first-party rows of 2026-12-19 (C5) and the source
// re-read behind them (docs/reads/companies/monzo-recheck-2026-12-19.md).
// Rules it keeps:
//   - every source the Monzo entry cites has a row in the dated re-read, and
//     the page's "Accessed" date is the re-read's date;
//   - the Analytics Engineering stages row states exactly the stages and
//     lengths the re-read quotes from the AE post;
//   - the AI row says only what the re-read quotes from Monzo's AI guide;
//   - both rows are on the source page and the built page, cite a source
//     anchor that exists there, and the FAQ JSON-LD carries them as the
//     visible FAQ does;
//   - no frequency claim and no AI-tool or platform name in the new rows.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COMPANY_INTERVIEWS } from '../src/data/company-interviews.js';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const read = rel => readFileSync(here(rel), 'utf8');
const RECHECK = read('../docs/reads/companies/monzo-recheck-2026-12-19.md');
const PAGES = ['../src/monzo-sql-interview.html', '../public/monzo-sql-interview/index.html'];
const monzo = COMPANY_INTERVIEWS.monzo;
const row = label => monzo.format.find(r => r[0] === label);
const AE = 'Stages (Analytics Engineering, 2026)';
const AI = 'AI in the take-home and the interview';
const unescape = s => s.replace(/&#39;|&rsquo;/g, "'").replace(/&amp;/g, '&');

describe('the Monzo re-read of 2026-12-19', () => {
  it('reads every source the Monzo entry cites, and the page is dated by it', () => {
    // The five sources of 12-19; monzo-credit-2026 arrived 12-22 and is bound by
    // tests/monzo-credit-2026-12-22.test.js, whose re-read now dates the page.
    for (const key of ['monzo-ds-2026', 'monzo-ae-2026', 'monzo-data-2022', 'monzo-joiner-2022', 'monzo-ai-2024']) {
      expect(RECHECK, key).toMatch(new RegExp(`^\\| ${key} \\|.*\\| 200`, 'm'));
    }
    expect(RECHECK).toContain('2026-12-19 08:1');
    expect(['19 Dec 2026', '22 Dec 2026']).toContain(monzo.accessed);
  });

  it('the AE stages row is the five stages the AE post lists, with their lengths', () => {
    const r = row(AE);
    expect(r).toBeDefined();
    expect(r[2]).toEqual(['monzo-ae-2026']);
    for (const q of ['Recruiter call (30 mins)', 'Initial call (45 mins)', 'Take-home task (1 week)', 'Case study (1 hour)', 'Behavioural interview (1 hour)']) {
      expect(RECHECK, q).toContain(q);
    }
    expect(r[1]).toMatch(/^A 30-minute recruiter call, a 45-minute initial call, a take-home task with one week to do it, a one-hour case study and a one-hour behavioural interview\./);
    expect(RECHECK).toContain('pragmatic—not\n  over-engineered');
  });

  it('the AI row says only what the AI guide says', () => {
    const r = row(AI);
    expect(r).toBeDefined();
    expect(r[2]).toEqual(['monzo-ai-2024']);
    const said = [
      [/refine your own work but not replace it/, /refine and not replace your own\s+work/],
      [/ask your recruiter what applies to your process/, /check with your recruiter if there's any specific guidance/],
      [/a few notes are fine but no AI/, /Having a few notes to support you is fine, but please do not use AI live in\s+the interview/],
      [/AI note-taker goes past the recruiter before the interview/, /raise this with your recruiter before the interview/],
    ];
    for (const [claim, quote] of said) {
      expect(r[1]).toMatch(claim);
      expect(RECHECK).toMatch(quote);
    }
    expect(monzo.sources['monzo-ai-2024'][1]).toBe('https://monzo.com/blog/the-ultimate-guide-on-using-ai-to-ace-an-interview-at-monzo');
    expect(monzo.sources['monzo-ai-2024'][2]).toBe('30 Jul 2024');
  });

  it('no frequency claim and no tool name in the new rows', () => {
    for (const r of [row(AE), row(AI)]) {
      expect(r[1]).not.toMatch(/most[- ]asked|most common|frequently|often|always asked|usually/i);
      expect(r[1]).not.toMatch(/ChatGPT|Copilot|Claude|Gemini|CodeSignal|HackerRank/);
    }
  });
});

describe.each(PAGES)('Monzo page: %s', (rel) => {
  const html = read(rel);
  const plain = unescape(html);
  const rowHtml = label => (html.match(new RegExp(`<tr><th scope="row"[^>]*>${label.replace(/[()]/g, '\\$&')}</th><td[^>]*>([\\s\\S]*?)</td></tr>`)) || [])[1] || '';

  it('shows both rows, each with a source anchor that exists on the page', () => {
    for (const [label, key] of [[AE, 'monzo-ae-2026'], [AI, 'monzo-ai-2024']]) {
      const cell = rowHtml(label);
      expect(cell, label).not.toBe('');
      expect(unescape(cell)).toContain(row(label)[1]);
      expect(cell).toContain(`href="#src-${key}"`);
      expect(html).toContain(`id="src-${key}"`);
    }
  });

  it('dates the sources no earlier than 19 Dec 2026 and lists the AI guide', () => {
    expect(html).toMatch(/Accessed (19|22) Dec 2026\./);
    expect(html).not.toContain('Accessed 20 Nov 2026.');
    expect(plain).toContain('The ultimate guide on using AI to ace an interview at Monzo (30 Jul 2024)');
  });

  it('the FAQ JSON-LD carries the new rows, as the visible FAQ does', () => {
    const ld = (html.match(/"text": "(Monzo publishes how its data interviews run[^"]*)"/) || [])[1] || '';
    for (const label of [AE, AI]) expect(unescape(ld)).toContain(row(label)[1]);
  });
});
