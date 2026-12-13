// The phone practice loop — "5-minute SQL, no typing" (flag `phoneQuickLoop`,
// dark, 2026-12-10). src/utils/phone-loop.js (generation, state, payloads),
// src/utils/phone-loop-gate.js (the only part in app.js), the lazy bundle
// src/phone-loop/entry.jsx → public/phone-loop.js.
//
// What must hold:
//   1. A wrong option is WRONG ON THE DATA: every variant the loop offers ran
//      on the challenge's dataset and the grader (grade.js resultsMatch)
//      rejects its result. A variant identical to the reference, one that
//      errors, or one that returns the same result is never offered.
//   2. The row count is COUNTED by running the query, never stored.
//   3. Sources are free Easy/Medium core challenges in curriculum order —
//      never Hard, a sector track, a signed archetype's dataset, a Debug item,
//      a state-graded item, a mock answer; never raw bank order.
//   4. Flag off (or not exactly true), a laptop, a tablet, an open challenge:
//      no surface, no load, nothing rendered — the app is byte-identical.
//   5. The loader runs only when the gate says a phone shows the card.
//   6. The state sits above the showAuth / dbReady early returns.
//   7. A loop answer is not a solve: nothing touches solved challenges,
//      attempts, XP, the streak or the free quota.
//   8. (review of #647) "Spot the bug" and "which query" show the challenge's
//      title and task; the end screen never says "No misses" over a miss;
//      "Continue on your laptop" / "Try one here" never point at a challenge
//      whose solution a loop showed — not this loop's, not an earlier one's
//      in this browser (a capped localStorage list).
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  candidateVariants, verifyVariant, verifiedVariants, loopEligible, loopPool, buildPickQueryItem,
  buildRowCountItem, buildSpotBugItem, buildConceptItem, buildPhoneLoop, startLoop, answerLoop, nextLoop,
  loopScore, loopWeakestSkill, loopSummary, pickLoopTarget, readShownIds, mergeShownIds, taskText, loopChallengeIds,
  answeredPayload, finishedPayload, startedPayload, PHONE_LOOP_SHOWN_KEY, PHONE_LOOP_SHOWN_CAP,
  ctaPayload, displaySql, maskSql, seededRandom, VARIANT_KINDS, VARIANT_WHY, variantPattern,
  PHONE_LOOP_PLAN, PHONE_LOOP_EVENTS, PHONE_LOOP_SIZE,
} from '../src/utils/phone-loop.js';
import { phoneLoopSurface, isPhoneWidth, PHONE_LOOP_FLAG, PHONE_LOOP_SRC, PHONE_LOOP_GLOBAL } from '../src/utils/phone-loop-gate.js';
import { phoneLoopApi, PHONE_LOOP_COPY } from '../src/phone-loop/entry.jsx';
import { ERROR_PATTERNS } from '../src/utils/error-patterns.js';
import { resultsMatch } from '../src/utils/grade.js';
import { SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { SIGNED_INTERVIEW_ARCHETYPES } from '../src/data/interview-archetypes.js';
import { challengeMatchesSkill } from '../src/utils/skill-drill.js';
import { dataFiles } from '../scripts/data-files.js';
import { loopSkillFor as PL_skill } from '../src/utils/phone-loop.js';

const read = rel => readFileSync(new URL(rel, import.meta.url), 'utf8');

// The bank as data.js builds it (every data file, in order, Debug items on),
// so the loop is tested against what the app actually holds.
const store = { getItem: () => null, setItem() {}, removeItem() {} };
const sb = { window: { location: { search: '', hostname: 'localhost', pathname: '/app/' }, localStorage: store, sessionStorage: store }, console: { log() {}, warn() {}, error() {} }, URLSearchParams: globalThis.URLSearchParams, localStorage: store, sessionStorage: store };
sb.window.window = sb.window;
sb.location = sb.window.location;
vm.createContext(sb);
for (const f of dataFiles) vm.runInContext(read(`../src/data/${f}`), sb);
const W = sb.window;
W.FEATURE_FLAGS.features.debugQuestions = true;
vm.runInContext(read('../src/data/debug-challenges.js'), sb);
const bank = W.challengesData;
const datasets = W.publicDatasetsData;
const warmUps = W.warmUpQuizBank;
const mockSolutions = (W.mockInterviewsData || []).flatMap(m => m.questions || []).map(q => q.solution).filter(Boolean);
const excludeDatasets = SIGNED_INTERVIEW_ARCHETYPES.map(a => a.dataset);
const CTX = { datasets, excludeDatasets, mockSolutions };
const byId = id => bank.find(c => c.id === id);

// The app's table rules (app.jsx loadDataset: a column's type is the first
// row's value's type), on better-sqlite3.
const dbs = {};
function runFor(key) {
  if (!dbs[key]) {
    const db = new Database(':memory:');
    for (const [name, t] of Object.entries(datasets[key].tables)) {
      const types = t.columns.map((_, i) => {
        const s = t.data[0]?.[i];
        return typeof s === 'number' ? (Number.isInteger(s) ? 'INTEGER' : 'REAL') : 'TEXT';
      });
      db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
      const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
      db.transaction(rows => rows.forEach(r => ins.run(r.map(v => (v === undefined ? null : v)))))(t.data);
    }
    dbs[key] = db;
  }
  const db = dbs[key];
  return (sql) => { const st = db.prepare(sql); return { columns: st.columns().map(c => c.name), rows: st.raw().all() }; };
}
const eligible = bank.filter(c => loopEligible(c, CTX));

describe('the wrong options are wrong on the data', () => {
  it('there is a usable pool (at least 60 eligible challenges)', () => {
    expect(eligible.length).toBeGreaterThanOrEqual(60);
  });

  it('every verified variant of every eligible challenge runs and the grader rejects it', () => {
    let n = 0;
    for (const c of eligible) {
      const run = runFor(c.dataset);
      const ref = run(c.solution);
      for (const v of verifiedVariants(c.solution, run)) {
        n++;
        const got = run(v.sql); // throws if it does not run
        expect(resultsMatch(got.rows, ref.rows, c.solution, ref.columns), `#${c.id} ${v.kind}: ${v.sql}`).toBe(false);
      }
    }
    expect(n).toBeGreaterThan(80);
  });

  it('rejects a variant identical to the reference, whitespace, case and semicolon aside', () => {
    const run = runFor('titanic');
    const ref = 'SELECT * FROM passengers LIMIT 10';
    expect(verifyVariant(ref, ref, run)).toEqual({ ok: false, reason: 'identical' });
    expect(verifyVariant(ref, '  select *\n FROM passengers   limit 10; ', run)).toEqual({ ok: false, reason: 'identical' });
  });

  it('rejects a variant that returns the same result, and one that errors', () => {
    const run = runFor('titanic');
    const ref = 'SELECT name, age FROM passengers WHERE age > 60';
    expect(verifyVariant(ref, 'SELECT name, age FROM passengers WHERE age > 60 AND 1 = 1', run).reason).toBe('same_result');
    expect(verifyVariant(ref, 'SELECT name, age FROM passengerz WHERE age > 60', run).reason).toBe('variant_errors');
    expect(verifyVariant(ref, 'SELECT name, age FROM passengers WHERE age >= 60', run).ok).toBe(true);
  });

  it('verifiedVariants keeps only variants that verify (a same-result candidate is dropped)', () => {
    // `age > 60` → `age >= 60` differs only if someone is exactly 60.
    const run = runFor('titanic');
    for (const c of eligible.slice(0, 30)) {
      const r = runFor(c.dataset);
      const all = candidateVariants(c.solution);
      const kept = verifiedVariants(c.solution, r);
      for (const v of all) expect(kept.includes(v) || kept.some(k => k.sql === v.sql)).toBe(verifyVariant(c.solution, v.sql, r).ok);
    }
    expect(run).toBeTypeOf('function');
  });

  it('every mistake is named in the error-patterns vocabulary and has its one sentence', () => {
    for (const k of VARIANT_KINDS) {
      expect(Object.keys(ERROR_PATTERNS), k).toContain(variantPattern(k));
      expect(VARIANT_WHY[k], k).toMatch(/^[A-Z"<].+[.]$/);
    }
  });

  it('never edits inside a quoted value', () => {
    const vs = candidateVariants("SELECT name FROM t WHERE note = 'x IS NULL AND y >= 5 LEFT JOIN' AND age >= 5");
    expect(vs.length).toBeGreaterThan(0);
    // (dropped_where removes the whole clause, quote and all, by design.)
    for (const v of vs.filter(x => x.kind !== 'dropped_where')) expect(v.sql, v.kind).toContain("'x IS NULL AND y >= 5 LEFT JOIN'");
    expect(vs.find(x => x.kind === 'boundary_excludes').sql).toBe("SELECT name FROM t WHERE note = 'x IS NULL AND y >= 5 LEFT JOIN' AND age > 5");
    expect(maskSql("a = 'b'")).toHaveLength("a = 'b'".length);
  });

  it('makes each known mistake from a reference that has its clause', () => {
    const kinds = sql => candidateVariants(sql).map(v => v.kind);
    expect(kinds('SELECT a, COUNT(*) FROM t GROUP BY a ORDER BY a')).toContain('missing_group_by');
    expect(kinds('SELECT a FROM t LEFT JOIN u ON t.id = u.id')).toContain('inner_for_left');
    expect(kinds('SELECT a FROM t JOIN u ON t.id = u.id')).toContain('left_for_inner');
    expect(kinds('SELECT a FROM t WHERE b IS NULL')).toContain('eq_null');
    expect(kinds('SELECT COUNT(b) FROM t')).toContain('count_star');
    expect(kinds('SELECT a FROM s WHERE NOT EXISTS (SELECT 1 FROM x WHERE x.sid = s.id)')).toContain('not_in_null');
    expect(candidateVariants('SELECT a FROM s WHERE NOT EXISTS (SELECT 1 FROM x WHERE x.sid = s.id)').find(v => v.kind === 'not_in_null').sql)
      .toBe('SELECT a FROM s WHERE s.id NOT IN (SELECT x.sid FROM x)');
    expect(candidateVariants("SELECT a FROM t WHERE ts < '2024-03-07'").find(v => v.kind === 'date_upper_bound').sql)
      .toBe("SELECT a FROM t WHERE ts <= '2024-03-06'");
    expect(kinds('SELECT a FROM t WHERE b >= 5')).toContain('boundary_excludes');
    expect(kinds('SELECT a FROM t ORDER BY b DESC LIMIT 3')).toContain('sort_order');
    expect(kinds('SELECT a FROM t WHERE b > 1 AND c < 2')).toContain('or_for_and');
    expect(kinds('SELECT a FROM t WHERE b BETWEEN 1 AND 2')).not.toContain('or_for_and');
    expect(kinds('SELECT a, COUNT(*) FROM t GROUP BY a HAVING COUNT(*) > 1')).not.toContain('missing_group_by');
  });
});

describe('the items', () => {
  it('pick_query: three options, exactly one the reference, the others verified wrong', () => {
    let built = 0;
    for (const c of eligible) {
      const run = runFor(c.dataset);
      const item = buildPickQueryItem(c, run, seededRandom(c.id));
      if (!item) continue;
      built++;
      expect(item.options).toHaveLength(3);
      const ref = displaySql(c.solution);
      expect(item.options.filter(o => o.label === ref)).toHaveLength(1);
      expect(item.options[item.correct].label).toBe(ref);
      item.options.forEach((o, i) => {
        if (i === item.correct) return;
        expect(o.variantKind).toBeTruthy();
        expect(item.explain[i]).toBe(VARIANT_WHY[o.variantKind]);
      });
    }
    expect(built).toBeGreaterThanOrEqual(15);
  });

  it('row_count: the answer is the row count of RUNNING the query', () => {
    for (const c of eligible) {
      const run = runFor(c.dataset);
      const item = buildRowCountItem(c, run, seededRandom(c.id));
      expect(item, `#${c.id}`).toBeTruthy();
      const counted = runFor(c.dataset)(c.solution).rows.length;
      expect(item.answer, `#${c.id}`).toBe(counted);
      expect(Number(item.options[item.correct].label)).toBe(counted);
      const labels = item.options.map(o => o.label);
      expect(new Set(labels).size, `#${c.id}`).toBe(labels.length);
      expect(labels.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('row_count: with a stand-in database the answer follows the data, not a stored number', () => {
    const c = byId(91);
    for (const k of [0, 3, 17]) {
      const fake = sql => (/COUNT\(\*\)/.test(sql) ? { columns: ['n'], rows: [[40]] } : { columns: ['a'], rows: Array.from({ length: k }, (_, i) => [i]) });
      const item = buildRowCountItem(c, fake, seededRandom(1));
      expect(item.answer).toBe(k);
      expect(item.options[item.correct].label).toBe(String(k));
    }
  });

  it('spot_bug: the right line is the one line that differs from the reference', () => {
    let built = 0;
    for (const c of eligible) {
      const item = buildSpotBugItem(c, runFor(c.dataset), seededRandom(c.id));
      if (!item) continue;
      built++;
      const ref = displaySql(c.solution).split('\n');
      const diff = item.options.map((o, i) => (o.label !== ref[i] ? i : -1)).filter(i => i >= 0);
      expect(diff, `#${c.id}`).toEqual([item.correct]);
      expect(item.explain[item.correct]).toContain(ref[item.correct].trim());
    }
    expect(built).toBeGreaterThanOrEqual(20);
  });

  it('concept: the Warm-Up questions tagged concept: true, scored as authored', () => {
    const tagged = warmUps.filter(q => q.concept === true);
    expect(tagged.length).toBeGreaterThanOrEqual(6);
    for (const q of tagged) {
      const item = buildConceptItem(q);
      expect(item.correct).toBe(q.correct);
      expect(item.options.map(o => o.label)).toEqual(q.options);
      expect(item.qid).toBe(q.id);
    }
  });
});

describe('a loop', () => {
  const build = (seed, solved = new Set()) => buildPhoneLoop({
    bank, datasets, order: SQL_ROADMAP_CHALLENGE_ORDER, solved, concepts: warmUps, runQueryFor: runFor,
    excludeDatasets, mockSolutions, seed,
  });

  it('is five items in the plan\'s kinds, no challenge twice, reproducible from its seed', () => {
    for (const seed of [1, 7, 42, 2026, 99999]) {
      const loop = build(seed);
      expect(loop.items).toHaveLength(PHONE_LOOP_SIZE);
      expect(loop.items.map(i => i.kind)).toEqual(PHONE_LOOP_PLAN);
      const ids = loop.items.filter(i => i.challengeId).map(i => i.challengeId);
      expect(new Set(ids).size).toBe(ids.length);
      expect(JSON.stringify(build(seed))).toBe(JSON.stringify(loop));
    }
  });

  it('draws only from free Easy/Medium core challenges, never an archetype set, a sector track or a Debug item', () => {
    for (const seed of [3, 11, 123]) {
      for (const item of build(seed).items.filter(i => i.challengeId)) {
        const c = byId(item.challengeId);
        expect(['Easy', 'Medium']).toContain(c.difficulty);
        expect(excludeDatasets).not.toContain(c.dataset);
        expect(c.sectorTags || []).toEqual([]);
        expect(c.bugKind).toBeUndefined();
      }
    }
    expect(loopEligible(byId(300), CTX)).toBe(false); // Revolut set
    expect(loopEligible(byId(275), CTX)).toBe(false); // Capital One card set
    expect(loopEligible(byId(331), CTX)).toBe(false); // a Debug item
    expect(bank.filter(c => c.difficulty === 'Hard').some(c => loopEligible(c, CTX))).toBe(false);
  });

  it('reads the pool in curriculum order, never raw bank order (a cold phone visitor starts at #91, never #1)', () => {
    const pool = loopPool({ bank, order: SQL_ROADMAP_CHALLENGE_ORDER, solved: new Set(), ...CTX });
    expect(pool[0].id).toBe(91);
    expect(pool.findIndex(c => c.id === 1)).not.toBe(0);
    // Solved challenges go to the back.
    const later = loopPool({ bank, order: SQL_ROADMAP_CHALLENGE_ORDER, solved: new Set([91, 92]), ...CTX });
    expect(later[0].id).not.toBe(91);
    expect(later.slice(0, 5).map(c => c.id)).not.toContain(92);
  });

  it('answers once per item, moves on only after an answer, ends after five', () => {
    let st = startLoop(build(5));
    expect(nextLoop(st)).toBe(st);
    for (let i = 0; i < PHONE_LOOP_SIZE; i++) {
      const item = st.items[st.at];
      st = answerLoop(st, i % 2 ? item.correct : (item.correct + 1) % item.options.length);
      const again = answerLoop(st, item.correct);
      expect(again).toBe(st); // a second tap changes nothing
      st = nextLoop(st);
    }
    expect(st.done).toBe(true);
    expect(loopScore(st)).toEqual({ score: 2, total: 5 });
    expect(finishedPayload(st)).toMatchObject({ score: 2, total: 5 });
  });

  it('names the weakest skill touched', () => {
    const st = {
      items: [{ skill: 'Joins', challengeId: 19 }, { skill: 'Joins', challengeId: 106 }, { skill: 'NULL Handling', qid: 'w134' }, { skill: 'Aggregation & Grouping', challengeId: 107 }],
      answers: [{ correct: true }, { correct: false }, { correct: false }, { correct: true }],
    };
    expect(loopWeakestSkill(st)).toEqual({ skill: 'NULL Handling', right: 0, total: 1 });
    expect(loopSummary(st)).toEqual({ kind: 'weakest', skill: 'NULL Handling', right: 0, total: 1 });
  });

  it('never says "no misses" over a miss on an item with no skill (a concept question)', () => {
    const st = {
      items: [{ kind: 'pick_query', skill: 'Joins', challengeId: 19 }, { kind: 'concept', skill: null, qid: 'w131' }],
      answers: [{ correct: true }, { correct: false }],
    };
    expect(loopSummary(st)).toEqual({ kind: 'unskilled_misses', misses: 1, concept: true });
    expect(loopSummary({ ...st, answers: [{ correct: true }, { correct: true }] })).toEqual({ kind: 'all_right' });
    // Every eligible challenge resolves a canonical skill, so a skill-less miss is a concept item.
    for (const c of eligible) expect(PL_skill(c), `#${c.id}`).toBeTruthy();
  });

  it('payloads carry kinds, correctness and the score, never query text', () => {
    const st = startLoop(build(8));
    const p = startedPayload(st, 'card');
    expect(p).toMatchObject({ via: 'card', items: 5 });
    const a = answeredPayload(st, st.items[0].correct);
    expect(a).toMatchObject({ kind: 'pick_query', correct: true, position: 1 });
    expect(JSON.stringify(a)).not.toMatch(/SELECT/i);
    expect(ctaPayload('laptop', st).choice).toBe('laptop');
    expect(ctaPayload('nonsense', st).choice).toBe('close');
    expect(Object.values(PHONE_LOOP_EVENTS)).toEqual(['phone_loop_card_shown', 'phone_loop_started', 'phone_loop_answered', 'phone_loop_finished', 'phone_loop_cta']);
  });
});

describe('the gate (src/utils/phone-loop-gate.js)', () => {
  it('shows only on a phone, with the flag exactly true, on the Coach or the challenge list, no challenge open', () => {
    expect(phoneLoopSurface({ flagOn: true, width: 375, activeTab: 'guide' })).toBe('coach');
    expect(phoneLoopSurface({ flagOn: true, width: 390, activeTab: 'quests', practiceSubTab: 'challenges' })).toBe('list');
    expect(phoneLoopSurface({ flagOn: true, width: 767, activeTab: 'guide' })).toBe('coach');
    for (const off of [
      { flagOn: false, width: 375, activeTab: 'guide' },
      { flagOn: 'true', width: 375, activeTab: 'guide' },
      { flagOn: undefined, width: 375, activeTab: 'guide' },
      { flagOn: true, width: 768, activeTab: 'guide' },
      { flagOn: true, width: 1280, activeTab: 'guide' },
      { flagOn: true, width: 375, activeTab: 'guide', inChallenge: true },
      { flagOn: true, width: 375, activeTab: 'quests', practiceSubTab: 'exercises' },
      { flagOn: true, width: 375, activeTab: 'trials' },
      { flagOn: true, width: null, activeTab: 'guide' },
    ]) expect(phoneLoopSurface(off), JSON.stringify(off)).toBe(null);
    expect(isPhoneWidth(320)).toBe(true);
    expect(isPhoneWidth(0)).toBe(false);
  });
  it('the flag ships off', () => {
    const flags = read('../src/data/feature-flags.js');
    expect(flags).toMatch(/\n {4}phoneQuickLoop: false,\n/);
    expect(W.FEATURE_FLAGS.features[PHONE_LOOP_FLAG]).toBe(false);
  });
});

describe('app.jsx', () => {
  const app = read('../src/app.jsx');
  const authAt = app.indexOf('  if (showAuth) {');
  const dbAt = app.indexOf('  if (!dbReady) return (');
  const blockStart = app.indexOf('  // The phone practice loop — "5-minute SQL, no typing"');
  const block = app.slice(blockStart, app.indexOf('  // The last 48 hours of a Stripe trial', blockStart));

  it('the state, the gate, the loader and the handlers sit above the early returns', () => {
    for (const marker of [
      'const [phoneLoop, setPhoneLoop] = useState(null);',
      'const [, setPhoneLoopTick] = useState(0);',
      'const phoneLoopWhere = phoneLoopSurface({',
      'if (phoneLoopWhere) loadPhoneLoop().then(() => setPhoneLoopTick(n => n + 1), () => {});',
      'const phoneLoopShownRef = useRef(null);',
      'const openPhoneLoop = (via) => {',
    ]) {
      const at = app.indexOf(marker);
      expect(at, marker).toBeGreaterThan(0);
      expect(at, marker).toBeLessThan(authAt);
      expect(at, marker).toBeLessThan(dbAt);
    }
  });

  it('loads the bundle only where the gate shows the card, and the gate reads the flag with ftbFlag', () => {
    expect(app).toContain("const loadPhoneLoop = followUpsLoader({ src: PHONE_LOOP_SRC, name: PHONE_LOOP_GLOBAL });");
    expect(app.match(/loadPhoneLoop\(\)/g)).toHaveLength(1);
    // The one call is behind the gate: no surface (flag off, laptop, tablet,
    // a challenge open), no script tag.
    expect(app.match(/^ {4}if \(phoneLoopWhere\) loadPhoneLoop\(\)/gm)).toHaveLength(1);
    expect(block).toContain('flagOn: ftbFlag(PHONE_LOOP_FLAG) && !tournamentSupersedesNow(),');
    expect(block).toContain('width: window.innerWidth, activeTab, practiceSubTab, inChallenge: !!currentChallenge,');
    expect(PHONE_LOOP_SRC).toBe('/phone-loop.js');
    expect(PHONE_LOOP_GLOBAL).toBe('SQLQuestPhoneLoop');
  });

  it('flag off renders nothing: every use of the bundle is behind phoneLoopApi, which is null without a surface or an open loop', () => {
    expect(block).toContain('const phoneLoopApi = (phoneLoopWhere || phoneLoop) ? (window[PHONE_LOOP_GLOBAL] || null) : null;');
    const uses = [...app.matchAll(/phoneLoopApi\.(card|view)\(/g)];
    expect(uses).toHaveLength(2);
    for (const u of uses) expect(app.slice(u.index - 80, u.index)).toMatch(/\{phoneLoopApi && [^}]*$/);
    // phoneLoop is only ever set from the bundle's open() or cleared.
    const sets = [...app.matchAll(/setPhoneLoop\(([^)]*)\)/g)].map(m => m[1]);
    expect(sets.every(a => a === 'null' || a === 'st')).toBe(true);
    expect(block).toContain('const st = phoneLoopApi && phoneLoopApi.open({');
  });

  it('a loop answer is not a solve: no solved set, attempts, XP, streak or quota write in the app block or the bundle', () => {
    const forbidden = /setSolvedChallenges|setChallengeAttempts|setXP|addToHistory|recordSolve|challenge_solved|setStreak|freeQuota|setQuota/;
    expect(block).not.toMatch(forbidden);
    expect(read('../src/phone-loop/entry.jsx')).not.toMatch(forbidden);
    expect(read('../src/utils/phone-loop.js').replace(/^\s*\/\/.*$/gm, '')).not.toMatch(forbidden);
    // Its queries run on a Database of their own, never the shared `db`.
    expect(block).toContain('const pdb = ticketDbFor(dataset);');
    expect(block).not.toMatch(/\bdb\.exec\(/);
  });

  it('"Try one here" opens the id the bundle picked, through openChallenge (the quota applies), and passes Pro for Hard', () => {
    const s = block.indexOf('const phoneLoopTryHere = (id) => {');
    const fn = block.slice(s, block.indexOf('\n  };', s));
    expect(s).toBeGreaterThan(0);
    expect(fn).toContain('.find(c => c.id === id)');
    expect(fn).toContain('openChallenge(ch)');
    expect(fn).not.toMatch(/pickNextChallenge|difficulty/);
    expect(block).toContain('allowHard: !!isPro,');
  });
});

describe('the task is on screen (review of #647)', () => {
  it('pick_query and spot_bug carry the challenge title and its task; asides are dropped, requirements kept', () => {
    const c = byId(106);
    for (const item of [buildSpotBugItem(c, runFor(c.dataset), seededRandom(3)), buildPickQueryItem(c, runFor(c.dataset), seededRandom(3))]) {
      expect(item, 'both kinds build from #106').toBeTruthy();
      expect(item.title).toBe(c.title.replace(/\*\*/g, ''));
      expect(item.task).toContain('Sort by total_spent descending, then name.');
      expect(item.task).not.toContain('This is your first encounter');
      expect(item.titleTr && item.taskTr).toBeTruthy();
    }
    expect(taskText('Show a. Sort by b.\n\nThe checker compares values.')).toBe('Show a. Sort by b.');
    expect(taskText('Labels:\n\n- **x** — y\n- z')).toContain('- x — y');
  });
});

describe('where the end screen sends the person (review of #647)', () => {
  const order = SQL_ROADMAP_CHALLENGE_ORDER;
  it('the weakest skill first, in curriculum order, never solved, excluded, or a Hard without Pro', () => {
    const t = pickLoopTarget({ bank, order, solved: new Set(), skill: 'Joins', exclude: [] });
    expect(t.via).toBe('weakest_skill');
    expect(challengeMatchesSkill(byId(t.id), 'Joins')).toBe(true);
    const t2 = pickLoopTarget({ bank, order, solved: new Set([t.id]), skill: 'Joins', exclude: [] });
    expect(t2.id).not.toBe(t.id);
    const t3 = pickLoopTarget({ bank, order, solved: new Set(), skill: 'Joins', exclude: [t.id, t2.id] });
    expect([t.id, t2.id]).not.toContain(t3.id);
    expect(byId(pickLoopTarget({ bank, order, skill: 'Window Functions', exclude: [] }).id).difficulty).not.toBe('Hard');
  });
  it('no skill: the curriculum\'s next unsolved, excluded ids skipped (a cold person past #91 when #91 was shown)', () => {
    expect(pickLoopTarget({ bank, order, solved: new Set(), skill: null, exclude: [] })).toEqual({ id: 91, via: 'curriculum' });
    expect(pickLoopTarget({ bank, order, solved: new Set(), skill: null, exclude: [91] }).id).not.toBe(91);
  });
  it('the shown list: each id once, newest last, capped', () => {
    expect(mergeShownIds([1, 2, 3], [2, 4])).toEqual([1, 3, 2, 4]);
    expect(mergeShownIds([], Array.from({ length: 250 }, (_, i) => i)).length).toBe(PHONE_LOOP_SHOWN_CAP);
    expect(mergeShownIds([], Array.from({ length: 250 }, (_, i) => i))[0]).toBe(50);
    expect(readShownIds('nope')).toEqual([]);
    expect(readShownIds('[1,"x",2]')).toEqual([1, 2]);
  });

  it('a full loop: shown ids stored, the target is none of them, and the laptop link and "Try one here" use it', async () => {
    const mem = {};
    const storage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
    mem[PHONE_LOOP_SHOWN_KEY] = JSON.stringify([93, 94]); // an earlier loop showed these
    const log = [];
    const track = (e, p) => log.push([e, p]);
    let st = phoneLoopApi.open({ bank, datasets, order, solved: new Set(), concepts: warmUps, runQueryFor: runFor, excludeDatasets, mocks: W.mockInterviewsData, seed: 21, track, storage }, 'card');
    const h = React.createElement;
    const press = (el, testid, arg) => {
      const found = [];
      const walk = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(walk); return; } if (n.props && n.props['data-testid'] === testid) found.push(n); if (n.props) walk(n.props.children); };
      walk(el);
      found[arg || 0].props.onClick();
    };
    for (let i = 0; i < 5; i++) {
      const set = s2 => { st = s2; };
      press(phoneLoopApi.view(h, { state: st, lang: 'en', setState: set, track, storage }), 'phone-loop-option', 0);
      press(phoneLoopApi.view(h, { state: st, lang: 'en', setState: set, track, storage }), 'phone-loop-next');
    }
    expect(st.done).toBe(true);
    const loopIds = loopChallengeIds(st);
    const stored = JSON.parse(mem[PHONE_LOOP_SHOWN_KEY]);
    for (const id of loopIds) expect(stored).toContain(id);
    expect(stored).toEqual(expect.arrayContaining([93, 94]));
    expect(st.target).toBeTruthy();
    expect([...loopIds, 93, 94]).not.toContain(st.target.id);
    const fin = log.find(l => l[0] === 'phone_loop_finished')[1];
    expect(fin.shownIds).toBe(stored.length);
    expect(fin.targetId).toBe(st.target.id);
    // No share sheet, no clipboard (node): the link is shown, and it is the target's.
    let after = null;
    const end = phoneLoopApi.view(h, { state: st, lang: 'en', origin: 'https://sqlquest.app', setState: s2 => { after = s2; }, track, storage });
    const laptopBtn = [];
    const walk = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(walk); return; } if (n.props && n.props['data-testid'] === 'phone-loop-laptop') laptopBtn.push(n); if (n.props) walk(n.props.children); };
    walk(end);
    await laptopBtn[0].props.onClick();
    expect(after.link).toBe(`https://sqlquest.app/app/?challenge=${st.target.id}&src=phone_loop`);
    expect(log.filter(l => l[0] === 'phone_loop_cta').pop()[1]).toMatchObject({ choice: 'laptop', challengeId: st.target.id });
    let opened = 'none';
    press(phoneLoopApi.view(h, { state: st, lang: 'en', track, storage, onTryHere: id => { opened = id; } }), 'phone-loop-try-here');
    expect(opened).toBe(st.target.id);
  });
});

describe('the lazy bundle (public/phone-loop.js)', () => {
  const h = React.createElement;
  const loop = buildPhoneLoop({ bank, datasets, order: SQL_ROADMAP_CHALLENGE_ORDER, solved: new Set(), concepts: warmUps, runQueryFor: runFor, excludeDatasets, mockSolutions, seed: 4 });

  it('the card says what it is, in both languages, with a 44 px button and no accent', () => {
    const en = renderToStaticMarkup(phoneLoopApi.card(h, { lang: 'en', surface: 'coach', onOpen() {} }));
    expect(en).toContain('data-testid="phone-loop-card"');
    expect(en).toContain('5-minute SQL, no typing');
    expect(en).toMatch(/min-height:44px/);
    expect(en).not.toMatch(/FFE34D/i);
    expect(renderToStaticMarkup(phoneLoopApi.card(h, { lang: 'tr' }))).toContain('5 dakikada SQL, yazmadan');
  });

  it('open() starts a loop and logs phone_loop_started once', () => {
    const log = [];
    const st = phoneLoopApi.open({ bank, datasets, order: SQL_ROADMAP_CHALLENGE_ORDER, solved: new Set(), concepts: warmUps, runQueryFor: runFor, excludeDatasets, mocks: W.mockInterviewsData, seed: 4, track: (e, p) => log.push([e, p]) }, 'card');
    expect(st.items).toHaveLength(5);
    expect(log.map(l => l[0])).toEqual(['phone_loop_started']);
  });

  it('a tap logs phone_loop_answered once, even tapped twice before the re-render, and shows the verdict', () => {
    let st = startLoop(loop);
    const log = [];
    const sets = [];
    const el = phoneLoopApi.view(h, { state: st, lang: 'en', setState: s => sets.push(s), track: (e, p) => log.push([e, p]) });
    const buttons = [];
    const walk = (n) => {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      if (n.props && n.props['data-testid'] === 'phone-loop-option') buttons.push(n);
      if (n.props) walk(n.props.children);
    };
    walk(el);
    expect(buttons.length).toBe(st.items[0].options.length);
    buttons[0].props.onClick();
    buttons[1].props.onClick();
    expect(log.filter(l => l[0] === 'phone_loop_answered')).toHaveLength(1);
    st = sets[0];
    const html = renderToStaticMarkup(phoneLoopApi.view(h, { state: st, lang: 'en' }));
    expect(html).toContain('data-testid="phone-loop-verdict"');
    expect(html).toMatch(/min-height:44px/);
  });

  it('a rendered spot-the-bug item shows the challenge title and its task, in both languages', () => {
    const c = eligible.find(x => buildSpotBugItem(x, runFor(x.dataset), seededRandom(1)) && x.title_tr && x.description_tr);
    const item = buildSpotBugItem(c, runFor(c.dataset), seededRandom(1));
    const st = startLoop({ seed: 1, items: [item] });
    const en = renderToStaticMarkup(phoneLoopApi.view(h, { state: st, lang: 'en' }));
    expect(en).toContain('This query has one mistake. Tap the line.');
    expect(en.match(/This query has one mistake/g)).toHaveLength(1);
    expect(en).toContain(item.title.replace(/&/g, '&amp;').replace(/'/g, '&#x27;'));
    const firstReq = item.task.split(/(?<=\.)\s/)[0];
    expect(renderToStaticMarkup(h('i', null, firstReq)).slice(3, -4).length).toBeGreaterThan(10);
    expect(en).toContain(renderToStaticMarkup(h('i', null, firstReq)).slice(3, -4));
    const trHtml = renderToStaticMarkup(phoneLoopApi.view(h, { state: st, lang: 'tr' }));
    expect(trHtml).toContain(renderToStaticMarkup(h('i', null, item.titleTr)).slice(3, -4));
    expect(trHtml).toContain(renderToStaticMarkup(h('i', null, item.taskTr.split(/(?<=\.)\s/)[0])).slice(3, -4));
  });

  it('the end screen says "1 miss: a concept question" when that was the only miss', () => {
    const items = [
      { kind: 'pick_query', skill: 'Joins', challengeId: 19, options: [{ label: 'a' }, { label: 'b' }], correct: 0, explain: ['', ''] },
      { kind: 'concept', skill: null, qid: 'w131', prompt: 'q', options: [{ label: 'a' }, { label: 'b' }], correct: 0, explain: ['', ''] },
    ];
    let st = startLoop({ seed: 1, items });
    st = nextLoop(answerLoop(st, 0));
    st = nextLoop(answerLoop(st, 1));
    const en = renderToStaticMarkup(phoneLoopApi.view(h, { state: st, lang: 'en' }));
    expect(en).toContain('1 miss: a concept question.');
    expect(en).not.toContain('No misses');
    expect(renderToStaticMarkup(phoneLoopApi.view(h, { state: st, lang: 'tr' }))).toContain('1 hata: bir kavram sorusu.');
  });

  it('the end screen: the score in the accent, the weakest skill, one yellow CTA, "Try one here"', () => {
    let st = startLoop(loop);
    while (!st.done) st = nextLoop(answerLoop(st, 0));
    st = { ...st, target: { id: 117, via: 'weakest_skill' } };
    const html = renderToStaticMarkup(phoneLoopApi.view(h, { state: st, lang: 'en', origin: 'https://sqlquest.app' }));
    expect(html).toContain('data-testid="phone-loop-score"');
    expect(html).toContain('data-testid="phone-loop-weakest"');
    expect(html).toContain('Continue on your laptop');
    expect(html).toContain('Try one here');
    expect(html).toContain('does not use any of your free challenge solves');
    expect(html.match(/#FFE34D/gi)).toHaveLength(2); // the score and the one primary CTA
  });

  it('every copy key exists in English and Turkish, every placeholder filled', () => {
    expect(Object.keys(PHONE_LOOP_COPY.tr).sort()).toEqual(Object.keys(PHONE_LOOP_COPY.en).sort());
    const vars = { n: 2, total: 5, score: 3, skill: 'Joins', right: 0 };
    for (const lang of ['en', 'tr']) for (const key of Object.keys(PHONE_LOOP_COPY.en)) {
      expect(phoneLoopApi.text(lang, key, vars), `${lang}.${key}`).not.toMatch(/\{\w+\}/);
    }
  });

  it('is built by its own config, injected by the app, and none of it is in app.jsx', () => {
    expect(read('../package.json')).toContain('vite build --config vite.phone-loop.config.js');
    expect(read('../vite.phone-loop.config.js')).toContain("fileName: () => 'phone-loop.js'");
    expect(read('../src/phone-loop/entry.jsx')).toContain('window.SQLQuestPhoneLoop = phoneLoopApi;');
    const app = read('../src/app.jsx').replace(/^\s*\/\/.*$/gm, '');
    for (const phrase of ['5-minute SQL, no typing', 'Continue on your laptop', 'Try one here', '5 dakikada SQL']) expect(app).not.toContain(phrase);
    expect(app).not.toMatch(/from '\.\/utils\/phone-loop\.js'|from '\.\/phone-loop\//);
    expect(existsSync(new URL('../public/phone-loop.js', import.meta.url))).toBe(true);
    expect(read('../public/phone-loop.js')).toContain('SQLQuestPhoneLoop');
  });
});
