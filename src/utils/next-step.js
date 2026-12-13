// Clarity: one next step and a progress line (plan:
// docs/plans/clarity-first-screen-2026-12-12.md). The pure half only. Nothing
// here reads window, the DOM or storage, and nothing writes. The app (PR 3,
// behind `clarityFirstScreen`) passes in the state it already holds.
//
// What it answers: four customer-voice lines from three returning people
// (FB-2026-12-04-1, -12-06-2, -12-08-1, -12-08-2): the first screen offers
// several first actions and no single one, and nothing says how far along a
// skill they are or what comes after it.
//
// Rules this file is bound to (tests/next-step.test.js):
//   - curriculum order only: every pick goes through pickNextChallengeWith,
//     never a .find() over the raw bank (src/utils/challenge-order.js has the
//     incident);
//   - never a locked step for a free person: no Pro-only Hard, no question
//     past an authored company set's free three, and at the free-quota wall
//     the free paths (today's daily, the Coach) instead of a challenge;
//   - the progress line states the bank's real counts and implies no gate:
//     the words are "solved" and "next", never "unlock".

import { pickNextChallengeWith, isFreePreview } from './challenge-order.js';
import { quotaGate, quotaFreePaths } from './free-tier-boundary.js';
import { challengeMatchesSkill } from './skill-drill.js';
import { SKILL_TO_RADAR, mapTopicToSkill } from './skill-calc.js';

export const CLARITY_TEST_ID = 'clarity_first_screen_v1';
export const CLARITY_ARMS = ['clarity', 'control'];
export const CLARITY_KEY = 'sqlquest_clarity_v1';
// The progress line shows from this many solves (FB-2026-12-08-1: "after
// about six"; at 1-4 solves the counts say nothing yet).
export const PROGRESS_LINE_MIN_SOLVES = 5;
// "Continue where you stopped" only for an unsolved challenge opened this
// recently.
export const RESUME_MAX_DAYS = 7;
// Tournament arms whose own path UI already reshapes these screens.
export const CLARITY_EXCLUDED_TOURNAMENT_ARMS = ['B_single_path', 'D_interview_sprint'];

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const DAY_MS = 24 * 60 * 60 * 1000;

function toSet(solved) {
  if (solved && typeof solved.has === 'function') return solved;
  return new Set(Array.isArray(solved) ? solved : []);
}

/**
 * The arm for this browser. FNV-1a over `${aid}:${CLARITY_TEST_ID}`, then the
 * murmur3 finalizer: without it the low bit is the parity of the characters'
 * sum and `% 2` mirrors every other two-arm test (the CLAUDE.md hash trap;
 * companyAskArm's comment has the measurement). A missing aid gets no arm.
 */
