// Clarity, PR 1 (docs/plans/clarity-first-screen-2026-12-12.md): the pure half
// of "one next step and a progress line". Bound to the LIVE bank and the LIVE
// Learning Path stages, so a content change that breaks a rule fails here.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadQuestionBank } from '../scripts/question-slugs.mjs';
import { SQL_ROADMAP_STAGES, SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import {
  resolveNextStep, skillProgress, progressLine, aheadOnPath, primarySkill,
  clarityArm, clarityArmFor, clarityInScope, canOpenNow, showProgressLine,
  CLARITY_ARMS, PROGRESS_LINE_MIN_SOLVES, RESUME_MAX_DAYS,
} from '../src/utils/next-step.js';
import { companyAskArm } from '../src/utils/company-ask.js';
import { freeQuotaArm } from '../src/utils/free-quota-holdout.js';
import { firstScreenArm } from '../src/utils/first-screen.js';
import { FREE_SOLVE_QUOTA } from '../src/utils/free-tier-boundary.js';
import { isFreePreview } from '../src/utils/challenge-order.js';

let bank;
const order = SQL_ROADMAP_CHALLENGE_ORDER;
const NOW = Date.UTC(2026, 11, 12, 12);
const DAY = 24 * 60 * 60 * 1000;
beforeAll(() => { ({ bank } = loadQuestionBank()); });
const byId = (id) => bank.find(c => c.id === id);
const lockedHard = () => bank.find(c => c.difficulty === 'Hard' && !isFreePreview(c));
const preview = () => bank.find(c => isFreePreview(c));

describe('resolveNextStep: one step, in curriculum order', () => {
  it('a cold person starts on 91, never on 1 (the raw-order trap)', () => {
    const s = resolveNextStep({ bank, solved: [], order, now: NOW });
    expect(s).toMatchObject({ source: 'curriculum', kind: 'challenge', challengeId: 91 });
  });

  it('after 91 the next is the curriculum next, not the next id', () => {
    const s = resolveNextStep({ bank, solved: [91], order, now: NOW });
    expect(s.challengeId).toBe(92);
  });

  it('the goal step wins when it can be opened', () => {
    const s = resolveNextStep({ bank, solved: [], order, now: NOW, goalStep: { type: 'challenge', challengeId: 107 } });
    expect(s).toMatchObject({ source: 'goal', challengeId: 107 });
  });

  it('a lesson or drill goal step passes through', () => {
    expect(resolveNextStep({ bank, order, goalStep: { type: 'lesson', lessonId: 3 } })).toMatchObject({ source: 'goal', kind: 'lesson', lessonId: 3 });
    expect(resolveNextStep({ bank, order, goalStep: { type: 'drill', skill: 'Joins' } })).toMatchObject({ source: 'goal', kind: 'drill', skill: 'Joins' });
  });

  it('resume: an unsolved challenge from the last 7 days, and not older', () => {
    const fresh = resolveNextStep({ bank, solved: [], order, now: NOW, resume: { challengeId: 107, at: NOW - 2 * DAY } });
    expect(fresh).toMatchObject({ source: 'resume', challengeId: 107 });
    const stale = resolveNextStep({ bank, solved: [], order, now: NOW, resume: { challengeId: 107, at: NOW - (RESUME_MAX_DAYS + 1) * DAY } });
    expect(stale.source).toBe('curriculum');
    const done = resolveNextStep({ bank, solved: [107], order, now: NOW, resume: { challengeId: 107, at: NOW - DAY } });
    expect(done.source).toBe('curriculum');
  });

  it('the Learning Path step comes before the curriculum fallback', () => {
    const s = resolveNextStep({ bank, solved: [], order, now: NOW, pathStep: { type: 'challenge', challengeId: 106 } });
    expect(s).toMatchObject({ source: 'path', challengeId: 106 });
  });

  it('never hands a debug item as the next challenge', () => {
    const debug = { id: 9001, type: 'debug', difficulty: 'Easy', title: 'Debug: x', skills: ['SELECT'], category: 'SELECT' };
    const tiny = [debug, byId(91)];
    const s = resolveNextStep({ bank: tiny, solved: [91], order: new Map([[9001, 0]]), now: NOW });
    expect(s.kind).toBe('daily');
  });
});

describe('resolveNextStep: never a locked step for a free person', () => {
  it('a goal step on a Pro-only Hard is passed over for a free person, kept for Pro', () => {
    const h = lockedHard();
    const free = resolveNextStep({ bank, solved: [], order, now: NOW, goalStep: { type: 'challenge', challengeId: h.id } });
    expect(free.source).not.toBe('goal');
    expect(free.challengeId).not.toBe(h.id);
    const pro = resolveNextStep({ bank, solved: [], order, now: NOW, isPro: true, goalStep: { type: 'challenge', challengeId: h.id } });
    expect(pro).toMatchObject({ source: 'goal', challengeId: h.id });
  });

  it('a free Hard preview stays open', () => {
    const p = preview();
    expect(canOpenNow(p, { isPro: false })).toBe(true);
    expect(canOpenNow(lockedHard(), { isPro: false })).toBe(false);
  });

  it('the curriculum fallback never lands on a Pro-only Hard for a free person', () => {
    const allButHard = bank.filter(c => c.difficulty !== 'Hard' && !isFreePreview(c)).map(c => c.id);
    const previews = bank.filter(isFreePreview).map(c => c.id);
    const s = resolveNextStep({ bank, solved: [...allButHard, ...previews], order, now: NOW });
    expect(s.kind).toBe('daily');
  });

  it('past an authored company set\'s free three, the locked ids are never "next"', () => {
    const locked = [107, 106];
    const s = resolveNextStep({ bank, solved: [], order, now: NOW, goalStep: { type: 'challenge', challengeId: 107 }, companyLockedIds: locked });
    expect(s.source).not.toBe('goal');
    expect(locked).not.toContain(s.challengeId);
  });

  it(`at the free-quota wall (${FREE_SOLVE_QUOTA} solves) it offers the free paths, never a challenge`, () => {
    const s = resolveNextStep({ bank, solved: [], order, now: NOW, quotaOn: true, solvedCount: FREE_SOLVE_QUOTA, goalStep: { type: 'challenge', challengeId: 107 }, resume: { challengeId: 106, at: NOW - DAY } });
    expect(s.kind).toBe('free_paths');
    expect(s.challengeId).toBeUndefined();
    expect(s.paths.map(p => p.to)).toEqual(['daily', 'coach']);
    const done = resolveNextStep({ bank, order, quotaOn: true, solvedCount: FREE_SOLVE_QUOTA, dailyDone: true });
    expect(done.paths.map(p => p.to)).toEqual(['coach']);
    const pro = resolveNextStep({ bank, solved: [], order, now: NOW, quotaOn: true, isPro: true, solvedCount: 50 });
    expect(pro.kind).toBe('challenge');
  });

  it('a lesson goal step still shows at the wall (lessons stay free)', () => {
    const s = resolveNextStep({ bank, order, quotaOn: true, solvedCount: FREE_SOLVE_QUOTA, goalStep: { type: 'lesson', lessonId: 4 } });
    expect(s).toMatchObject({ kind: 'lesson', lessonId: 4 });
  });
});

describe('skillProgress and progressLine: the bank\'s real counts, no gate', () => {
  it('counts per difficulty match a direct count over the bank', () => {
    const p = skillProgress(bank, [], 'Joins');
    const joinsEasy = bank.filter(c => c.difficulty === 'Easy' && (c.category === 'JOIN' || (c.skills || []).some(s => /JOIN/i.test(s))));
    expect(p.byDifficulty.Easy.total).toBeGreaterThan(0);
    expect(p.byDifficulty.Easy.total).toBeLessThanOrEqual(bank.filter(c => c.difficulty === 'Easy').length);
    expect(joinsEasy.length).toBeGreaterThan(0);
    expect(p.current).toBe('Easy');
    expect(p.next).toBeNull();
    expect(progressLine(p)).toBe(`Joins: 0 of ${p.byDifficulty.Easy.total} Easy solved`);
  });

  it('"Medium next" only once half the Easy ones are solved', () => {
    const easy = bank.filter(c => c.difficulty === 'Easy' && skillProgress([c], [], 'Joins').byDifficulty.Easy.total === 1).map(c => c.id);
    const half = Math.ceil(easy.length / 2);
    const below = skillProgress(bank, easy.slice(0, half - 1), 'Joins');
    expect(below.next).toBeNull();
    expect(progressLine(below)).not.toMatch(/next/);
    const at = skillProgress(bank, easy.slice(0, half), 'Joins');
    expect(at.next).toBe('Medium');
    expect(progressLine(at)).toBe(`Joins: ${half} of ${easy.length} Easy solved · Medium next`);
    const all = skillProgress(bank, easy, 'Joins');
    expect(all.current).toBe('Medium');
  });

  it('for a free person Hard is "free previews … the rest are Pro", never "0 of N Hard"', () => {
    const skill = 'Window Functions';
    const nonHard = bank.filter(c => c.difficulty !== 'Hard').map(c => c.id);
    const p = skillProgress(bank, nonHard, skill);
    expect(p.current).toBe('Hard');
    const line = progressLine(p);
    expect(line).toMatch(/free Hard preview/);
    expect(line).toMatch(/the rest are Pro/);
    expect(line).not.toMatch(new RegExp(`of ${p.byDifficulty.Hard.total} Hard`));
    const pro = skillProgress(bank, nonHard, skill, { isPro: true });
    expect(progressLine(pro, { isPro: true })).toBe(`${skill}: 0 of ${pro.byDifficulty.Hard.total} Hard solved`);
  });

  it('never says "unlock", "to reach" or "locked"', () => {
    const lines = ['Joins', 'Window Functions', 'String Functions', 'NULL Handling']
      .flatMap(s => [[], bank.filter(c => c.difficulty === 'Easy').map(c => c.id)].map(sol => progressLine(skillProgress(bank, sol, s))))
      .filter(Boolean);
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(l).not.toMatch(/unlock|to reach|locked/i);
  });

  it('shows only from the 5th solve', () => {
    expect(PROGRESS_LINE_MIN_SOLVES).toBe(5);
    expect(showProgressLine(4)).toBe(false);
    expect(showProgressLine(5)).toBe(true);
  });
});

describe('primarySkill and aheadOnPath', () => {
  it('91 trains Querying Basics; a JOIN challenge trains Joins', () => {
    expect(primarySkill(byId(91))).toBe('Querying Basics');
    const join = bank.find(c => /JOIN/i.test(c.category || ''));
    expect(primarySkill(join)).toBe('Joins');
  });

  it('names the next two skills on the live Learning Path, in stage order, no repeats', () => {
    const seq = [];
    for (const st of SQL_ROADMAP_STAGES) for (const s of st.skills || []) if (!seq.includes(s)) seq.push(s);
    const i = seq.indexOf('Joins');
    expect(aheadOnPath(SQL_ROADMAP_STAGES, 'Joins')).toEqual(seq.slice(i + 1, i + 3));
    expect(aheadOnPath(SQL_ROADMAP_STAGES, seq[seq.length - 1])).toEqual([]);
    expect(aheadOnPath(SQL_ROADMAP_STAGES, 'Not A Skill')).toEqual([]);
  });
});

describe('the arm', () => {
  const aids = Array.from({ length: 10000 }, (_, i) => `aid-${i}-${(i * 2654435761) >>> 0}`);

  it('is roughly 50/50 and stable', () => {
    const n = aids.filter(a => clarityArm(a) === 'clarity').length;
    expect(n).toBeGreaterThan(4800);
    expect(n).toBeLessThan(5200);
    expect(clarityArm('x')).toBe(clarityArm('x'));
    expect(clarityArm(null)).toBeNull();
  });

  it('is independent of the free-quota holdout, the company ask and the first-screen test', () => {
    for (const [name, other] of [['freeQuotaArm', freeQuotaArm], ['companyAskArm', companyAskArm], ['firstScreenArm', firstScreenArm]]) {
      const pairs = new Map();
      for (const a of aids) {
        const k = `${clarityArm(a)}|${other(a)}`;
        pairs.set(k, (pairs.get(k) || 0) + 1);
      }
      // Every (clarity × other) cell must exist and hold about a quarter. A
      // correlated pair shows up as two empty cells, not as two uneven ones.
      const otherArms = new Set(aids.map(other));
      expect(pairs.size, `${name}: cells present`).toBe(CLARITY_ARMS.length * otherArms.size);
      const expected = aids.length / pairs.size;
      for (const c of pairs.values()) expect(c, `${name} cell`).toBeGreaterThan(expected * 0.85);
    }
  });

  it('a stored arm always wins', () => {
    const a = aids.find(x => clarityArm(x) === 'clarity');
    expect(clarityArmFor(a, { arm: 'control' })).toBe('control');
    expect(clarityArmFor(a, { arm: 'bogus' })).toBe('clarity');
    expect(CLARITY_ARMS).toEqual(['clarity', 'control']);
  });
});

describe('who is in scope', () => {
  const base = { solvedCount: 3, firstOpenDay: '2026-12-01', today: '2026-12-12' };
  it('a returning person with a solve, on a later day', () => {
    expect(clarityInScope(base)).toBe(true);
  });
  it('not on the first day, not with 0 solves, not first-run, hired, in a challenge, or in tournament B/D', () => {
    expect(clarityInScope({ ...base, today: '2026-12-01' })).toBe(false);
    expect(clarityInScope({ ...base, solvedCount: 0 })).toBe(false);
    expect(clarityInScope({ ...base, isFirstRunUser: true })).toBe(false);
    expect(clarityInScope({ ...base, hired: true })).toBe(false);
    expect(clarityInScope({ ...base, inChallenge: true })).toBe(false);
    expect(clarityInScope({ ...base, tournamentArm: 'B_single_path' })).toBe(false);
    expect(clarityInScope({ ...base, tournamentArm: 'D_interview_sprint' })).toBe(false);
    expect(clarityInScope({ ...base, tournamentArm: 'A_control' })).toBe(true);
  });
});

describe('source guard: the new module never reads raw bank order', () => {
  it('no .find() / [0] pick over the bank in next-step.js', () => {
    const src = readFileSync(new URL('../src/utils/next-step.js', import.meta.url), 'utf8');
    expect(src).not.toMatch(/bank\.find\(|challenges\.find\(|bank\[0\]|challenges\[0\]/);
    expect(src).toContain('pickNextChallengeWith');
  });
});
