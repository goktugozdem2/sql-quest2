// Speed Mode is gone (2026-12-22, the founder's cut list). Measured first:
// 8 people ever finished a run, 2 of them in the last 90 days, against
// 1,832 accounts active in that window. It was 600 lines of app.jsx: its own
// timer, grader and picker, a fourth place where an answer could be judged.
// Its doors: a "Ready for Speed Run?" notification, a button in the
// post-solve "What's next" strip, and a tab that was already switched off.
// Saved runs are kept: the save spreads the stored record, so the old
// speedRunHistory key rides along unread.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const app = read('src/app.jsx');

describe('Speed Mode is gone', () => {
  it('no state, timer, picker, screen or door is left in the app', () => {
    expect(app).not.toMatch(/speedRun|SpeedRun|speed-run|speedMode/);
  });
  it('no string and no live flag is left', () => {
    expect(read('src/utils/i18n.js')).not.toMatch(/speedRun|speedMode|SpeedMode/);
    expect(read('src/data/feature-flags.js')).not.toMatch(/^\s*speedRun:/m);
  });
  it('an old record keeps its saved runs: the save spreads what is stored', () => {
    const i = app.indexOf('const existingData = await loadUserData(currentUser);');
    expect(i).toBeGreaterThan(-1);
    expect(app.slice(i, i + 200)).toContain('...(existingData || {}),');
  });
  it('the "What\'s next" strip is not drawn with nothing in it', () => {
    const i = app.indexOf('{!nextChallengeRec && !pathUi.suppressNextStrip && (() => {');
    expect(i).toBeGreaterThan(-1);
    const strip = app.slice(i, app.indexOf("i18n_t('practice', 'whatsNext')", i));
    expect(strip).toContain('if (!nextSameDiff && !nextHarder) return null;');
  });
});
