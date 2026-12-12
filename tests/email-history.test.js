// The send log is read whole, or the run sends nothing (2026-11-30;
// supabase/functions/_shared/email-history.ts).
//
// skill-decay's MAX_LIFETIME_SENDS = 3 counted prior sends from ONE select
// with .limit(50000). PostgREST cuts every response at max-rows (1,000)
// whatever .limit() asks, so once the table passed 1,000 skill_decay sends
// (2026-10-17) the count came from an arbitrary 1,000 rows, and from the next
// run 126 people were mailed a 4th to 7th time. The pure half is run here
// against a fake PostgREST that enforces max-rows; the senders are pinned by
// source guards so no aggregate email_events read can go back to one select.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  fetchAllRows, countByUsername, PAGE_SIZE, MAX_HISTORY_ROWS,
} from '../supabase/functions/_shared/email-history.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const FN_DIR = path.join(ROOT, 'supabase/functions');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

// A table of `n` sends ordered by id: 1,000 one-off recipients first, then a
// person whose three sends all sit past row 1,000 — the shape of the 10-18 bug.
function sendLog(n) {
  const rows = [];
  for (let i = 0; i < n; i++) rows.push({ id: i + 1, username: `u${i % 1000}` });
  return rows;
}

// PostgREST's behaviour that matters: rows from..to of the ordered result,
// never more than maxRows in one response, whatever range or limit was asked.
function fakePostgrest(rows, { maxRows = 1000, failAtFrom = null } = {}) {
  const calls = [];
  const page = async (from, to) => {
    calls.push([from, to]);
    if (failAtFrom !== null && from >= failAtFrom) return { data: null, error: { message: 'upstream timeout' } };
    const end = Math.min(to + 1, from + maxRows, rows.length);
    return { data: rows.slice(from, end), error: null };
  };
  return { page, calls };
}

describe('fetchAllRows — reads past max-rows', () => {
  it('the old single select saw 1,000 of 1,620 rows; the paged read sees all of them', async () => {
    const rows = sendLog(1620);
    rows.push({ id: 1621, username: 'late' }, { id: 1622, username: 'late' }, { id: 1623, username: 'late' });
    const pg = fakePostgrest(rows);

    // What skill-decay did until 2026-11-30: one request for "up to 50,000".
    const single = (await pg.page(0, 49999)).data;
    expect(single.length).toBe(1000);
    expect(countByUsername(single).get('late')).toBeUndefined();   // read as 0 → mailed again

    const all = await fetchAllRows(pg.page);
    expect(all.length).toBe(1623);
    expect(countByUsername(all).get('late')).toBe(3);               // at the cap → skipped
    expect(new Set(all.map(r => r.id)).size).toBe(1623);           // no overlap, no gap
  });

  it('a server max-rows smaller than the page size neither ends the read nor skips rows', async () => {
    const rows = sendLog(2500);
    const pg = fakePostgrest(rows, { maxRows: 300 });
    const all = await fetchAllRows(pg.page, 1000);
    expect(all.length).toBe(2500);
    expect(all.map(r => r.id)).toEqual(rows.map(r => r.id));
  });

  it('stops on the first empty page', async () => {
    const pg = fakePostgrest(sendLog(2000));
    await fetchAllRows(pg.page);
    expect(pg.calls.map(c => c[0])).toEqual([0, 1000, 2000]);
    expect(await fetchAllRows(fakePostgrest([]).page)).toEqual([]);
  });

  it('fails closed: an error on any page throws instead of returning a partial history', async () => {
    const pg = fakePostgrest(sendLog(2500), { failAtFrom: 1000 });
    await expect(fetchAllRows(pg.page)).rejects.toThrow(/email history read failed: upstream timeout/);
  });

  it('fails closed: a history larger than maxRows throws instead of being cut', async () => {
    const pg = fakePostgrest(sendLog(2500));
    await expect(fetchAllRows(pg.page, 1000, 1500)).rejects.toThrow(/refusing to decide on a partial read/);
    expect(PAGE_SIZE).toBe(1000);
    expect(MAX_HISTORY_ROWS).toBeGreaterThanOrEqual(100000);
  });

  it('countByUsername ignores rows without a username', () => {
    const c = countByUsername([{ username: 'a' }, { username: null }, {}, { username: 'a' }, { username: 'b' }]);
    expect([...c.entries()]).toEqual([['a', 2], ['b', 1]]);
  });
});

