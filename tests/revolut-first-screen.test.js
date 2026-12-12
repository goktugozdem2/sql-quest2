// The Revolut page's first screen (C5, 2026-12-13; SEO roadmap of 2026-12-13,
// queue row 1): question 1 (the app's first free question of the signed set,
// the hero's #300), the set, the readiness test, what Pro gives and the
// 60-minute screen mock, and one "debug this query" item: a first-week spend
// total closed with BETWEEN on a timestamp, on the neobank ledger.
//
// What this test holds, because the generic loop in
// tests/company-first-screen.test.js skips an entry with `ownTest`:
//   - every query the block shows runs on finans_neobank; the broken one
//     gives the number the copy says, the fix the right one, and every number
//     in the copy is what the data returns;
//   - the item is NOT a Revolut mock question and shows no mock answer: no
//     mock query, verify or solution equals it, no Revolut mock question
//     reads `signup_date` or a first week, and neither number the block
//     states is in an option of a Revolut mock question;
//   - it is not a reference solution of a Revolut-set challenge;
//   - the frame's one claim (one candidate's account names a spend total
//     inside each user's first week) is what the page's own sourced section
//     says, with its date, and the link points at it;
//   - what is free is said the way the gate decides it: question 1 is one of
//     the free three, the Pro line counts the rest, the mock is marked Pro;
//   - the block sits in the hero, right under the yellow button, which keeps
//     its href and its data-track (M-02's series);
//   - every app link carries the door; no price, no emoji, no accent colour.

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { loadBank, facts } from '../scripts/build-company-pages.mjs';
import { FIRST_SCREENS, firstScreenBlock, withFirstScreen, pageData } from '../scripts/company-first-screen.mjs';
import { COMMITTED_ARCHETYPES, committedFlag } from '../scripts/committed-archetypes.mjs';
import { liveArchetypes } from '../src/data/interview-archetypes.js';
import { companySetFreeIds, COMPANY_SET_FREE_COUNT } from '../src/utils/free-tier-boundary.js';
import { freeSolvesLabel } from '../src/utils/display-count.js';
import { withoutNofollow } from '../scripts/app-links-nofollow.mjs';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
// built pages carry rel="nofollow" on app links (scripts/app-links-nofollow.mjs); read them as the generators wrote them
const read = rel => withoutNofollow(readFileSync(here(rel), 'utf8'));

const PAGES = ['../src/revolut-sql-interview.html', '../public/revolut-sql-interview/index.html'];
const START = '<!-- company-first-screen:start -->';
const END = '<!-- company-first-screen:end -->';
const DOOR = 'company-revolut';
const HERO_CTA = '<a href="/app/?company=Revolut&amp;goal=interview" class="btn bp" data-track="cta_hero_primary">Solve Revolut question 1 now: Card Spend by Category, August 2026 — free, no sign-up</a>';
const cfg = FIRST_SCREENS.revolut;

