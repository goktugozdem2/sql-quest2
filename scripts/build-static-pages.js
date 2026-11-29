import fs from 'fs';
import path from 'path';

const __dirname = import.meta.dirname;
const rootDir = path.resolve(__dirname, '..');

// 2026-09-06: root pages are DISCOVERED, not listed. Every src/<slug>.html is a
// page (index and app included); the only exclusion is weekly, which
// scripts/build-weekly.js renders itself. The hand-kept list this replaces
// meant a new page that nobody added here was silently never built — the
// sitemap entry pointed at a 404 and validate-build never noticed, because it
// checks app.js/data.js/styles.css/index.html only. Found while writing the
// seo-page fleet task (scripts/agent/tasks/seo-page.md); with discovery, a
// page PR that touches only src/*.html and the sitemap publishes on merge.
const ROOT_PAGE_EXCLUDE = new Set(['weekly']);
const htmlSlugsIn = dir => fs.readdirSync(path.join(rootDir, dir))
  .filter(f => f.endsWith('.html'))
  .map(f => f.slice(0, -'.html'.length))
  .sort();
const rootPages = htmlSlugsIn('src').filter(slug => !ROOT_PAGE_EXCLUDE.has(slug));

// 2026-09-07: the challenge topic pages (/challenges/<slug>/) are discovered
// the same way, from src/challenges/<slug>.html. Until today they were the
// only pages on the site with no source under src/ — hand-kept under public/
// — so they never went through withTracking() and wrote no landing_view, and
// their counts ("20+", "30+", "15+") drifted from the bank with nothing to
// catch it (tests/site-counts.test.js now binds them). A new topic page needs
// only the src file and a sitemap entry.
// /challenges/ itself (src/challenges/index.html) is a HUB, not a topic page:
// it carries no challenge cards and no TOPIC_PAGES spec, and it publishes at
// /challenges/ rather than /challenges/<slug>/. It is excluded from the topic
// list and copied by copyChallengeIndex() below — it still builds, to
// public/challenges/index.html. tests/site-counts.test.js excludes the same
// slug (TOPIC_INDEX) from the spec-per-page rule and binds its card counts
// instead. Shipped 2026-09-07, when /challenges/ was still a 404 under five
// live topic pages.
const CHALLENGE_PAGE_EXCLUDE = new Set(['index']);
const challengePages = htmlSlugsIn(path.join('src', 'challenges'))
  .filter(slug => !CHALLENGE_PAGE_EXCLUDE.has(slug));

const blogPosts = [
  'validate-ai-generated-sql',
  // Recovered 2026-08-04. This post was live and earning (157 impressions,
  // 5 clicks in GSC) but existed only as a built file under public/ with no
  // source here — so it had no analytics, no quiz, and no way to be rebuilt.
  // It predates the src/ layout; commit 409cf43 replaced the repo around it.
  'faang-sql-interview-guide',
  'row-number-vs-rank-vs-dense-rank',
  'where-vs-having',
  'is-null-vs-equals-null',
  'sql-running-total',
  'sql-anti-join',
  'sql-join-nedir',
  'sql-cte-nedir',
  'left-join-vs-inner-join',
  'what-is-a-cte-in-sql',
  'recursive-cte-explained',
  'sql-joins-explained',
  'window-functions-tutorial',
  'null-handling-mistakes',
  'sql-cte-tutorial',
  'sql-for-fraud-analytics',
  'sql-group-by-tutorial',
  'sql-case-when-tutorial',
  'sql-for-ai-company-interviews',
  'time-series-sql-hardware-interviews',
  'capital-one-codesignal-data-analyst-assessment',
  'revolut-data-analyst-sql-screen',
  // 2026-11-23: the three sector posts (docs/reads/sector-articles-keywords-2026-11-23.md).
  'banking-sql-interview-questions',
  'payments-sql-interview-questions',
  'ecommerce-sql-interview-questions',
];

// First-party landing analytics. Injected here rather than pasted into each
// page so coverage cannot drift: the next landing page gets it for free.
//
// Anchored to the Vercel insights script, which every page except app.html
// already carries — app.html is excluded on purpose, since the app has richer
// instrumentation of its own and would only burn the shared 50k/month Hobby
// event cap. See src/track.js for why we write our own events at all.
const VERCEL_INSIGHTS = '<script defer src="/_vercel/insights/script.js"></script>';
const TRACK_TAG = '<script defer src="/track.js"></script>';

let injected = 0;
let skipped = [];

