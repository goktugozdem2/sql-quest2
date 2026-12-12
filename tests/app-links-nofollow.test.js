// Every link into the app that carries a query string is rel="nofollow"
// (2026-12-12, the Bing fix: scripts/app-links-nofollow.mjs). The static
// pages link the one noindex app shell under ~1,430 different query strings;
// Bing's index filled with them while our real pages fell out of it.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { withNofollow, htmlFiles, APP_QUERY_HREF } from '../scripts/app-links-nofollow.mjs';

const PUB = path.resolve(import.meta.dirname, '../public');

describe('withNofollow', () => {
  it('marks a parameterised app link, whatever the spelling of the path', () => {
    for (const href of ['/app/?challenge=91&amp;src=x', '/app?pro=1', '/app.html?ff=1', 'https://sqlquest.app/app/?interview=m']) {
      expect(withNofollow(`<a class="btn" href="${href}" data-track="t">Go</a>`)).toBe(`<a class="btn" href="${href}" rel="nofollow" data-track="t">Go</a>`);
    }
  });

  it('leaves the bare app link, other links and other sites alone', () => {
    for (const a of ['<a href="/app/">Open</a>', '<a href="/app">Open</a>', '<a href="/questions/x/">Q</a>', '<a href="https://example.com/app/?x=1">E</a>', '<a href="/apple-sql-interview/?x=1">A</a>']) {
      expect(withNofollow(a)).toBe(a);
    }
  });

  it('adds to an existing rel instead of writing a second one, and is idempotent', () => {
    const once = withNofollow('<a rel="noopener" href="/app/?a=1" target="_blank">x</a>');
    expect(once).toBe('<a rel="noopener nofollow" href="/app/?a=1" target="_blank">x</a>');
    expect(withNofollow(once)).toBe(once);
    expect(withNofollow('<a href="/app/?a=1" rel="nofollow">x</a>')).toBe('<a href="/app/?a=1" rel="nofollow">x</a>');
  });
});

describe('the built pages', () => {
  const files = htmlFiles(PUB);

  it('carry no followable parameterised app link', () => {
    expect(files.length).toBeGreaterThan(400);
    const bad = [];
    let seen = 0;
    for (const f of files) {
      for (const [tag] of fs.readFileSync(f, 'utf8').matchAll(/<a\b[^>]*>/g)) {
        const href = /\bhref="([^"]*)"/.exec(tag);
        if (!href || !APP_QUERY_HREF.test(href[1])) continue;
        seen += 1;
        if (!/\brel="[^"]*\bnofollow\b[^"]*"/.test(tag)) bad.push(`${path.relative(PUB, f)}: ${href[1]}`);
      }
    }
    expect(seen).toBeGreaterThan(1500);
    expect(bad.slice(0, 10)).toEqual([]);
  });

  it('leaves the weekly pages to their own build (they are never committed with a site change)', () => {
    const rel = files.map(f => path.relative(PUB, f));
    expect(rel.filter(r => r === 'weekly.html' || r.startsWith('weekly/'))).toEqual([]);
    const weekly = htmlFiles(PUB, { weekly: true }).map(f => path.relative(PUB, f));
    expect(weekly).toContain('weekly.html');
    expect(weekly.every(r => r === 'weekly.html' || r.startsWith('weekly/'))).toBe(true);
    expect(fs.readFileSync(path.resolve(PUB, '../package.json'), 'utf8')).toMatch(/"build:weekly": "[^"]*app-links-nofollow\.mjs --weekly/);
  });

  it('keep the bare /app/ link followable', () => {
    const home = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
    for (const [tag] of home.matchAll(/<a\b[^>]*href="\/app\/"[^>]*>/g)) expect(tag).not.toMatch(/nofollow/);
  });
});
