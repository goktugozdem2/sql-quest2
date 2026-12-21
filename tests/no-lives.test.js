// The lives are gone (2026-12-21, design review B, challenge screen: "can
// sistemi (3 can) — ölüyor muyum? Oyun kalıntısı; kafa karıştırıyor").
// Measured before removing: nothing in the app ever took a life. `lives`
// was set to 3 on every load, reset and logout and never decremented, so
// the header always drew three full hearts that answered to nothing.
// Removed: the hearts in the header, the state, the field in the saves and
// the PixelHeart drawing. Old saved blobs keep a stale `lives` key; nothing
// reads it.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');

describe('no lives', () => {
  it('no lives state, setter, heart drawing or header slot', () => {
    expect(app).not.toMatch(/\[lives, setLives\]/);
    expect(app).not.toMatch(/\bsetLives\(/);
    expect(app).not.toContain('PixelHeart');
    expect(app).not.toContain('title="Lives"');
  });
  it('no save writes a lives field', () => {
    expect(app).not.toMatch(/^\s*lives,\s*$/m);
    expect(app).not.toMatch(/\blives:\s/);
  });
  it('the coin and the streak are still drawn', () => {
    expect(app).toContain('title="XP"');
    expect(app).toContain('<PixelFlame');
  });
});
