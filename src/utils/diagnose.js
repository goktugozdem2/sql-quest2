// Wrong-answer diagnostics.
//
// When a student submits a query that fails the grader, the existing UX just
// says "wrong, try again." A real SQL tutor looks at WHAT came back, compares
// it to what was expected, and explains the specific gap in plain English:
// - "You returned 12 rows but the expected output has 4. Your query is likely
//   missing a GROUP BY."
// - "Column order is different. Your SELECT lists 'name' before 'department'
//   but the expected output has them in the other order."
// - "Values match but the sort is different. Add ORDER BY to fix."
//
// This utility is a pure function: (userResult, expectedResult) -> diagnosis.
// No React, no DOM. Testable in isolation. Returns a structured diagnosis
// the UI can render however it wants.

/**
 * Produce a structured diagnosis comparing the user's query output to the
 * expected output. Returns null when the two match exactly (success).
 *
 * Result shapes:
 *   user     : { columns: string[], rows: Array<Array<any>> }
 *   expected : { columns: string[], rows: Array<Array<any>> }
 *
 * Diagnosis shape:
 *   {
 *     kind:     'column_count' | 'column_name' | 'row_count' | 'sort_order'
 *             | 'null_mismatch' | 'cell_values' | 'window_rank' | 'empty_result'
 *             | 'runtime_error' | 'identical',
 *     headline: string,            // one-line summary for the UI header
 *     details:  string,            // one-paragraph explanation
 *     hints:    string[],          // 1-3 concrete actionable nudges
 *     preview:  { userSample, expectedSample }  // optional row-level comparison
 *   }
 */