// ── Source guards ────────────────────────────────────────────────────────────

const FUNCTIONS = fs.readdirSync(FN_DIR)
  .filter(d => !d.startsWith('_') && fs.existsSync(path.join(FN_DIR, d, 'index.ts')));

// Every SELECT on email_events (or a chain that starts at .from('email_events')
// and is not an .insert), with the text of the statement it sits in.
function emailEventSelects(src) {
  const out = [];
  const re = /\.from\(\s*['"]email_events['"]\s*\)/g;
  let m;
  while ((m = re.exec(src))) {
    const after = src.slice(m.index, m.index + 600);
    const chainEnd = after.search(/\n\s*\n|;\n|\)\)\n|\n\s*(const|let|if|for|return)\b/);
    const chain = chainEnd > 0 ? after.slice(0, chainEnd + 3) : after;
    if (/^\.from\(\s*['"]email_events['"]\s*\)\s*\.insert\(/.test(chain.replace(/\s+/g, ''))) continue;
    if (!/\.select\(/.test(chain)) continue;
    const before = src.slice(Math.max(0, m.index - 160), m.index);
    out.push({ at: src.slice(0, m.index).split('\n').length, chain, before });
  }
  return out;
}

describe('every sender reads email_events whole (source guards)', () => {
  it('finds the reads it is meant to guard', () => {
    const total = FUNCTIONS.reduce((n, f) => n + emailEventSelects(read(`supabase/functions/${f}/index.ts`)).length, 0);
    expect(total).toBeGreaterThanOrEqual(12);
  });

  for (const fn of FUNCTIONS) {
    const src = read(`supabase/functions/${fn}/index.ts`);
    const selects = emailEventSelects(src);
    if (selects.length === 0) continue;
    it(`${fn}: no email_events select is a single capped read`, () => {
      for (const s of selects) {
        const pointLookup = /\.limit\(1\)|\.maybeSingle\(\)|\.single\(\)/.test(s.chain);
        const paged = /fetchAllRows\(\s*(async\s*)?\(from, to\)\s*=>\s*supabase\s*$/.test(s.before.trimEnd())
          && /\.order\('id', \{ ascending: true \}\)/.test(s.chain)
          && /\.range\(from, to\)/.test(s.chain);
        expect(pointLookup || paged, `${fn}/index.ts:${s.at} reads email_events in one select:\n${s.chain}`).toBe(true);
        expect(s.chain).not.toMatch(/\.limit\((?!1\))\d+\)/);
      }
    });
  }
});

describe('the lifetime caps', () => {
  const SHARED = ['skill-decay', 'welcome-back', 'prep-plan-note', 'interview-outcome-note', 'activated-note', 'year-end-note'];
  for (const fn of SHARED) {
    it(`${fn} imports the shared reader and reads history before its first send`, () => {
      const src = read(`supabase/functions/${fn}/index.ts`);
      expect(src).toMatch(/import \{[^}]*\bfetchAllRows\b[^}]*\} from '\.\.\/_shared\/email-history\.ts'/);
      const handler = src.slice(src.indexOf('Deno.serve('));
      const firstRead = handler.indexOf('fetchAllRows(');
      const firstSend = handler.indexOf('await sendAndLog(');
      expect(firstRead).toBeGreaterThan(0);
      expect(firstSend).toBeGreaterThan(firstRead);
    });
  }

  it('skill-decay and welcome-back count lifetime sends from the whole log', () => {
    for (const [fn, tpl] of [['skill-decay', "['skill_decay', 'skill_decay_lesson']"], ['welcome-back', "'welcome_back'"]]) {
      const src = read(`supabase/functions/${fn}/index.ts`);
      expect(src).toMatch(/const MAX_LIFETIME_SENDS = 3\b/);
      expect(src).toMatch(/const lifetimeSends = countByUsername\(await fetchAllRows\(\(from, to\) => supabase/);
      expect(src).toContain(tpl);
      expect(src).not.toMatch(/\.limit\(50000\)/);
    }
  });

  it('goal-note keeps its own paged reader that throws on an error', () => {
    const src = read('supabase/functions/goal-note/index.ts');
    expect(src).toMatch(/async function fetchAllRows\(/);
    expect(src).toMatch(/if \(error\) throw error/);
    expect(src).toMatch(/if \(rows\.length === 0\) break/);
  });
});

// A0 gate, 2026-11-30: the cap's own comparison, run as written in each
// sender's source, over the counts the paged read produces. An over-cap person
// (3 prior sends, all past row 1,000) is skipped; a person at 2 is not. The
// cooldown and the 90-day dormancy rule stay where they were.
describe('an over-cap person is skipped (the ceiling, as the source writes it)', () => {
  const CAP_LINE = /if \(\(lifetimeSends\.get\(user\.username\) \|\| 0\) >= MAX_LIFETIME_SENDS\) \{\s*(?:\/\/[^\n]*\n\s*)?skipped\+\+/;
  for (const [fn, cooldown] of [['skill-decay', 10], ['welcome-back', 7]]) {
    const src = read(`supabase/functions/${fn}/index.ts`);
    const handler = src.slice(src.indexOf('Deno.serve('));

    it(`${fn}: the ceiling sits in the user loop, before any send or dry-run entry`, () => {
      const loop = handler.indexOf('for (const user of');
      const m = handler.match(CAP_LINE);
      expect(loop).toBeGreaterThan(0);
      expect(m).not.toBeNull();
      expect(m.index).toBeGreaterThan(loop);
      expect(handler.indexOf('await sendAndLog(')).toBeGreaterThan(m.index);
      const dry = handler.indexOf('wouldSend.push(');
      if (dry > 0) expect(dry).toBeGreaterThan(m.index);
    });

    it(`${fn}: cooldown (${cooldown} days) and 90-day dormancy are unchanged`, () => {
      expect(src).toMatch(new RegExp(`const COOLDOWN_DAYS = ${cooldown}\\b`));
      expect(src).toMatch(/const MAX_DORMANT_DAYS = 90\b/);
      expect(handler).toMatch(/> MAX_DORMANT_DAYS\)/);
      expect(handler).toMatch(/COOLDOWN_DAYS \* 24 \* 60 \* 60 \* 1000/);
    });

    it(`${fn}: a person with 3 sends past row 1,000 is skipped, one with 2 is not`, async () => {
      const cond = handler.match(/if \((\(lifetimeSends\.get\(user\.username\) \|\| 0\) >= MAX_LIFETIME_SENDS)\)/)[1];
      const cap = Number(src.match(/const MAX_LIFETIME_SENDS = (\d+)/)[1]);
      const skips = new Function('lifetimeSends', 'user', 'MAX_LIFETIME_SENDS', `return ${cond}`);
      const rows = sendLog(1620);
      rows.push({ id: 1621, username: 'late' }, { id: 1622, username: 'late' }, { id: 1623, username: 'late' },
        { id: 1624, username: 'twice' }, { id: 1625, username: 'twice' });
      const counts = countByUsername(await fetchAllRows(fakePostgrest(rows).page));
      expect(skips(counts, { username: 'late' }, cap)).toBe(true);
      expect(skips(counts, { username: 'twice' }, cap)).toBe(false);
      expect(skips(counts, { username: 'never' }, cap)).toBe(false);
    });
  }
});
