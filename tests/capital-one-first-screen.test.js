// The Capital One page's first screen (C5, 2026-12-06): where to start (the
// app's first free question of the signed set, the hero's #275), the set, the
// readiness test, what Pro gives and the 70-minute screen mock, and one "debug
// this query" item: integer division in a share, on the chargebacks table.
//
// What this test holds, because the generic loop in
// tests/company-first-screen.test.js skips an entry with `ownTest`:
//   - every query the block shows runs on finans_fraud; the broken one gives
//     the number the copy says, the fix the right one, and every number in
//     the copy is what the data returns;
//   - the item is NOT a Capital One mock question (CLAUDE.md: never reuse the
//     mock's question or show its answer): no mock query, verify or solution
//     equals it, no Capital One mock question works on the chargebacks share,
//     and neither number the block states is an option value of a Capital
//     One mock question;
//   - the frame's one claim ("most of the screen is multiple-choice over
//     provided data") is what the page's own sourced section says, and the
//     link points at it;
//   - the block sits in the hero, right under the yellow button, which keeps
//     its href and its data-track (Capital One is outside M-02's series);
//   - every app link carries the door; the mock line says only what the mock
//     holds; the Pro line names no price.

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { loadBank, facts } from '../scripts/build-company-pages.mjs';
import { FIRST_SCREENS, firstScreenBlock, withFirstScreen } from '../scripts/company-first-screen.mjs';
import { freeSolvesLabel } from '../src/utils/display-count.js';
import { withoutNofollow } from '../scripts/app-links-nofollow.mjs';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
// built pages carry rel="nofollow" on app links (scripts/app-links-nofollow.mjs); read them as the generators wrote them
const read = rel => withoutNofollow(readFileSync(here(rel), 'utf8'));

const PAGES = ['../src/capital-one-sql-interview.html', '../public/capital-one-sql-interview/index.html'];
const START = '<!-- company-first-screen:start -->';
const END = '<!-- company-first-screen:end -->';
const DOOR = 'company-capital-one';
const HERO_CTA = '<a href="/app/?company=Capital%20One&challenge=275&src=capital-one-sql-interview&goal=interview" class="btn bp" data-track="cta_practice_card_data">Practice on Card Data — Free</a>';
const cfg = FIRST_SCREENS['capital-one'];

