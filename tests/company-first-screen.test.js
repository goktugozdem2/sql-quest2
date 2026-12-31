// The first screen of a company page (C5, 2026-11-24): question 1, the
// readiness test, the Pro line, and one "debug this query" item. Every query
// the page shows runs here: the broken one must give the wrong answer the page
// says it gives, the fix the right one, and every number in the copy is what
// the dataset returns. The item is not a mock question, it links to the app's
// own Debug question on the same bug, and every app link carries the door.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { FIRST_SCREENS, firstScreenBlock, withFirstScreen, pageData } from '../scripts/company-first-screen.mjs';
import { loadBank, facts } from '../scripts/build-company-pages.mjs';
import { COMPANY_INTERVIEWS } from '../src/data/company-interviews.js';
import { freeSolvesLabel } from '../src/utils/display-count.js';
import { isFreePreview } from '../src/utils/challenge-order.js';

const read = (rel) => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const squash = (s) => String(s).replace(/;\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/\s+/g, ' ');

let dbs, mocks, debugItems, bank;
beforeAll(() => {
  const sb = { window: { publicDatasetsData: {} }, console: { log() {} } };
  vm.createContext(sb);
  vm.runInContext(read('src/data/datasets.js'), sb); // ecommerce (Amazon)
  vm.runInContext(read('src/data/finans-fraud-data.js'), sb);
  vm.runInContext(read('src/data/mock-interviews.js'), sb);
  vm.runInContext(read('src/data/debug-challenges.js'), sb);
  mocks = sb.window.mockInterviewsData;
  debugItems = sb.window.debugChallengesData;
  dbs = {};
  for (const [dsName, ds] of Object.entries(sb.window.publicDatasetsData)) {
    const db = new Database(':memory:');
    // The app's loadDataset typing: the column type from the first row's value.
    for (const [name, t] of Object.entries(ds.tables)) {
      const types = t.columns.map((_, i) => { const v = t.data[0]?.[i]; return typeof v === 'number' ? (Number.isInteger(v) ? 'INTEGER' : 'REAL') : 'TEXT'; });
      db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
      const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
      db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
    }
    dbs[dsName] = db;
  }
  bank = loadBank();
});
// Live QA 2026-11-27 (docs/reads/live-qa-2026-11-27.md, note B): after the hero
// section the block started below the fold, so it now sits INSIDE the hero,
// directly after the primary CTA row (the yellow button keeps its place).
// Returns what the placement tests check, from the page's own markup.
const heroPlacement = (html) => {
  const START = '<!-- company-first-screen:start -->';
  const hero = html.indexOf('<section class="hero"');
  const start = html.indexOf(START);
  const ctaRowEnd = html.indexOf('</div>', html.indexOf('data-track="cta_hero_primary"', hero)) + '</div>'.length;
  const heroEnd = html.indexOf('</section>', html.indexOf('<!-- company-first-screen:end -->'));
  return {
    once: html.split(START).length === 2,
    insideHero: hero >= 0 && start > hero && html.slice(hero, start).indexOf('</section>') < 0,
    rightAfterCtaRow: ctaRowEnd > hero && html.slice(ctaRowEnd, start).trim() === '',
    // contain:inline-size keeps the <pre> from widening the flex hero on a phone
    contained: /<div id="start" data-section="first-screen" style="[^"]*contain:inline-size/.test(html),
    heroEnd,
  };
};

const one = (db, sql) => db.prepare(sql.replace(/;\s*$/, '')).raw(true).all()[0][0];
const amazon = FIRST_SCREENS.amazon;

