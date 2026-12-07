// The Pro modal must not sell Warm-Up. Warm-ups are free for everyone
// (10 a day, CLAUDE.md "what is free"), and the bank holds ~130 questions,
// so "200+ warm-up questions" as a Pro benefit was false twice over.
// Removed 2026-12-07 (founder: decide it yourself).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/app.jsx', import.meta.url), 'utf8');

describe('Pro modal copy: no warm-up claim', () => {
  it('no "N+ warm-up" count appears anywhere in the app', () => {
    expect(app).not.toMatch(/\d+\+\s*warm-?ups?\b/i);
  });
  it('the Pro feature list does not name warm-ups', () => {
    const start = app.indexOf('const renderProFeatureList');
    expect(start).toBeGreaterThan(0);
    const block = app.slice(start, app.indexOf('.map(feat =>', start));
    expect(block).not.toMatch(/warm-?up/i);
  });
});
