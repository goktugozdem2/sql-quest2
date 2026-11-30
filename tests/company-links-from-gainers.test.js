// Company pages linked from the Google pages that are gaining
// (C1, 2026-11-30; ledger "company pages linked from the gaining Google pages").
//
// The traffic-drop read (docs/reads/traffic-drop-2026-11-28.md, action 1)
// asks C1 to link the company pages from the pages Google is sending more
// people to, under the 11-28 decision that company pages come first until
// 2027-01-15. Three such pages linked no company page outside Capital One:
// the Capital One CodeSignal post, /challenges/aggregation/ and
// /challenges/subqueries/. COMPANY_LINKS in scripts/build-related-links.mjs
// adds three company pages to each one's related-links line.
//
// This test pins, on the BUILT site: each source carries each of its company
// links in content (nav and footer stripped), and each target is a live,
// indexable sitemap page. Proven by a deliberate break (2026-11-30): with the
// aggregation entry's spread removed from RELATED and the page rebuilt,
// "every source carries its company links in content" failed naming
// /challenges/aggregation/ → /amazon-sql-interview/, /revolut-sql-interview/
// and /stripe-sql-interview/.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { internalTargets, stripChrome, sitemapPaths, fileFor } from '../scripts/seo/inbound-links.mjs';
import { COMPANY_LINKS } from '../scripts/build-related-links.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');

const SOURCES = {
  '/challenges/aggregation/': COMPANY_LINKS.aggregation,
  '/challenges/subqueries/': COMPANY_LINKS.subqueries,
  '/blog/capital-one-codesignal-data-analyst-assessment/': COMPANY_LINKS.codesignal,
};

describe('company pages linked from the gaining Google pages', () => {
  it('every source carries its company links in content, on the built page', () => {
    const missing = [];
    for (const [src, links] of Object.entries(SOURCES)) {
      const f = fileFor(src);
      const got = f ? internalTargets(stripChrome(fs.readFileSync(f, 'utf8'))) : new Set();
      for (const [href] of links) if (!got.has(href)) missing.push(`${src} → ${href}`);
    }
    expect(missing).toEqual([]);
  });

  it('every target is a company page in the sitemap, built, not noindexed or redirected', () => {
    const sitemap = new Set(sitemapPaths(read('public', 'sitemap.xml')));
    const prune = JSON.parse(read('src', 'data', 'seo-prune.json'));
    const redirects = (JSON.parse(read('vercel.json')).redirects || []).map(r => r.source);
    for (const links of Object.values(SOURCES)) {
      for (const [href] of links) {
        expect(href).toMatch(/^\/[a-z0-9-]+-sql-interview\/$/);
        expect(sitemap.has(href), `${href} not in the sitemap`).toBe(true);
        expect(fileFor(href), `${href} has no built file`).toBeTruthy();
        expect(fs.readFileSync(fileFor(href), 'utf8')).not.toMatch(/<meta[^>]+name=["']robots["'][^>]+noindex/i);
        expect(prune.noindex || []).not.toContain(href);
        expect(redirects).not.toContain(href);
        expect(redirects).not.toContain(href.replace(/\/$/, ''));
      }
    }
  });

  it('leaves the two topic pages under #260\'s read alone', () => {
    const rel = read('scripts', 'build-related-links.mjs');
    const entry = name => (rel.match(new RegExp(`'challenges/${name}\\.html': \\{[\\s\\S]*?\\] \\},`)) || [''])[0];
    expect(entry('cte')).not.toMatch(/COMPANY_LINKS|-sql-interview\//);
    expect(entry('window-functions')).not.toMatch(/COMPANY_LINKS|-sql-interview\//);
  });
});
