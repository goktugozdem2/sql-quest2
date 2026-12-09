// The Amazon page's 2026-12-08 refresh (BACKLOG C1, R1 dossier
// docs/reads/companies/amazon.md + the dated postings count
// docs/reads/companies/amazon-postings-2026-12-08.md).
//
// What this test holds:
//   - the dialect FAQ (JSON-LD and visible, src and public) carries the
//     first-party postings line with the counts file's own numbers and date,
//     says no source puts the interview in Redshift's dialect, and never says
//     or implies that Amazon's SQL test runs on Redshift;
//   - every Amazon source with a URL the dossier lists is a dossier row with
//     that URL;
//   - "two or three SQL problems" cites exactly the five reports the dossier
//     names for it (R0, A5, A6, A9, A13);
//   - a row that counts the relayed Interview Query accounts as "two" says
//     they were relayed, because they are one family;
//   - "Alongside the SQL" cites exactly the reports the dossier lists for
//     visualisation beside the SQL, and its counts split them the honest
//     way: candidate reports apart from the accounts relayed from Interview
//     Query (one family), never one lumped total, never a stale "one report".

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SOURCED_FORMATS } from '../src/data/company-interviews.js';

const read = rel => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');

const A = SOURCED_FORMATS.amazon;
const DOSSIER = read('docs/reads/companies/amazon.md');
const POSTINGS = read('docs/reads/companies/amazon-postings-2026-12-08.md');
const PAGES = [['src', read('src/amazon-sql-interview.html')], ['public', read('public/amazon-sql-interview/index.html')]];
const row = label => A.format.find(r => r[0] === label);

const DIALECT_Q = 'What SQL dialect should I practice for Amazon?';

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

