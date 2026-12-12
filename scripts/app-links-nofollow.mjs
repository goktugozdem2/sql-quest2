// rel="nofollow" on every link into the app that carries a query string
// (founder: "find the Bing problem and fix it", 2026-12-12).
//
// What the data says (docs/reads/bing-drop-2026-12-12.md):
//   - Bing clicks slid 280 → ~25 a week from 09-19; /sql-exercises/ is still
//     indexed but fell from position 6 to 11, and untouched blog posts fell in
//     the same weeks. A site-level demotion, nothing served wrong today.
//   - `in_index − blocked_by_robots` in bing_crawl_daily ran 221 → 17 between
//     10-05 and 12-10: Bing's count is ~800 bare /app/?… URLs and almost none
//     of our real pages.
//   - The static pages link the app under ~1,430 DIFFERENT query strings
//     (`?challenge=91&src=question-<slug>` is a new URL on every page). Each
//     is the same noindex shell. Bing may fetch them again since 11-22 so it
//     can read that noindex, but it crawls 9–36 pages a day and every new
//     page we publish mints more of them.
//
// This step stops the minting: a crawler is told not to follow a
// parameterised app link at all. The ~800 Bing already holds still clear
// only as it recrawls them (or when the founder blocks the directory in
// Bing Webmaster Tools). People are unaffected — rel does nothing in a
// browser. The bare /app/ link keeps passing through: it is one URL.
//
// Runs after stamp-app-src.mjs, which turns bare /app/ links on some pages
// into /app/?src=<page> (the first build ran before it and missed 12).
// Runs AFTER every page exists and walks public/** (the question pages are
// written straight into public/), like footer-partner-link.mjs. Idempotent.
// Undo: drop this step from `npm run build` and rebuild.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// /app?…, /app/?…, /app.html?…, with or without the host.
export const APP_QUERY_HREF = /^(?:https:\/\/(?:www\.)?sqlquest\.app)?\/app(?:\/|\.html)?\?/;
const ANCHOR = /<a\b[^>]*>/g;

export function withNofollow(html) {
  return html.replace(ANCHOR, tag => {
    const href = /\bhref="([^"]*)"/.exec(tag);
    if (!href || !APP_QUERY_HREF.test(href[1])) return tag;
    const rel = /\brel="([^"]*)"/.exec(tag);
    if (!rel) return tag.replace(href[0], `${href[0]} rel="nofollow"`);
    if (/\bnofollow\b/.test(rel[1])) return tag;
    return tag.replace(rel[0], `rel="${`${rel[1]} nofollow`.trim()}"`);
  });
}

// The inverse, for tests that compare a built page with its source or with a
// generator's output: the page as it was before this step.
export function withoutNofollow(html) {
  return html.replace(ANCHOR, tag => {
    const href = /\bhref="([^"]*)"/.exec(tag);
    if (!href || !APP_QUERY_HREF.test(href[1])) return tag;
    return tag.replace(' rel="nofollow"', '').replace(/\brel="([^"]*?) nofollow"/, 'rel="$1"');
  });
}

// The product shell is not a page of links to itself.
const SKIP = new Set(['app.html', 'app/index.html']);

// The weekly pages (public/weekly.html, public/weekly/**) are date-stamped,
// built by `npm run build:weekly` and never committed with a site change, so
// the main build leaves them alone and that chain runs this with --weekly.
// (CI caught it: the first version walked the committed weekly.html, which a
// site PR never rebuilds.)
const isWeekly = rel => rel === 'weekly.html' || rel === 'weekly' || rel.startsWith(`weekly${path.sep}`);

export function htmlFiles(dir, { weekly = false } = {}, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const rel = path.relative(base, p);
    if (e.isDirectory()) { if (weekly || !isWeekly(rel)) htmlFiles(p, { weekly }, base, out); } else if (e.name.endsWith('.html') && !SKIP.has(rel) && isWeekly(rel) === weekly) out.push(p);
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const pub = path.join(ROOT, 'public');
  let changed = 0;
  for (const f of htmlFiles(pub, { weekly: process.argv.includes('--weekly') })) {
    const before = fs.readFileSync(f, 'utf8');
    const after = withNofollow(before);
    if (after !== before) { fs.writeFileSync(f, after); changed += 1; }
  }
  console.log(`[app-links-nofollow] ${changed} pages changed`);
}
