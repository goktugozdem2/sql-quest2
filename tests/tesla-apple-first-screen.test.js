// The Tesla and Apple first screens (C5/C1, 2026-12-12). Both pages sit on
// Google's first page below the top 3 (Search Console, 90 days: "tesla sql
// interview questions" 5.3, "apple sql interview questions" 8.8 with 0
// clicks). They get the block the money pages have (FIRST_SCREENS in
// scripts/company-first-screen.mjs), written by the company generator, and a
// snippet that fits the result.
//
// What this test holds:
//   - the block is in the hero, once, right after the primary CTA row, on the
//     committed and the built page, and the generator writes exactly it;
//   - every app link carries src=company-<slug>;
//   - Tesla (a GENERAL page, so `ownTest`): its query runs on the manufacturing
//     data, the broken one answers what the page says, every number in the
//     copy is the data's, it is no mock question, the app's Debug item has the
//     same bug; the frame states no format, cites only the dossier's one
//     data-role report and says it is one report, and never names its SQL
//     question or stages (the dossier says not to);
//   - Apple (sourced; the scalar checks run in company-first-screen.test.js):
//     "Start with" is an Apple-tagged free Medium; the frame cites a source the
//     page carries and the dossier records, as one report; the mock's free
//     count is the mock's own; the new sourced row cites only the two screen
//     reports and claims no frequency;
//   - both snippets answer "<company> sql interview questions" inside the
//     window (tests/snippet-length.test.js holds the lengths).
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { FIRST_SCREENS, firstScreenBlock, withFirstScreen, pageData } from '../scripts/company-first-screen.mjs';
import { loadBank, facts, SOURCED_SLUGS } from '../scripts/build-company-pages.mjs';
import { SOURCED_FORMATS } from '../src/data/company-interviews.js';