const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&rsquo;/g, '’').replace(/&amp;/g, '&');
const text = html => unescape(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/ ([,;)])/g, '$1');
const squash = s => String(s).replace(/;\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();

let win, db, bank, f, block;
beforeAll(() => {
  const sb = { window: { publicDatasetsData: {} }, console: { log() {} } };
  vm.createContext(sb);
  for (const rel of ['../src/data/neobank-data.js', '../src/data/mock-interviews.js', '../src/data/debug-challenges.js']) vm.runInContext(read(rel), sb);
  win = sb.window;
  const ds = win.publicDatasetsData.finans_neobank;
  db = new Database(':memory:');
  // The app's loadDataset typing: the column type from the first row's value.
  for (const [name, t] of Object.entries(ds.tables)) {
    const types = t.columns.map((_, i) => { const v = t.data[0]?.[i]; return typeof v === 'number' ? (Number.isInteger(v) ? 'INTEGER' : 'REAL') : 'TEXT'; });
    db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
    db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
  }
  bank = loadBank();
  f = facts(bank, 'Revolut');
  const page = read(PAGES[0]);
  block = page.slice(page.indexOf(START), page.indexOf(END));
});

const one = sql => db.prepare(sql.replace(/;\s*$/, '')).raw(true).all()[0][0];
const revolutMocks = () => win.mockInterviewsData.filter(m => m.company === 'Revolut');

describe('the Revolut debug item: every shown query runs, and the broken one is wrong', () => {
  it('the broken query answers 1146.62, the fix 1843.53', () => {
    expect(cfg.dataset).toBe('finans_neobank');
    expect(one(cfg.broken)).toBe(cfg.brokenAnswer);
    expect(one(cfg.fix)).toBe(cfg.fixAnswer);
    expect(cfg.brokenAnswer).toBe(1146.62);
    expect(cfg.fixAnswer).toBe(1843.53);
    // The bug line is the BETWEEN; the fix has no BETWEEN and a half-open end.
    expect(cfg.broken.split('\n')[cfg.bugLine - 1]).toMatch(/BETWEEN u\.signup_date AND date\(u\.signup_date, '\+6 days'\)/);
    expect(cfg.fix).not.toMatch(/BETWEEN/);
    expect(cfg.fix).toMatch(/t\.ts >= u\.signup_date\n\s+AND t\.ts < date\(u\.signup_date, '\+7 days'\)/);
    // Everything above the bug line is the same query.
    expect(cfg.fix.split('\n').slice(0, cfg.bugLine - 1)).toEqual(cfg.broken.split('\n').slice(0, cfg.bugLine - 1));
  });

  it('every number in the copy is what the data returns', () => {
    const t = text(block);
    for (const fact of cfg.facts) {
      expect(one(fact.sql), fact.text).toBe(fact.expect);
      expect(t, fact.text).toContain(fact.text);
    }
    expect(t).toContain(`answers ${cfg.brokenAnswer}. Find the line.`);
    expect(t).toContain(`the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}`);
    // The seventh day's payments are exactly what the broken query loses.
    const lost = one("SELECT ROUND(SUM(t.amount_gbp), 2) FROM users u JOIN transactions t ON t.user_id = u.user_id WHERE t.type = 'card_payment' AND t.status = 'completed' AND t.ts >= date(u.signup_date, '+6 days') AND t.ts < date(u.signup_date, '+7 days')");
    expect(Math.round((cfg.brokenAnswer + lost) * 100)).toBe(Math.round(cfg.fixAnswer * 100));
    // ts carries a time of day and signup_date does not: the reason the bug exists.
    expect(one('SELECT MIN(length(ts)) FROM transactions')).toBe(19);
    expect(one('SELECT MAX(length(signup_date)) FROM users')).toBe(10);
  });

  it('the shown queries are exactly the config\'s, line for line', () => {
    const codes = [...block.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)]
      .map(m => unescape(m[1].replace(/<span[^>]*>\d+<\/span>/g, '').replace(/<[^>]+>/g, '')));
    expect(codes).toEqual([cfg.broken, cfg.fix]);
  });
});

describe('not a Revolut mock question, no mock answer, no reference solution', () => {
  it('no mock query, verify or solution is the broken query or the fix', () => {
    const theirs = win.mockInterviewsData.flatMap(m => (m.questions || []).flatMap(q => [...(q.codeSnippets || []).map(s => s.sql), q.verify?.sql, q.solution]))
      .filter(Boolean).map(squash);
    expect(theirs.length).toBeGreaterThan(20);
    for (const mine of [cfg.broken, cfg.fix]) expect(theirs).not.toContain(squash(mine));
  });

  it('no Revolut mock question reads signup_date, a first week, or closes a window with BETWEEN', () => {
    const qs = revolutMocks().flatMap(m => m.questions);
    expect(qs.length).toBe(8); // 6 multiple choice + 2 written: a new question must be checked here
    for (const q of qs) {
      const body = [q.title, q.description, q.solution, q.verify?.sql, ...(q.codeSnippets || []).map(s => s.sql)].filter(Boolean).join(' ');
      expect(body, q.id).not.toMatch(/signup_date|first week|first seven|first 7|\bBETWEEN\b/i);
    }
  });

  it('neither number the block states is in an option of a Revolut mock question', () => {
    const values = revolutMocks().flatMap(m => m.questions).flatMap(q => (q.options || []).map(o => String(o.value ?? o)));
    expect(values.length).toBeGreaterThan(0);
    for (const n of [cfg.brokenAnswer, cfg.fixAnswer]) {
      for (const v of values) expect(v, `${n} in option ${v}`).not.toContain(String(n));
    }
    // and the block shows no correct option of that mock at all
    const t = text(block);
    for (const q of revolutMocks().flatMap(m => m.questions).filter(x => x.type === 'mcq')) {
      const correct = (q.options || []).find(o => o.correct || o.isCorrect || o.id === q.correctOption || o.value === q.correctAnswer);
      for (const part of String(correct?.value ?? '').split('|').filter(p => /\d/.test(p) && p.length > 2)) expect(t, `${q.id}: ${part}`).not.toContain(part);
    }
  });

  it('is not the reference solution of a challenge in the Revolut set', () => {
    const sols = f.ordered.map(c => squash(c.solution || ''));
    expect(sols.length).toBe(f.n);
    for (const mine of [cfg.broken, cfg.fix]) expect(sols).not.toContain(squash(mine));
    // the set's own signup windows are 30 days, by day difference: a different question
    const onLedger = f.ordered.filter(c => c.dataset === 'finans_neobank');
    expect(onLedger.length).toBe(12); // 300-311
    for (const c of onLedger) expect(`${c.description} ${c.solution}`, `#${c.id}`).not.toMatch(/first week|'\+7 days'|'\+6 days'|\bBETWEEN\b/i);
  });
});

