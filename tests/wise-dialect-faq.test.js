// The Wise page's dialect FAQ (C5, 2026-12-10; BACKLOG R1 money-page refresh
// 2026-12-06, counts in docs/reads/companies/wise-postings-2026-12-06.md).
//
// What this test holds:
//   - the answer (JSON-LD and visible, src and public) carries the
//     first-party postings line with the counts file's own numbers and date,
//     and the stale "no source for what Wise runs internally" line is gone;
//   - it says no source puts the case study or any SQL test in Snowflake SQL,
//     and no other sentence ties a test, round or case to Snowflake;
//   - the SQLite -> Snowflake date spelling it quotes is the app's own
//     dialect table (src/utils/dialect-notes.js), so the two cannot drift;
//   - it no longer claims date logic transfers unchanged (the dialect table
//     says dates are exactly where the dialects differ).

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DIALECTS, DIALECT_ROWS } from '../src/utils/dialect-notes.js';

const read = rel => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');

const POSTINGS = read('docs/reads/companies/wise-postings-2026-12-06.md');
const PAGES = [['src', read('src/wise-sql-interview.html')], ['public', read('public/wise-sql-interview/index.html')]];
const DIALECT_Q = 'What SQL dialect should I practice for Wise?';

/** The dialect answer as JSON-LD and as the visible FAQ array. */
function dialectAnswers(html) {
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(m => JSON.parse(m[1]))
    .find(j => j['@type'] === 'FAQPage');
  const fromLd = ld.mainEntity.find(q => q.name === DIALECT_Q).acceptedAnswer.text;
  const line = html.split('\n').find(l => l.trim().startsWith(`['${DIALECT_Q}'`));
  const fromJs = line.trim().replace(/^\['[^']*\?','/, '').replace(/'\],?$/, '').replace(/\\'/g, "'");
  return [fromLd, fromJs];
}

describe('Wise dialect FAQ: the postings line, never "the test uses Snowflake"', () => {
  const total = POSTINGS.match(/\*\*M = (\d+)\*\*/)[1];
  const said = POSTINGS.match(/\*\*(\d+) of (\d+) say, in Wise's words, "our warehouse is Snowflake"\*\*/);
  const month = DIALECT_ROWS.find(r => r.what === 'Month bucket').cells;
  const [sqliteMonth, snowflakeMonth] = [month[DIALECTS.indexOf('SQLite (here)')], month[DIALECTS.indexOf('Snowflake')]];

  it('the counts file is the 2026-12-06 read and agrees with itself', () => {
    expect(POSTINGS).toMatch(/^\*\*Read:\*\* 2026-12-06/m);
    expect(said[2]).toBe(total);
    expect(POSTINGS).toMatch(/\| BigQuery, Redshift, PostgreSQL, Databricks, Spark, Presto\/Trino \| 0 of 41 \|/);
  });

  for (const [where, html] of PAGES) {
    const answers = dialectAnswers(html);

    it(`${where}: JSON-LD and visible answer are the same text`, () => {
      expect(answers[0]).toBe(answers[1]);
    });

    for (const [i, a] of answers.entries()) {
      const which = `${where} ${i === 0 ? 'JSON-LD' : 'visible'}`;

      it(`${which}: carries the dated first-party count`, () => {
        expect(a).toContain(`Wise's own job postings name Snowflake as its data warehouse: ${said[1]} of the ${total} data and analytics postings open on wise.jobs on 6 Dec 2026 say so, and none of the ${total} names BigQuery, Redshift or PostgreSQL.`);
        expect(a).not.toMatch(/no source for what Wise runs internally/i);
      });

      it(`${which}: says no source puts the interview in Snowflake SQL`, () => {
        expect(a).toContain('No source we read says the case study or any SQL test is written in Snowflake SQL, so practise standard SQL');
        for (const s of a.split(/(?<=\.)\s+/)) {
          if (/Snowflake/.test(s) && /\b(test|assessment|interview|round|screen|case study|take-home)\b/i.test(s)) {
            expect(s, s).toMatch(/^No source we read says/);
          }
        }
      });

      it(`${which}: the date spelling is the app's dialect table, and dates are not "unchanged"`, () => {
        expect(a).toContain(`(SQLite's ${sqliteMonth} is ${snowflakeMonth} in Snowflake)`);
        expect(a).not.toMatch(/date logic transfer/i);
      });
    }
  }
});