// app.html is the ONLY deliberate exclusion. It has richer first-party
// instrumentation already, and adding a second pageview source would only
// burn the shared Hobby event cap.
const NO_TRACKING = new Set(['src/app.html']);

function withTracking(html, srcRelative) {
  // The presence check must match the TAG, not the substring. src/index.html,
  // the two variant landing pages and sql-for-the-ai-era mention "/track.js"
  // inside a comment, which made the old `includes('/track.js')` skip them —
  // so the homepage, the very door the AI-recommended traffic lands on, never
  // wrote a landing_view or a CTA click between 08-05 and 09-05 (the comment
  // landed ~08-04; the pages were tracked 07-28..08-04). Found 2026-09-03,
  // live again from 09-06 — read those pages from that date only (see
  // docs/agent/metrics.md, shared traps).
  if (html.includes('src="/track.js"')) return html;     // already present
  if (NO_TRACKING.has(srcRelative)) { skipped.push(srcRelative); return html; }

  if (html.includes(VERCEL_INSIGHTS)) {
    injected++;
    return html.replace(VERCEL_INSIGHTS, VERCEL_INSIGHTS + '\n  ' + TRACK_TAG);
  }
  // The 10 blog posts carry no Vercel insights tag, so they were invisible on
  // BOTH sides — no pageviews anywhere, despite being SEO landing pages in
  // every practical sense. Anchor on </body> instead of skipping them.
  if (html.includes('</body>')) {
    injected++;
    return html.replace('</body>', '  ' + TRACK_TAG + '\n</body>');
  }
  skipped.push(srcRelative);
  return html;
}

function copyFile(srcRelative, destRelative) {
  const src = path.join(rootDir, srcRelative);
  const dest = path.join(rootDir, destRelative);

  if (!fs.existsSync(src)) {
    throw new Error(`Missing static source page: ${srcRelative}`);
  }

  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (srcRelative.endsWith('.html')) {
    fs.writeFileSync(dest, withTracking(fs.readFileSync(src, 'utf8'), srcRelative));
  } else {
    fs.copyFileSync(src, dest);
  }
}

function copyRootPage(slug) {
  const fileName = `${slug}.html`;
  copyFile(`src/${fileName}`, `public/${fileName}`);

  if (slug !== 'index') {
    copyFile(`src/${fileName}`, `public/${slug}/index.html`);
  }
}

for (const slug of rootPages) {
  copyRootPage(slug);
}

for (const slug of challengePages) {
  copyFile(`src/challenges/${slug}.html`, `public/challenges/${slug}/index.html`);
}

copyFile('src/challenges/index.html', 'public/challenges/index.html');

copyFile('src/blog/index.html', 'public/blog/index.html');

for (const slug of blogPosts) {
  copyFile(`src/blog/${slug}.html`, `public/blog/${slug}/index.html`);
}

copyFile('src/track.js', 'public/track.js');

// Real-user page speed (metric web_vitals, 2026-11-24): Google's web-vitals,
// the attribution-free IIFE (defines window.webVitals), served from our own
// origin as /web-vitals.js. track.js and the /app shell load it lazily. The
// installed version must equal the exact pin in package.json, which
// tests/web-vitals.test.js binds to VITALS_LIB in track.js and the module.
{
  const pkgDir = path.join(rootDir, 'node_modules', 'web-vitals');
  const pinned = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8')).dependencies['web-vitals'];
  const installed = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8')).version;
  if (installed !== pinned) {
    throw new Error(`web-vitals ${installed} installed, package.json pins ${pinned} — run npm ci`);
  }
  const iife = fs.readFileSync(path.join(pkgDir, 'dist', 'web-vitals.iife.js'), 'utf8')
    .replace(/\n?\/\/# sourceMappingURL=\S+\s*$/, '\n');
  fs.writeFileSync(path.join(rootDir, 'public', 'web-vitals.js'),
    `/*! web-vitals ${installed} | Apache-2.0 | (c) Google LLC | github.com/GoogleChrome/web-vitals */\n` + iife);
}
copyFile('src/blog-quiz.js', 'public/blog-quiz.js');

console.log(`[build-static-pages] copied ${rootPages.length} root pages, ${challengePages.length} challenge topic pages (+ the /challenges/ hub) and ${blogPosts.length} blog posts`);
console.log(`[build-static-pages] tracking injected into ${injected} page copies` +
  (skipped.length ? `; no insights tag on ${[...new Set(skipped)].join(', ')}` : ''));
