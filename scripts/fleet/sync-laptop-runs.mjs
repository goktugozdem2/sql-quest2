#!/usr/bin/env node
// Sync the laptop orchestrator's local run log into the repo's run log.
//
// D2 W50 (2026-12-07), optimisation 3: the repo log
// (docs/agent/fleet/runs/YYYY-MM.jsonl) covered 36 of 100 runs and carried
// tokens on none, while the laptop's own log
// (~/.claude/sqlquest-fleet/state.json, `.runs`) had tokens and durations for
// most laptop runs. This copies the numbers across.
//
// It never copies a run's summary text: laptop summaries can name customers,
// and the repo is public. Only date, lane, runtime, minutes, tokens and the PR
// number travel.
//
//   node scripts/fleet/sync-laptop-runs.mjs <state.json> [--month 2026-12] [--write]
//
// Without --write it prints what it would change.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('../../', import.meta.url).pathname;

// Lanes that are orchestrator bookkeeping, not fleet runs.
const SKIP_LANES = new Set(['orch', 'orchestrator', 'gsc', 'autofix']);

export function laptopRows(state, month) {
  return (state.runs || [])
    .filter(r => r && r.lane && !SKIP_LANES.has(String(r.lane).toLowerCase()) && typeof r.date === 'string' && r.date.startsWith(month))
    .map(r => ({
      date: r.date,
      lane: r.lane,
      minutes: Number.isFinite(r.duration_ms) ? Math.round(r.duration_ms / 60000) : null,
      tokens: Number.isFinite(r.tokens) ? r.tokens : null,
      pr: Number.isInteger(r.pr) ? r.pr : null,
    }));
}

// Merge laptop numbers into the repo lines. A repo line matches a laptop run by
// (date, lane), plus the PR number when both have one. A matched line gets
// tokens/minutes only where it has none; an unmatched laptop run is appended as
// a minimal line with an empty `value`.
export function mergeRuns(lines, rows) {
  const out = lines.map(l => ({ ...l }));
  const touched = new Set();
  const used = new Set();
  let filled = 0, appended = 0;
  for (const r of rows) {
    const idx = out.findIndex((l, i) => !used.has(i) && l.date === r.date && l.lane === r.lane &&
      (r.pr == null || !Array.isArray(l.prs) || l.prs.length === 0 || l.prs.includes(r.pr)));
    if (idx >= 0) {
      used.add(idx);
      const l = out[idx];
      let changed = false;
      if (l.tokens == null && r.tokens != null) { l.tokens = r.tokens; changed = true; }
      if (l.minutes == null && r.minutes != null) { l.minutes = r.minutes; changed = true; }
      if (changed) { filled++; touched.add(idx); }
      continue;
    }
    out.push({
      date: r.date, lane: r.lane, runtime: 'laptop', minutes: r.minutes, tokens: r.tokens,
      outcome: r.pr != null ? 'pr' : 'noop', prs: r.pr != null ? [r.pr] : [], merged: [],
      value: '', papercuts: [], source: 'laptop-state',
    });
    used.add(out.length - 1);
    touched.add(out.length - 1);
    appended++;
  }
  return { lines: out, filled, appended, touched };
}

function main(argv) {
  const statePath = argv.find(a => !a.startsWith('--'));
  if (!statePath) { console.error('usage: sync-laptop-runs.mjs <state.json> [--month YYYY-MM] [--write]'); process.exit(2); }
  const mi = argv.indexOf('--month');
  const month = mi >= 0 ? argv[mi + 1] : new Date().toISOString().slice(0, 7);
  const write = argv.includes('--write');
  const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  const file = path.join(ROOT, 'docs/agent/fleet/runs', `${month}.jsonl`);
  const raw = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const rawLines = raw.split('\n').filter(s => s.trim());
  const lines = rawLines.map(s => JSON.parse(s));
  const { lines: merged, filled, appended, touched } = mergeRuns(lines, laptopRows(state, month));
  const withTokens = merged.filter(l => l.tokens != null).length;
  console.log(`[sync-laptop-runs] ${month}: ${lines.length} lines → ${merged.length}; filled ${filled}, appended ${appended}; tokens on ${withTokens}/${merged.length}`);
  // Untouched lines keep their exact bytes, so the append-only log stays
  // friendly to merge=union and to other lanes appending at the same time.
  if (write) fs.writeFileSync(file, merged.map((l, i) => (touched.has(i) || i >= rawLines.length) ? JSON.stringify(l) : rawLines[i]).join('\n') + '\n');
}

if (import.meta.url === `file://${process.argv[1]}`) main(process.argv.slice(2));
