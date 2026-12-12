// Technical SEO checks from the GSC pipeline task (2026-09-25, item 6),
// pinned against the BUILT pages in public/ — what crawlers are served.
// Each was checked live the same day (and against Google's own URL
// Inspection for the app URLs); these tests keep them true.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { collectBankFacts } from '../scripts/build-llms-txt.js';
import { bankCountLabel } from '../src/utils/display-count.js';
import { freeTierFlags } from './free-tier-state.js';

const QUOTA_ON = freeTierFlags().freeQuota;

const ROOT = new URL('../', import.meta.url).pathname;
const BANK = collectBankFacts(ROOT);   // the live bank, read the way the build reads it
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

function htmlFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...htmlFiles(rel));
    else if (e.name.endsWith('.html')) out.push(rel);
  }
  return out;
}

describe('the app URLs', () => {
  const robots = read('public/robots.txt');
  const defaultGroup = robots.split(/\n(?=User-agent:)/).find(g => /User-agent: \*/.test(g));

  it('robots.txt closes /app.html and every parameterised app URL', () => {
    for (const rule of ['Disallow: /app.html', 'Disallow: /app/?', 'Disallow: /app?']) expect(defaultGroup).toContain(rule);
  });

  it('robots.txt leaves /app/ itself crawlable — on purpose', () => {
    // A robots-blocked page's noindex is never read, and Google can index
    // the bare URL from links ("Indexed, though blocked by robots.txt").
    // Crawlable + noindex is what keeps it out: URL Inspection 2026-09-25
    // reads /app/ and /app.html as "Excluded by 'noindex' tag".
    expect(defaultGroup).not.toMatch(/^Disallow: \/app\/?\s*$/m);
  });

  it('both app URLs are noindex and canonical to /app/; /app.html redirects there', () => {
    for (const f of ['public/app/index.html', 'public/app.html']) {
      const html = read(f);
      expect(html, f).toMatch(/<meta name="robots" content="noindex, follow">/);
      expect(html, f).toContain('<link rel="canonical" href="https://sqlquest.app/app/">');
    }
    expect(JSON.parse(read('vercel.json')).cleanUrls).toBe(true);   // /app.html → 308 /app/
  });
});