describe('Amazon dialect FAQ: the postings line, never "the test uses Redshift"', () => {
  const m = POSTINGS.match(/\| \*\*Redshift\*\* \| \*\*(\d+) of (\d+)\*\*/);
  const [redshift, total] = [m[1], m[2]];

  it('the counts file is the 2026-12-08 read', () => {
    expect(POSTINGS).toMatch(/^\*\*Read:\*\* 2026-12-08/m);
    expect(POSTINGS).toContain(`**M = ${total}**`);
  });

  for (const [where, html] of PAGES) {
    const answers = dialectAnswers(html);

    it(`${where}: JSON-LD and visible answer are the same text`, () => {
      expect(answers[0]).toBe(answers[1]);
    });

    for (const [i, a] of answers.entries()) {
      const which = `${where} ${i === 0 ? 'JSON-LD' : 'visible'}`;

      it(`${which}: carries the dated first-party count`, () => {
        expect(a).toContain(`Amazon's own Business Intelligence Engineer job postings name Redshift, next to Oracle and NoSQL (${redshift} of the ${total} on amazon.jobs on 8 Dec 2026).`);
        expect(a).not.toMatch(/no source for what Amazon runs internally/i);
      });

      it(`${which}: says no source puts the interview in Redshift's dialect`, () => {
        expect(a).toContain('No source we read says the online assessment or any interview round is written in Redshift\'s dialect, so practise standard SQL');
        // Every sentence that names Redshift next to the test or a round is
        // the "No source we read says" one.
        for (const s of a.split(/(?<=\.)\s+/)) {
          if (/Redshift/.test(s) && /\b(test|assessment|OA|interview round|round|screen|loop)\b/i.test(s)) {
            expect(s, s).toMatch(/^No source we read says/);
          }
        }
        // Outside that negated sentence, nothing ties the test to Redshift.
        const rest = a.split(/(?<=\.)\s+/).filter(s => !/^No source we read says/.test(s)).join(' ');
        expect(rest).not.toMatch(/\b(uses|use|runs on|run on|written in|is in|asks? for) Redshift\b/i);
        expect(rest).not.toMatch(/Redshift('s)? (SQL |dialect )?(test|assessment|interview|round)/i);
      });
    }
  }
});

const DOSSIER_ID = {
  'amazon-bie': 'A1', 'aced-amzn': 'A3', 'prachub-bie-amzn': 'A4', 'prachub-ba-amzn': 'A5',
  'prachub-bie-aug-amzn': 'A6', 'prachub-bie-onsite-amzn': 'A7', 'prachub-iq-live-amzn': 'A9',
  'prachub-iq-oa-amzn': 'A10', 'prachub-iq-timed-amzn': 'A12', 'prachub-iq-mysql-amzn': 'A13',
  'prachub-iq-twolive-amzn': 'A14',
};

describe('Amazon sources are dossier rows', () => {

  it('each listed source has its dossier row and the same URL', () => {
    for (const [key, id] of Object.entries(DOSSIER_ID)) {
      expect(A.sources[key], key).toBeTruthy();
      const line = DOSSIER.split('\n').find(l => l.startsWith(`| ${id} |`));
      expect(line, `${key}: ${id}`).toBeTruthy();
      expect(line, `${key}: URL`).toContain(`| ${A.sources[key][1]}`);
    }
  });

  it('every cited key exists', () => {
    for (const [label, , keys] of A.format) {
      for (const k of keys) expect(A.sources[k], `${label}: ${k}`).toBeTruthy();
    }
  });

  it('the sources are shown as read on 8 Dec 2026 at the latest', () => {
    expect(A.accessed).toBe('8 Dec 2026');
    for (const key of Object.keys(A.sources).filter(k => k.startsWith('prachub-iq-'))) {
      expect(A.sources[key][2], key).toMatch(/read 8 Dec 2026$/);
      expect(A.sources[key][0], key).toMatch(/relayed from Interview Query; reported [A-Z][a-z]{2} 20\d\d, no interview date shown/);
    }
  });
});

describe('Amazon: "two or three SQL problems", and the relayed family said honestly', () => {
  it('the round-size sentence says two or three and cites the five reports', () => {
    const [, body, keys] = row('What the SQL round covers');
    expect(body).toContain('Five candidate reports put two or three SQL problems in one round');
    for (const k of ['reported-amzn', 'prachub-ba-amzn', 'prachub-bie-aug-amzn', 'prachub-iq-live-amzn', 'prachub-iq-mysql-amzn']) {
      expect(keys, k).toContain(k);
    }
    expect(DOSSIER).toMatch(/\*\*Two or three SQL problems in the phone screen\.\*\* Two in A9 and A13, three in R0, A5, A6\./);
  });

  it('no row states "three SQL problems" as the rule', () => {
    for (const [label, body] of A.format) {
      for (const m of body.matchAll(/[^.]*\bthree SQL (problems|questions)[^.]*\./g)) {
        // Allowed: one named report ("A … candidate described", "One July 2026
        // report"), or the "two or three" count.
        expect(m[0], `${label}: ${m[0]}`).toMatch(/two or three|candidate described|One [A-Z][a-z]+ 20\d\d report/);
      }
    }
  });

  it('a row counting the relayed Interview Query accounts as two says they were relayed', () => {
    for (const [label, body, keys] of A.format) {
      const relayed = keys.filter(k => k.startsWith('prachub-iq-'));
      if (relayed.length >= 2 && /\bTwo candidate accounts\b/.test(body)) {
        expect(body, label).toMatch(/both relayed from Interview Query/);
      }
    }
    const [, oa, oaKeys] = row('Online assessment');
    expect(oaKeys).toEqual(['amazon-bie', 'prachub-iq-oa-amzn', 'prachub-iq-mysql-amzn']);
    expect(oa).toContain('Two candidate accounts, both relayed from Interview Query by PracHub');
  });
});

describe('Amazon "Alongside the SQL": the visualisation reports, relayed family counted once', () => {
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const [, body, keys] = row('Alongside the SQL');
  // The dossier's own count and list: "Visualisation beside the SQL: now
  // seven reports (A4, A6, …)".
  const d = DOSSIER.match(/\*\*Visualisation beside the SQL: now (\w+) reports\*\* \(([^)]+)\)/);
  const dossierIds = d[2].split(/,\s*/);
  const reportKeys = keys.filter(k => k !== 'amazon-bie');
  const relayedKeys = reportKeys.filter(k => k.startsWith('prachub-iq-'));
  const directKeys = reportKeys.filter(k => !k.startsWith('prachub-iq-'));

  it('the dossier count and its list agree', () => {
    expect(NUM[d[1].toLowerCase()]).toBe(dossierIds.length);
  });

  it('cites Amazon\'s own page and exactly the reports the dossier lists', () => {
    expect(keys).toContain('amazon-bie');
    expect(reportKeys.map(k => DOSSIER_ID[k]).sort()).toEqual([...dossierIds].sort());
  });

  it('the relayed keys are the dossier\'s relayed rows, and shown as relayed', () => {
    for (const k of relayedKeys) {
      const line = DOSSIER.split('\n').find(l => l.startsWith(`| ${DOSSIER_ID[k]} |`));
      expect(line, k).toMatch(/\| relayed report/);
      expect(A.sources[k][0], k).toMatch(/relayed from Interview Query/);
    }
    for (const k of directKeys) {
      const line = DOSSIER.split('\n').find(l => l.startsWith(`| ${DOSSIER_ID[k]} |`));
      expect(line, k).not.toMatch(/\| relayed report/);
    }
  });

  it('counts the candidate reports and the relayed accounts apart, each matching its sources', () => {
    const direct = body.match(/\b(\w+) candidate reports?:/);
    const relayed = body.match(/\b(\w+) more accounts, all relayed from Interview Query by PracHub \(one source/);
    expect(direct, 'a "<N> candidate reports:" count').toBeTruthy();
    expect(relayed, 'a "<N> more accounts, all relayed from Interview Query by PracHub (one source" count').toBeTruthy();
    expect(NUM[direct[1].toLowerCase()]).toBe(directKeys.length);
    expect(NUM[relayed[1].toLowerCase()]).toBe(relayedKeys.length);
  });

  it('never lumps them into one total, and drops the stale single-report line', () => {
    const total = Object.keys(NUM).find(w => NUM[w] === dossierIds.length);
    expect(body).not.toMatch(new RegExp(`\\b${total}\\b`, 'i'));
    expect(body).not.toMatch(/\bOne September 2026 report\b/);
    // Any "<N> (candidate) reports" phrase must be the direct count.
    for (const m of body.matchAll(/\b(\w+) (?:candidate )?reports\b/gi)) {
      if (NUM[m[1].toLowerCase()]) expect(NUM[m[1].toLowerCase()], m[0]).toBe(directKeys.length);
    }
  });
});
