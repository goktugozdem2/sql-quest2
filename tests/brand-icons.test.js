// Real platform logos on the share buttons (2026-12-21, design review B,
// "Paylaşım / sosyal": "sosyal ikonlar uydurma; gerçek logolarını marka
// kurallarına göre kullan; X artık bu logo değil"). Before: an emoji 𝕏 on
// the old Twitter blue (#1DA1F2), a ↗ arrow for Reddit, a briefcase for
// LinkedIn, a chat bubble for WhatsApp, "in" as LinkedIn's label. Now the X,
// Reddit and WhatsApp marks from simple-icons (CC0) in src/components/
// BrandIcon.js; LinkedIn in words (its mark is not in simple-icons, removed
// at LinkedIn's request; founder chose words over downloading it).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { BrandIcon } from '../src/components/BrandIcon.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const app = read('src/app.jsx');
const profile = read('src/components/PublicProfile.jsx');
const i18n = read('src/utils/i18n.js');
// src/data/brand-marks.js is a classic script bundled into data.js
const sandbox = { window: {} };
vm.runInNewContext(read('src/data/brand-marks.js'), sandbox);
const BRAND_PATHS = sandbox.window.brandMarks;

describe('the brand marks', () => {
  it('ride in data.js, not in the app bundle', () => {
    expect(read('scripts/data-files.js')).toContain("'brand-marks.js'");
    expect(read('src/components/BrandIcon.js')).not.toMatch(/M14\.234 10\.162/);
  });
  it('X, Reddit and WhatsApp have a path; LinkedIn has none', () => {
    expect(Object.keys(BRAND_PATHS).sort()).toEqual(['reddit', 'whatsapp', 'x']);
    for (const d of Object.values(BRAND_PATHS)) expect(d).toMatch(/^M[\d.]/);
    // the X mark, not the bird: simple-icons 16.16.0 x.svg
    expect(BRAND_PATHS.x.startsWith('M14.234 10.162 22.977 0h-2.072')).toBe(true);
  });
  it('BrandIcon draws an svg in the text colour, and nothing for an unknown name', () => {
    const calls = [];
    globalThis.window = { brandMarks: BRAND_PATHS, React: { createElement: (t, p, ...c) => { calls.push([t, p]); return { t, p, c }; } } };
    const el = BrandIcon({ name: 'x' });
    expect(el.t).toBe('svg');
    expect(el.p.fill).toBe('currentColor');
    expect(el.p['data-brand']).toBe('x');
    expect(BrandIcon({ name: 'linkedin' })).toBe(null);
    delete globalThis.window;
  });
});

describe('no made-up icon is left on a share button', () => {
  it('no 𝕏 emoji, no old Twitter blue, no arrow for Reddit', () => {
    for (const src of [app, profile, i18n]) {
      expect(src).not.toContain('𝕏');
      expect(src).not.toContain('#1DA1F2');
      expect(src).not.toMatch(/↗ Reddit|>↗</);
    }
  });
  it('LinkedIn is named in words, never a briefcase or "in"', () => {
    expect(app).not.toMatch(/shareToplatform\('linkedin'[^\n]*<Icon name="Briefcase"/);
    expect(i18n).not.toMatch(/btnLinkedin: 'in'/);
  });
  it('every X, Reddit and WhatsApp share button carries its mark', () => {
    const lines = app.split('\n');
    // the button's own lines: from the match to its closing </button>
    const after = (re) => lines.flatMap((l, i) => {
      if (!re.test(l)) return [];
      const end = lines.findIndex((x, j) => j >= i && x.includes('</button>'));
      return [lines.slice(i, end + 1).join('\n')];
    });
    for (const [re, mark] of [
      [/onShare\('twitter'\)|shareToplatform\('twitter'|data-testid="hard-share-twitter"/, 'x'],
      [/onShare\('reddit'\)|shareToplatform\('reddit'/, 'reddit'],
      [/shareToplatform\('whatsapp'/, 'whatsapp'],
    ]) {
      const blocks = after(re).filter(b => !b.includes('case '));
      expect(blocks.length, mark).toBeGreaterThan(0);
      for (const b of blocks) expect(b, `${mark}: ${b.slice(0, 80)}`).toContain(`<BrandIcon name="${mark}" />`);
    }
  });
  it('the public profile shares to X with the mark', () => {
    expect(profile).toContain('<BrandIcon name="x" /> X');
  });
});