describe('the app shell answers X-Robots-Tag: noindex, follow — and nothing else does', () => {
  // 2026-11-30 (docs/reads/traffic-drop-2026-11-28.md, bing-drop-2026-11-22.md):
  // Bing holds ~850 parameterised app URLs (/app/?challenge=…&src=…) it
  // indexed bare while robots.txt blocked them. bingbot may fetch them again
  // (robots.txt, 11-22) and the shell carries <meta name="robots" noindex>;
  // the response header says the same thing before any HTML is parsed. It
  // must never reach a page we want indexed, the sitemap, robots.txt or /api/.
  //
  // Vercel matches a header source against the PATHNAME only — the query
  // string is a separate `has: [{type: 'query'}]` condition — so
  // /app/?challenge=91&src=x is matched as /app/. The compiled forms below
  // are @vercel/routing-utils 6.6.1 `sourceToRegex(source).src` (read
  // 2026-11-30, the same way as the host rules' table above); a source not in
  // this table fails until its compiled form is read from that package.
  const COMPILED = {
    '/app': '^\\/app$',
    '/app/': '^\\/app\\/$',
    '/app/(.*)': '^\\/app(?:\\/(.*))$',
    '/app.html': '^\\/app\\.html$',
  };
  const isXRobots = (h) => h.key.toLowerCase() === 'x-robots-tag';
  const rules = JSON.parse(read('vercel.json')).headers.filter(r => r.headers.some(isXRobots));
  const xRobotsFor = (url) => {
    const p = new URL(url, 'https://sqlquest.app').pathname;
    return rules.filter(r => new RegExp(COMPILED[r.source]).test(p))
      .flatMap(r => r.headers.filter(isXRobots).map(h => h.value));
  };

  it('every X-Robots-Tag rule is an app-shell source, unconditional, "noindex, follow"', () => {
    expect(rules.map(r => r.source).sort()).toEqual(Object.keys(COMPILED).sort());
    for (const r of rules) {
      expect(r.has, `${r.source}: a has/missing condition would narrow it`).toBeUndefined();
      expect(r.missing, r.source).toBeUndefined();
      for (const h of r.headers.filter(isXRobots)) expect(h.value, r.source).toBe('noindex, follow');
    }
  });

  it('the app URLs carry it, with and without a query string', () => {
    const linked = [...read('public/index.html').matchAll(/href="(\/app\/\?[^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
    expect(linked.length).toBeGreaterThan(0);
    for (const u of ['/app', '/app/', '/app.html', '/app/index.html', '/app/?challenge=91&src=x',
      '/app/?company=Stripe&goal=interview', '/app?challenge=91', '/app.html?sector=finans', ...linked]) {
      expect(xRobotsFor(u), u).toContain('noindex, follow');
    }
  });

  it('real pages, the sitemap, robots.txt, /api/ and the app\'s own assets do not', () => {
    for (const u of ['/', '/sql-exercises/', '/capital-one-sql-interview/', '/stripe-sql-interview/',
      '/questions/second-highest-salary/', '/questions/', '/blog/', '/sitemap.xml', '/robots.txt',
      '/llms.txt', '/api/geo/', '/api/u?handle=x', '/u/someone', '/app.js', '/app.js.map', '/data.js',
      '/styles.css', '/apple-sql-interview/', '/apple-sql-interview.html', '/application/']) {
      expect(xRobotsFor(u), u).toEqual([]);
    }
  });

  it('no sitemap URL and no built file outside the app shell gets it', () => {
    const locs = [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    expect(locs.length).toBeGreaterThan(300);
    for (const loc of locs) expect(xRobotsFor(loc), loc).toEqual([]);
    const files = [];
    const walk = (dir) => {
      for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
        const rel = path.join(dir, e.name);
        if (e.isDirectory()) walk(rel); else files.push('/' + path.relative('public', rel));
      }
    };
    walk('public');
    expect(files.length).toBeGreaterThan(400);
    const hit = files.filter(f => xRobotsFor(f).length);
    expect(hit.sort()).toEqual(['/app.html', '/app/index.html']);
  });
});

describe('one host: every other host the project answers on redirects to sqlquest.app', () => {
  // 2026-11-25 (G1, R1-3): sql-quest2.vercel.app served a full 200 copy of
  // the site; search engines indexed it and the week's only AI-search
  // citation credited sql-quest2.vercel.app/llms.txt instead of sqlquest.app.
  //
  // 2026-11-26 (C1, live QA #413): the first rule, source "/:path*", matched
  // only file paths (/app.js, /robots.txt) — every page stayed 200. Vercel
  // compiles a source with path-to-regexp in STRICT mode (@vercel/routing-utils
  // sourceToRegex, strict: true), so "/:path*" becomes
  // ^(?:\/((?:[^\/]+?)(?:\/(?:[^\/]+?))*))?$ — which matches neither "/" nor
  // any path ending in "/", i.e. every page under trailingSlash: true.
  // "/(.*)" compiles to ^(?:\/(.*))$ and matches every path. Never go back to
  // ":path*" on a host rule. Status: `permanent` wins over `statusCode` in
  // Vercel's converter and gives 308; a 301 needs statusCode alone.
  const redirects = JSON.parse(read('vercel.json')).redirects;
  const HOSTS = ['www.sqlquest.app', 'sql-quest2.vercel.app'];
  const hostOf = (r) => (r.has || []).find(h => h.type === 'host')?.value;
  for (const host of HOSTS) {
    it(`${host} → https://sqlquest.app/$1 for every path, 301`, () => {
      const rule = redirects.find(r => hostOf(r) === host);
      expect(rule, host).toBeTruthy();
      expect(rule.source).toBe('/(.*)');
      expect(rule.destination).toBe('https://sqlquest.app/$1');
      expect(rule.statusCode).toBe(301);
      expect('permanent' in rule, 'permanent overrides statusCode (308)').toBe(false);
    });
  }
  it('the host rules come before every path rule (a path rule would fire first on the other host)', () => {
    expect(redirects.slice(0, HOSTS.length).map(hostOf).sort()).toEqual([...HOSTS].sort());
  });

  // Behaviour, not only the string (A1, 2026-11-27): the regex Vercel builds
  // from each host rule's source, copied from @vercel/routing-utils 6.6.1
  // `sourceToRegex(source).src`. A source not in this table fails until its
  // compiled form is read from that package and added here, so a rule cannot
  // move back to "/:path*" (which matched neither "/" nor "/app/") unseen.
  const COMPILED = {
    '/(.*)': '^(?:\\/(.*))$',
    '/:path*': '^(?:\\/((?:[^\\/]+?)(?:\\/(?:[^\\/]+?))*))?$',
  };
  const PATHS = ['/', '/app/', '/blog/', '/sql-exercises/', '/questions/second-highest-salary/', '/app.js', '/robots.txt', '/sitemap.xml'];
  for (const host of HOSTS) {
    it(`${host}: "/", every directory path and every file path redirect to the same path on https://sqlquest.app`, () => {
      const rule = redirects.find(r => hostOf(r) === host);
      const src = COMPILED[rule.source];
      expect(src, `compiled form of ${rule.source} unknown — read it from @vercel/routing-utils`).toBeTruthy();
      for (const p of PATHS) {
        const m = p.match(new RegExp(src));
        expect(m, `${host}${p} would be served on that host`).toBeTruthy();
        expect(rule.destination.replace('$1', m[1] ?? '')).toBe(`https://sqlquest.app${p}`);
      }
    });
  }
  it('no host rule fires on sqlquest.app itself (no loop)', () => {
    for (const r of redirects.filter(hostOf)) {
      expect(hostOf(r)).not.toBe('sqlquest.app');
      expect(r.destination.startsWith('https://sqlquest.app/')).toBe(true);
    }
  });
});

describe('the sitemap lists only pages meant to be indexed', () => {
  const locs = [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const fileFor = (loc) => {
    const p = loc.replace('https://sqlquest.app', '');
    if (p === '/') return 'public/index.html';
    return [`public${p}index.html`, `public${p.replace(/\/$/, '')}.html`].find(exists) || null;
  };

  it('every URL is a built page', () => {
    expect(locs.length).toBeGreaterThan(300);
    for (const loc of locs) expect(fileFor(loc), loc).not.toBeNull();
  });

  it('no noindex page and no app URL is in it', () => {
    for (const loc of locs) {
      expect(loc).not.toMatch(/\/app(\/|\.html|\?|$)/);
      expect(read(fileFor(loc)), loc).not.toMatch(/<meta name="robots" content="noindex/);
    }
  });
});

describe('homepage and hub claims match the data', () => {
  const home = read('public/index.html');

  it('the Capital One card states the mock as built: 6 MCQ, 1 SQL, 8 MCQ (2026-12-12)', () => {
    const mocks = read('src/data/mock-interviews.js');
    const block = mocks.slice(mocks.indexOf("id: 'capital-one-codesignal'"), mocks.indexOf("id: 'capital-one-codesignal'") + 3000);
    expect(block).toMatch(/questionsCount: 15, \/\/ 6 multiple choice .* → 1 written SQL .* → 8 multiple choice/);
    expect(home).toContain('6 MCQ, 1 SQL, 8 MCQ');
    expect(home).not.toMatch(/8 MCQ \+ 6 written|12 MCQ \+ 2 written|12 multiple-choice and 2 written/);
  });

  it('the Turkish banner is not in the served HTML — the script writes it for a Turkish visitor', () => {
    expect(home).toMatch(/<div class="tr-banner" id="trBanner" lang="tr"><\/div>/);
    const visible = home.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
    expect(visible).not.toContain('SQL Quest artık Türkçe');
  });

  it('the interview hub title and description state the live counts', () => {
    const hub = read('public/sql-interview-prep/index.html');
    const companies = fs.readdirSync(path.join(ROOT, 'public')).filter(d => /-sql-interview$/.test(d) && exists(`public/${d}/index.html`)).length;
    expect(companies).toBeGreaterThanOrEqual(30);
    const title = hub.match(/<title>([^<]*)<\/title>/)[1];
    // 2026-12-12: the title is aimed at "sql interview preparation course"
    // and carries no count (tests/interview-hub-plan.test.js pins its words);
    // a count, if one comes back, must be the live one, and the hero says it.
    for (const m of title.matchAll(/(\d+) Company Tracks/g)) expect(Number(m[1])).toBe(companies);
    expect(hub).toContain(`${companies} company tracks`);
    expect(hub).toContain(`${bankCountLabel(BANK.challengeCount)} challenges`);
    expect(hub).not.toMatch(/12 Company-Specific Tracks|200\+ challenges/);
  });

  it('a company page title that counts its problems states its tagged-challenge count', () => {
    // Shopify, 2026-09-25: "(2026): 15 Practice Problems" — the count must follow the tags.
    let checked = 0;
    for (const c of BANK.companies) {
      const f = `public/${c.slug}/index.html`;
      if (!exists(f)) continue;
      const m = read(f).match(/<title>[^<]*?(\d+) Practice Problems/);
      if (!m) continue;
      expect(Number(m[1]), c.slug).toBe(c.taggedChallenges);
      checked++;
    }
    expect(checked).toBeGreaterThanOrEqual(1);
  });

  it('every "N of M" free-share claim on the site is the one pair from the bank', () => {
    const free = BANK.freeChallengeCount;
    const label = bankCountLabel(BANK.challengeCount);
    for (const f of htmlFiles('public')) {
      const text = read(f).replace(/<!--[\s\S]*?-->/g, '');
      for (const m of text.matchAll(/\b(\d{3}) of (?:the )?(\d{3}\+?)(?!\d)/g)) {
        if (/accounts|rows|transactions/.test(text.slice(m.index, m.index + 60))) continue;   // dataset facts, not the bank
        // Under the free quota (2026-09-26) there is no free share: any such pair is stale.
        if (QUOTA_ON) expect(`${m[1]} of ${m[2]}`, `${f}: a free-share pair while freeQuota is on`).toBe('');
        else expect(`${m[1]} of ${m[2]}`, f).toBe(`${free} of ${label}`);
      }
    }
  });
});