describe('the debug item: every shown query runs, and the broken one is wrong', () => {
  // An entry whose query returns a table, not one number (Wise), is checked
  // by its own test, which must exist.
  it('every entry this loop skips names a test file that exists', () => {
    for (const [key, cfg] of Object.entries(FIRST_SCREENS).filter(([, c]) => c.ownTest)) {
      expect(fs.existsSync(new URL(`../${cfg.ownTest}`, import.meta.url)), `${key}: ${cfg.ownTest}`).toBe(true);
      expect(read(cfg.ownTest), `${key}: ${cfg.ownTest} reads the ${key} page`).toContain(`${key}-sql-interview.html`);
    }
  });
  for (const [key, cfg] of Object.entries(FIRST_SCREENS).filter(([, c]) => !c.ownTest)) {
    it(`${key}: broken answers ${cfg.brokenAnswer}, the fix ${cfg.fixAnswer}, and they differ`, () => {
      const db = dbs[cfg.dataset];
      expect(db, cfg.dataset).toBeTruthy();
      expect(one(db, cfg.broken), `${key} broken`).toBe(cfg.brokenAnswer);
      expect(one(db, cfg.fix), `${key} fix`).toBe(cfg.fixAnswer);
      expect(cfg.fixAnswer).not.toBe(cfg.brokenAnswer);
      // The bug line the copy names is a line the fix does not keep
      // (the fix may move it, as Monzo's does, but never keeps it).
      expect(cfg.fix.split('\n'), `${key}: the fix still holds line ${cfg.bugLine}`).not.toContain(cfg.broken.split('\n')[cfg.bugLine - 1]);
    });

    it(`${key}: every number in the copy is what the dataset returns`, () => {
      const db = dbs[cfg.dataset];
      const html = text(firstScreenBlock(key, facts(bank, pageData(key).name)));
      for (const f of cfg.facts) {
        expect(one(db, f.sql), f.text).toBe(f.expect);
        expect(html, f.text).toContain(f.text.replace(/ of them$/, ''));
      }
      expect(html).toContain(`answers ${cfg.brokenAnswer}`);
      expect(html).toContain(`the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}`);
    });

    it(`${key}: not any mock question's query`, () => {
      const theirs = mocks.flatMap(m => (m.questions || []).flatMap(q => [...(q.codeSnippets || []).map(s => s.sql), q.verify?.sql, q.solution]))
        .filter(Boolean).map(squash);
      for (const mine of [cfg.broken, cfg.fix]) expect(theirs).not.toContain(squash(mine));
    });

    it(`${key}: the app item is a live, non-Hard Debug question with the same bug`, () => {
      const item = debugItems.find(c => c.id === cfg.debugId);
      expect(item, `debug ${cfg.debugId}`).toBeTruthy();
      expect(item.type).toBe('debug');
      expect(item.difficulty).not.toBe('Hard'); // a Hard is Pro: a cold visitor would be swapped away
      expect(item.trap).toBe(cfg.trapSlug);
      if (cfg.trapSlug) expect(fs.existsSync(new URL(`../public/${cfg.trapSlug}/index.html`, import.meta.url))).toBe(true);
      expect(/\n\s*debugQuestions:\s*true,/.test(read('src/data/feature-flags.js')), 'Debug set is live').toBe(true);
    });
  }
});

describe('the block on the page', () => {
  it('sits in the hero, right after the primary CTA row, on the committed and built Monzo page', () => {
    for (const rel of ['src/monzo-sql-interview.html', 'public/monzo-sql-interview/index.html']) {
      const html = read(rel);
      const p = heroPlacement(html);
      expect(p, rel).toMatchObject({ once: true, insideHero: true, rightAfterCtaRow: true, contained: true });
      expect(html.indexOf('<section id="format"'), rel).toBeGreaterThan(p.heroEnd);
    }
  });

  it('every app link in the block carries src=company-monzo, and question 1 is the hero\'s', () => {
    const f = facts(bank, 'Monzo');
    const html = firstScreenBlock('monzo', f);
    const appLinks = [...html.matchAll(/href="(\/app\/[^"]*)"/g)].map(m => m[1]);
    expect(appLinks.length).toBe(2);
    for (const h of appLinks) expect(h, h).toMatch(/[?;]src=company-monzo(&|$)/);
    expect(appLinks).toContain(`/app/?challenge=${f.first.id}&amp;src=company-monzo`);
    expect(appLinks).toContain(`/app/?challenge=${FIRST_SCREENS.monzo.debugId}&amp;src=company-monzo`);
    expect(html).toContain('/sql-interview-readiness-test/?company=monzo&amp;src=company-monzo');
    expect(text(html)).toContain(`Question 1: ${f.first.title}`);
  });

  it('the Pro line uses the helpers and the page facts, never a price', () => {
    const f = facts(bank, 'Monzo');
    const t = text(firstScreenBlock('monzo', f));
    expect(t).toContain(`the ${f.hard - f.previews} Hard questions in this set past the free preview`);
    expect(t).toContain(`all ${f.bank} questions without the stop at ${freeSolvesLabel()}`);
    expect(t).not.toMatch(/\$\d|unlimited|most[- ]asked/i);
  });

  it('the frame cites a source the page already carries, with its date', () => {
    const cfg = FIRST_SCREENS.monzo;
    const [title, url, date] = COMPANY_INTERVIEWS.monzo.sources[cfg.sourceKey];
    const html = firstScreenBlock('monzo', facts(bank, 'Monzo'));
    expect(html).toContain(`href="${url}"`);
    expect(text(html)).toContain(`${title.replace(/'/g, "'")}, ${date}`);
    expect(read('src/monzo-sql-interview.html')).toContain(`id="src-${cfg.sourceKey}"`);
  });

  it('is idempotent, and a company with no config is unchanged', () => {
    const f = facts(bank, 'Monzo');
    const page = read('src/monzo-sql-interview.html');
    expect(withFirstScreen(page, 'monzo', f)).toBe(page);
    const chime = read('src/chime-sql-interview.html');
    expect(withFirstScreen(chime, 'chime', facts(bank, 'Chime'))).toBe(chime);
    expect(chime).not.toContain('company-first-screen');
  });
});