export function diagnoseResult(user, expected, userError = null, ctx = {}) {
  // 1. Runtime error — query didn't execute at all
  if (userError) {
    return {
      kind: 'runtime_error',
      headline: 'Your query threw a SQL error',
      details: `The database couldn't run your query. Error: ${String(userError).slice(0, 200)}`,
      hints: sqlErrorHints(userError, ctx && ctx.query, { functionHints: !!(ctx && ctx.functionHints) }),
    };
  }

  // 2. Both empty — user returned nothing, expected also empty (rare but possible)
  if ((!user || !user.rows || user.rows.length === 0) &&
      (!expected || !expected.rows || expected.rows.length === 0)) {
    return {
      kind: 'empty_result',
      headline: 'Your query returned no rows',
      details: 'Both your query and the solution produce zero rows. If the challenge expects data, your FROM table or WHERE clause is probably filtering everything out.',
      hints: [
        'Check that your table name matches the schema exactly (case-sensitive in some setups).',
        'Remove your WHERE clause temporarily to see if the table has any data.',
        'Look at the Expected Output preview to see how many rows you should return.',
      ],
    };
  }

  // 3. User returned nothing but expected has rows — total miss
  if (!user || !user.rows || user.rows.length === 0) {
    return {
      kind: 'empty_result',
      headline: 'Your query returned no rows',
      details: `Expected ${expected.rows.length} row${expected.rows.length === 1 ? '' : 's'} but your query returned none. Your WHERE clause or JOIN is filtering out everything.`,
      hints: [
        'Remove your WHERE clause and re-run. If you suddenly get rows, your filter is too strict.',
        'If you used JOIN, try LEFT JOIN to see what matches vs misses.',
        'Check column names — a typo in a WHERE clause silently matches nothing.',
      ],
    };
  }

  // 4. Column count mismatch
  if (user.columns.length !== expected.columns.length) {
    return {
      kind: 'column_count',
      headline: `Wrong number of columns — expected ${expected.columns.length}, got ${user.columns.length}`,
      details: `The grader compares column-by-column. Your SELECT returned ${user.columns.length} column${user.columns.length === 1 ? '' : 's'} but the expected output has ${expected.columns.length}. Re-read the challenge description — it usually lists every column you need.`,
      hints: [
        columnFixLine(user.columns, expected.columns),
        `Expected columns (in order): ${expected.columns.join(', ')}`,
        `Your columns: ${user.columns.join(', ')}`,
        user.columns.length < expected.columns.length
          ? 'You\'re missing columns. Add them to your SELECT.'
          : 'You have extra columns. Remove the ones not asked for.',
      ],
    };
  }

  // 5. Column names differ (same count, different names OR different order)
  const namesMatch = user.columns.every((c, i) => c === expected.columns[i]);
  if (!namesMatch) {
    const diffs = [];
    for (let i = 0; i < user.columns.length; i++) {
      if (user.columns[i] !== expected.columns[i]) {
        diffs.push(`position ${i + 1}: expected "${expected.columns[i]}", got "${user.columns[i]}"`);
      }
    }
    return {
      kind: 'column_name',
      headline: 'Column names or order don\'t match',
      details: `You have the right number of columns, but the names or positions are different. The grader matches exactly — alias with AS to rename, or reorder your SELECT to match.`,
      hints: [
        columnFixLine(user.columns, expected.columns),
        `Expected order: ${expected.columns.join(', ')}`,
        `Your order: ${user.columns.join(', ')}`,
        diffs.length <= 3
          ? `Differences: ${diffs.slice(0, 3).join(' · ')}`
          : `${diffs.length} columns differ — check your SELECT order and aliases.`,
      ],
    };
  }

  // 6. Row count mismatch
  if (user.rows.length !== expected.rows.length) {
    const extra = user.rows.length > expected.rows.length;
    // Compute extra/missing rows by exact-row multiset diff.
    // 'Extra' = rows present in user but not in expected (or in excess of multiplicity).
    // 'Missing' = rows present in expected but not in user.
    const { extraRows, missingRows } = diffRowsAsMultisets(user.rows, expected.rows);
    const preview = (extraRows.length > 0 || missingRows.length > 0) ? {
      extraRows: extraRows.slice(0, 5),   // cap at 5 for UI density
      extraTotal: extraRows.length,
      missingRows: missingRows.slice(0, 5),
      missingTotal: missingRows.length,
      columns: user.columns,
    } : null;
    return {
      kind: 'row_count',
      headline: `Wrong number of rows — expected ${expected.rows.length}, got ${user.rows.length}`,
      details: extra
        ? `You returned ${user.rows.length - expected.rows.length} extra row${user.rows.length - expected.rows.length === 1 ? '' : 's'}. Likely missing a GROUP BY, WHERE, HAVING, or DISTINCT.`
        : `You're missing ${expected.rows.length - user.rows.length} row${expected.rows.length - user.rows.length === 1 ? '' : 's'}. Likely a WHERE clause that's filtering out too many rows, or a JOIN losing matches.`,
      hints: extra
        ? [
            'If the challenge says "per category", you need GROUP BY category.',
            'If you expect unique values, try SELECT DISTINCT or add a HAVING filter.',
            'Check for implicit cross-joins — forgetting an ON clause in JOIN multiplies rows.',
          ]
        : [
            'If you used INNER JOIN, try LEFT JOIN — you may be filtering out rows with NULL matches.',
            'Check your WHERE conditions — an AND chain can eliminate more rows than intended.',
            'NULL values: WHERE column = NULL is always false. Use IS NULL.',
          ],
      preview,
    };
  }

  // At this point: same columns in same order, same row count.
  // Now check if the VALUES match.

  // 6b. Window functions first (founder QA 2026-09-19, item 3). A DENSE_RANK
  // mistake used to fall through to the generic value branch and come back
  // with AVG/NULL, COUNT(*), ROUND and CASE advice. When the challenge is
  // tagged window (or the query or solution ranks), read the ranking column
  // itself: gaps vs no gaps, ties vs none, resets per group, direction.
  if (isWindowContext(ctx)) {
    const w = diagnoseWindow(user, expected, ctx);
    if (w) return w;
  }

  // 7. Sort order issue — same rows, different order
  const userValues = JSON.stringify(user.rows);
  const expectedValues = JSON.stringify(expected.rows);
  if (userValues !== expectedValues) {
    // Check if the multisets are equal (same rows, different order)
    const userSorted = JSON.stringify([...user.rows].sort());
    const expectedSorted = JSON.stringify([...expected.rows].sort());

    if (userSorted === expectedSorted) {
      // Compute position-shift diffs: for each row in user, where would it
      // need to go to land in the expected position? Cap to first 5 mismatched
      // rows for UI density. Stable across duplicate rows (uses first-match).
      const positionDiffs = computePositionDiffs(user.rows, expected.rows).slice(0, 5);
      return {
        kind: 'sort_order',
        headline: 'All your rows are correct — just sorted differently',
        details: 'The values match exactly, but the order differs. The grader is strict about order. Add or fix your ORDER BY to match the challenge\'s required sort.',
        hints: [
          'Re-read the challenge description — it usually says "Sort by X descending" or similar.',
          'If sorting by a computed column (COUNT, SUM, etc.), reference it in ORDER BY.',
          'Watch for tie-breakers: "Sort by total DESC, then name ASC" means two ORDER BY clauses.',
        ],
        preview: positionDiffs.length > 0 ? {
          positionDiffs,
          columns: user.columns,
        } : null,
      };
    }

    // 7b. Row set — same count, same columns, but not these rows (2026-09-12,
    // the founder's P1 "row-set comparison": extra, missing, order and value
    // differences reported SEPARATELY). Before this, a WHERE that kept the
    // right number of the wrong rows was reported as "rows have wrong
    // values" — a value problem, when the problem was which rows. The rule:
    // when at least half of the differing positions differ in EVERY column,
    // the rows are different rows, not the same rows with wrong cells.
    {
      const positional = findAllDifferingRows(user.rows, expected.rows);
      const wholeRow = positional.filter(d => d.diffCols.every(Boolean)).length;
      // Second signal (2026-09-30, found on the flip-day walk of challenge
      // 93): `WHERE survived = 0` for `= 1` returns twenty OTHER passengers,
      // but sex and class repeat across people, so few rows differ in every
      // column and the filter mistake was reported as "wrong values" with an
      // AVG() hint. A row is a different entity when its value in the most
      // distinctive text column (the name, the id-like label) does not occur
      // in the expected result at all.
      const { extraRows, missingRows } = positional.length > 0 && user.columns.length > 1
        ? diffRowsAsMultisets(user.rows, expected.rows)
        : { extraRows: [], missingRows: [] };
      const idCol = identityColumn(expected.rows, user.columns.length);
      let foreign = 0;
      if (idCol !== -1 && extraRows.length > 0) {
        const known = new Set(expected.rows.map(r => r[idCol]));
        foreign = extraRows.filter(e => !known.has(e.row[idCol])).length;
      }
      const differentEntities = extraRows.length > 0 && foreign * 2 >= extraRows.length;
      if (positional.length > 0 && user.columns.length > 1 && (wholeRow * 2 >= positional.length || differentEntities)) {
        if (extraRows.length > 0 && missingRows.length > 0) {
          return {
            kind: 'row_set',
            headline: `Right number of rows, but ${extraRows.length === 1 ? 'one of them is' : `${extraRows.length} of them are`} the wrong rows`,
            details: `${extraRows.length} row${extraRows.length === 1 ? '' : 's'} you returned should not be there, and ${missingRows.length} row${missingRows.length === 1 ? ' that' : 's that'} should be ${missingRows.length === 1 ? 'is' : 'are'} missing. The count matched by coincidence — check which rows your WHERE / JOIN keeps and which it drops.`,
            hints: [
              'Compare one extra row with one missing row: what condition separates them? That is the clause to fix.',
              'If you used INNER JOIN, a LEFT JOIN may keep the rows you are missing; if you used LEFT JOIN, the extra rows may be the unmatched ones.',
              'Re-read the filter in the question — "active", "last month", "at least" — and check each condition against the extra rows.',
            ],
            preview: {
              extraRows: extraRows.slice(0, 5),
              extraTotal: extraRows.length,
              missingRows: missingRows.slice(0, 5),
              missingTotal: missingRows.length,
              columns: user.columns,
            },
          };
        }
      }
    }

    // 8. NULL mismatch — user has NULL where expected has a value (or vice versa)
    let nullMismatchCount = 0;
    let nonNullMismatchCount = 0;
    const maxCheck = Math.min(user.rows.length, expected.rows.length);
    for (let i = 0; i < maxCheck; i++) {
      for (let j = 0; j < user.columns.length; j++) {
        const uv = user.rows[i][j];
        const ev = expected.rows[i][j];
        const uNull = (uv === null || uv === undefined);
        const eNull = (ev === null || ev === undefined);
        if (uNull !== eNull) nullMismatchCount++;
        else if (!uNull && uv !== ev) nonNullMismatchCount++;
      }
    }

    if (nullMismatchCount > 0 && nullMismatchCount >= nonNullMismatchCount) {
      return {
        kind: 'null_mismatch',
        headline: 'Your NULL handling is off',
        details: `${nullMismatchCount} cell${nullMismatchCount === 1 ? '' : 's'} differ because of NULL handling. You're returning NULL where a value is expected, or vice versa.`,
        hints: [
          'SUM() and AVG() skip NULLs — use COALESCE(column, 0) to treat NULL as 0.',
          'COUNT(column) skips NULLs; COUNT(*) does not.',
          'If you need to include NULL groups in GROUP BY output, they should appear naturally. If missing, a WHERE clause probably excluded them.',
        ],
      };
    }

    // 9. Cell values wrong — same shape, same columns, same row count, same sort, values differ.
    // Build full per-row diff with column-level flags, then keep backward-
    // compat fields (rowIndex/userRow/expectedRow) pointing at the first.
    const allDiffs = findAllDifferingRows(user.rows, expected.rows);
    const cappedDiffs = allDiffs.slice(0, 5);   // UI shows up to 5
    const firstDiffRow = allDiffs.length > 0 ? allDiffs[0].rowIndex : -1;
    const preview = firstDiffRow !== -1 ? {
      // Back-compat: callers/tests still reference these top-level fields.
      rowIndex: firstDiffRow,
      userRow: user.rows[firstDiffRow],
      expectedRow: expected.rows[firstDiffRow],
      columns: user.columns,
      // V1 enhancement: every differing row + which columns differ on each.
      rowDiffs: cappedDiffs,
      totalDiffRows: allDiffs.length,
    } : null;

    const headline = allDiffs.length === 1
      ? 'Right shape, but 1 row has wrong values'
      : `Right shape, but ${allDiffs.length} rows have wrong values`;

    // Smart pattern detection — added May 2026 after Elena hit the
    // SQLite integer-division trap on Challenge #214 and reported it as
    // "the rounds are wrong." When the majority of mismatched cells show
    // user=floor(expected), it's almost certainly that pattern.
    const baseHints = [
      'If averaging, AVG() skips NULLs — use SUM()/COUNT(*) if you want NULLs as 0.',
      'If counting, COUNT(column) skips NULLs but COUNT(*) counts all rows.',
      'ROUND precision matters: ROUND(x, 1) vs ROUND(x, 2) gives different values.',
      'Check your CASE WHEN branches — did you cover all the conditions in the challenge?',
    ];
    const integerDivPattern = detectIntegerDivisionPattern(allDiffs);
    const windowCtx = isWindowContext(ctx);
    const hints = windowCtx && !integerDivPattern
      ? WINDOW_HINTS
      : integerDivPattern
      ? [
          '⚠️ Looks like SQLite integer division. Your values appear to be floor()-ed versions of the expected values — fractional parts dropped. In SQLite, `X / Y` returns an integer when BOTH operands are integers. Fix: add `.0` to one side. Example: `SUM(amount) / 1000000.0` (not `/ 1000000`).',
          'Same trap with `100` for percentages: write `100.0 * SUM(x) / COUNT(*)` so the multiplication produces a float before division.',
          ...baseHints,
        ]
      : baseHints;

    return {
      kind: 'cell_values',
      window: windowCtx || undefined,
      headline,
      details: integerDivPattern
        ? 'Your columns, row count, and order all match — but the values look like SQLite did integer division. Read the first hint below.'
        : 'Your columns, row count, and order all match — but the actual values differ. Each differing row is shown below with the wrong cells highlighted. Usually this is a calculation issue, a missing CASE branch, or a wrong aggregation.',
      hints,
      preview,
    };
  }

  // 10. Identical — shouldn't happen in the wrong path, but handle gracefully
  return {
    kind: 'identical',
    headline: 'Your output matches the expected result',
    details: 'If this is showing after a failed submit, something unusual happened — try submitting again.',
    hints: [],
  };
}

