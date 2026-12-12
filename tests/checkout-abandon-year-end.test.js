// checkout-abandon keeps the year-end note's promise (review of #691,
// 2026-12-12). year-end-note says "this is the only email I will send about
// the offer"; its CTA opens the Pro modal, and opening the modal or clicking a
// plan is what puts a person in checkout-abandon's two segments. So both
// segments skip anyone whose users.data.yearEndNoteAt is under 14 days old.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(join(ROOT, 'supabase/functions/checkout-abandon/index.ts'), 'utf8');

async function loadHelper() {
  const { transformWithOxc } = await import('vite');
  const at = src.indexOf('const YEAR_END_QUIET_DAYS');
  const end = src.indexOf('\n}\n', at) + 3;
  const js = (await transformWithOxc(src.slice(at, end), 'h.ts')).code;
  return new Function(`${js}; return yearEndNoteRecent;`)();
}

describe('checkout-abandon: the year-end note quiet window', () => {
  it('is 14 days and reads the marker as ISO or epoch-ms', async () => {
    expect(src).toMatch(/const YEAR_END_QUIET_DAYS = 14\b/);
    const recent = await loadHelper();
    const now = Date.parse('2026-12-20T12:00:00Z');
    const day = 86400000;
    expect(recent({ yearEndNoteAt: new Date(now - 3 * day).toISOString() }, now)).toBe(true);
    expect(recent({ yearEndNoteAt: now - 13 * day }, now)).toBe(true);
    expect(recent({ yearEndNoteAt: String(now - day) }, now)).toBe(true);
    expect(recent({ yearEndNoteAt: new Date(now - 15 * day).toISOString() }, now)).toBe(false);
    expect(recent({}, now)).toBe(false);
    expect(recent({ yearEndNoteAt: 'not a date' }, now)).toBe(false);
    expect(recent(null, now)).toBe(false);
  });

  // Both segments: the registered click path (segment 1) and the modal path
  // (segment 2), each before its dry-run exit and its send.
  for (const [name, startMark, skipVar] of [
    ['segment 1 (clicked a plan)', "if (userData.checkoutAbandonEmailAt) { skipped++; continue }      // once ever", 'skipped'],
    ['segment 2 (saw the modal)', "if (userData.modalAbandonEmailAt) { skipped2++; continue }        // once ever", 'skipped2'],
  ]) {
    it(`${name} skips a recent year-end recipient before it lists, dry-runs or sends`, () => {
      const at = src.indexOf(startMark);
      expect(at, name).toBeGreaterThan(-1);
      const rest = src.slice(at);
      const skip = rest.indexOf(`if (yearEndNoteRecent(userData)) { ${skipVar}++; continue }`);
      expect(skip, name).toBeGreaterThan(-1);
      expect(skip).toBeLessThan(rest.indexOf('if (dry)'));
      expect(skip).toBeLessThan(rest.indexOf('sendAndLog('));
    });
  }
});