describe('the app items', () => {
  it('Debug 331 is live, free (Easy) and the same BETWEEN on a timestamp', () => {
    const item = win.debugChallengesData.find(c => c.id === cfg.debugId);
    expect(item.type).toBe('debug');
    expect(item.difficulty).toBe('Easy');
    expect(item.bugKind).toBe('date_upper_bound');
    expect(item.trap).toBe(cfg.trapSlug);
    expect(item.brokenQuery).toMatch(/BETWEEN/);
    expect(/\n\s*debugQuestions:\s*true,/.test(read('../src/data/feature-flags.js')), 'Debug set is live').toBe(true);
    expect(text(block)).toContain('from our Debug set, not the Revolut set: the same BETWEEN on a timestamp, on a week of logins');
  });

  it('"Question 1" is the hero\'s #300, the app\'s first free question of the signed set', () => {
    const c = f.ordered.find(x => x.id === 300);
    expect(c, '#300 is tagged Revolut').toBeTruthy();
    expect(cfg.signed.firstId).toBe(300);
    expect(committedFlag('companySetGate')).toBe(true);
    const free = companySetFreeIds(f.ordered, 'Revolut', COMMITTED_ARCHETYPES);
    expect(free.size).toBe(COMPANY_SET_FREE_COUNT);
    expect(free.has(300)).toBe(true);
    expect(read(PAGES[0])).toContain(HERO_CTA);
    expect(HERO_CTA).toContain(c.title);
    const t = text(block);
    expect(t).toContain(`Question 1: ${c.title} (${c.difficulty}):`);
    const line = t.split('Question 1:')[1].split('The set:')[0];
    expect(line).not.toMatch(/\b(SUM|GROUP BY|strftime|JOIN|WHERE|COUNT)\b/); // what, never how
    expect(line).toContain(`the first ${COMPANY_SET_FREE_COUNT} are free to try`);
  });

  it('what is free follows the gate: on, the free three and the rest in Pro; off, no free-three sentence', () => {
    const t = text(block);
    expect(t).toContain(`the other ${f.n - COMPANY_SET_FREE_COUNT} questions of the ${f.n} in the Revolut set (its first ${COMPANY_SET_FREE_COUNT} are free)`);
    expect(t).toContain(`all ${f.bank} questions without the stop at ${freeSolvesLabel()}`);
    for (const [arch, gate] of [[liveArchetypes(() => true), false], [[], true]]) {
      const off = text(firstScreenBlock('revolut', f, pageData('revolut'), arch, gate));
      expect(off).toContain('Question 1: Card Spend by Category, August 2026 (Easy): completed card payments in one month');
      expect(off).not.toMatch(/free to try|its first \d+ are free|undefined/);
    }
  });

  it('a signed set whose free three no longer start at the configured question fails the build, not the reader', () => {
    const was = cfg.signed.firstId;
    try {
      cfg.signed.firstId = 301;
      expect(() => firstScreenBlock('revolut', f)).toThrow(/first free question is #300/);
    } finally {
      cfg.signed.firstId = was;
    }
  });

  it('the mock line names the 60-minute screen mock, marks it Pro and says only what it holds', () => {
    const m = win.mockInterviewsData.find(x => x.id === cfg.mock.id);
    expect(m.company).toBe('Revolut');
    expect(m.isFree).toBe(false);
    expect(m.totalTime).toBe(60 * 60);
    expect(m.questions.map(q => (q.type === 'mcq' ? 'm' : 's')).join('')).toBe('mmmmmmss');
    const t = text(block);
    expect(t).toContain('the 60-minute HackerRank-style SQL mock (Pro), timed, on a synthetic multi-currency neobank ledger: six multiple-choice questions read off real query output, then two written SQL tasks.');
    expect(t).toContain('the questions are ours, not Revolut\'s');
    // the page's own mock box says the same length, platform style and mix
    expect(text(read(PAGES[0]))).toMatch(/60-minute HackerRank-style SQL mock on a synthetic multi-currency neobank ledger — six multiple-choice questions read off real query output, then the two written tasks/);
  });
});

describe('the block on the page', () => {
  it('the frame\'s claim is the page\'s own sourced line, with its date, and it links there', () => {
    const page = read(PAGES[0]);
    expect(block).toContain('href="#screen"');
    expect(page).toContain('<section id="screen">');
    const from = page.indexOf('<section id="screen">');
    const sourced = text(page.slice(from, page.indexOf('</section>', from)));
    expect(sourced).toContain('How the interview runs (sourced)');
    expect(sourced).toContain('One candidate’s account of the four-question round (interview February 2026, published August 2026)');
    expect(sourced).toContain('Two questions had one answer: a spend total inside each user’s first week');
    expect(sourced).toMatch(/Sources: .*PracHub, .*candidate report, interview February 2026, published 25 August 2026, read 2 December 2026/);
    const t = text(block);
    expect(t).toContain('One candidate\'s account of the four-question live round (interview February 2026) names a spend total inside each user\'s first week as one of the two questions with a single answer');
    expect(t).toContain('One account is not a format.');
    // no format claim of its own: the frame names no platform, length or stage
    const frame = t.split('Debug this query')[1].split('The ask:')[0];
    expect(frame).not.toMatch(/HackerRank|minutes|\bround one\b|\bscreen\b|Revolut asks|always|most[- ]asked/i);
  });

  it('sits in the hero right under the yellow button, which keeps its place, href and tracking', () => {
    for (const rel of PAGES) {
      const html = read(rel);
      const hero = html.indexOf('<section class="hero"');
      const start = html.indexOf(START);
      const rowEnd = html.indexOf('</div>', html.indexOf('data-track="cta_hero_primary"', hero)) + '</div>'.length;
      expect(html.split(START).length, rel).toBe(2);
      expect(start, rel).toBeGreaterThan(hero);
      expect(html.slice(hero, start).indexOf('</section>'), rel).toBe(-1);
      expect(html.slice(rowEnd, start).trim(), rel).toBe('');
      expect(html, rel).toMatch(/<div id="start" data-section="first-screen" style="[^"]*contain:inline-size/);
      expect(html.indexOf('<section id="screen">'), rel).toBeGreaterThan(html.indexOf(END));
      expect(html.split('data-track="cta_hero_primary"').length, rel).toBe(2);
    }
    expect(read(PAGES[0])).toContain(HERO_CTA);
  });

  it('every app link carries the door; readiness names revolut; no price, no accent, no emoji', () => {
    const appLinks = [...block.matchAll(/href="(\/app\/[^"]*)"/g)].map(m => m[1]);
    expect(appLinks).toEqual([
      `/app/?challenge=300&amp;src=${DOOR}`,
      `/app/?company=Revolut&amp;goal=interview&amp;src=${DOOR}`,
      `/app/?interview=revolut-analytics-screen&amp;src=${DOOR}`,
      `/app/?challenge=331&amp;src=${DOOR}`,
    ]);
    expect(block).toContain(`/sql-interview-readiness-test/?company=revolut&amp;src=${DOOR}`);
    expect(block).toContain('href="/sql-between-timestamp/"');
    const t = text(block);
    expect(t).not.toMatch(/[$£€]\s?\d|unlimited|most[- ]asked|Revolut asks/i);
    expect(block).not.toMatch(/#FFE34D|class="btn bp"/i); // DESIGN.md: the accent stays on the hero's one primary button
    expect(block).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('is what the generator writes (idempotent)', () => {
    const page = read(PAGES[0]);
    expect(withFirstScreen(page, 'revolut', f)).toBe(page);
    expect(text(firstScreenBlock('revolut', f))).toContain(text(block.slice(block.indexOf('<span class="sl">'))).trim());
  });
});