// Amazon (C5, 2026-11-26): an older, hand-written page given the block by the
// generator's last step. "Start with" is #131, the first shape in the BIE
// round reported to us. 2026-12-12 (#688 review): question 1 is #19, the
// hero's, on cold-visitor evidence; #131 heads the round row ("Then").
describe('the Amazon first screen', () => {
  const f = () => facts(bank, 'Amazon');
  it('sits in the hero, right after the primary CTA row, ahead of the provenance note and the sourced format', () => {
    for (const rel of ['src/amazon-sql-interview.html', 'public/amazon-sql-interview/index.html']) {
      const html = read(rel);
      const p = heroPlacement(html);
      expect(p, rel).toMatchObject({ once: true, insideHero: true, rightAfterCtaRow: true, contained: true });
      expect(html.indexOf('<!-- company-provenance:start -->'), rel).toBeGreaterThan(p.heroEnd);
      expect(html.indexOf('<section id="format"'), rel).toBeGreaterThan(p.heroEnd);
    }
  });

  it('is what the generator writes (idempotent)', () => {
    const page = read('src/amazon-sql-interview.html');
    expect(withFirstScreen(page, 'amazon', f())).toBe(page);
  });

  it('every app link carries src=company-amazon; readiness names amazon; the set link declares the goal', () => {
    const html = firstScreenBlock('amazon', f());
    const appLinks = [...html.matchAll(/href="(\/app\/[^"]*)"/g)].map(m => m[1]);
    // 8 hrefs: #19 "Start with", then the round (131, 317, 318, 319), set, mock, debug.
    expect(appLinks.length).toBe(8);
    for (const h of appLinks) expect(h, h).toMatch(/[?;]src=company-amazon$/);
    expect(appLinks).toEqual(expect.arrayContaining([
      '/app/?challenge=19&amp;src=company-amazon',
      '/app/?challenge=131&amp;src=company-amazon',
      '/app/?company=Amazon&amp;goal=interview&amp;src=company-amazon',
      '/app/?interview=faang-sql-interview&amp;src=company-amazon',
      '/app/?challenge=334&amp;src=company-amazon',
      '/app/?challenge=317&amp;src=company-amazon',
      '/app/?challenge=318&amp;src=company-amazon',
      '/app/?challenge=319&amp;src=company-amazon',
    ]));
    expect(html).toContain('/sql-interview-readiness-test/?company=amazon&amp;src=company-amazon');
  });

  it('"Start with" is the hero\'s free-tier, Amazon-tagged Medium (#19) and says what it measures, not how; the round row follows, headed "Then"', () => {
    const c = f().ordered.find(x => x.id === amazon.firstId);
    expect(amazon.firstId).toBe(19);
    expect(c, '#19 is not tagged Amazon').toBeTruthy();
    expect(c.difficulty).toBe('Medium');
    const t = text(firstScreenBlock('amazon', f()));
    expect(t).toContain(`Start with: ${c.title} (Medium): the customers who never placed an order`);
    expect(t.indexOf('Then, the reported round, in order:')).toBeGreaterThan(t.indexOf('Start with:'));
    const line = t.split('Start with:')[1].split('Then, the reported round')[0];
    expect(line).not.toMatch(/\b(AVG|PARTITION BY|GROUP BY|subquery|correlated|JOIN)\b/i);
    // The shape is the reported round's first problem.
    expect(read('docs/reads/amazon-bie-candidate-report-2026-10-21.md')).toMatch(/salary exceeds their department's average/);
  });

  it('the set line states the live split, and the Pro line names the closest Pro mock honestly', () => {
    const fx = f();
    const t = text(firstScreenBlock('amazon', fx));
    expect(t).toContain(`all ${fx.n} Amazon-tagged challenges in the app (${fx.medium} Medium, ${fx.hard} Hard)`);
    expect(t).toContain('not questions Amazon has asked');
    const m = mocks.find(x => x.id === amazon.mock.id);
    expect(m.isFree).toBe(false);
    expect(m.totalTime).toBe(50 * 60);
    expect(m.questions.length).toBe(5);
    expect(m.questions.map(q => q.title)).toEqual(expect.arrayContaining(['Second highest salary', 'Consecutive Orders']));
    expect(t).toMatch(/the Hard SQL Interview mock \(Pro\) ?, 50 minutes, five written questions/);
    expect(t).toContain('not modelled on Amazon');
    // A1 REVISE on 3ef5844a: the note described a question the mock does not
    // have ("second-highest salary per department"). Every question the note
    // names must be a title in the mock, and "per department" may only follow
    // the one per-department question.
    const note = amazon.mock.note;
    expect(note).toMatch(/the second-highest salary, consecutive orders and the longest-tenured employee per department/);
    const titles = m.questions.map(q => q.title.toLowerCase());
    for (const named of ['second highest salary', 'consecutive orders', 'longest-tenured employee per department']) {
      expect(titles, named).toContain(named);
    }
    expect(note).not.toMatch(/salary per department/);
    expect(m.questions.find(q => q.title === 'Second highest salary').description).not.toMatch(/department/i);
    expect(t).not.toMatch(/\$\d|unlimited|most[- ]asked|Amazon's own (mock|question)/i);
  });

  it('the frame cites the reported round already in the sourced table, and its follow-up is on record', () => {
    const [title, , date] = pageData('amazon').sources[amazon.sourceKey];
    const html = firstScreenBlock('amazon', f());
    expect(text(html)).toContain(`${title}, ${date}`);
    expect(html).toContain('href="#src-reported-amzn"');
    expect(read('src/amazon-sql-interview.html')).toContain('id="src-reported-amzn"');
    expect(read('docs/reads/amazon-bie-candidate-report-2026-10-21.md')).toMatch(/COUNT\(\*\) vs COUNT\(column\)/);
  });

  // A1 REVISE on 3ef5844a: "7 Medium" survived in the plan intro and FAQ #1
  // (both copies) after the set grew to 10. Every "N Medium" / "N Hard" the
  // page states for the set must be the live split.
  it('every Medium/Hard count the page states is the live split', () => {
    const fx = f();
    for (const rel of ['src/amazon-sql-interview.html', 'public/amazon-sql-interview/index.html']) {
      const html = read(rel);
      const medium = [...html.matchAll(/\b(\d+) Medium\b/g)].map(x => +x[1]);
      expect(medium.length, rel).toBeGreaterThan(0);
      for (const n of medium) expect(n, `${rel}: "${n} Medium"`).toBe(fx.medium);
      for (const n of [...html.matchAll(/\b(\d+) Hard\b(?! previews| questions in this set past)/g)].map(x => +x[1])) {
        expect([fx.hard, fx.previews], `${rel}: "${n} Hard"`).toContain(n);
      }
    }
  });

  // 2026-12-05 (C5): the reported round, in order, one tap per problem.
  it('the reported round row links the three problems in the report\'s order, then its rolling-window follow-up, each tagged Amazon, Pro only where the app walls it', () => {
    const fx = f();
    const { ids, followUp } = amazon.round;
    expect(ids).toEqual([131, 317, 318]);
    expect(followUp).toBe(319);
    // The report's own order: problem 1 department average, 2 rated twice, 3 streaks; the rolling window is a problem-3 follow-up.
    const report = read('docs/reads/amazon-bie-candidate-report-2026-10-21.md');
    const at = re => report.search(re);
    const order = [/\*\*Problem 1:\*\* employees whose salary exceeds their department's average/, /\*\*Problem 2:\*\* reviewers who rated the same movie exactly twice/, /\*\*Problem 3:\*\* users who logged in on three or more consecutive days/, /at least three distinct\s+days within any rolling seven-day window/];
    const pos = order.map(at);
    for (const p of pos) expect(p).toBeGreaterThan(-1);
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
    expect(report).toMatch(/60-minute technical and behavioural round/);
    const flat = report.replace(/\s+/g, ' ');
    expect(flat).toMatch(/131 "Above-Department-Average Earners"[\s\S]*317 "Reviewed Twice[\s\S]*318 "Three-Day Login Streaks", 319 "Three Login Days/);
    const t = text(firstScreenBlock('amazon', fx));
    const line = t.split('Then, the reported round, in order:')[1].split('The set:')[0];
    const titles = [...ids, followUp].map(id => {
      const c = fx.ordered.find(x => x.id === id);
      expect(c, `#${id} is not tagged Amazon`).toBeTruthy();
      const label = `${c.title} (${c.difficulty}${c.difficulty === 'Hard' && !isFreePreview(c) ? ', Pro' : ''})`;
      expect(line, label).toContain(label);
      return c.title;
    });
    const idx = titles.map(x => line.indexOf(x));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
    expect(line).toContain('60-minute round reported to us');
    expect(line).not.toMatch(/\b(AVG|PARTITION BY|ROW_NUMBER|self-join|LAG|LEAD)\b|most[- ]asked|Amazon asks|Amazon's own/i);
  });

  it('Debug 334 is the same COUNT(*) against COUNT(column) difference', () => {
    const item = debugItems.find(c => c.id === amazon.debugId);
    expect(item.brokenQuery.split('\n')[item.bugLines[0] - 1]).toMatch(/COUNT\(\*\)/);
    expect(item.solution).toMatch(/COUNT\(age\)/);
  });
});
