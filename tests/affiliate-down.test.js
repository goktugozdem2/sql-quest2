// /affiliate/ was taken down 2026-12-14 (founder: educators get a paid
// platform, never free Pro). The page promised partners "a free lifetime Pro
// account", quoted $19/month and a $199 lifetime plan that no longer exist,
// sent applications to can@sqlquest.app (no routing rule; catch-all drops)
// and stated a traffic share with no source. It had no source under src/, so
// it could not be fixed by a generator — it is gone, and the URL redirects to
// the homepage until a partner page with founder-set terms is written.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));

describe('/affiliate/ is down', () => {
  it('ships no affiliate page in public/ or src/', () => {
    expect(existsSync(root('public/affiliate/index.html'))).toBe(false);
    expect(existsSync(root('public/affiliate.html'))).toBe(false);
    expect(existsSync(root('src/affiliate.html'))).toBe(false);
  });

  it('redirects /affiliate/ and /affiliate to the homepage', () => {
    const vercel = JSON.parse(readFileSync(root('vercel.json'), 'utf8'));
    for (const source of ['/affiliate/', '/affiliate']) {
      const rule = (vercel.redirects || []).find(r => r.source === source && !r.has);
      expect(rule, source).toBeTruthy();
      expect(rule.destination).toBe('/');
    }
  });
});