const read = rel => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = html => unescape(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const squash = s => String(s).replace(/;\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
// The head's title and description (tests/snippet-length.test.js holds the
// lengths and the og/twitter copies; imported here it would run its suites twice).
const snippetFields = html => {
  const head = html.slice(0, html.indexOf('</head>'));
  return {
    title: unescape((/<title>([^<]*)<\/title>/.exec(head) || [])[1] || ''),
    description: unescape((/<meta name="description" content="([^"]*)"/.exec(head) || [])[1] || ''),
  };
};
const one = (db, sql) => db.prepare(sql.replace(/;\s*$/, '')).raw(true).all()[0][0];

const PAGES = {
  tesla: ['src/tesla-sql-interview.html', 'public/tesla-sql-interview/index.html'],
  apple: ['src/apple-sql-interview.html', 'public/apple-sql-interview/index.html'],
};

let dbs, mocks, debugItems, bank;
beforeAll(() => {
  const sb = { window: { publicDatasetsData: {} }, console: { log() {}, warn() {} } };
  vm.createContext(sb);
  vm.runInContext(read('src/data/datasets.js'), sb);
  vm.runInContext(read('src/data/uretim-data.js'), sb);
  vm.runInContext(read('src/data/mock-interviews.js'), sb);
  vm.runInContext(read('src/data/debug-challenges.js'), sb);
  mocks = sb.window.mockInterviewsData;
  debugItems = sb.window.debugChallengesData;
  dbs = {};
  for (const [name, ds] of Object.entries(sb.window.publicDatasetsData)) {
    const db = new Database(':memory:');
    // The app's loadDataset typing: the column type from the first row's value.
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

    it(`${key}: every app link carries src=company-${key}; set, readiness, mock and debug are all there`, () => {
      const html = firstScreenBlock(key, facts(bank, pageData(key).name));
      const links = [...html.matchAll(/href="(\/app\/[^"]*)"/g)].map(m => m[1]);
      for (const h of links) expect(h, h).toMatch(new RegExp(`[?;]src=company-${key}$`));
      const cfg = FIRST_SCREENS[key];
      const name = encodeURIComponent(pageData(key).name);
      expect(links).toEqual([
        `/app/?challenge=${cfg.firstId}&amp;src=company-${key}`,
        `/app/?company=${name}&amp;goal=interview&amp;src=company-${key}`,
        `/app/?interview=${cfg.mock.id}&amp;src=company-${key}`,
        `/app/?challenge=${cfg.debugId}&amp;src=company-${key}`,
      ]);
      expect(html).toContain(`/sql-interview-readiness-test/?company=${key}&amp;src=company-${key}`);
      expect(text(html)).not.toMatch(/\$\d|unlimited|most[- ]asked|most common|frequently/i);
    });

    it(`${key}: "Start with" is a ${key}-tagged free challenge and says what it measures, not how`, () => {
      const cfg = FIRST_SCREENS[key];
      const c = facts(bank, pageData(key).name).ordered.find(x => x.id === cfg.firstId);
      expect(c, `#${cfg.firstId} is not tagged ${key}`).toBeTruthy();
      expect(c.difficulty).not.toBe('Hard');
      const line = text(firstScreenBlock(key, facts(bank, pageData(key).name))).split('Start with:')[1].split('The set:')[0];
      expect(line).toContain(c.title);
      expect(line).not.toMatch(/\b(JOIN|strftime|GROUP BY|HAVING|SUM|COUNT|OVER)\b|window function/);
    });

    it(`${key}: the mock is real, Pro, and named as general`, () => {
      const cfg = FIRST_SCREENS[key];
      const m = mocks.find(x => x.id === cfg.mock.id);
      expect(m, cfg.mock.id).toBeTruthy();
      expect(m.isFree).toBe(false);
      expect(cfg.mock.note).toContain(`not modelled on ${pageData(key).name}`);
      if (m.freeQuestionCount) expect(cfg.mock.note).toContain(`the first ${m.freeQuestionCount} of its questions free`);
      else expect(cfg.mock.note).not.toMatch(/free/);
      if (key === 'tesla') {
        expect(m.totalTime).toBe(55 * 60);
        expect(m.questions.map(q => q.title)).toEqual(expect.arrayContaining(['7-day rolling average revenue', 'Gap Detection']));
      }
    });
  }
});

describe('Tesla: a general page, a defect rate that runs, a frame that claims no round', () => {
  const cfg = FIRST_SCREENS.tesla;
  const block = () => firstScreenBlock('tesla', facts(bank, 'Tesla'));

  it('stays a general page: no sourced format, the general provenance note', () => {
    expect(SOURCED_SLUGS.has('tesla')).toBe(false);
    expect(cfg.sourceKey).toBeUndefined();
    for (const rel of PAGES.tesla) {
      const html = read(rel);
      expect(html, rel).toContain('data-provenance="general"');
      expect(html, rel).not.toContain('How the interview runs (sourced)');
    }
    expect(read('docs/reads/companies/tesla.md')).toMatch(/\*\*Keep the page general\.\*\*/);
  });

  it('the broken query answers 2, the fix 2.9, and the bug line is gone from the fix', () => {
    const db = dbs[cfg.dataset];
    expect(db, cfg.dataset).toBeTruthy();
    expect(one(db, cfg.broken)).toBe(2);
    expect(one(db, cfg.fix)).toBe(2.9);
    expect([cfg.brokenAnswer, cfg.fixAnswer]).toEqual([2, 2.9]);
    expect(cfg.fix.split('\n')).not.toContain(cfg.broken.split('\n')[cfg.bugLine - 1]);
    expect(cfg.broken.split('\n')[cfg.bugLine - 1]).toMatch(/ROUND\(100 \*/);
  });

  it('every number in the copy is what the data returns', () => {
    const db = dbs[cfg.dataset];
    const t = text(block());
    for (const f of cfg.facts) {
      expect(one(db, f.sql), f.text).toBe(f.expect);
      expect(t, f.text).toContain(f.text);
    }
    expect(t).toContain('and answers 2. Find the line.');
    expect(t).toContain('the answer is 2.9, not 2');
  });

  it('is no mock question, and the app item is a free Debug question with the same division', () => {
    const theirs = mocks.flatMap(m => (m.questions || []).flatMap(q => [...(q.codeSnippets || []).map(s => s.sql), q.verify?.sql, q.solution]))
      .filter(Boolean).map(squash);
    for (const mine of [cfg.broken, cfg.fix]) expect(theirs).not.toContain(squash(mine));
    const item = debugItems.find(c => c.id === cfg.debugId);
    expect(item.type).toBe('debug');
    expect(item.difficulty).toBe('Easy');
    expect(item.bugKind).toBe('integer_division');
    expect(item.brokenQuery.split('\n')[item.bugLines[0] - 1]).toMatch(/100 \* SUM\(/);
    expect(item.trap).toBe(cfg.trapSlug);
    expect(/\n\s*debugQuestions:\s*true,/.test(read('src/data/feature-flags.js'))).toBe(true);
  });

  it('the frame: the dossier\'s one data-role report, said as one report, and no format', () => {
    const t = text(block());
    const dossier = read('docs/reads/companies/tesla.md');
    const urls = [...block().matchAll(/href="(https:[^"]+)"/g)].map(m => m[1]);
    expect(urls).toEqual(['https://www.aced.io/experiences/tesla-data-analyst-interview-1aa171']);
    for (const url of urls) expect(dossier, url).toContain(url);
    // The page's one line from T1 is the line recorded in the 2026-12-12
    // re-read, under its "Company culture" heading: quoted words verbatim,
    // and the paraphrase keeps the sentence's own contrast.
    const reread = dossier.split('## Re-read 2026-12-12')[1].split('\n## ')[0];
    const recorded = (/> "([^"]+)"/.exec(reread) || [])[1];
    expect(recorded).toBe("it doesn't matter if you make so much as one tiny coding mistake.");
    expect(reread).toMatch(/\*\*"Company culture"\*\*/);
    expect(reread).toMatch(/answered behaviorals well,/);
    const quoted = (/“([^”]+)”/.exec(t) || [])[1];
    expect(quoted).toBe('so much as one tiny coding mistake');
    expect(recorded).toContain(quoted);
    expect(t).toContain('the candidate writes that answering the behavioural questions well did not make up for');
    expect(t).toContain('read 23 Nov and 12 Dec 2026');
    expect(t).toContain('We found no SQL questions published by Tesla');
    expect(t).toContain('One report is not a format.');
    expect(t).toContain('so this page states no format');
    // The dossier: "Do not add the Fibonacci question, the presentation, or a platform."
    expect(t).not.toMatch(/fibonacci|recursive|presentation|panel|recruiter|coderpad|hackerrank|codesignal|onsite/i);
    expect(t).not.toMatch(/Tesla (asks|tests|screens|interviews? (use|cover))/i);
    // A one-report fact never claims more than the report.
    expect(t).not.toMatch(/no (source|report)\b/i);
  });

  // Review of #682: the first screen cites a dated report, so nothing else on
  // the page may say there is no dated source — or that Tesla publishes no
  // questions, which nobody could read (tesla.com/careers answered 403).
  // Whole page, visible and JSON-LD, src and built; the other general pages
  // keep the shared wording.
  const NO_SOURCE = /no dated[^.]{0,40}source|no (dated, )?citable source|does not publish its (sql |interview )?questions/i;
  for (const rel of PAGES.tesla) {
    it(`${rel}: while the T1 link is on the page, no line says there is no dated source`, () => {
      const html = read(rel);
      expect(html).toContain('href="https://www.aced.io/experiences/tesla-data-analyst-interview-1aa171"');
      const hits = html.split('\n').filter(l => NO_SOURCE.test(unescape(l))).map(l => l.trim().slice(0, 120));
      expect(hits).toEqual([]);
      expect(html.match(/too thin to describe/g).length).toBeGreaterThanOrEqual(7);
      expect(html).toContain('data-provenance="general"');
    });
  }
  it('the FAQ answers that changed are the same text in JSON-LD and visible', () => {
    const html = read(PAGES.tesla[0]);
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(m => JSON.parse(m[1])).find(j => j['@type'] === 'FAQPage');
    for (const q of ['Does this page know what SQL questions Tesla asks?', 'What SQL dialect should I practice for Tesla?']) {
      const fromLd = ld.mainEntity.find(x => x.name === q).acceptedAnswer.text;
      const line = html.split('\n').find(l => l.trim().startsWith(`['${q}'`));
      const fromJs = line.trim().replace(/^\['[^']*\?','/, '').replace(/'\],?$/, '').replace(/\\'/g, "'");
      expect(fromLd, q).toBe(fromJs);
      expect(fromLd, q).not.toMatch(/date logic transfer|rarely what an analytics question/i);
    }
  });
  it('the other general pages keep the shared provenance wording', () => {
    const others = fs.readdirSync(new URL('../src/', import.meta.url)).filter(f => /-sql-interview\.html$/.test(f) && f !== 'tesla-sql-interview.html')
      .map(f => read(`src/${f}`)).filter(h => h.includes('data-provenance="general"'));
    expect(others.length).toBeGreaterThanOrEqual(10);
    for (const h of others) expect(h).toMatch(/we have no dated public source for how .+ runs its SQL round/);
  });

  it('the set line says what the set is for, not that sources picked it', () => {
    const f = facts(bank, 'Tesla');
    const t = text(block());
    expect(t).toContain(`all ${f.n} Tesla-tagged challenges in the app`);
    expect(t).toContain('picked for manufacturing and telemetry SQL, not questions Tesla has asked.');
    expect(t).not.toContain('the shapes the sources report');
    expect(t).toContain(`the ${f.hard - f.previews} Hard challenges in the Tesla set past its ${f.previews} Hard previews`);
  });
});

describe('Apple: what the scalar loop does not check', () => {
  const cfg = FIRST_SCREENS.apple;
  const f = () => facts(bank, 'Apple');

  it('the frame cites A1, a source on the page, as one report; the dossier records what it says', () => {
    const [title, url, date] = SOURCED_FORMATS.apple.sources[cfg.sourceKey];
    const t = text(firstScreenBlock('apple', f()));
    expect(t).toContain(`${title}, ${date}`);
    expect(t).toContain('One report is not a format.');
    expect(read('src/apple-sql-interview.html')).toContain(`id="src-${cfg.sourceKey}"`);
    const dossier = read('docs/reads/companies/apple.md');
    expect(dossier).toContain(url);
    expect(dossier).toMatch(/starting with exploring the data \(duplicates, NULLs, timestamp range\) before any metric/);
    expect(dossier).toMatch(/keeping only orgs with at least 400 sessions/);
    // "at least 400": the threshold is inclusive, so the page says "at or above".
    expect(t).toContain('keeping only groups at or above a count threshold');
    expect(t).not.toMatch(/groups above a/);
    // Nothing the dossier rates low or conflicting: no platform, count or length.
    expect(t).not.toMatch(/coderpad|three SQL tasks|\d+[- ]minute/i);
  });

  it('"Start with" rests on the month-by-month rate the dossier records for A1', () => {
    expect(read('docs/reads/companies/apple.md')).toMatch(/A1 month-by-month rate/);
    expect(cfg.firstMeasures).toContain('rate per month');
  });

  it('the debug item is the BETWEEN trap, on a timestamp with a time of day', () => {
    const item = debugItems.find(c => c.id === cfg.debugId);
    expect(item.bugKind).toBe('date_upper_bound');
    expect(item.brokenQuery.split('\n')[item.bugLines[0] - 1]).toMatch(/BETWEEN/);
    expect(cfg.broken.split('\n')[cfg.bugLine - 1]).toMatch(/BETWEEN '2024-03-01' AND '2024-03-31'/);
    expect(one(dbs.ecommerce, "SELECT MAX(login_at) FROM logins WHERE login_at < '2024-04-01'")).toBe('2024-03-31 23:05:00');
  });

  it('the new sourced row cites only the two screen reports the dossier lists, by URL, and claims no frequency', () => {
    const d = SOURCED_FORMATS.apple;
    const dossier = read('docs/reads/companies/apple.md');
    const row = d.format.find(r => r[0] === 'What the SQL covers');
    expect(row).toBeTruthy();
    expect(row[2]).toEqual(['prachub-apple-ds-sep26', 'prachub-apple-ds-may26']);
    for (const k of row[2]) expect(dossier, k).toContain(d.sources[k][1]);
    expect(row[1]).not.toMatch(/most|often|usually|typically|always|common/i);
    // The 2-of-2 topics the dossier lists, and the 1-of-2 ones only as the September report's.
    expect(dossier).toMatch(/Join of two tables — 2 of 2/);
    expect(dossier).toMatch(/A rate or share per group or period — 2 of 2/);
    expect(row[1]).toMatch(/The September report adds two steps of its own/);
    for (const rel of PAGES.apple) expect(read(rel), rel).toContain('profiling the data first (duplicates, NULLs, the timestamp range)');
    expect(row[1]).toContain('at or above a session-count threshold');
  });
});

describe('the snippets answer "<company> sql interview questions"', () => {
  for (const [key, rels] of Object.entries(PAGES)) {
    const name = pageData(key).name;
    for (const rel of rels) {
      it(`${rel}: the title leads with the query, keeps SQLQuest.app, and the description says what the page has`, () => {
        const s = snippetFields(read(rel));
        expect(s.title).toMatch(new RegExp(`^${name} SQL Interview Questions — .+ \\| SQLQuest\\.app$`));
        expect(s.description).toMatch(new RegExp(`^${name} SQL interview `));
        expect(s.description).not.toMatch(/screens for|tests in|asks in|most[- ]asked/i);
        if (key === 'tesla') {
          expect(s.description).toMatch(/General practice/);
          expect(s.description).toMatch(/a broken query to debug/);
        } else {
          expect(s.description).toMatch(/Dated sources/);
          expect(s.title).toContain('What Candidates Report');
        }
      });
    }
  }
});
