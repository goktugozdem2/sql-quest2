// The phone practice loop — "5-minute SQL, no typing" (flag `phoneQuickLoop`,
// dark, 2026-12-10). The pure half: item generation, the loop's state and the
// event payloads. The card and the screens are public/phone-loop.js
// (src/phone-loop/entry.jsx), injected only on a phone with the flag on; the
// gate is src/utils/phone-loop-gate.js.
//
// ── Why ─────────────────────────────────────────────────────────────────────
// Founder's go, 2026-12-10: "a phone practice loop with no typing". Phones are
// ~12–13% of new app openers in the 28 days to 12-09 and 0 trials; B1
// (docs/reads/funnel-2026-12-08.md) found 51 of 66 phone users who opened a
// challenge never ran a query (77%): they scroll the prompt ~15 s, type
// nothing and leave. Typing SQL on a phone is the blocker, so this loop asks
// nothing that needs a keyboard.
//
// ── What a loop is ──────────────────────────────────────────────────────────
// Five tap-only items, all generated from EXISTING bank data:
//   pick_query  "Which query answers this?" — the challenge's reference
//               solution against 2–3 wrong variants made by one known mistake
//               each (the error-patterns.js vocabulary: missing_group_by,
//               wrong_join_type, null_handling, date_upper_bound, extra_filter
//               / missing_filter for a boundary, sort_order).
//   row_count   "How many rows does this return?" — the count is COMPUTED by
//               running the query on the dataset (never a stored number).
//   spot_bug    one wrong variant laid out line by line; tap the line with the
//               mistake.
//   concept     one of the Warm-Up questions tagged `concept: true`.
// Every wrong variant is verified by RUNNING it and the reference on the
// challenge's own dataset: a variant that errors, or that the grader
// (grade.js resultsMatch) would accept, is thrown away — a "wrong" option that
// is right on the data would teach the opposite of the truth.
//
// ── Not a solve (decided 2026-12-10) ────────────────────────────────────────
// A loop answer is NOT a challenge solve: it never touches solvedChallenges,
// challengeAttempts, XP, the streak or the free 10-solve quota. Picking the
// right query out of four is recognition, not writing one; counting it would
// spend the quota on a tap and inflate `challenge_solved`. The loop's own
// events are its only record.
//
// Sources: free Easy/Medium core challenges only (never Hard, a sector track,
// a signed interview archetype's dataset, a Debug item, a state-graded item or
// a mock answer — the rules build-exercise-solutions.mjs applies before it
// shows a solution), short enough to read on a phone, picked in CURRICULUM
// order (challenge-order.js), never raw bank order.
//
// runQuery(sql) → { columns, rows } (rows = arrays), throws on an SQL error.
// The app builds it on a sql.js Database of its own per dataset (the
// ticketDbFor rule — never the shared `db`); the tests on better-sqlite3.

import { resultsMatch } from './grade.js';
import { formatSqlForDisplay } from './sql-format.js';
import { SKILL_TO_RADAR, mapTopicToSkill } from './skill-calc.js';
import { makeChallengeComparator, pickNextChallengeWith } from './challenge-order.js';
import { challengeMatchesSkill } from './skill-drill.js';

export const PHONE_LOOP_SIZE = 5;
export const PHONE_LOOP_PLAN = ['pick_query', 'row_count', 'spot_bug', 'concept', 'pick_query'];
export const PHONE_LOOP_KINDS = ['pick_query', 'row_count', 'spot_bug', 'concept'];
// A phone shows ~40 monospace characters a line: longer solutions do not read.
export const PHONE_LOOP_MAX_SQL = 320;
export const PHONE_LOOP_MAX_LINES = 9;
// The loop draws from the first N eligible challenges in curriculum order
// (unsolved first), so a cold phone visitor meets the beginner ladder.
export const PHONE_LOOP_WINDOW = 40;
export const PHONE_LOOP_EVENTS = {
  shown: 'phone_loop_card_shown',
  started: 'phone_loop_started',
  answered: 'phone_loop_answered',
  finished: 'phone_loop_finished',
  cta: 'phone_loop_cta',
};
export const PHONE_LOOP_CTA_CHOICES = ['laptop', 'try_here', 'again', 'close'];

// ── Small helpers ───────────────────────────────────────────────────────────

export const squashSql = s => String(s || '').replace(/\s+/g, ' ').replace(/;\s*$/, '').trim().toLowerCase();

