// Buttons ran off a 320 px phone (A4 UI/UX audit, issue #461, 2026-12-17 run,
// critical U1 + U2, Galaxy S9+ row, both themes). Same family as #710
// (tests/uiux-answer-first-overflow.test.js): a flex row that cannot shrink
// to the screen.
//
// - The challenge result (`#root button.px-3.py-2`, the run bar's Help):
//   #755 put an icon back button in the header row on a phone. Logo (32) +
//   back (32) + stats + Log in + Try Pro + identity, with the gaps and the
//   row's padding, came to 344 px at 320. The document grew 24 px, the
//   layout viewport with it, so the fixed run bar stretched to 344 and Help
//   sat at x 252-330. Fix: under 375 px, inside a challenge, the back button
//   takes the logo's slot (`hidden min-[375px]:flex` on the logo wrapper).
//   Not fixed here: the `mobileRunBar` control arm's sticky row (Run, Submit,
//   Help, no wrap) still runs ~3 px over at 320 in a local run. That class
//   string is an A/B arm, pinned by tests/mobile-run-bar.test.js; A4 does not
//   change an arm, so it goes to the arm's owner.
// - The Interview tab and the mock (`#root button.px-4.py-2`, "Upgrade to
//   Pro"): the tab's title row is `justify-between` with no wrap, so the
//   button sat at x 205-329. The mock overlay sits on top of the same tab,
//   which is why the audit named it too. Fix: the row wraps under 375 px
//   (`flex-wrap gap-3 min-[375px]:flex-nowrap min-[375px]:gap-0`).
//
// Both fixes are scoped below 375 px: from 375 up the classes resolve to what
// they were before, so nothing moves on any phone the audit already passed.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('../', import.meta.url).pathname;
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');

const classesOf = (tag) => (tag.match(/className=(?:"([^"]*)"|\{`([^`]*)`\})/) || []).slice(1).find(Boolean) || '';

describe('320 px: the header row inside a challenge (#461, 2026-12-17)', () => {
  const backAt = app.indexOf('data-testid="header-back"');
  // The {condition && (<button … header-back …)} that shows the back button.
  const backCond = app.slice(app.lastIndexOf('{', app.lastIndexOf('<button', backAt)), backAt).match(/\{(.+?)\s*&&\s*\(/s)[1].trim();
  const rowAt = app.indexOf('data-testid="header-row"');
  const logoTag = app.slice(rowAt, backAt).match(/<div className=\{`[^`]*`\}>|<div className="[^"]*flex-shrink-0">/)[0];

  it('finds the back button and its condition', () => {
    expect(backAt).toBeGreaterThan(rowAt);
    expect(backCond).toContain('currentChallenge');
  });

  it('the logo gives up its slot under 375 px while the back button shows', () => {
    expect(logoTag, 'the logo wrapper must depend on the back button\'s condition').toContain(backCond);
    expect(classesOf(logoTag), 'logo wrapper: hidden under 375 px in a challenge').toMatch(/'hidden min-\[375px\]:flex'/);
  });

  it('from 375 px up the logo still shows', () => {
    expect(classesOf(logoTag)).not.toMatch(/'hidden'(?!\s*min)/);
  });
});

describe('320 px: the Interview tab title row (#461, 2026-12-17)', () => {
  const at = app.indexOf('data-testid="interview-tab-head"');
  const tag = app.slice(app.lastIndexOf('<div', at), app.indexOf('>', at) + 1);
  const cls = classesOf(tag).split(/\s+/);

  it('finds the row next to the Pro button', () => {
    expect(at).toBeGreaterThan(0);
    expect(app.slice(at, at + 2000)).toContain('Upgrade to Pro');
  });

  it('wraps under 375 px and keeps one line from 375 px up', () => {
    expect(cls, 'interview-tab-head needs flex-wrap under 375 px').toContain('flex-wrap');
    expect(cls).toContain('min-[375px]:flex-nowrap');
    expect(cls).toContain('justify-between');
  });
});
