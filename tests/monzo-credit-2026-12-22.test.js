// The Monzo page's Credit row of 2026-12-22 (C5, item S23 of
// docs/reads/competitors-2026-12-21.md) and the re-read behind it
// (docs/reads/companies/monzo-credit-2026-12-22.md). Rules it keeps:
//   - every source the Monzo entry cites has a 200 row in the dated re-read,
//     and the page's "Accessed" date is the re-read's date;
//   - the Credit row states the stages and lengths the re-read quotes, and its
//     role-interview topics are the ones the re-read quotes;
//   - the row says the post has no SQL test or coding round, and never implies
//     one (no SQL round, SQL test, SQL screen, take-home or coding task as a
//     stage of this loop);
//   - no frequency claim beyond Monzo's own "typically", attributed;
//   - the row is on the source page and the built page with its source anchor,
//     and the FAQ JSON-LD carries it as the visible FAQ does.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COMPANY_INTERVIEWS } from '../src/data/company-interviews.js';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const read = rel => readFileSync(here(rel), 'utf8');
const REREAD = read('../docs/reads/companies/monzo-credit-2026-12-22.md');
const FLAT = REREAD.replace(/\s+/g, ' ');
const PAGES = ['../src/monzo-sql-interview.html', '../public/monzo-sql-interview/index.html'];
const monzo = COMPANY_INTERVIEWS.monzo;
const LABEL = 'Credit and credit-risk roles';
const row = () => monzo.format.find(r => r[0] === LABEL);
const unescape = s => s.replace(/&#39;|&rsquo;/g, "'").replace(/&amp;/g, '&');

describe('the Monzo Credit re-read of 2026-12-22', () => {
  it('reads every source the Monzo entry cites, and the page is dated by it', () => {
    for (const key of Object.keys(monzo.sources)) {
      expect(REREAD, key).toMatch(new RegExp(`^\\| ${key} \\|.*\\| 200`, 'm'));
    }
    expect(REREAD).toContain('2026-12-22 13:4');
    expect(monzo.accessed).toBe('22 Dec 2026');
  });

  it('cites Monzo\'s own Credit post, dated as the post shows', () => {
    const r = row();
    expect(r).toBeDefined();
    expect(r[2]).toEqual(['monzo-credit-2026']);
    const [, url, date] = monzo.sources['monzo-credit-2026'];
    expect(url).toBe('https://monzo.com/blog/interviewing-for-credit-at-monzo');
    expect(date).toBe('9 Sep 2026');
    expect(REREAD).toContain('Published on: 9 September 2026');
  });

  it('the stages are the ones the post lists, with their lengths', () => {
    const r = row()[1];
    const said = [
      [/30-minute recruiter call/, 'Recruiter Call (30 minutes)'],
      [/30–45-minute initial call/, 'Initial Call (30–45 minutes)'],
      [/one-hour case study/, 'Case Study Interview (60 minutes)'],
      [/one-hour role-specific interview/, 'Role Specific Interview (60 minutes)'],
      [/one-hour values and collaboration interview/, 'Values & Collaboration Interview (60 minutes)'],
      [/L50 and above add a one-hour leadership interview/, '(L50 and above) there\'s an additional 60-minute leadership interview'],
      [/four parts with data added as you go/, 'split into four progressive sections'],
      [/pen, paper and a calculator/, 'Have a pen, paper, and basic calculator handy'],
      [/entry, roll and cure rates, macro shifts/, 'evaluating entry rates, roll rates, cure rates, or macro shifts'],
      [/IFRS 9/, 'forecasting/IFRS 9 impact assessments'],
    ];
    for (const [claim, quote] of said) {
      expect(r).toMatch(claim);
      expect(FLAT, quote).toContain(quote);
    }
  });

  it('says there is no SQL round, and implies none', () => {
    const r = row()[1];
    expect(r).toContain('The post describes no SQL test and no coding round');
    expect(r).toMatch(/names SQL only as an example of a tool/);
    expect(REREAD).toContain('the tools used (e.g., SQL, Python)');
    // The only SQL in the row is the two sentences above.
    expect(r.match(/SQL/g)).toHaveLength(2);
    expect(r).not.toMatch(/take-home|coding task|live coding|SQL (round|screen|exercise|question)s?\b/i);
    expect(r).not.toMatch(/CodeSignal|HackerRank|CoderPad|BigQuery/);
  });

  it('no frequency claim but Monzo\'s own, attributed', () => {
    const r = row()[1];
    expect(r).not.toMatch(/most[- ]asked|most common|frequently|often|always|usually/i);
    expect(r.match(/typically/g) || []).toHaveLength(1);
    expect(r).toMatch(/which Monzo says is typically set outside banking/);
  });
});

describe.each(PAGES)('Monzo page: %s', (rel) => {
  const html = read(rel);
  const rowHtml = (html.match(new RegExp(`<tr><th scope="row"[^>]*>${LABEL}</th><td[^>]*>([\\s\\S]*?)</td></tr>`)) || [])[1] || '';

  it('shows the Credit row with a source anchor that exists on the page', () => {
    expect(rowHtml).not.toBe('');
    expect(unescape(rowHtml)).toContain(row()[1]);
    expect(rowHtml).toContain('href="#src-monzo-credit-2026"');
    expect(html).toContain('id="src-monzo-credit-2026"');
    expect(html).toContain('Accessed 22 Dec 2026.');
  });

  it('the FAQ JSON-LD carries the Credit row, as the visible FAQ does', () => {
    const ld = (html.match(/"text": "(Monzo publishes how its data interviews run[^"]*)"/) || [])[1] || '';
    expect(unescape(ld)).toContain(row()[1]);
  });
});
