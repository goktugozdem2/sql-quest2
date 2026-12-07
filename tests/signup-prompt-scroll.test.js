// The guest sign-up prompt must scroll on a short phone (A2 live QA
// 2026-12-01, docs/reads/live-qa-2026-12-01.md §3). The overlay was
// `fixed inset-0 … flex items-center` with no overflow: at 375x667 the pilot
// card (~886 px) put "Continue as guest", its only close control, at
// y 684–720, below the screen, and nothing scrolled. The live third-solve ask
// (signupAskAtThree) uses the same overlay and fitted by 1 px.
//
// The fix: the overlay scrolls (overflow-y-auto), aligns to the top
// (items-start, never items-center — a centred flex child that overflows is
// cut at the top, out of scroll reach), and the card carries my-auto, which
// centres it when it fits. These pin all three, and that the Tailwind build
// actually ships the classes.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');

function signupOverlay() {
  const start = app.indexOf('{showSignupPrompt && pathLayerOk(pathSignupLayer) && (');
  expect(start).toBeGreaterThan(0);
  const overlayTag = app.slice(start, app.indexOf('>', app.indexOf('<div', start)) + 1);
  const cardStart = app.indexOf('<div', start + overlayTag.length);
  const cardTag = app.slice(cardStart, app.indexOf('>', cardStart) + 1);
  const classes = tag => (tag.match(/className="([^"]*)"/) || [])[1]?.split(/\s+/) || [];
  return { overlayTag, overlay: classes(overlayTag), card: classes(cardTag), start };
}

describe('the guest sign-up prompt on a short screen', () => {
  it('the overlay scrolls and is top-aligned, never centred', () => {
    const { overlayTag, overlay } = signupOverlay();
    expect(overlayTag).toContain('data-testid="signup-prompt-overlay"');
    expect(overlay).toContain('fixed');
    expect(overlay).toContain('inset-0');
    expect(overlay).toContain('overflow-y-auto');
    expect(overlay).toContain('items-start');
    expect(overlay).not.toContain('items-center');
  });

  it('the card centres itself with my-auto (centred when it fits, top when it does not)', () => {
    const { card } = signupOverlay();
    expect(card).toContain('my-auto');
    expect(card).toContain('max-w-md');
  });

  it('"Continue as guest" stays inside the scrolling overlay and closes it', () => {
    const { start } = signupOverlay();
    const btn = app.indexOf('data-testid="signup-prompt-continue-guest"', start);
    expect(btn).toBeGreaterThan(start);
    const tail = app.slice(btn, app.indexOf('</button>', btn));
    expect(tail).toContain('onClick={() => setShowSignupPrompt(false)}');
    expect(tail).toContain('Continue as guest');
  });

  it('the built stylesheet ships every class the fix relies on', () => {
    const css = fs.readFileSync(path.join(ROOT, 'public/styles.css'), 'utf8');
    for (const rule of ['.overflow-y-auto{', '.items-start{', '.my-auto{']) {
      expect(css, rule).toContain(rule);
    }
  });
});
