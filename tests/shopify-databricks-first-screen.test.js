// The Shopify and Databricks first screens, and their dialect FAQs (C5/C1,
// 2026-12-12). Both pages sat at the page-2 edge in Google (Shopify avg
// position 11.4, Databricks 13.1, 28 days to 2026-12-11). They get the block
// the money pages have (FIRST_SCREENS in scripts/company-first-screen.mjs),
// written by the company generator.
//
// What this test holds:
//   - the block is in the hero, once, right after the primary CTA row, on the
//     committed and the built page, and the generator writes exactly it;
//   - every app link carries src=company-<slug>;
//   - Databricks (a GENERAL page, so `ownTest`): its query runs, the broken
//     one answers what the page says, every number in the copy is the data's,
//     it is no mock question, the app's Debug item has the same bug; its frame
//     says no SQL round is sourced and every dated line is in a dated read;
//   - Shopify: "Start with" is a Shopify-tagged Medium, the frame cites a
//     source the page carries and the dossier records, the mock's free count
//     is the mock's own (the scalar checks run in company-first-screen.test.js);
//   - Shopify's two new sourced rows cite only dossier sources;
//   - both dialect FAQs: JSON-LD equals the visible answer, every spelling is
//     the dialect module's, no sentence puts the interview in a dialect, and
//     the stale "date logic transfers unchanged" / "rarely" lines are gone.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { FIRST_SCREENS, firstScreenBlock, withFirstScreen, pageData } from '../scripts/company-first-screen.mjs';
import { loadBank, facts, SOURCED_SLUGS } from '../scripts/build-company-pages.mjs';
import { SOURCED_FORMATS } from '../src/data/company-interviews.js';
import { DIALECTS, DIALECT_ROWS, DATABRICKS_SQL } from '../src/utils/dialect-notes.js';