/**
 * Find the index of the first row where user[i] differs from expected[i].
 * Returns -1 if all rows match up to the min length.
 */
function findFirstDifferingRow(userRows, expectedRows) {
  const minLen = Math.min(userRows.length, expectedRows.length);
  for (let i = 0; i < minLen; i++) {
    if (JSON.stringify(userRows[i]) !== JSON.stringify(expectedRows[i])) {
      return i;
    }
  }
  return -1;
}

/**
 * Find every row index where userRows[i] differs from expectedRows[i],
 * with per-column boolean flags marking which cells are wrong.
 *
 * Returns: Array<{ rowIndex, userRow, expectedRow, diffCols }>
 *   diffCols[j] = true when userRow[j] differs from expectedRow[j]
 *
 * Used by the V1 wrong-answer diff visualization (Elena's "I have the
 * output but can't find the mistake" feedback, May 2026).
 */
// The column that names the row: among the text columns of the expected
// result, the one with the most distinct values. -1 when there is none (an
// all-numeric result has no identity to compare) or when it barely varies.
function identityColumn(rows, width) {
  let best = -1, bestDistinct = 0;
  for (let j = 0; j < width; j++) {
    const vals = rows.map(r => r[j]).filter(v => v !== null && v !== undefined);
    if (vals.length === 0) continue;
    const texty = vals.filter(v => typeof v === 'string' && v.trim() !== '' && Number.isNaN(Number(v))).length;
    if (texty * 2 < vals.length) continue;
    const distinct = new Set(vals).size;
    if (distinct > bestDistinct) { best = j; bestDistinct = distinct; }
  }
  return bestDistinct >= Math.max(2, Math.ceil(rows.length / 2)) ? best : -1;
}

function findAllDifferingRows(userRows, expectedRows) {
  const out = [];
  const minLen = Math.min(userRows.length, expectedRows.length);
  for (let i = 0; i < minLen; i++) {
    if (JSON.stringify(userRows[i]) !== JSON.stringify(expectedRows[i])) {
      const userRow = userRows[i];
      const expectedRow = expectedRows[i];
      const diffCols = userRow.map((_, j) =>
        JSON.stringify(userRow[j]) !== JSON.stringify(expectedRow[j])
      );
      out.push({ rowIndex: i, userRow, expectedRow, diffCols });
    }
  }
  return out;
}

/**
 * Heuristic: the majority of mismatched cells follow user = floor(expected),
 * meaning the user's query did integer division and dropped the fractional
 * part. Common cause: writing `1000000` instead of `1000000.0`, or `100`
 * instead of `100.0` in a percentage formula.
 *
 * Returns true when at least 50% of numeric mismatches match the pattern
 * AND there's at least one mismatch. Conservative — false positives here
 * would distract from the real cause, so we require strong signal.
 *
 * Added May 2026 after Elena hit this on Challenge #214 ("Trust and
 * Savings Banks"); she perceived it as "the rounds are wrong" but the
 * grader was correct — her query had `/ 1000000` (integer).
 */
function detectIntegerDivisionPattern(rowDiffs) {
  if (!rowDiffs || rowDiffs.length === 0) return false;
  let hits = 0;
  let numericMismatches = 0;
  for (const diff of rowDiffs) {
    diff.diffCols.forEach((isWrong, ci) => {
      if (!isWrong) return;
      const u = diff.userRow[ci];
      const e = diff.expectedRow[ci];
      if (typeof u !== 'number' || typeof e !== 'number') return;
      numericMismatches++;
      // user = floor(expected) AND expected has fractional part
      if (Number.isInteger(u) && !Number.isInteger(e) && u === Math.floor(e)) {
        hits++;
      }
    });
  }
  return numericMismatches >= 1 && hits / numericMismatches >= 0.5;
}

/**
 * Compute extra/missing rows when row count differs. Operates on the
 * row arrays as multisets — same row appearing twice in user but once in
 * expected counts as one 'extra'.
 *
 * Returns: { extraRows: Array<{rowIndex, row}>, missingRows: Array<{rowIndex, row}> }
 *   extraRows have user-side rowIndex; missingRows have expected-side rowIndex.
 */
