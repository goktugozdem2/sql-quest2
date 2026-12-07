// streak-reminder mails a person at THEIR 18:00, from the tz on their latest
// activation event (2026-12-04, A3). The tz map used to be the newest 1,000
// activation rows, which on 12-03 covered only ~19 h. A person who practised
// yesterday morning had fallen out of it by their own evening and was mailed
// on the UTC fallback instead: 28 of 93 streak_save sends in the 30 days to
// 12-04 went at 18:00 UTC to people whose own zone is not UTC. These pin the
// map to a time window that holds every eligible person (practised on their
// local yesterday, i.e. within 42 h), read in pages.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'supabase/functions/streak-reminder/index.ts'), 'utf8');
const tzBlock = /const tzByUser = new Map<string, string>\(\)[\s\S]*?tz map is best-effort/.exec(src)?.[0] || '';
const num = (name) => Number(new RegExp(`const ${name} = (\\d+)`).exec(src)?.[1]);

describe('streak-reminder: the tz map covers every person it can mail', () => {
  it('the tz block exists', () => {
    expect(tzBlock.length).toBeGreaterThan(0);
  });

  it('reads by time (created_at >= now - window), never a bare newest-N rows', () => {
    expect(tzBlock).toMatch(/\.gte\('created_at', since\)/);
    expect(tzBlock).toMatch(/TZ_WINDOW_HOURS \* 3600 \* 1000/);
    expect(tzBlock).not.toMatch(/\.limit\(\d+\)/);
  });

  it('the window reaches back past the earliest eligible practice (42 h)', () => {
    expect(num('TZ_WINDOW_HOURS')).toBeGreaterThanOrEqual(42);
  });

  it('reads in pages until a short page, with a ceiling', () => {
    expect(tzBlock).toMatch(/\.range\(from, from \+ TZ_PAGE - 1\)/);
    expect(tzBlock).toMatch(/tzRows\.length < TZ_PAGE\) break/);
    expect(num('TZ_PAGE')).toBeLessThanOrEqual(1000);
    expect(num('TZ_MAX_ROWS')).toBeGreaterThan(num('TZ_PAGE'));
  });

  it('keeps the newest zone per person (newest first, first one wins)', () => {
    expect(tzBlock).toMatch(/\.order\('created_at', \{ ascending: false \}\)/);
    expect(tzBlock).toMatch(/tzByUser\.has\(row\.username\)\) continue/);
  });
});