const read = rel => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = html => unescape(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const squash = s => String(s).replace(/;\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
const one = (db, sql) => db.prepare(sql.replace(/;\s*$/, '')).raw(true).all()[0][0];

const PAGES = {
  shopify: ['src/shopify-sql-interview.html', 'public/shopify-sql-interview/index.html'],
  databricks: ['src/databricks-sql-interview.html', 'public/databricks-sql-interview/index.html'],
};

let dbs, mocks, debugItems, bank;
beforeAll(() => {
  const sb = { window: { publicDatasetsData: {} }, console: { log() {}, warn() {} } };
  vm.createContext(sb);
  vm.runInContext(read('src/data/datasets.js'), sb);
  vm.runInContext(read('src/data/mock-interviews.js'), sb);
  vm.runInContext(read('src/data/debug-challenges.js'), sb);
  mocks = sb.window.mockInterviewsData;
  debugItems = sb.window.debugChallengesData;
  dbs = {};
  for (const [name, ds] of Object.entries(sb.window.publicDatasetsData)) {
    const db = new Database(':memory:');
    for (const [t, tb] of Object.entries(ds.tables)) {
      const types = tb.columns.map((_, i) => { const v = tb.data[0]?.[i]; return typeof v === 'number' ? (Number.isInteger(v) ? 'INTEGER' : 'REAL') : 'TEXT'; });
      db.exec(`CREATE TABLE ${t} (${tb.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
      const ins = db.prepare(`INSERT INTO ${t} VALUES (${tb.columns.map(() => '?').join(',')})`);
      db.transaction(rows => rows.forEach(r => ins.run(r)))(tb.data);
    }
    dbs[name] = db;
  }
  bank = loadBank();
});

const heroPlacement = html => {
  const START = '<!-- company-first-screen:start -->';
  const hero = html.indexOf('<section class="hero"');
  const start = html.indexOf(START);
  const ctaRowEnd = html.indexOf('</div>', html.indexOf('data-track="cta_hero_primary"', hero)) + '</div>'.length;
  return {
    once: html.split(START).length === 2,
    insideHero: hero >= 0 && start > hero && html.slice(hero, start).indexOf('</section>') < 0,
    rightAfterCtaRow: ctaRowEnd > hero && html.slice(ctaRowEnd, start).trim() === '',
    contained: /<div id="start" data-section="first-screen" style="[^"]*contain:inline-size/.test(html),
  };
};

describe('the block on both pages', () => {
  for (const [key, rels] of Object.entries(PAGES)) {
    it(`${key}: in the hero, once, right after the primary CTA row (src and built)`, () => {
      for (const rel of rels) {
        expect(heroPlacement(read(rel)), rel).toEqual({ once: true, insideHero: true, rightAfterCtaRow: true, contained: true });
      }
    });

    it(`${key}: the committed page is what the generator writes`, () => {
      const page = read(rels[0]);
      expect(withFirstScreen(page, key, facts(bank, pageData(key).name))).toBe(page);
    });

    it(`${key}: every app link carries src=company-${key}, and the readiness link names ${key}`, () => {
      const html = firstScreenBlock(key, facts(bank, pageData(key).name));
      const links = [...html.matchAll(/href="(\/app\/[^"]*)"/g)].map(m => m[1]);
      expect(links.length).toBeGreaterThanOrEqual(3);
      for (const h of links) expect(h, h).toMatch(new RegExp(`[?;]src=company-${key}$`));
      expect(html).toContain(`/sql-interview-readiness-test/?company=${key}&amp;src=company-${key}`);
      expect(text(html)).not.toMatch(/\$\d|unlimited|most[- ]asked/i);
    });
  }
});

describe('Databricks: a general page, a query that runs, a frame that claims no round', () => {
  const cfg = FIRST_SCREENS.databricks;
  const block = () => firstScreenBlock('databricks', facts(bank, 'Databricks'));

  it('stays a general page: no sourced format, the general provenance note', () => {
    expect(SOURCED_SLUGS.has('databricks')).toBe(false);
    expect(cfg.sourceKey).toBeUndefined();
    for (const rel of PAGES.databricks) {
      const html = read(rel);
      expect(html, rel).toContain('data-provenance="general"');
      expect(html, rel).not.toContain('How the interview runs (sourced)');
    }
    expect(read('docs/reads/companies/databricks.md')).toMatch(/\*\*Keep it general\.\*\*/);
  });

  it('the broken query answers 0, the fix 3, and the bug line is gone from the fix', () => {
    const db = dbs[cfg.dataset];
    expect(one(db, cfg.broken)).toBe(0);
    expect(one(db, cfg.fix)).toBe(3);
    expect([cfg.brokenAnswer, cfg.fixAnswer]).toEqual([0, 3]);
    expect(cfg.fix.split('\n')).not.toContain(cfg.broken.split('\n')[cfg.bugLine - 1]);
    expect(cfg.broken.split('\n')[cfg.bugLine - 1]).toMatch(/NOT IN/);
  });

  it('every number in the copy is what the data returns', () => {
    const db = dbs[cfg.dataset];
    const t = text(block());
    for (const f of cfg.facts) {
      expect(one(db, f.sql), f.text).toBe(f.expect);
      expect(t, f.text).toContain(f.text);
    }
    expect(t).toContain('and answers 0. Find the line.');
    expect(t).toContain('so the answer is 3, not 0');
  });

  it('is no mock question, and the app item is a free Debug question with the same NOT IN bug', () => {
    const theirs = mocks.flatMap(m => (m.questions || []).flatMap(q => [...(q.codeSnippets || []).map(s => s.sql), q.verify?.sql, q.solution]))
      .filter(Boolean).map(squash);
    for (const mine of [cfg.broken, cfg.fix]) expect(theirs).not.toContain(squash(mine));
    const item = debugItems.find(c => c.id === cfg.debugId);
    expect(item.type).toBe('debug');
    expect(item.difficulty).toBe('Medium');
    expect(item.bugKind).toBe('null_handling');
    expect(item.brokenQuery.split('\n')[item.bugLines[0] - 1]).toMatch(/NOT IN/);
    expect(item.trap).toBe(cfg.trapSlug);
    expect(fs.existsSync(new URL(`../public/${cfg.trapSlug}/index.html`, import.meta.url))).toBe(true);
    expect(/\n\s*debugQuestions:\s*true,/.test(read('src/data/feature-flags.js'))).toBe(true);
  });

  it('the frame: first-party lines and the Spark reference, each in a dated read; no round claimed', () => {
    const t = text(block());
    const dossier = read('docs/reads/companies/databricks.md');
    const dialectRead = read('docs/reads/databricks-sql-dialect-2026-12-12.md');
    for (const url of [...block().matchAll(/href="(https:[^"]+)"/g)].map(m => m[1])) {
      expect(dossier.includes(url) || dialectRead.includes(url), url).toBe(true);
    }
    expect(dossier).toMatch(/No SQL round named\.\*\*[\s\S]*No SQL round named\.\*\*/);
    expect(dialectRead).toContain('NOT IN always returns UNKNOWN when the list contains `NULL`');
    expect(t).toContain('Neither names a SQL round');
    expect(t).toContain('so this page states no format');
    expect(t).not.toMatch(/Databricks (asks|tests|interviews? (use|cover))/i);
  });

  it('the Pro line counts the set\'s Hard previews, and the mock is named as general', () => {
    const f = facts(bank, 'Databricks');
    const t = text(block());
    expect(t).toContain(`the ${f.hard - f.previews} Hard challenges in the Databricks set past its ${f.previews} Hard previews`);
    const m = mocks.find(x => x.id === cfg.mock.id);
    expect(m.isFree).toBe(false);
    expect(m.totalTime).toBe(55 * 60);
    expect(m.questions.map(q => q.title)).toEqual(['7-day rolling average revenue', 'Customer Cohort', 'Top 10% orders with category context', 'Gap Detection', 'Cumulative Distinct']);
    expect(t).toContain('not modelled on Databricks');
  });
});

describe('Shopify: what the scalar loop does not check', () => {
  const cfg = FIRST_SCREENS.shopify;
  const f = () => facts(bank, 'Shopify');

  it('"Start with" is a Shopify-tagged, free Medium and says what it measures, not how', () => {
    const c = f().ordered.find(x => x.id === cfg.firstId);
    expect(c, `#${cfg.firstId} is not tagged Shopify`).toBeTruthy();
    expect(c.difficulty).toBe('Medium');
    const t = text(firstScreenBlock('shopify', f()));
    const line = t.split('Start with:')[1].split('The set:')[0];
    expect(line).toContain(c.title);
    expect(line).not.toMatch(/\b(strftime|GROUP BY|SUM|OVER)\b|window function/);
    // The running-total line rests on the sourced row the page already carries.
    expect(SOURCED_FORMATS.shopify.format.some(r => /running total/.test(r[1]) && r[2].includes('prachub-shop-jan26'))).toBe(true);
  });

  it('the frame cites S6, a source on the page, as one report; the dossier records the item', () => {
    const [title, url, date] = SOURCED_FORMATS.shopify.sources[cfg.sourceKey];
    const t = text(firstScreenBlock('shopify', f()));
    expect(t).toContain(`${title}, ${date}`);
    expect(t).toContain('One report is not a format.');
    expect(read('src/shopify-sql-interview.html')).toContain(`id="src-${cfg.sourceKey}"`);
    const dossier = read('docs/reads/companies/shopify.md');
    expect(dossier).toContain(url);
    expect(dossier).toMatch(/merchant-order report query, predict its output and find its one error/);
    // Debug 338 carries the Shopify tag on the same report.
    expect(debugItems.find(c => c.id === cfg.debugId).companyTags.Shopify).toMatch(/S6/);
  });

  it('the mock\'s free count is the mock\'s own, and it is named as general', () => {
    const m = mocks.find(x => x.id === cfg.mock.id);
    expect(cfg.mock.note).toContain(`the first ${m.freeQuestionCount} of its questions free`);
    expect(cfg.mock.note).toContain('not modelled on Shopify');
  });

  it('the two new sourced rows cite only sources the dossier lists, by URL', () => {
    const d = SOURCED_FORMATS.shopify;
    const dossier = read('docs/reads/companies/shopify.md');
    for (const label of ['Timeline (engineering posting)', 'What the SQL covers']) {
      const row = d.format.find(r => r[0] === label);
      expect(row, label).toBeTruthy();
      expect(row[2].length, label).toBeGreaterThan(0);
      for (const k of row[2]) expect(dossier, `${label}: ${k}`).toContain(d.sources[k][1]);
      expect(row[1], label).not.toMatch(/most|often|usually|typically|always/i);
    }
    for (const rel of PAGES.shopify) expect(read(rel), rel).toContain('complete the entire interview loop within 30 days');
    // 2026-12-20: the data-science posting answers 410 (lychee, #602). A dead source is never kept.
    for (const rel of PAGES.shopify) expect(read(rel), rel).not.toContain('staff-product-data-scientists-multiple-roles');
    expect(Object.values(d.sources).map(s => s[1]).join(' ')).not.toContain('staff-product-data-scientists-multiple-roles');
  });
});

// The dialect FAQs. Snowflake's and Wise's have their own tests; these two
// carried the same stale lines until 2026-12-12.
function faqAnswers(html, q) {
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(m => JSON.parse(m[1])).find(j => j['@type'] === 'FAQPage');
  const fromLd = ld.mainEntity.find(x => x.name === q)?.acceptedAnswer.text;
  const line = html.split('\n').find(l => l.trim().startsWith(`['${q}'`));
  const fromJs = line && line.trim().replace(/^\['[^']*\?','/, '').replace(/'\],?$/, '').replace(/\\'/g, "'");
  return [fromLd, fromJs];
}
const cell = (what, engine) => DIALECT_ROWS.find(r => r.what === what).cells[DIALECTS.indexOf(engine)];
const SQLITE = 'SQLite (here)';

describe('the dialect FAQs: the dialect module\'s spellings, never "the interview uses X"', () => {
  it('every Databricks spelling is keyed to a row of the app\'s dialect table', () => {
    for (const what of Object.keys(DATABRICKS_SQL)) expect(DIALECT_ROWS.map(r => r.what), what).toContain(what);
  });

  // Page and module can agree and both be wrong. The argument order is pinned
  // to the dated read: datediff(endDate, startDate), the later date first,
  // which is SQLite's julianday(b) - julianday(a) with b the later date.
  it('datediff takes the later date first, as the dated read and SQLite\'s cell say', () => {
    const readFile = read('docs/reads/databricks-sql-dialect-2026-12-12.md');
    expect(readFile).toContain('`datediff(endDate, startDate)`');
    expect(readFile).toMatch(/datediff\('2009-07-31', '2009-07-30'\)` = 1/);
    const [, end, start] = DATABRICKS_SQL['Days between two dates'].match(/^datediff\((\w+), (\w+)\)$/);
    const [, later, earlier] = cell('Days between two dates', SQLITE).match(/^julianday\((\w+)\) - julianday\((\w+)\)$/);
    expect([end, start]).toEqual([later, earlier]);
  });

  const CASES = [
    ['databricks', 'What SQL dialect should I practice for Databricks?', /Databricks/, a => {
      expect(a).toContain(`SQLite's ${cell('Month bucket', SQLITE)} is ${DATABRICKS_SQL['Month bucket']} in Databricks SQL`);
      expect(a).toContain(`${cell('Days between two dates', SQLITE)} is ${DATABRICKS_SQL['Days between two dates']}`);
      expect(a).toContain(`${cell('14 days before a date', SQLITE)} is ${DATABRICKS_SQL['14 days before a date']}`);
      expect(a).toContain(`${DATABRICKS_SQL['Integer ÷ integer']} there, where SQLite gives ${cell('Integer ÷ integer', SQLITE).split('= ')[1]}`);
      expect(a).toContain(DATABRICKS_SQL['Keep the top row per group']);
      expect(a).toContain('read 12 Dec 2026');
      // The dossier's D6 guide does name a dialect (low): the page says so
      // instead of "no source" (review of #681).
      expect(a).toMatch(/^No first-party source or candidate report we read says which SQL dialect/);
      expect(a).toContain('One prep guide says Spark SQL or Databricks SQL, with standard SQL accepted, and no candidate report confirms it.');
      expect(read('docs/reads/companies/databricks.md')).toMatch(/D6 says Spark SQL or Databricks SQL, with standard SQL accepted\. No candidate report confirms it\./);
      // QUALIFY is in the current Apache Spark reference too: never "Databricks only".
      expect(a).not.toMatch(/Databricks only|not (in )?open-source Spark/i);
      expect(read('docs/reads/databricks-sql-dialect-2026-12-12.md')).toContain('[ QUALIFY boolean_expression ]');
    }],
    ['shopify', 'What SQL dialect should I practice for Shopify?', /Shopify/, a => {
      expect(a).toContain(`SQLite's ${cell('Month bucket', SQLITE)} is ${cell('Month bucket', 'PostgreSQL')} in PostgreSQL and ${cell('Month bucket', 'MySQL')} in MySQL`);
      expect(a).toContain(`${cell('Days between two dates', SQLITE)} is ${cell('Days between two dates', 'PostgreSQL')} in PostgreSQL`);
    }],
  ];
  for (const [key, q, company, spellings] of CASES) {
    for (const rel of PAGES[key]) {
      const answers = faqAnswers(read(rel), q);
      it(`${rel}: JSON-LD and visible answer are the same text`, () => {
        expect(answers[0]).toBeTruthy();
        expect(answers[0]).toBe(answers[1]);
      });
      for (const [i, a] of answers.entries()) {
        const which = `${rel} ${i ? 'visible' : 'JSON-LD'}`;
        it(`${which}: the spellings are the dialect module's`, () => spellings(a));
        it(`${which}: no sentence puts the interview in a dialect; the stale lines are gone`, () => {
          for (const s of a.split(/(?<=\.)\s+/)) {
            if (company.test(s) && /\b(test|assessment|interview|round|screen|case study|take-home)\b/i.test(s)) {
              expect(s, s).toMatch(/^No (first-party source or candidate report|source) we (could )?read/);
            }
          }
          expect(a).not.toMatch(/date logic transfer/i);
          expect(a).not.toMatch(/rarely what an analytics question/i);
        });
      }
    }
  }

  for (const rel of PAGES.databricks) {
    it(`${rel}: answers the Spark SQL question, the same text in JSON-LD and visible`, () => {
      const [ld, js] = faqAnswers(read(rel), 'Are these Spark SQL interview questions?');
      expect(ld).toBeTruthy();
      expect(ld).toBe(js);
      expect(ld).toMatch(/^They are SQL interview practice written for SQLite/);
      expect(ld).toContain('NOT IN returns unknown when the list holds a NULL');
    });
  }
});
