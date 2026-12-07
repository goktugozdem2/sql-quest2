// scripts/fleet/sync-laptop-runs.mjs — D2 W50 optimisation 3: laptop run
// numbers reach the repo log, never the laptop's summary text.
import { describe, it, expect } from 'vitest';
import { laptopRows, mergeRuns } from '../scripts/fleet/sync-laptop-runs.mjs';

const state = { runs: [
  { lane: 'C1', date: '2026-12-07', pr: 588, tokens: 207093, duration_ms: 6058500, summary: 'Customer Jane Doe paid' },
  { lane: 'S1', date: '2026-12-07', pr: 589, tokens: 195805, duration_ms: 848764, summary: 'secret detail' },
  { lane: 'ORCH', date: '2026-12-07', summary: 'bookkeeping' },
  { lane: 'gsc', date: '2026-12-07' },
  { lane: 'C1', date: '2026-11-30', tokens: 1 },
] };

describe('sync-laptop-runs', () => {
  it('takes only the month, skips bookkeeping lanes, and never carries summary text', () => {
    const rows = laptopRows(state, '2026-12');
    expect(rows.map(r => r.lane)).toEqual(['C1', 'S1']);
    expect(JSON.stringify(rows)).not.toMatch(/Jane|secret|summary/);
    expect(rows[0]).toEqual({ date: '2026-12-07', lane: 'C1', minutes: 101, tokens: 207093, pr: 588 });
  });

  it('fills tokens/minutes on a matching line without overwriting, and appends the rest with an empty value', () => {
    const lines = [
      { date: '2026-12-07', lane: 'S1', runtime: 'laptop', minutes: 35, tokens: null, prs: [], value: 'kept' },
      { date: '2026-12-07', lane: 'B6', runtime: 'cloud', minutes: 25, tokens: null, prs: [] },
    ];
    const { lines: out, filled, appended, touched } = mergeRuns(lines, laptopRows(state, '2026-12'));
    expect(filled).toBe(1);
    expect(appended).toBe(1);
    expect(out[0]).toMatchObject({ lane: 'S1', minutes: 35, tokens: 195805, value: 'kept' });
    expect(out[1].tokens).toBeNull(); // a cloud line is never touched
    expect([...touched].sort()).toEqual([0, 2]);
    expect(out[2]).toMatchObject({ lane: 'C1', tokens: 207093, prs: [588], value: '', source: 'laptop-state' });
  });

  it('is idempotent: a second sync changes nothing', () => {
    const rows = laptopRows(state, '2026-12');
    const first = mergeRuns([], rows).lines;
    const second = mergeRuns(first, rows);
    expect(second.filled).toBe(0);
    expect(second.appended).toBe(0);
  });
});