function diffRowsAsMultisets(userRows, expectedRows) {
  // Count expected rows by their JSON serialization.
  const expectedCounts = new Map();
  expectedRows.forEach((row, i) => {
    const key = JSON.stringify(row);
    if (!expectedCounts.has(key)) expectedCounts.set(key, { count: 0, firstIndex: i });
    expectedCounts.get(key).count++;
  });

  // Walk user rows. If we 'used up' an expected count, the row is matched.
  // Otherwise it's extra.
  const extraRows = [];
  const userMatched = new Array(userRows.length).fill(false);
  const expectedConsumed = new Map();   // key -> consumed count
  userRows.forEach((row, i) => {
    const key = JSON.stringify(row);
    const slot = expectedCounts.get(key);
    const consumed = expectedConsumed.get(key) || 0;
    if (slot && consumed < slot.count) {
      expectedConsumed.set(key, consumed + 1);
      userMatched[i] = true;
    } else {
      extraRows.push({ rowIndex: i, row });
    }
  });

  // Walk expected rows; any expected row not consumed is missing.
  const missingRows = [];
  const expectedRemaining = new Map();
  expectedCounts.forEach((slot, key) => {
    const consumed = expectedConsumed.get(key) || 0;
    expectedRemaining.set(key, slot.count - consumed);
  });
  expectedRows.forEach((row, i) => {
    const key = JSON.stringify(row);
    const remaining = expectedRemaining.get(key) || 0;
    if (remaining > 0) {
      missingRows.push({ rowIndex: i, row });
      expectedRemaining.set(key, remaining - 1);
    }
  });

  return { extraRows, missingRows };
}

/**
 * For sort_order diagnoses (same multisets, different order): for each
 * mismatched user row, find what expected position it should be at.
 *
 * Returns: Array<{ userRowIndex, expectedRowIndex, row }>
 *   ordered by userRowIndex; only includes positions where user[i] != expected[i].
 *   Stable across duplicate rows (uses first unmatched expected slot).
 */
function computePositionDiffs(userRows, expectedRows) {
  const out = [];
  // Track which expected indices are already 'claimed' by an earlier match.
  const expectedClaimed = new Array(expectedRows.length).fill(false);
  for (let i = 0; i < userRows.length; i++) {
    const userKey = JSON.stringify(userRows[i]);
    if (i < expectedRows.length && userKey === JSON.stringify(expectedRows[i])) {
      // Already in correct position — skip.
      expectedClaimed[i] = true;
      continue;
    }
    // Find first unclaimed expected slot with same row content.
    let target = -1;
    for (let j = 0; j < expectedRows.length; j++) {
      if (!expectedClaimed[j] && JSON.stringify(expectedRows[j]) === userKey) {
        target = j;
        break;
      }
    }
    if (target !== -1) {
      expectedClaimed[target] = true;
      out.push({ userRowIndex: i, expectedRowIndex: target, row: userRows[i] });
    }
  }
  return out;
}

/**
 * One line that fixes a column mismatch (2026-11-22). `column_set` was the
 * slowest wrong-submit kind to recover — 69.7% solved within the hour
 * (132 person-challenges, 09-30 → 11-21) — and the student was shown both
 * full header lists to diff by eye. This names the difference: the column to
 * add, the one to drop, the expression to name with AS, the case that does
 * not match, or the order to use. The grader compares names exactly.
 */
const looksLikeExpression = c => /[()*+\-/|<>=]|\s/.test(c);
export function columnFixLine(userCols, expectedCols) {
  const user = (userCols || []).map(String);
  const exp = (expectedCols || []).map(String);
  if (!exp.length) return null;
  const has = (list, c) => list.includes(c);
  const missing = exp.filter(c => !has(user, c));
  const extra = user.filter(c => !has(exp, c));
  if (!missing.length && !extra.length) {
    return user.join(',') === exp.join(',') ? null : `Right columns, wrong order — SELECT them as: ${exp.join(', ')}.`;
  }
  // One for one: the same column under another name, or an unnamed expression.
  if (missing.length === 1 && extra.length === 1) {
    const [want] = missing, [got] = extra;
    const moved = user.indexOf(got) !== exp.indexOf(want) ? ` — and keep the order: ${exp.join(', ')}` : '';
    if (got.toLowerCase() === want.toLowerCase()) return `Names are matched exactly: rename ${got} to ${want} (… AS ${want})${moved}.`;
    if (looksLikeExpression(got)) return `Name the expression: ${got} AS ${want}${moved}.`;
    return `Rename ${got} to ${want}: ${got} AS ${want}${moved}.`;
  }
  const caseOnly = missing.length === extra.length && missing.every(m => extra.some(e => e.toLowerCase() === m.toLowerCase()));
  if (caseOnly) return `Names are matched exactly, case included: use ${missing.join(', ')}.`;
  const parts = [];
  if (missing.length) parts.push(`add ${missing.join(', ')}`);
  if (extra.length) parts.push(`${missing.length ? 'drop' : 'remove'} ${extra.join(', ')}`);
  const line = parts.join('; ');
  const tail = extra.length > 2 && !missing.length ? ' — SELECT * brings every column; list only the ones asked for.' : '.';
  return line.charAt(0).toUpperCase() + line.slice(1) + tail;
}

/**
 * The one specific line for a syntax error (2026-11-22). Syntax errors are
 * the most common wrong submit (341 person-challenges from 09-30 to 11-21)
 * and the slowest to recover (75% solved within the hour, against 83–95% for
 * every result-shape kind), and every one got the same two generic lines.
 * SQLite only says `near "X": syntax error`; the query says why. Rules, each
 * checked against the query, most specific first; null when none applies,
 * and the generic lines stand. tests/diagnose-syntax.test.js runs every rule
 * on the error real SQLite gives for it.
 */