const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = html => unescape(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/ ([,;)])/g, '$1');
const squash = s => String(s).replace(/;\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();

let win, db, bank, f, block;
beforeAll(() => {
  const sb = { window: { publicDatasetsData: {} }, console: { log() {} } };
  vm.createContext(sb);
  for (const rel of ['../src/data/finans-fraud-data.js', '../src/data/mock-interviews.js', '../src/data/debug-challenges.js']) vm.runInContext(read(rel), sb);
  win = sb.window;
  const ds = win.publicDatasetsData.finans_fraud;
  db = new Database(':memory:');
  // The app's loadDataset typing: the column type from the first row's value.
  for (const [name, t] of Object.entries(ds.tables)) {
    const types = t.columns.map((_, i) => { const v = t.data[0]?.[i]; return typeof v === 'number' ? (Number.isInteger(v) ? 'INTEGER' : 'REAL') : 'TEXT'; });
    db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
    db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
  }
  bank = loadBank();
  f = facts(bank, 'Capital One');
  const page = read(PAGES[0]);
  block = page.slice(page.indexOf(START), page.indexOf(END));
});

const one = sql => db.prepare(sql.replace(/;\s*$/, '')).raw(true).all()[0][0];
const capOneMocks = () => win.mockInterviewsData.filter(m => m.company === 'Capital One');

describe('the Capital One debug item: every shown query runs, and the broken one is wrong', () => {
  it(`the broken query answers ${53}, the fix 53.95`, () => {
    expect(cfg.dataset).toBe('finans_fraud');
    expect(one(cfg.broken)).toBe(cfg.brokenAnswer);
    expect(one(cfg.fix)).toBe(cfg.fixAnswer);
    expect(cfg.brokenAnswer).toBe(53);
    expect(cfg.fixAnswer).toBe(53.95);
    expect(cfg.fix.split('\n')).not.toContain(cfg.broken.split('\n')[cfg.bugLine - 1]);
    // The bug line is the whole-number 100; the fix's only change is 100.0.
    expect(cfg.broken.split('\n')[cfg.bugLine - 1]).toMatch(/ROUND\(100 \*/);
    expect(cfg.fix.replace('100.0 *', '100 *')).toBe(cfg.broken);
  });

  it('every number in the copy is what the data returns', () => {
    const t = text(block);
    for (const fact of cfg.facts) {
      expect(one(fact.sql), fact.text).toBe(fact.expect);
      expect(t, fact.text).toContain(fact.text);
    }
    expect(t).toContain(`answers ${cfg.brokenAnswer}. Find the line.`);
    expect(t).toContain(`the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}`);
    // 100 × 41 = 4,100, cut to 53 by 76.
    expect(one("SELECT 100 * COUNT(*) FROM chargebacks WHERE reason_code LIKE 'fraud%'")).toBe(4100);
    expect(Math.trunc(4100 / 76)).toBe(53);
    expect(t).toContain('4,100 / 76 is cut to 53 before ROUND sees it');
  });

  it('the shown queries are exactly the config\'s, line for line', () => {
    const codes = [...block.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)]
      .map(m => unescape(m[1].replace(/<span[^>]*>\d+<\/span>/g, '').replace(/<[^>]+>/g, '')));
    expect(codes).toEqual([cfg.broken, cfg.fix]);
  });
});

describe('not a Capital One mock question, and no mock answer shown', () => {
  it('no mock query, verify or solution is the broken query or the fix', () => {
    const theirs = win.mockInterviewsData.flatMap(m => (m.questions || []).flatMap(q => [...(q.codeSnippets || []).map(s => s.sql), q.verify?.sql, q.solution]))
      .filter(Boolean).map(squash);
    for (const mine of [cfg.broken, cfg.fix]) expect(theirs).not.toContain(squash(mine));
  });

  it('no Capital One mock question works on the chargebacks share by reason code', () => {
    const qs = capOneMocks().flatMap(m => m.questions);
    expect(qs.length).toBe(19); // 15 screen (2026-12-12) + 4 live: a new question must be checked here
    for (const q of qs) {
      const body = [q.description, q.solution, q.verify?.sql, ...(q.codeSnippets || []).map(s => s.sql)].filter(Boolean).join(' ');
      expect(body, q.id).not.toMatch(/reason_code/i);
    }
  });

  it('neither number the block states is an option of a Capital One mock question', () => {
    const values = capOneMocks().flatMap(m => m.questions).flatMap(q => (q.options || []).map(o => String(o.value)));
    expect(values.length).toBeGreaterThan(0);
    for (const n of [cfg.brokenAnswer, cfg.fixAnswer]) expect(values, String(n)).not.toContain(String(n));
  });
});

describe('the app items', () => {
  it('Debug 333 is live, free (Easy) and the same whole-number division', () => {
    const item = win.debugChallengesData.find(c => c.id === cfg.debugId);
    expect(item.type).toBe('debug');
    expect(item.difficulty).toBe('Easy');
    expect(item.bugKind).toBe('integer_division');
    expect(item.trap).toBe(cfg.trapSlug);
    expect(item.brokenQuery.split('\n')[item.bugLines[0] - 1]).toMatch(/100 \* SUM/);
    expect(item.solution).toMatch(/100\.0 \* SUM/);
    expect(/\n\s*debugQuestions:\s*true,/.test(read('../src/data/feature-flags.js')), 'Debug set is live').toBe(true);
  });

  it('"Start with" is the hero\'s #275, the app\'s first free question of the signed set', () => {
    const c = f.ordered.find(x => x.id === 275);
    expect(c, '#275 is tagged Capital One').toBeTruthy();
    expect(cfg.signed.firstId).toBe(275);
    expect(read(PAGES[0])).toContain(HERO_CTA);
    const t = text(block);
    expect(t).toContain(`Start with: ${c.title} (${c.difficulty}):`);
    const line = t.split('Start with:')[1].split('The set:')[0];
    expect(line).not.toMatch(/\b(SUM|GROUP BY|strftime|JOIN)\b/); // what, never how
    expect(line).toContain('the first 3 are free to try');
  });

  it('the mock line names the 70-minute screen mock and says only what it holds', () => {
    const m = win.mockInterviewsData.find(x => x.id === cfg.mock.id);
    expect(m.isFree).toBe(false);
    expect(m.totalTime).toBe(70 * 60);
    // 2026-12-12: 6 multiple choice → 1 written SQL → 8 multiple choice, the reported order.
    expect(m.questions.map(q => (q.type === 'mcq' ? 'm' : 's')).join('')).toBe('mmmmmmsmmmmmmmm');
    const t = text(block);
    expect(t).toContain('the 70-minute CodeSignal-style screen mock (Pro), timed, in the order CodeSignal describes and a Capital One candidate reports: 6 multiple-choice questions on one table of the card ledger, 1 written SQL task, then 8 multiple-choice questions over all four tables');
    expect(t).not.toMatch(/12 multiple-choice|2 written SQL|close to the reported shape/);
    expect(t).toContain('not Capital One\'s test');
  });
});

describe('the block on the page', () => {
  it('the frame\'s claim is the page\'s own sourced line, and it links there', () => {
    const page = read(PAGES[0]);
    expect(block).toContain('href="#codesignal"');
    expect(page).toContain('<section id="codesignal">');
    const sourced = text(page.slice(page.indexOf('<section id="codesignal">'), page.indexOf('<section id="topics">')));
    // C5 2026-12-11: the format card names CodeSignal's three parts (vendor
    // documents + one Capital One report, dossier 2026-12-02); the frame's
    // "most of this screen" rests on its 14-of-15 line.
    expect(sourced).toContain('14 of the 15 items are quiz questions over provided data');
    expect(sourced).toMatch(/Sources: CodeSignal.s Data Analytics Skills Evaluation Framework \(August 2021\)/);
    expect(sourced).toMatch(/candidate reports on Blind \(December 2021, November 2022, June 2025\)/);
    // 2026-12-12: the mock follows the reported order (6 → 1 → 8); the page says
    // so, and says the questions are ours — never that it is Capital One's test.
    expect(sourced).not.toMatch(/in the proportion candidates describe|12 multiple-choice|then 2 written SQL/);
    expect(sourced).toContain('in the order CodeSignal describes and a Capital One candidate reports — 6 multiple-choice questions on one table of the card-transaction ledger, then 1 written SQL task, then 8 multiple-choice questions over all four tables');
    expect(sourced).toContain('The order rests on CodeSignal\'s own description and one candidate\'s report; the questions are ours, not Capital One\'s.');
    // the statistics line agrees with the mock: one confidence interval, no significance test
    expect(text(page)).toContain('the screen mock\'s last part includes one confidence interval, worked in SQL, and nothing in either mock tests significance');
    expect(text(page)).not.toMatch(/both mocks are SQL only/);
    expect(text(block)).toContain('Candidates describe most of this screen as multiple-choice questions over provided data');
  });

  it('sits in the hero right under the yellow button, which keeps its place, href and tracking', () => {
    for (const rel of PAGES) {
      const html = read(rel);
      const hero = html.indexOf('<section class="hero"');
      const start = html.indexOf(START);
      const rowEnd = html.indexOf('</div>', html.indexOf('data-track="cta_practice_card_data"', hero)) + '</div>'.length;
      expect(html.split(START).length, rel).toBe(2);
      expect(start, rel).toBeGreaterThan(hero);
      expect(html.slice(hero, start).indexOf('</section>'), rel).toBe(-1);
      expect(html.slice(rowEnd, start).trim(), rel).toBe('');
      expect(html, rel).toMatch(/<div id="start" data-section="first-screen" style="[^"]*contain:inline-size/);
      expect(html.indexOf('<section id="codesignal">'), rel).toBeGreaterThan(html.indexOf(END));
      expect(html, rel).toContain(HERO_CTA);
      expect(html, rel).not.toContain('cta_hero_primary'); // outside M-02's series
    }
  });

  it('every app link carries the door; readiness names capital-one; the Pro line uses the helpers and no price', () => {
    const appLinks = [...block.matchAll(/href="(\/app\/[^"]*)"/g)].map(m => m[1]);
    expect(appLinks).toEqual([
      `/app/?challenge=275&amp;src=${DOOR}`,
      `/app/?company=Capital%20One&amp;goal=interview&amp;src=${DOOR}`,
      `/app/?interview=capital-one-codesignal&amp;src=${DOOR}`,
      `/app/?challenge=333&amp;src=${DOOR}`,
    ]);
    expect(block).toContain(`/sql-interview-readiness-test/?company=capital-one&amp;src=${DOOR}`);
    const t = text(block);
    expect(t).toContain(`all ${f.bank} questions without the stop at ${freeSolvesLabel()}`);
    expect(t).toContain(`the other ${f.n - 3} questions of the ${f.n} in the Capital One set (its first 3 are free)`);
    expect(t).not.toMatch(/\$\d|unlimited|most[- ]asked|Capital One asks/i);
  });

  it('is what the generator writes (idempotent)', () => {
    const page = read(PAGES[0]);
    expect(withFirstScreen(page, 'capital-one', f)).toBe(page);
    expect(text(firstScreenBlock('capital-one', f))).toContain(text(block.slice(block.indexOf('<span class="sl">'))).trim());
  });

  it('the hero line states CodeSignal as reported, not as Capital One\'s own (Q1 advisory, #505)', () => {
    for (const rel of PAGES) {
      const html = read(rel);
      expect(html, rel).toContain('its data-analyst screen, as candidates report it, runs on CodeSignal');
      expect(html, rel).not.toContain('its data-analyst screen runs on CodeSignal');
    }
  });
});
