// Reading the send log (email_events) whole, or not at all (2026-11-30).
//
// The bug this exists for: skill-decay's MAX_LIFETIME_SENDS = 3 read every
// prior send in ONE PostgREST select with `.limit(50000)`. PostgREST caps any
// response at the project's max-rows (1,000) whatever `.limit()` asks for, and
// the select had no `.order()`, so once the table held more than 1,000
// skill_decay sends the history came back as an arbitrary 1,000 of them —
// everyone outside that slice read as "0 prior sends". The 1,000th sent row was
// written on 2026-10-17; the first fourth send went out on the very next run
// (10-18). By 2026-11-30, 126 people had been mailed 4–7 times (299 sends over
// the cap; 122 of the last 7 days' 168). The error was never checked either,
// so a failed read also meant "nobody has ever been mailed".
//
// The rule for every sender: a read of email_events that decides who may be
// mailed goes through fetchAllRows — ordered by a unique column, paged with
// .range() until a page comes back empty, and THROWING on an error or on a
// table larger than maxRows. A throw ends the run before anything is sent:
// a history we could not read is never treated as an empty one.
//
// Pure, no imports, so tests/email-history.test.js runs what Deno runs (the
// checkout-recovery.ts way). Used by skill-decay, welcome-back, prep-plan-note,
// interview-outcome-note and activated-note; goal-note carries the same loop
// inlined (its own copy predates this file).

export const PAGE_SIZE = 1000
export const MAX_HISTORY_ROWS = 200000

export type PageResult = { data: any[] | null; error: any }

// `page(from, to)` must return rows from..to inclusive of a query ordered by a
// unique column (`.order('id')`), so consecutive pages neither overlap nor skip.
// The loop advances by the rows actually returned and stops only on an empty
// page, so it is correct whatever max-rows the server enforces — a page shorter
// than asked for is not taken as the end.
export async function fetchAllRows(
  page: (from: number, to: number) => PromiseLike<PageResult>,
  pageSize = PAGE_SIZE,
  maxRows = MAX_HISTORY_ROWS,
): Promise<any[]> {
  const out: any[] = []
  for (let from = 0; ;) {
    const { data, error } = await page(from, from + pageSize - 1)
    if (error) throw new Error(`email history read failed: ${error.message || String(error)}`)
    const rows = data || []
    if (rows.length === 0) return out
    out.push(...rows)
    from += rows.length
    if (out.length > maxRows) {
      throw new Error(`email history larger than ${maxRows} rows — refusing to decide on a partial read`)
    }
  }
}

// username -> number of rows. Rows without a username are not anyone's.
export function countByUsername(rows: Array<{ username?: string | null }>): Map<string, number> {
  const counts = new Map<string, number>()
  for (const r of rows || []) {
    const u = r?.username
    if (!u) continue
    counts.set(u, (counts.get(u) || 0) + 1)
  }
  return counts
}