const CLAUSES = ['where', 'group by', 'having', 'order by', 'limit'];
function clausePos(q, clause) {
  const m = new RegExp(`\\b${clause.replace(' ', '\\s+')}\\b`).exec(q);
  return m ? m.index : -1;
}
export function syntaxNearHint(error, query) {
  const msg = String(error || '');
  const raw = String(query || '');
  const lower = msg.toLowerCase();
  const isSyntax = /syntax error|incomplete input|unrecognized token/.test(lower);
  // The Turkish keyboard: LIMIT typed with İ, distinct with ı. SQLite reads
  // LİMİT as a column name. Seen in production as `no such column: LİMİT`.
  if (/[İı]/.test(raw) && (isSyntax || /no such column|no such table/.test(lower))) {
    return 'Your keyboard typed the Turkish İ or ı — SQL keywords need the plain I: LIMIT, WHERE, DISTINCT.';
  }
  if (!isSyntax) return null;
  // An unclosed string: SQLite reports the rest of the line as one token.
  if (/unrecognized token: "'/.test(lower)) return "A string's closing quote is missing — strings go in single quotes: 'text'.";
  const q = raw.replace(/--.*$/gm, ' ').replace(/'(?:[^']|'')*'/g, "''").replace(/\s+/g, ' ').trim().toLowerCase();
  const near = (/near "([^"]*)"/i.exec(msg) || [])[1];
  const tok = near ? near.toLowerCase() : null;

  const top = /\bselect\s+(distinct\s+)?top\s+(\d+)/.exec(q);
  if (top) return `SQLite has no TOP — remove it and end the query with LIMIT ${top[2]}.`;
  const comma = /,\s*(from|where|group by|order by|having|limit)\b/.exec(q);
  if (comma) return `Remove the comma right before ${comma[1].toUpperCase()} — the last item in a list takes no comma.`;
  if (/,\s*,/.test(q)) return 'Two commas in a row — delete one.';
  const opens = (q.match(/\(/g) || []).length, closes = (q.match(/\)/g) || []).length;
  if (opens > closes) return "A '(' is never closed — add the matching ')'.";
  if (closes > opens) return "There is a ')' with no '(' before it.";
  if (/incomplete input/.test(lower)) {
    if (((raw.match(/'/g) || []).length % 2) === 1) return "A string's closing quote is missing.";
    return 'The query stops in the middle — finish the last condition (for example WHERE price > 10).';
  }
  if (/\bin\s+select\b/.test(q)) return 'A subquery needs parentheses: IN (SELECT …).';
  const bareFrom = /\bfrom\s+(where|group|order|having|limit)\b/.exec(q);
  if (bareFrom) return `FROM needs a table name before ${bareFrom[1].toUpperCase()}.`;
  if (/\border\s+(?!by\b)\w/.test(q)) return 'ORDER needs BY: ORDER BY column.';
  if (/\bgroup\s+(?!by\b)\w/.test(q)) return 'GROUP needs BY: GROUP BY column.';
  if (/\blimit\s+(\d+\s+)?(desc|asc)\b/.test(q)) return 'DESC / ASC belong to ORDER BY: ORDER BY column DESC LIMIT n.';
  // Clause order: WHERE → GROUP BY → HAVING → ORDER BY → LIMIT, read on the
  // outer query only — a subquery's own ORDER BY is not out of place.
  let outer = q;
  for (let k = 0; k < 10 && /\([^()]*\)/.test(outer); k++) outer = outer.replace(/\([^()]*\)/g, ' ');
  const pos = CLAUSES.map(c => clausePos(outer, c));
  for (let i = 0; i < CLAUSES.length; i++) {
    for (let j = i + 1; j < CLAUSES.length; j++) {
      if (pos[i] >= 0 && pos[j] >= 0 && pos[i] > pos[j]) {
        const a = CLAUSES[i].toUpperCase(), b = CLAUSES[j].toUpperCase();
        if (a === 'WHERE' && b === 'GROUP BY') return 'WHERE goes before GROUP BY — to filter groups, use HAVING after GROUP BY.';
        return `${a} goes before ${b} — the order is WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.`;
      }
    }
  }
  // `select a b c from t`: an item of the SELECT list with three bare names
  // and no AS — a missing comma. Read on the outer SELECT list only.
  const selList = (/^select\s+(?:distinct\s+)?(.*?)\s+from\b/.exec(outer) || [])[1];
  if (tok && selList && selList.split(',').some(item => {
    const words = item.trim().split(/\s+/);
    return words.length >= 3 && !words.includes('as') && words.every(w => /^[a-z_][\w.]*$/.test(w)) && words.includes(tok);
  })) {
    return 'Two names in a row in SELECT — put a comma between columns (and AS before an alias).';
  }
  return null;
}

// ── A function SQLite does not have (A3, 2026-11-30) ──
// "no such function: YEAR" fell through to "Read the error carefully", which
// names nothing a person can type. These are the names people actually wrote
// (challenge_errored, 120 days to 2026-11-30): YEAR alone was 9 people, and
// people who hit a date function from another engine solved that challenge
// within 30 minutes 7 times in 18, against 763 in 1,061 for every other run
// error. One person on 11-30 opened the dialect notes twice, still wrote
// YEAR(), MONTH() and DATETRUNC(), and left the challenge after 12 run
// errors. Each entry is what works here.
const FOREIGN_FUNCTIONS = {
  year: "strftime('%Y', col). It returns text ('2024'): compare it with '2024', or CAST(strftime('%Y', col) AS INTEGER)",
  month: "strftime('%m', col) for '01'–'12', or strftime('%Y-%m', col) to keep the year",
  day: "strftime('%d', col)",
  extract: "strftime: '%Y' for the year, '%m' for the month, '%d' for the day",
  datepart: "strftime: '%Y' for the year, '%m' for the month, '%d' for the day",
  date_part: "strftime: '%Y' for the year, '%m' for the month, '%d' for the day",
  date_trunc: "strftime('%Y-%m-01', col) for the month, or strftime('%Y-01-01', col) for the year",
  datetrunc: "strftime('%Y-%m-01', col) for the month, or strftime('%Y-01-01', col) for the year",
  datediff: "julianday(later) - julianday(earlier) for the days between two dates",
  date_diff: "julianday(later) - julianday(earlier) for the days between two dates",
  to_days: "julianday(col) for a day number",
  dateadd: "date(col, '+7 days') (or '-1 month', '+1 year')",
  date_add: "date(col, '+7 days') (or '-1 month', '+1 year')",
  date_sub: "date(col, '-7 days')",
  to_char: "strftime('%Y-%m', col)",
  date_format: "strftime('%Y-%m', col)",
  now: "datetime('now'), or date('now') for today",
  getdate: "datetime('now'), or date('now') for today",
  curdate: "date('now')",
  average: 'AVG(col)',
  len: 'LENGTH(col)',
  char_length: 'LENGTH(col)',
  nvl: 'COALESCE(col, 0)',
  concat: "a || ' ' || b",
  string_agg: "group_concat(col, ', ')",
  listagg: "group_concat(col, ', ')",
};
export function foreignFunctionHint(error) {
  const m = /no such function:\s*([A-Za-z_][A-Za-z0-9_]*)/i.exec(String(error || ''));
  if (!m) return null;
  const fix = FOREIGN_FUNCTIONS[m[1].toLowerCase()];
  if (!fix) return null;
  return `SQLite has no ${m[1].toUpperCase()}(). Here use ${fix}.`;
}

/**
 * Produce targeted hints for common SQL error messages. SQLite's error
 * text is obscure — translating to plain English saves students 10-30
 * minutes of Googling per error.
 */
function sqlErrorHints(error, query = '', opts = {}) {
  const msg = String(error).toLowerCase();
  const hints = [];
  // Behind `dialectFunctionHints` (dark): a function from another engine
  // gets its SQLite form as the first hint, so primaryHint shows it.
  const foreign = opts && opts.functionHints ? foreignFunctionHint(error) : null;
  if (foreign) hints.push(foreign);
  const specific = syntaxNearHint(error, query);
  if (specific) hints.push(specific);

  if (msg.includes('no such column')) {
    hints.push('A column name in your query doesn\'t exist. Check spelling and table aliases.');
    hints.push('If using JOINs, remember columns need table prefixes (e.g. t1.column1).');
  } else if (msg.includes('no such table')) {
    hints.push('A table name is wrong. Look at the schema panel for the exact table name.');
  } else if (msg.includes('syntax error') || msg.includes('near ')) {
    hints.push('SQL syntax error — usually a missing comma, unbalanced parenthesis, or misspelled keyword.');
    hints.push('Common culprits: missing FROM, forgotten quotes around strings, unclosed CASE WHEN.');
  } else if (msg.includes('ambiguous')) {
    hints.push('A column name exists in multiple tables. Qualify it with a table alias (e.g. t1.column1).');
  } else if (msg.includes('misuse of aggregate')) {
    hints.push('Aggregates like COUNT, SUM, AVG must appear in SELECT or HAVING, not in WHERE.');
    hints.push('If you need to filter on an aggregate, use HAVING after GROUP BY.');
  } else if (msg.includes('group by')) {
    hints.push('Every non-aggregated column in SELECT must also appear in GROUP BY.');
  } else {
    hints.push('Read the error carefully — it usually points at the offending keyword or column.');
  }

  return hints.slice(0, 3);
}


// ── Every window fix, not just the first (2026-09-19, founder QA round 4,
// item 2) ── A query can use DENSE_RANK where RANK is wanted AND leave out
// PARTITION BY department; the data shows one symptom, the second fix got
// lost in a generic bullet. Comparing the query's window with the reference
// solution's names each difference: the function, the PARTITION BY, the
// ORDER BY inside OVER() and its direction.
const WIN_FN = /\b(rank|dense_rank|row_number|ntile|lag|lead|sum|avg|count|min|max|first_value|last_value)\s*\(([^()]*)\)\s*over\s*\(([^()]*)\)/gi;
function parseWindows(sql) {
  const out = [];
  const q = String(sql || '').replace(/--.*$/gm, ' ').replace(/\s+/g, ' ');
  let m;
  WIN_FN.lastIndex = 0;
  while ((m = WIN_FN.exec(q)) !== null) {
    const spec = m[3].trim();
    const part = /partition\s+by\s+(.+?)(?=\s+order\s+by\b|\s+rows\b|\s+range\b|$)/i.exec(spec);
    const ord = /order\s+by\s+(.+?)(?=\s+rows\b|\s+range\b|$)/i.exec(spec);
    const normCols = (x) => (x || '').split(',').map(c => c.trim().replace(/^\w+\./, '').replace(/\s+(asc|desc)$/i, '').toLowerCase()).filter(Boolean);
    const firstDir = ord ? (/\bdesc\b/i.test(ord[1].split(',')[0]) ? 'DESC' : 'ASC') : null;
    out.push({
      fn: m[1].toUpperCase(),
      partition: part ? normCols(part[1]) : [],
      partitionRaw: part ? part[1].trim() : '',
      order: ord ? normCols(ord[1]) : [],
      orderRaw: ord ? ord[1].trim() : '',
      dir: firstDir,
    });
  }
  return out;
}
const RANKERS = ['RANK', 'DENSE_RANK', 'ROW_NUMBER', 'NTILE'];
export function windowQueryFixes(query, solution) {
  const mine = parseWindows(query);
  const ref = parseWindows(solution);
  if (mine.length === 0 || ref.length === 0) return [];
  // Pair the ranking window with the ranking window when both have one.
  const pick = (ws) => ws.find(w => RANKERS.includes(w.fn)) || ws[0];
  const a = pick(mine);
  const b = pick(ref);
  const fixes = [];
  if (a.fn !== b.fn && (RANKERS.includes(a.fn) === RANKERS.includes(b.fn))) {
    fixes.push({ kind: 'function', text: `use ${b.fn} instead of ${a.fn}` });
  }
  const pa = a.partition.join(','), pb = b.partition.join(',');
  if (pb && !pa) fixes.push({ kind: 'partition', text: `add PARTITION BY ${b.partitionRaw.replace(/^\w+\./, '')}` });
  else if (pa && !pb) fixes.push({ kind: 'partition', text: `remove PARTITION BY ${a.partitionRaw}` });
  else if (pa && pb && pa !== pb) fixes.push({ kind: 'partition', text: `partition by ${b.partitionRaw.replace(/^\w+\./, '')}, not ${a.partitionRaw}` });
  const oa = a.order[0], ob = b.order[0];
  if (ob && oa && oa !== ob) fixes.push({ kind: 'order', text: `order inside OVER() by ${ob}, not ${oa}` });
  else if (ob && oa && a.dir !== b.dir) fixes.push({ kind: 'direction', text: `sort inside OVER() ${b.dir}, not ${a.dir}` });
  else if (ob && !oa) fixes.push({ kind: 'order', text: `add ORDER BY ${ob} ${b.dir} inside OVER()` });
  return fixes;
}
const NUM_WORD = ['', 'One', 'Two', 'Three', 'Four'];
export function fixesHeadline(fixes) {
  if (!fixes || fixes.length < 2) return null;
  const t = fixes.map(f => f.text);
  const list = t.length === 2 ? `${t[0]}, and ${t[1]}` : `${t.slice(0, -1).join(', ')}, and ${t[t.length - 1]}`;
  return `${NUM_WORD[t.length] || t.length} fixes: ${list}`;
}

// ── Window functions (2026-09-19) ────────────────────────────────────────
const WINDOW_TAG = /window|rank|row_number|dense_rank|ntile|lag|lead|partition|running|over\s*\(/i;
const WINDOW_HINTS = [
  'Check the PARTITION BY inside OVER(): it decides where the numbering or running total starts again.',
  'Check the ORDER BY inside OVER(): it decides which row comes first in each partition, independently of the query\'s own ORDER BY.',
  'RANK leaves gaps after ties (1, 1, 3), DENSE_RANK does not (1, 1, 2), ROW_NUMBER never ties (1, 2, 3).',
];

/** True when the challenge is tagged window, or the query / solution uses OVER(). */
export function isWindowContext(ctx = {}) {
  const tags = Array.isArray(ctx.topics) ? ctx.topics : [];
  if (tags.some(t => WINDOW_TAG.test(String(t || '')))) return true;
  const over = /\bover\s*\(/i;
  return over.test(String(ctx.query || '')) || over.test(String(ctx.solution || ''));
}

const isIntCol = (rows, j) => rows.length > 0 && rows.every(r => Number.isInteger(r[j]));
const usedFn = (query) => {
  const q = String(query || '').toLowerCase();
  if (/\bdense_rank\s*\(/.test(q)) return 'DENSE_RANK';
  if (/\brow_number\s*\(/.test(q)) return 'ROW_NUMBER';
  if (/\brank\s*\(/.test(q)) return 'RANK';
  return null;
};
// Shape of one ranking column: does it tie, does it leave gaps after ties,
// how many times does it start again at 1.
const rankShape = (vals) => {
  const counts = new Map();
  for (const v of vals) counts.set(v, (counts.get(v) || 0) + 1);
  const ties = [...counts.values()].some(c => c > 1);
  const distinct = [...counts.keys()].sort((a, b) => a - b);
  // A gap is a jump bigger than 1 between consecutive distinct values
  // (inside one partition this is RANK after a tie).
  const gaps = distinct.some((v, i) => i > 0 && v - distinct[i - 1] > 1);
  const ones = vals.filter(v => v === 1).length;
  // A restart is the numbering going DOWN from one row to the next — a new
  // partition. Counting 1s instead would read a tie at rank 1 as a restart.
  let restarts = 0;
  for (let i = 1; i < vals.length; i++) if (vals[i] < vals[i - 1]) restarts++;
  return { ties, gaps, ones, restarts, max: distinct[distinct.length - 1] };
};

/**
 * The ranking-column read. Returns a diagnosis, or null when no integer
 * column differs in a way that looks like ranking (the caller then falls
 * through to the value branch, which also switches to window hints).
 */
function diagnoseWindow(user, expected, ctx = {}) {
  if (!user || !expected || user.rows.length !== expected.rows.length || user.rows.length === 0) return null;
  const allDiffs = findAllDifferingRows(user.rows, expected.rows);
  if (allDiffs.length === 0) return null;
  const cols = user.columns.map((_, j) => j).filter(j =>
    allDiffs.some(d => d.diffCols[j]) && isIntCol(user.rows, j) && isIntCol(expected.rows, j));
  if (cols.length === 0) return null;
  const j = cols[0];
  const col = user.columns[j];
  const u = user.rows.map(r => r[j]);
  const e = expected.rows.map(r => r[j]);
  const us = rankShape(u);
  const es = rankShape(e);
  const fn = usedFn(ctx.query);
  const said = fn ? `You used ${fn}. ` : '';

  let headline, details, hint;
  if (es.restarts > 0 && us.restarts === 0) {
    headline = `"${col}" never starts again at 1 — the numbering is missing a PARTITION BY`;
    details = `${said}The expected "${col}" starts again ${es.restarts + 1} times, once per group; yours counts straight through the whole result.`;
    hint = 'Add PARTITION BY the grouping column inside OVER(), e.g. OVER (PARTITION BY department ORDER BY salary DESC).';
  } else if (us.restarts > 0 && es.restarts === 0) {
    headline = `"${col}" restarts at 1 where it should not — the PARTITION BY is extra`;
    details = `${said}Your "${col}" starts again ${us.restarts + 1} times; the expected one ranks the whole result as one list.`;
    hint = 'Remove the PARTITION BY from OVER(), or partition by a coarser column than the one you used.';
  } else if (es.ties && es.gaps && us.ties && !us.gaps) {
    headline = `Ties are right, but "${col}" should skip numbers after a tie — that is RANK, not DENSE_RANK`;
    details = `${said}Expected ranks jump after a tie (1, 1, 3); yours continue without a gap (1, 1, 2).`;
    hint = 'Use RANK() instead of DENSE_RANK(): RANK leaves a gap after tied rows.';
  } else if (es.ties && !es.gaps && us.ties && us.gaps) {
    headline = `Ties are right, but "${col}" should not skip numbers after a tie — that is DENSE_RANK, not RANK`;
    details = `${said}Expected ranks continue without a gap after a tie (1, 1, 2); yours jump (1, 1, 3).`;
    hint = 'Use DENSE_RANK() instead of RANK(): DENSE_RANK gives the next distinct value the next number.';
  } else if (es.ties && !us.ties) {
    headline = `Tied rows should share a number in "${col}" — ROW_NUMBER never ties`;
    details = `${said}The expected "${col}" gives equal values the same number; yours numbers every row uniquely.`;
    hint = es.gaps
      ? 'Use RANK() so equal values share a rank (and the next rank skips).'
      : 'Use DENSE_RANK() so equal values share a rank without gaps.';
  } else if (!es.ties && us.ties) {
    headline = `"${col}" should be unique per row — ties are not allowed here`;
    details = `${said}The expected "${col}" numbers every row once; yours gives tied rows the same number.`;
    hint = 'Use ROW_NUMBER(), and add a tie-breaker to the ORDER BY inside OVER() so the order is fixed.';
  } else {
    // Same tie/gap/partition shape: the order inside OVER() is what differs.
    const reversed = u.every((v, i) => v === (us.max + 1) - e[i]);
    headline = reversed
      ? `"${col}" is numbered in the opposite direction`
      : `"${col}" is numbered in a different order than expected`;
    details = reversed
      ? `${said}Your highest rank is where the expected 1 is. The ORDER BY inside OVER() needs the other direction.`
      : `${said}The shape of the numbering matches (ties, gaps, partitions) but the rows get different numbers — the ORDER BY inside OVER() sorts by the wrong column or direction.`;
    hint = reversed
      ? 'Flip the direction inside OVER(): ORDER BY x DESC instead of ASC (or the reverse).'
      : 'Check which column the ORDER BY inside OVER() sorts by, and its direction — the question says what ranks first.';
  }
  const cappedDiffs = allDiffs.slice(0, 5);
  // More than one thing to change: say all of them in the headline.
  const fixes = windowQueryFixes(ctx.query, ctx.solution);
  const multi = fixesHeadline(fixes);
  if (multi) {
    // The headline carries every fix; the hints go back to the general
    // window rules so nothing on screen says the same thing twice.
    headline = multi.charAt(0).toUpperCase() + multi.slice(1);
    hint = WINDOW_HINTS[0];
  }
  return {
    kind: 'window_rank',
    fixes: fixes.length ? fixes : undefined,
    headline,
    details,
    hints: [hint, ...WINDOW_HINTS.filter(h => h !== hint)].slice(0, 3),
    preview: {
      rowIndex: allDiffs[0].rowIndex,
      userRow: user.rows[allDiffs[0].rowIndex],
      expectedRow: expected.rows[allDiffs[0].rowIndex],
      columns: user.columns,
      rowDiffs: cappedDiffs,
      totalDiffRows: allDiffs.length,
    },
  };
}


// ── The ISO-timestamp BETWEEN trap (2026-09-19, founder QA items 2 and 5) ──
// Timestamps in our datasets are ISO strings ('2026-04-30T11:21:24.844Z').
// "txn_at BETWEEN '2026-04-01' AND '2026-04-30'" compares TEXT, and the
// timestamp sorts after the bare upper bound, so the whole last day is lost —
// no error, a plausible number. Same with "<= '2026-04-30'". Returns one
// sentence naming the cause and the fix, or null.
const nextDay = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + 1));
  return t.toISOString().slice(0, 10);
};
export function dateUpperBoundTrap(query) {
  const q = String(query || '').replace(/--.*$/gm, ' ');
  // col BETWEEN 'a' AND 'b'  where col is a bare column (not DATE(col) / strftime(...))
  const between = /([A-Za-z_][\w.]*)\s+between\s+'(\d{4}-\d{2}-\d{2})'\s+and\s+'(\d{4}-\d{2}-\d{2})'/i.exec(q);
  if (between) {
    const [, col, lo, hi] = between;
    const before = q.slice(0, between.index).trimEnd();
    if (!/(date|strftime|substr)\s*\($/i.test(before) && !/\)\s*$/.test(col)) {
      return `${col} BETWEEN '${lo}' AND '${hi}' compares text: a timestamp like '${hi}T11:21:24.844Z' sorts after '${hi}', so every row on ${hi} is dropped. Use ${col} >= '${lo}' AND ${col} < '${nextDay(hi)}' (strict <), or compare DATE(${col}).`;
    }
  }
  const le = /([A-Za-z_][\w.]*)\s*<=\s*'(\d{4}-\d{2}-\d{2})'/i.exec(q);
  if (le) {
    const [, col, hi] = le;
    const before = q.slice(0, le.index).trimEnd();
    if (!/(date|strftime|substr)\s*\($/i.test(before)) {
      return `${col} <= '${hi}' compares text: '${hi}T…' sorts after '${hi}', so rows later on ${hi} are dropped. Use ${col} < '${nextDay(hi)}'.`;
    }
  }
  return null;
}

/**
 * Up to `limit` missing and extra rows by value, for naming them in a
 * sentence or a small table. Rows are compared as whole tuples (multiset).
 */
export function rowDiffSummary(user, expected, limit = 3) {
  if (!user || !expected) return null;
  const { extraRows, missingRows } = diffRowsAsMultisets(user.rows || [], expected.rows || []);
  if (extraRows.length === 0 && missingRows.length === 0) return null;
  return {
    columns: expected.columns || user.columns || [],
    missing: missingRows.slice(0, limit).map(r => r.row),
    missingTotal: missingRows.length,
    extra: extraRows.slice(0, limit).map(r => r.row),
    extraTotal: extraRows.length,
  };
}

/**
 * One-line summary of the diagnosis for compact displays (toast, tooltip).
 */
export function diagnosisShort(diagnosis) {
  if (!diagnosis) return '';
  return diagnosis.headline;
}

/**
 * ONE hint, chosen for this diagnosis and this query (2026-09-12, the
 * founder's P1: "remove the fixed hint list; one hint per diagnosis type").
 * The three-item lists above stay as the tutor's material; the student sees
 * the one line that fits what they wrote. Rules, not a model — each branch
 * names the clause it is about, so the hint can be checked against the query.
 *
 * @param {object} diagnosis  diagnoseResult() output
 * @param {{query?: string, description?: string}} ctx
 * @returns {string|null}
 */
export function primaryHint(diagnosis, ctx = {}) {
  if (!diagnosis || !diagnosis.kind) return null;
  const q = String((ctx && ctx.query) || '').replace(/--.*$/gm, ' ').replace(/\s+/g, ' ').toLowerCase();
  const desc = String((ctx && ctx.description) || '').toLowerCase();
  const hints = Array.isArray(diagnosis.hints) ? diagnosis.hints : [];
  const hasAgg = /\b(count|sum|avg|min|max)\s*\(/.test(q);
  const hasGroupBy = /\bgroup\s+by\b/.test(q);
  const hasJoin = /\bjoin\b/.test(q);
  const hasOn = /\bon\b/.test(q) || /\busing\s*\(/.test(q);
  const hasLeft = /\b(left|right|full)\s+(outer\s+)?join\b/.test(q);
  const hasWhere = /\bwhere\b/.test(q);
  const eqNull = /(=|<>|!=)\s*null\b/.test(q);
  const asksPer = /\b(per|each|every)\b/.test(desc);
  const sortAsk = /\b(sort|order)(ed)?\s+(them\s+)?by\s+([a-z_ ]+?)(?:[,.]|\s+(?:asc|desc|descending|ascending|and|then)\b|$)/.exec(desc);

  switch (diagnosis.kind) {
    case 'runtime_error':
      return hints[0] || 'Read the error message: it names the token or table the database could not resolve.';
    case 'empty_result':
      if (dateUpperBoundTrap(ctx && ctx.query)) return dateUpperBoundTrap(ctx.query);
      if (eqNull) return 'WHERE column = NULL is never true. Use IS NULL / IS NOT NULL.';
      if (hasJoin && !hasLeft) return 'An INNER JOIN with no matches returns nothing — check the join keys, or try LEFT JOIN.';
      if (hasWhere) return 'Your WHERE removed every row. Run the query without it and add the conditions back one at a time.';
      return hints[0] || 'Run SELECT * on the table first and check the values you are filtering on.';
    case 'column_count':
      return hints[0] || 'Return exactly the columns the question lists, in that order — nothing extra.';
    case 'column_name':
      return hints[0] || 'Name the output columns with AS to match the expected headers exactly.';
    case 'row_count': {
      const extra = /extra row/i.test(diagnosis.details || '');
      if (extra) {
        if (hasJoin && !hasOn) return 'Your JOIN has no ON clause, so every row matched every row. Add ON a.key = b.key.';
        if (hasAgg && !hasGroupBy) return 'You aggregate but never GROUP BY — add GROUP BY the column the question asks "per".';
        if (asksPer && !hasGroupBy) return 'The question asks for one row per group — add GROUP BY that column.';
        return 'You returned too many rows: add the condition the question states, or DISTINCT if duplicates are the extra ones.';
      }
      if (dateUpperBoundTrap(ctx && ctx.query)) return dateUpperBoundTrap(ctx.query);
      if (eqNull) return 'WHERE column = NULL drops every row with a NULL. Use IS NULL.';
      if (hasJoin && !hasLeft) return 'Rows without a match vanish in an INNER JOIN — use LEFT JOIN to keep them.';
      return 'You are missing rows: one of your WHERE / HAVING conditions is stricter than the question.';
    }
    case 'row_set':
      return dateUpperBoundTrap(ctx && ctx.query) || hints[0];
    case 'window_rank':
      // Several fixes are already listed in the headline.
      return diagnosis.fixes && diagnosis.fixes.length > 1 ? null : hints[0];
    case 'sort_order':
      return sortAsk ? `Add ORDER BY ${sortAsk[4].trim()} — the question says how to sort, and the grader checks it.` : (hints[0] || 'Add the ORDER BY the question describes; the grader is strict about order.');
    case 'null_mismatch':
      return hints[0] || 'Wrap the column in COALESCE(column, 0) where the question wants NULL treated as a value.';
    case 'cell_values':
      if (/integer division/i.test((diagnosis.details || '') + ' ' + (hints[0] || ''))) return hints[0];
      // A window challenge never gets AVG / ROUND / CASE advice first.
      if (diagnosis.window || isWindowContext(ctx)) {
        if (/\bover\s*\(/.test(q) && !/\bpartition\s+by\b/.test(q) && /\b(per|each|within|every)\b/.test(desc)) {
          return 'The question works per group — add PARTITION BY that column inside OVER().';
        }
        return WINDOW_HINTS[1];
      }
      if (/\bavg\s*\(/.test(q)) return 'AVG() skips NULLs — if the question counts them as 0, use SUM(x) / COUNT(*).';
      if (/\bround\s*\(/.test(q)) return 'Check the ROUND precision the question asks for — ROUND(x, 1) and ROUND(x, 2) are different answers.';
      if (/\bcase\b/.test(q)) return 'One CASE branch is off — compare a highlighted row above with the condition that should have caught it.';
      if (/\bcount\s*\(/.test(q)) return 'COUNT(column) skips NULLs; COUNT(*) counts every row — check which one the question wants.';
      // Never the first stock hint here: it is about AVG(), and a query
      // without an aggregate was being told about averaging (2026-09-30).
      return 'Compare one highlighted row with its expected value: the difference tells you which expression is wrong.';
    default:
      return hints[0] || null;
  }
}

export default diagnoseResult;