/** mulberry32: a seeded generator, so a loop is reproducible from its seed. */
export function seededRandom(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// The SQL with every quoted literal and comment blanked to spaces of the SAME
// length, so a regex over the mask gives indices that are valid in the
// original. Mutations only ever touch code, never a value inside quotes.
export function maskSql(sql) {
  const s = String(sql || '');
  let out = '';
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === "'" || ch === '"') {
      let j = i + 1;
      while (j < s.length) {
        if (s[j] === ch && s[j + 1] === ch) { j += 2; continue; }
        if (s[j] === ch) break;
        j++;
      }
      out += ' '.repeat(Math.min(j + 1, s.length) - i);
      i = j + 1;
      continue;
    }
    if (ch === '-' && s[i + 1] === '-') {
      let j = i;
      while (j < s.length && s[j] !== '\n') j++;
      out += ' '.repeat(j - i);
      i = j;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

// Parenthesis depth at each index of a masked string.
function depthAt(mask, index) {
  let d = 0;
  for (let i = 0; i < index; i++) {
    if (mask[i] === '(') d++;
    else if (mask[i] === ')') d--;
  }
  return d;
}

// Every match of `re` (global) in the masked SQL, optionally at depth 0 only.
function matches(sql, re, { topLevel = false } = {}) {
  const mask = maskSql(sql);
  const out = [];
  const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
  let m;
  while ((m = g.exec(mask)) !== null) {
    if (!topLevel || depthAt(mask, m.index) === 0) out.push({ index: m.index, text: sql.slice(m.index, m.index + m[0].length), groups: m.slice(1) });
    if (m[0].length === 0) g.lastIndex++;
  }
  return out;
}

const splice = (sql, at, len, text) => sql.slice(0, at) + text + sql.slice(at + len);

function prevDay(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

// ── The mistakes (one known mistake per variant) ────────────────────────────
// Each returns { sql, kind, pattern, why } or null. `pattern` is the
// error-patterns.js id the mistake belongs to (tests bind it to
// ERROR_PATTERNS); `why` is the one sentence the verdict shows.

export const VARIANT_WHY = {
  missing_group_by: 'Without GROUP BY the aggregate folds every row into one, so you get a single row instead of one per group.',
  inner_for_left: 'An inner JOIN drops the rows that have no match; keeping them is what LEFT JOIN is for.',
  left_for_inner: 'LEFT JOIN keeps rows with no match (NULLs on the right side), which adds rows the question does not ask for.',
  eq_null: 'Nothing equals NULL: "= NULL" is never true, so the filter keeps nothing. Use IS NULL.',
  neq_null: '"<> NULL" is never true either, so the filter keeps nothing. Use IS NOT NULL.',
  count_star: 'COUNT(*) counts every row; COUNT(column) skips the NULLs, and here they differ.',
  not_in_null: 'NOT IN against a list that holds a NULL is never true, so rows vanish; NOT EXISTS has no such trap.',
  date_upper_bound: '"<=" with a bare date stops at midnight of that day, so the rest of the day drops out; "<" the next day keeps it.',
  boundary_excludes: 'The strict comparison leaves out the boundary value itself, which the question includes.',
  boundary_includes: 'The inclusive comparison lets the boundary value itself in, which the question leaves out.',
  sort_order: 'With LIMIT the sort direction decides which rows make the cut: flipping it keeps the other end of the list.',
  dropped_where: 'Without the WHERE, rows the question leaves out come back.',
  or_for_and: 'OR keeps a row that meets either condition; the question needs both, which is AND.',
};

const VARIANT_PATTERN = {
  missing_group_by: 'missing_group_by',
  inner_for_left: 'wrong_join_type',
  left_for_inner: 'wrong_join_type',
  eq_null: 'null_handling',
  neq_null: 'null_handling',
  count_star: 'null_handling',
  not_in_null: 'null_handling',
  date_upper_bound: 'date_upper_bound',
  boundary_excludes: 'extra_filter',
  boundary_includes: 'missing_filter',
  sort_order: 'sort_order',
  dropped_where: 'missing_filter',
  or_for_and: 'missing_filter',
};
export const VARIANT_KINDS = Object.keys(VARIANT_PATTERN);
export const variantPattern = kind => VARIANT_PATTERN[kind] || null;

const variant = (kind, sql) => ({ kind, sql, pattern: VARIANT_PATTERN[kind], why: VARIANT_WHY[kind] });

// Drop the top-level GROUP BY (not when a HAVING depends on it).
function dropGroupBy(sql) {
  if (matches(sql, /\bHAVING\b/i, { topLevel: true }).length) return null;
  const mask = maskSql(sql);
  const gb = matches(sql, /\bGROUP\s+BY\b/i, { topLevel: true })[0];
  if (!gb) return null;
  const rest = mask.slice(gb.index);
  let end = rest.length;
  const stop = /\bORDER\s+BY\b|\bLIMIT\b|\bWINDOW\b|;/i.exec(rest.slice(1));
  if (stop) end = stop.index + 1;
  // A closing paren at depth 0 of the GROUP BY's own level ends it too.
  let d = 0;
  for (let i = 0; i < end; i++) {
    if (rest[i] === '(') d++;
    else if (rest[i] === ')') { if (d === 0) { end = i; break; } d--; }
  }
  const out = (sql.slice(0, gb.index).replace(/\s+$/, '') + ' ' + sql.slice(gb.index + end).replace(/^\s+/, '')).trim();
  return variant('missing_group_by', out);
}

function swapJoin(sql) {
  const left = matches(sql, /\bLEFT\s+(?:OUTER\s+)?JOIN\b/i)[0];
  if (left) return variant('inner_for_left', splice(sql, left.index, left.text.length, 'JOIN'));
  const inner = matches(sql, /\b(?:INNER\s+)?JOIN\b/i).find(m => !/\b(LEFT|RIGHT|FULL|CROSS|OUTER|NATURAL)\s+$/i.test(maskSql(sql).slice(0, m.index)));
  if (inner) return variant('left_for_inner', splice(sql, inner.index, inner.text.length, 'LEFT JOIN'));
  return null;
}

function nullMistakes(sql) {
  const out = [];
  const isNotNull = matches(sql, /\bIS\s+NOT\s+NULL\b/i)[0];
  if (isNotNull) out.push(variant('neq_null', splice(sql, isNotNull.index, isNotNull.text.length, '<> NULL')));
  const isNull = matches(sql, /\bIS\s+NULL\b/i)[0];
  if (isNull) out.push(variant('eq_null', splice(sql, isNull.index, isNull.text.length, '= NULL')));
  const count = matches(sql, /\bCOUNT\(\s*(?!\*|DISTINCT\b)[A-Za-z_][\w.]*\s*\)/i)[0];
  if (count) out.push(variant('count_star', splice(sql, count.index, count.text.length, 'COUNT(*)')));
  // NOT EXISTS (SELECT … FROM t [alias] WHERE a.x = b.y) → outer NOT IN (SELECT inner FROM t)
  const ne = matches(sql, /\bNOT\s+EXISTS\s*\(\s*SELECT\s+[^()]*?\bFROM\s+([A-Za-z_]\w*)(?:\s+(?:AS\s+)?([A-Za-z_]\w*))?\s+WHERE\s+([A-Za-z_][\w]*\.[A-Za-z_]\w*)\s*=\s*([A-Za-z_][\w]*\.[A-Za-z_]\w*)\s*\)/i)[0];
  if (ne) {
    const [table, alias, a, b] = ne.groups;
    const inner = (alias && !/^WHERE$/i.test(alias)) ? alias : table;
    const isInner = col => col.split('.')[0].toLowerCase() === inner.toLowerCase();
    const innerCol = isInner(a) ? a : isInner(b) ? b : null;
    const outerCol = innerCol === a ? b : a;
    if (innerCol && !isInner(outerCol)) {
      const sub = `${outerCol} NOT IN (SELECT ${innerCol} FROM ${table}${alias && !/^WHERE$/i.test(alias) ? ` ${alias}` : ''})`;
      out.push(variant('not_in_null', splice(sql, ne.index, ne.text.length, sub)));
    }
  }
  return out;
}

function boundaryMistakes(sql) {
  const out = [];
  // A bare date as the upper bound: < 'YYYY-MM-DD' → <= the day before.
  // (The mask blanks the literal, so the literal is read from the original.)
  for (const lt of matches(sql, /<(?![=>])/)) {
    const lit = /^\s*'(\d{4}-\d{2}-\d{2})'/.exec(sql.slice(lt.index + 1));
    const p = lit && prevDay(lit[1]);
    if (p) { out.push(variant('date_upper_bound', splice(sql, lt.index, 1 + lit[0].length, `<= '${p}'`))); break; }
  }
  // A numeric bound: strict ↔ inclusive.
  const num = matches(sql, /(>=|<=|<>|!=|>|<)(\s*-?\d+(?:\.\d+)?\b)/).find(m => m.groups[0] !== '<>' && m.groups[0] !== '!=');
  if (num) {
    const op = num.groups[0];
    const flipped = { '>=': '>', '<=': '<', '>': '>=', '<': '<=' }[op];
    out.push(variant(op.length === 2 ? 'boundary_excludes' : 'boundary_includes', splice(sql, num.index, op.length, flipped)));
  }
  return out;
}

function flipSort(sql) {
  if (!matches(sql, /\bLIMIT\b/i, { topLevel: true }).length) return null;
  const ob = matches(sql, /\bORDER\s+BY\b/i, { topLevel: true }).pop();
  if (!ob) return null;
  const tail = sql.slice(ob.index);
  const dir = matches(tail, /\b(DESC|ASC)\b/i)[0];
  if (dir) return variant('sort_order', splice(sql, ob.index + dir.index, dir.text.length, /desc/i.test(dir.text) ? 'ASC' : 'DESC'));
  // No direction written: the first key sorts ASC by default; make it DESC.
  const key = /^ORDER\s+BY\s+([A-Za-z_][\w.]*|\d+)/i.exec(tail);
  if (!key) return null;
  return variant('sort_order', splice(sql, ob.index + key[0].length, 0, ' DESC'));
}

// The top-level WHERE, dropped whole (to the next clause at the same level).
function dropWhere(sql) {
  const w = matches(sql, /\bWHERE\b/i, { topLevel: true })[0];
  if (!w) return null;
  const rest = maskSql(sql).slice(w.index + 5);
  const stop = /\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|\bWINDOW\b|;/i.exec(rest);
  let end = stop ? stop.index : rest.length;
  let d = 0;
  for (let i = 0; i < end; i++) {
    if (rest[i] === '(') d++;
    else if (rest[i] === ')') { if (d === 0) { end = i; break; } d--; }
  }
  const out = (sql.slice(0, w.index).replace(/\s+$/, '') + ' ' + sql.slice(w.index + 5 + end).replace(/^\s+/, '')).trim();
  return variant('dropped_where', out);
}

// The first AND joining two conditions in the top-level WHERE → OR (never the
// AND of a BETWEEN … AND …).
function andToOr(sql) {
  const mask = maskSql(sql);
  const w = matches(sql, /\bWHERE\b/i, { topLevel: true })[0];
  if (!w) return null;
  const and = matches(sql, /\bAND\b/i, { topLevel: true }).find(m => {
    if (m.index < w.index) return false;
    const between = mask.slice(w.index, m.index);
    const lastBetween = between.search(/\bBETWEEN\b(?![\s\S]*\bBETWEEN\b)/i);
    if (lastBetween >= 0 && !/\bAND\b/i.test(between.slice(lastBetween))) return false;
    return !/\b(GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT)\b/i.test(between);
  });
  if (!and) return null;
  return variant('or_for_and', splice(sql, and.index, 3, 'OR'));
}

/** Every candidate wrong variant of a reference query, unverified. */
export function candidateVariants(reference) {
  const sql = String(reference || '').trim().replace(/;\s*$/, '');
  if (!sql) return [];
  const out = [dropGroupBy(sql), swapJoin(sql), ...nullMistakes(sql), ...boundaryMistakes(sql), flipSort(sql), andToOr(sql), dropWhere(sql)].filter(Boolean);
  const seen = new Set([squashSql(sql)]);
  return out.filter(v => {
    const k = squashSql(v.sql);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const resultOf = (runQuery, sql) => {
  const r = runQuery(sql) || {};
  return { columns: r.columns || [], rows: r.rows || [] };
};

/**
 * Is `variantSql` a genuinely WRONG answer to `reference` on this data?
 * { ok: true } only when the variant runs and the grader would reject its
 * result. Reasons otherwise: identical | reference_failed | variant_errors |
 * same_result.
 */
export function verifyVariant(reference, variantSql, runQuery) {
  if (squashSql(variantSql) === squashSql(reference)) return { ok: false, reason: 'identical' };
  let ref;
  try { ref = resultOf(runQuery, reference); } catch { return { ok: false, reason: 'reference_failed' }; }
  let got;
  try { got = resultOf(runQuery, variantSql); } catch { return { ok: false, reason: 'variant_errors' }; }
  if (resultsMatch(got.rows, ref.rows, reference, ref.columns)) return { ok: false, reason: 'same_result' };
  return { ok: true, rows: got.rows.length, refRows: ref.rows.length };
}

/** The variants of `reference` that verify as wrong on this data. */
export function verifiedVariants(reference, runQuery) {
  return candidateVariants(reference).filter(v => verifyVariant(reference, v.sql, runQuery).ok);
}

// ── Sources ─────────────────────────────────────────────────────────────────

const resolveSkill = raw => SKILL_TO_RADAR[raw] || SKILL_TO_RADAR[mapTopicToSkill(raw || '')] || null;

/** The canonical skill an item practises: the category first, then the tags. */
export function loopSkillFor(challenge) {
  if (!challenge) return null;
  for (const raw of [challenge.category, ...(challenge.skills || [])]) {
    const s = resolveSkill(raw);
    if (s) return s;
  }
  return null;
}

export const displaySql = sql => formatSqlForDisplay(String(sql || '').trim().replace(/;\s*$/, ''));

/**
 * May this challenge feed the loop? ctx: { datasets, excludeDatasets (a
 * signed archetype's), mockSolutions }.
 */
export function loopEligible(c, { datasets = {}, excludeDatasets = [], mockSolutions = [] } = {}) {
  if (!c || typeof c.solution !== 'string' || !c.solution.trim()) return false;
  if (c.difficulty !== 'Easy' && c.difficulty !== 'Medium') return false;
  if (c.grade === 'state' || c.bugKind || c.debug) return false;
  if ((Array.isArray(c.sectorTags) && c.sectorTags.length) || c.sector) return false;
  if (excludeDatasets.includes(c.dataset)) return false;
  const ds = datasets[c.dataset];
  if (!ds || !ds.tables) return false;
  if (!(c.tables || []).length || !(c.tables || []).every(t => ds.tables[t])) return false;
  if (!/^\s*(SELECT|WITH)\b/i.test(c.solution)) return false;
  if (c.solution.length > PHONE_LOOP_MAX_SQL) return false;
  if (displaySql(c.solution).split('\n').length > PHONE_LOOP_MAX_LINES) return false;
  const sq = squashSql(c.solution);
  if (mockSolutions.some(s => squashSql(s) === sq)) return false;
  return true;
}

/**
 * The challenges a loop may draw from: eligible, in curriculum order (never
 * raw bank order), unsolved first, the first PHONE_LOOP_WINDOW of them.
 */
export function loopPool({ bank = [], order = new Map(), solved = new Set(), ...ctx } = {}) {
  const has = id => (solved && typeof solved.has === 'function' ? solved.has(id) : false);
  const eligible = bank.filter(c => loopEligible(c, ctx)).sort(makeChallengeComparator(order));
  return [...eligible.filter(c => !has(c.id)), ...eligible.filter(c => has(c.id))].slice(0, PHONE_LOOP_WINDOW);
}

const plainText = s => String(s || '').replace(/\*\*/g, '').replace(/`/g, '').trim();

// The task as a phone shows it: the description without its teaching and
// trap asides ("This is the gateway to…", "The checker compares…", "The trap
// here is…"), which say nothing about the expected result. Every requirement
// sentence stays — the item must be answerable from what is on screen (a
// sort or a filter is exactly where a variant differs).
const ASIDE = /^(This|These|The checker|The trap|Note:|Tip:)\b/;
export function taskText(description) {
  return plainText(description)
    .split(/\n{2,}/)
    .map(par => (/^\s*-/m.test(par) ? par : par.split(/(?<=[.!?])\s+(?=[A-Z'"])/).filter(x => !ASIDE.test(x.trim())).join(' ')))
    .map(par => par.trim())
    .filter(Boolean)
    .join('\n');
}

// The challenge fields every challenge-based item carries.
const taskFields = c => ({
  title: plainText(c.title),
  task: taskText(c.description),
  titleTr: c.title_tr ? plainText(c.title_tr) : null,
  taskTr: c.description_tr ? taskText(c.description_tr) : null,
});

// ── Item builders ───────────────────────────────────────────────────────────
// Item: { kind, skill, challengeId?, qid?, title?, task?, titleTr?, taskTr?,
// prompt? (concept), code? (row_count), options: [{ label, code }], correct,
// explain: [one sentence per option] }

/**
 * "Which query answers this?" — the reference and two verified wrong
 * variants (three options: four full queries do not fit a phone screen).
 */
export function buildPickQueryItem(challenge, runQuery, rng = Math.random) {
  const ref = challenge.solution.trim().replace(/;\s*$/, '');
  const wrong = shuffle(verifiedVariants(ref, runQuery), rng).slice(0, 2);
  if (wrong.length < 2) return null;
  const opts = shuffle([{ sql: ref, right: true }, ...wrong], rng);
  const correct = opts.findIndex(o => o.right);
  const trap = wrong[0];
  return {
    kind: 'pick_query',
    skill: loopSkillFor(challenge),
    challengeId: challenge.id,
    ...taskFields(challenge),
    options: opts.map(o => ({ label: displaySql(o.sql), code: true, variantKind: o.right ? null : o.kind })),
    correct,
    explain: opts.map(o => (o.right ? `Right. The trap in the others: ${trap.why}` : o.why)),
  };
}

function rowCountWhy(sql, n, tableRows, table) {
  const limit = matches(sql, /\bLIMIT\s+(\d+)/i, { topLevel: true }).pop();
  const k = limit ? Number(limit.groups[0]) : null;
  if (k != null && n === k) return `LIMIT ${k} caps the result at ${k} rows.`;
  if (k != null && n < k) return `It asks for up to ${k} rows, but only ${n} rows pass the filters.`;
  if (matches(sql, /\bGROUP\s+BY\b/i, { topLevel: true }).length) return `One row per group: GROUP BY finds ${n} distinct group${n === 1 ? '' : 's'} here.`;
  if (n === 1 && /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(maskSql(sql))) return 'An aggregate with no GROUP BY folds the rows into a single row.';
  if (/\bJOIN\b/i.test(maskSql(sql))) return `After the join and the filters, ${n} row${n === 1 ? '' : 's'} remain.`;
  if (/\bWHERE\b/i.test(maskSql(sql)) && tableRows != null) return `The WHERE keeps ${n} of the ${tableRows} rows in ${table}.`;
  if (!/\bWHERE\b/i.test(maskSql(sql)) && tableRows === n) return `No WHERE, GROUP BY or LIMIT: one row for each of the ${n} rows in ${table}.`;
  return `It returns ${n} row${n === 1 ? '' : 's'}.`;
}

/** "How many rows does this return?" — the answer is counted, never stored. */
export function buildRowCountItem(challenge, runQuery, rng = Math.random) {
  const sql = challenge.solution.trim().replace(/;\s*$/, '');
  let n;
  try { n = resultOf(runQuery, sql).rows.length; } catch { return null; }
  const table = (challenge.tables || [])[0];
  let tableRows;
  try { tableRows = table ? Number(resultOf(runQuery, `SELECT COUNT(*) FROM ${table}`).rows[0][0]) : null; } catch { tableRows = null; }
  const pool = [tableRows, n + 1, n - 1, n * 2, n + 2, n - 2, Math.round(n / 2), n + 5, n + 10]
    .filter(x => Number.isInteger(x) && x >= 0 && x !== n);
  const uniq = [...new Set(pool)];
  // The whole table's count first (forgetting the WHERE is the classic miss),
  // then a seeded pick of the near misses.
  const first = tableRows != null && tableRows !== n ? [tableRows] : [];
  const rest = shuffle(uniq.filter(x => !first.includes(x)), rng);
  const options = [...first, ...rest, ...(n === 0 ? [] : [0])].slice(0, 3).concat(n).sort((a, b) => a - b);
  if (options.length < 3) return null;
  const correct = options.indexOf(n);
  const why = rowCountWhy(sql, n, tableRows, table);
  return {
    kind: 'row_count',
    skill: loopSkillFor(challenge),
    challengeId: challenge.id,
    code: displaySql(sql),
    options: options.map(x => ({ label: String(x), code: false })),
    correct,
    answer: n,
    explain: options.map(x => (x === n ? `Right. ${why}` : `It returns ${n}, not ${x}. ${why}`)),
  };
}

/** "Which line has the bug?" — one verified variant that changes one line. */
export function buildSpotBugItem(challenge, runQuery, rng = Math.random) {
  const ref = challenge.solution.trim().replace(/;\s*$/, '');
  const refLines = displaySql(ref).split('\n');
  const usable = shuffle(verifiedVariants(ref, runQuery), rng).filter(v => {
    const lines = displaySql(v.sql).split('\n');
    return lines.length === refLines.length && lines.filter((l, i) => l !== refLines[i]).length === 1;
  });
  const v = usable[0];
  if (!v) return null;
  const lines = displaySql(v.sql).split('\n');
  const correct = lines.findIndex((l, i) => l !== refLines[i]);
  const fix = refLines[correct].trim();
  return {
    kind: 'spot_bug',
    skill: loopSkillFor(challenge),
    challengeId: challenge.id,
    // The task the query was written for: without it "which line is wrong"
    // has no answer (review of #647).
    ...taskFields(challenge),
    options: lines.map(l => ({ label: l, code: true })),
    correct,
    variantKind: v.kind,
    explain: lines.map((_, i) => (i === correct
      ? `Right. ${v.why} It should read: ${fix}`
      : `Not this line. ${v.why} Line ${correct + 1} should read: ${fix}`)),
  };
}

/** A Warm-Up question tagged `concept: true`, as a loop item. */
export function buildConceptItem(q) {
  if (!q || !Array.isArray(q.options) || q.options.length < 2 || !Number.isInteger(q.correct)) return null;
  const why = String(q.explain || '').split(/(?<=\.)\s/)[0] || '';
  return {
    kind: 'concept',
    skill: resolveSkill(q.topic) || null,
    qid: q.id,
    prompt: q.q,
    options: q.options.map(o => ({ label: o, code: false })),
    correct: q.correct,
    explain: q.options.map((_, i) => (i === q.correct ? `Right. ${why}` : why)),
  };
}

const BUILDERS = { pick_query: buildPickQueryItem, row_count: buildRowCountItem, spot_bug: buildSpotBugItem };

/**
 * Build one loop. ctx: { bank, datasets, order, solved, concepts (Warm-Up
 * questions), runQueryFor(dataset) → runQuery, seed, excludeDatasets,
 * mockSolutions, attempts (max challenges tried per item) }.
 * Returns { seed, items } with up to PHONE_LOOP_SIZE items; a kind that cannot
 * be built from the pool falls back to row_count, which almost always can.
 */
export function buildPhoneLoop(ctx = {}) {
  const seed = (Number(ctx.seed) >>> 0) || 1;
  const rng = seededRandom(seed);
  const pool = shuffle(loopPool(ctx), rng);
  const concepts = shuffle((ctx.concepts || []).filter(q => q && q.concept === true), rng);
  const attempts = ctx.attempts || 12;
  const used = new Set();
  const items = [];
  const tryKind = (kind) => {
    if (kind === 'concept') {
      const q = concepts.find(c => !used.has(`q:${c.id}`));
      const item = q && buildConceptItem(q);
      if (item) used.add(`q:${q.id}`);
      return item;
    }
    let tried = 0;
    for (const c of pool) {
      if (used.has(c.id)) continue;
      if (tried++ >= attempts) break;
      let runQuery;
      try { runQuery = ctx.runQueryFor(c.dataset); } catch { runQuery = null; }
      if (!runQuery) continue;
      const item = BUILDERS[kind](c, runQuery, rng);
      if (item) { used.add(c.id); return item; }
    }
    return null;
  };
  for (const kind of PHONE_LOOP_PLAN) {
    const item = tryKind(kind) || (kind !== 'row_count' ? tryKind('row_count') : null);
    if (item) items.push(item);
  }
  return { seed, items: items.slice(0, PHONE_LOOP_SIZE) };
}

// ── The loop's state ────────────────────────────────────────────────────────
// { seed, items, at, answers: [{ idx, correct } | null], done }

export function startLoop(loop) {
  const items = (loop && loop.items) || [];
  return { seed: loop && loop.seed, items, at: 0, answers: items.map(() => null), done: items.length === 0 };
}

/** Record a tap on the current item; a second tap on the same item is ignored. */
export function answerLoop(state, idx) {
  if (!state || state.done) return state;
  const item = state.items[state.at];
  if (!item || state.answers[state.at] || !Number.isInteger(idx) || idx < 0 || idx >= item.options.length) return state;
  const answers = state.answers.slice();
  answers[state.at] = { idx, correct: idx === item.correct };
  return { ...state, answers };
}

/** Move on once the current item is answered. */
export function nextLoop(state) {
  if (!state || state.done || !state.answers[state.at]) return state;
  const at = state.at + 1;
  return { ...state, at: Math.min(at, state.items.length), done: at >= state.items.length };
}

export function loopScore(state) {
  const answers = (state && state.answers) || [];
  return { score: answers.filter(a => a && a.correct).length, total: answers.length };
}

/**
 * The weakest canonical skill the loop touched: the lowest share right, then
 * the most misses, then the first met. Null when no item carried a skill.
 */
export function loopWeakestSkill(state) {
  const by = new Map();
  (state && state.items || []).forEach((item, i) => {
    const a = state.answers[i];
    if (!item.skill || !a) return;
    const s = by.get(item.skill) || { skill: item.skill, right: 0, total: 0, first: i };
    s.total++;
    if (a.correct) s.right++;
    by.set(item.skill, s);
  });
  const list = [...by.values()];
  if (!list.length) return null;
  list.sort((a, b) => (a.right / a.total) - (b.right / b.total) || (b.total - b.right) - (a.total - a.right) || a.first - b.first);
  const { skill, right, total } = list[0];
  return { skill, right, total };
}

/**
 * What the end screen says under the score:
 *   { kind: 'weakest', skill, right, total } — a skill with a miss;
 *   { kind: 'unskilled_misses', misses, concept } — the only misses were on
 *     items with no canonical skill (a concept question on performance):
 *     never "No misses" over a miss (review of #647);
 *   { kind: 'all_right' } — every answer right.
 */
export function loopSummary(state) {
  const weak = loopWeakestSkill(state);
  if (weak && weak.right < weak.total) return { kind: 'weakest', ...weak };
  const missed = ((state && state.items) || []).filter((_, i) => state.answers[i] && !state.answers[i].correct);
  if (missed.length) return { kind: 'unskilled_misses', misses: missed.length, concept: missed.every(it => it.kind === 'concept') };
  return { kind: 'all_right' };
}

// ── Where the end screen sends the person ───────────────────────────────────
// Every challenge item shows the challenge's reference solution (as an
// option, as the query to count, or line by line). So "Continue on your
// laptop" and "Try one here" never point at a challenge whose solution the
// person has seen (orchestrator, review of #647): not one used in this loop,
// and not one any earlier loop in this browser showed (a capped list in
// localStorage, PHONE_LOOP_SHOWN_KEY).

export const PHONE_LOOP_SHOWN_KEY = 'sqlquest_phone_loop_shown_v1';
export const PHONE_LOOP_SHOWN_CAP = 200;

/** The stored list (JSON array of ids), tolerant of anything else. */
export function readShownIds(raw) {
  let list;
  try { list = JSON.parse(raw || '[]'); } catch { list = []; }
  return Array.isArray(list) ? list.filter(Number.isInteger) : [];
}

/** prev + ids, each once, newest last, at most `cap` (the oldest drop off). */
export function mergeShownIds(prev = [], ids = [], cap = PHONE_LOOP_SHOWN_CAP) {
  const add = ids.filter(Number.isInteger);
  const out = prev.filter(id => Number.isInteger(id) && !add.includes(id)).concat([...new Set(add)]);
  return out.slice(Math.max(0, out.length - cap));
}

export const loopChallengeIds = state => ((state && state.items) || []).filter(i => i.challengeId).map(i => i.challengeId);

/**
 * The next challenge to send the person to: unsolved, not excluded (this
 * loop's challenges + every id a loop has shown), openable (Hard only with
 * `allowHard`), in curriculum order — first on `skill` (the weakest skill
 * the loop touched), else the curriculum's next. { id, via } or null.
 */
export function pickLoopTarget({ bank = [], order = new Map(), solved = new Set(), skill = null, exclude = [], allowHard = false } = {}) {
  const ex = new Set(exclude);
  const has = id => (solved && typeof solved.has === 'function' ? solved.has(id) : false);
  const open = c => c && Number.isInteger(c.id) && !has(c.id) && !ex.has(c.id) && (allowHard || c.difficulty !== 'Hard');
  const onSkill = skill ? pickNextChallengeWith(order, bank, c => open(c) && challengeMatchesSkill(c, skill)) : null;
  if (onSkill) return { id: onSkill.id, via: 'weakest_skill' };
  const next = pickNextChallengeWith(order, bank, open);
  return next ? { id: next.id, via: 'curriculum' } : null;
}

// ── Event payloads (never the query text, never an answer's text) ───────────

export const startedPayload = (state, via) => ({
  via: via || 'card',
  items: state.items.length,
  kinds: state.items.map(i => i.kind).join(','),
  challengeIds: state.items.filter(i => i.challengeId).map(i => i.challengeId).join(','),
});

export function answeredPayload(state, idx) {
  const item = state.items[state.at];
  const correct = idx === item.correct;
  const picked = item.options[idx] || {};
  return {
    kind: item.kind,
    correct,
    position: state.at + 1,
    challengeId: item.challengeId || null,
    qid: item.qid || null,
    skill: item.skill || null,
    variantKind: !correct ? (picked.variantKind || item.variantKind || null) : null,
  };
}

export function finishedPayload(state, { shownIds = 0 } = {}) {
  const { score, total } = loopScore(state);
  const weak = loopWeakestSkill(state);
  const target = state.target || null;
  return { score, total, weakestSkill: weak ? weak.skill : null, shownIds, targetId: target ? target.id : null, targetVia: target ? target.via : null };
}

export const ctaPayload = (choice, state, extra = {}) => ({
  choice: PHONE_LOOP_CTA_CHOICES.includes(choice) ? choice : 'close',
  score: loopScore(state).score,
  ...extra,
});
