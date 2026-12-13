// The Snowflake page's dialect FAQ (C5, 2026-12-12).
//
// The page's search demand is Snowflake's SQL dialect, not the company's
// interview ("snowflake sql practice", docs/reads/companies/snowflake.md,
// gsc read 2026-11-22). The old answer said nothing about that dialect and
// claimed date logic transfers unchanged, which the app's own dialect table
// contradicts.
//
// What this test holds:
//   - JSON-LD and visible answer are the same text, in src and public;
//   - every Snowflake spelling it quotes is the app's dialect table
//     (src/utils/dialect-notes.js), so the two cannot drift;
//   - any sentence tying Snowflake to a round, test or interview starts
//     "No source we read says" (the dossier has no analyst-round source);
//   - the stale lines are gone: "date logic transfer", "rarely ... testing".

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DIALECTS, DIALECT_ROWS } from '../src/utils/dialect-notes.js';

const read = rel => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');

const PAGES = [['src', read('src/snowflake-sql-interview.html')], ['public', read('public/snowflake-sql-interview/index.html')]];
const DIALECT_Q = 'What SQL dialect should I practice for Snowflake?';

function dialectAnswers(html) {
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(m => JSON.parse(m[1]))
    .find(j => j['@type'] === 'FAQPage');
  const fromLd = ld.mainEntity.find(q => q.name === DIALECT_Q).acceptedAnswer.text;
  const line = html.split('\n').find(l => l.trim().startsWith(`['${DIALECT_Q}'`));
  const fromJs = line.trim().replace(/^\['[^']*\?','/, '').replace(/'\],?$/, '').replace(/\\'/g, "'");
  return [fromLd, fromJs];
}

const cell = (what, engine) => DIALECT_ROWS.find(r => r.what === what).cells[DIALECTS.indexOf(engine)];

describe('Snowflake dialect FAQ: the app\'s dialect table, never "the round uses Snowflake"', () => {
  for (const [where, html] of PAGES) {
    const answers = dialectAnswers(html);

    it(`${where}: JSON-LD and visible answer are the same text`, () => {
      expect(answers[0]).toBe(answers[1]);
    });

    for (const [i, a] of answers.entries()) {
      const which = `${where} ${i === 0 ? 'JSON-LD' : 'visible'}`;

      it(`${which}: the Snowflake spellings are the dialect table's`, () => {
        expect(a).toContain(`SQLite's ${cell('Month bucket', 'SQLite (here)')} is ${cell('Month bucket', 'Snowflake')} in Snowflake`);
        expect(a).toContain(`${cell('Days between two dates', 'SQLite (here)')} is ${cell('Days between two dates', 'Snowflake')}`);
        expect(a).toContain(cell('Keep the top row per group', 'Snowflake'));
      });

      it(`${which}: no sentence puts the interview in Snowflake SQL`, () => {
        expect(a).toContain("No source we read says Snowflake's analyst SQL round is written in Snowflake SQL");
        for (const s of a.split(/(?<=\.)\s+/)) {
          if (/Snowflake/.test(s) && /\b(test|assessment|interview|round|screen|case study|take-home)\b/i.test(s)) {
            expect(s, s).toMatch(/^No source we read says/);
          }
        }
      });

      it(`${which}: the stale lines are gone`, () => {
        expect(a).not.toMatch(/date logic transfer/i);
        expect(a).not.toMatch(/rarely what an analytics question/i);
        expect(a).not.toMatch(/no source for what Snowflake runs internally/i);
      });
    }
  }
});