export function clarityArm(aid) {
  if (aid == null || aid === '') return null;
  let h = 2166136261;
  const s = `${String(aid)}:${CLARITY_TEST_ID}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return CLARITY_ARMS[(h >>> 0) % CLARITY_ARMS.length];
}

/**
 * The arm to use: a stored record always wins, so a person never changes arm,
 * even if the test id or the hash were to change.
 */
export function clarityArmFor(aid, stored) {
  if (stored && CLARITY_ARMS.includes(stored.arm)) return stored.arm;
  return clarityArm(aid);
}

/**
 * Who the change is for: a returning person with at least one solve. Not a
 * first-run user, not hired (that status has its own screen), not someone
 * inside an open challenge, not a tournament B/D arm (their pathUi already
 * reshapes these screens), and only on a later UTC day than the first open.
 */
export function clarityInScope({
  solvedCount = 0,
  isFirstRunUser = false,
  hired = false,
  inChallenge = false,
  tournamentArm = null,
  firstOpenDay = null,
  today = null,
} = {}) {
  if (!(Number(solvedCount) >= 1)) return false;
  if (isFirstRunUser || hired || inChallenge) return false;
  if (tournamentArm && CLARITY_EXCLUDED_TOURNAMENT_ARMS.includes(tournamentArm)) return false;
  if (!firstOpenDay || !today) return false;
  return String(today) > String(firstOpenDay);
}

/**
 * May this person open this challenge right now? The same three walls the app
 * already has: Pro-only Hard (a free preview is open), an authored company
 * set past its free three (`companyLockedIds`), and the free quota for an
 * unsolved challenge (checked by the caller once, not per challenge).
 */
export function canOpenNow(challenge, { isPro = false, companyLockedIds = null } = {}) {
  if (!challenge) return false;
  if (isPro) return true;
  if (challenge.difficulty === 'Hard' && !isFreePreview(challenge)) return false;
  if (companyLockedIds && toSet(companyLockedIds).has(challenge.id)) return false;
  return true;
}

/**
 * The one next step. Sources, in order:
 *   1. goal     — the active goal's next step (computeNextStep), when it is a
 *                 challenge, lesson or drill;
 *   2. resume   — an unsolved challenge opened in the last RESUME_MAX_DAYS;
 *   3. path     — the Learning Path's next step (getSqlRoadmapState's);
 *   4. curriculum — the next unsolved, openable challenge in curriculum order;
 *   5. daily    — nothing left that this person may open.
 * At the free-quota wall every challenge source is passed over and the result
 * is the free paths (`kind: 'free_paths'`), never a locked challenge.
 *
 * @returns {{source: string, kind: 'challenge'|'lesson'|'drill'|'free_paths'|'daily',
 *            challengeId?: number, lessonId?: number|string, skill?: string,
 *            paths?: Array<{to: string, label: string}>}}
 */
export function resolveNextStep({
  bank = [],
  solved = null,
  order = new Map(),
  goalStep = null,
  resume = null,
  pathStep = null,
  isPro = false,
  quotaOn = false,
  solvedCount = 0,
  companyLockedIds = null,
  dailyDone = false,
  now = Date.now(),
} = {}) {
  const solvedSet = toSet(solved);
  const byId = new Map((bank || []).map(c => [c.id, c]));
  const atWall = quotaGate({ flagOn: quotaOn, isPro, solvedCount }).gated;
  const opts = { isPro, companyLockedIds };
  const challengeOk = (id) => {
    const c = byId.get(id);
    if (!c || solvedSet.has(id)) return false;
    if (atWall) return false;
    return canOpenNow(c, opts);
  };
  const asChallenge = (source, id) => ({ source, kind: 'challenge', challengeId: id, skill: primarySkill(byId.get(id)) });

  // 1. The goal's step.
  if (goalStep && typeof goalStep === 'object') {
    const t = goalStep.type;
    if (t === 'challenge' && challengeOk(goalStep.challengeId)) return asChallenge('goal', goalStep.challengeId);
    if (t === 'lesson' && goalStep.lessonId != null) return { source: 'goal', kind: 'lesson', lessonId: goalStep.lessonId };
    if (t === 'drill' && goalStep.skill) return { source: 'goal', kind: 'drill', skill: goalStep.skill };
  }

  // 2. Where they stopped.
  if (resume && resume.challengeId != null && Number.isFinite(Number(resume.at))) {
    const age = Number(now) - Number(resume.at);
    if (age >= 0 && age <= RESUME_MAX_DAYS * DAY_MS && challengeOk(resume.challengeId)) {
      return asChallenge('resume', resume.challengeId);
    }
  }

  // 3. The Learning Path's next step.
  if (pathStep && typeof pathStep === 'object') {
    if (pathStep.type === 'challenge' && challengeOk(pathStep.challengeId)) return asChallenge('path', pathStep.challengeId);
    if (pathStep.type === 'lesson' && pathStep.lessonId != null) return { source: 'path', kind: 'lesson', lessonId: pathStep.lessonId };
  }

  // At the wall: the free road back, never a challenge.
  if (atWall) return { source: 'free_paths', kind: 'free_paths', paths: quotaFreePaths({ dailyDone }) };

  // 4. Curriculum order over what is still open.
  // Debug items (type 'debug') are their own door, never "the next challenge".
  const next = pickNextChallengeWith(order, bank, c => c.type !== 'debug' && challengeOk(c.id));
  if (next) return asChallenge('curriculum', next.id);

  // 5. Nothing left this person may open.
  return { source: 'daily', kind: 'daily' };
}

/**
 * The canonical skill a challenge trains, for the progress line: the category
 * first, then the skills tags, the first one that resolves to a canonical
 * skill other than Querying Basics (every challenge carries SELECT). Falls back
 * to Querying Basics, or null for an untagged row.
 */
export function primarySkill(challenge) {
  if (!challenge) return null;
  const tags = [challenge.category, ...(challenge.skills || [])].filter(Boolean);
  let basics = false;
  for (const t of tags) {
    const s = SKILL_TO_RADAR[t] || SKILL_TO_RADAR[mapTopicToSkill(t || '')] || null;
    if (!s) continue;
    if (s === 'Querying Basics') { basics = true; continue; }
    return s;
  }
  return basics ? 'Querying Basics' : null;
}

/**
 * Solved / total per difficulty for one canonical skill, from the bank.
 * For a free person, Hard counts only the free previews as open; the rest are
 * `proLocked`, and the line says "Pro", never "0 of N".
 *
 * `next` is the difficulty after `current`, named only once the person has
 * solved at least half of `current` (or all of it) and `next` has anything
 * they may open. Nothing is locked by difficulty, so this is a suggestion.
 */
export function skillProgress(bank, solved, skill, { isPro = false } = {}) {
  const solvedSet = toSet(solved);
  const by = {};
  for (const d of DIFFICULTIES) by[d] = { solved: 0, total: 0, open: 0, proLocked: 0 };
  for (const c of bank || []) {
    if (!c || !DIFFICULTIES.includes(c.difficulty) || !challengeMatchesSkill(c, skill)) continue;
    const row = by[c.difficulty];
    row.total += 1;
    if (solvedSet.has(c.id)) row.solved += 1;
    const open = isPro || c.difficulty !== 'Hard' || isFreePreview(c);
    if (open) row.open += 1; else row.proLocked += 1;
  }
  // current: the lowest difficulty with something unsolved that is open.
  let current = null;
  for (const d of DIFFICULTIES) {
    const row = by[d];
    const openUnsolved = isPro || d !== 'Hard' ? row.total - row.solved : openUnsolvedHard(bank, solvedSet, skill);
    if (openUnsolved > 0) { current = d; break; }
  }
  let next = null;
  if (current) {
    const row = by[current];
    const pastHalf = row.total > 0 && row.solved * 2 >= row.total;
    const after = DIFFICULTIES[DIFFICULTIES.indexOf(current) + 1] || null;
    if (pastHalf && after && by[after].open > 0) next = after;
  }
  return { skill, byDifficulty: by, current, next };
}

function openUnsolvedHard(bank, solvedSet, skill) {
  let n = 0;
  for (const c of bank || []) {
    if (c && c.difficulty === 'Hard' && isFreePreview(c) && !solvedSet.has(c.id) && challengeMatchesSkill(c, skill)) n += 1;
  }
  return n;
}

/**
 * The words of the progress line, e.g. "Joins: 6 of 14 Easy solved · Medium next".
 * Returns null when there is nothing honest to say (no skill, or no row).
 */
export function progressLine(progress, { isPro = false } = {}) {
  if (!progress || !progress.skill || !progress.current) return null;
  const { skill, byDifficulty, current, next } = progress;
  const row = byDifficulty[current];
  let text;
  if (current === 'Hard' && !isPro) {
    const free = row.open;
    text = `${skill}: ${row.solved} of ${free} free Hard preview${free === 1 ? '' : 's'} solved · the rest are Pro`;
  } else {
    text = `${skill}: ${row.solved} of ${row.total} ${current} solved`;
  }
  if (next) text += ` · ${next} next`;
  return text;
}

/**
 * The next `n` canonical skills after `skill` on the Learning Path, in stage
 * order, without repeats and without `skill` itself. Not "your weakest
 * skills" (the Skillmap's job): the person asked what is ahead.
 */
export function aheadOnPath(stages, skill, n = 2) {
  const seq = [];
  for (const st of stages || []) {
    for (const s of st?.skills || []) if (!seq.includes(s)) seq.push(s);
  }
  const at = seq.indexOf(skill);
  if (at < 0) return [];
  return seq.slice(at + 1, at + 1 + Math.max(0, Math.floor(n)));
}

/** Show the progress line? Only from PROGRESS_LINE_MIN_SOLVES solves. */
export function showProgressLine(solvedCount) {
  return Number(solvedCount) >= PROGRESS_LINE_MIN_SOLVES;
}
