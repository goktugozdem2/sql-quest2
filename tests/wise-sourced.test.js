// The Wise page as a sourced page (C5, 2026-11-30). Its format rows come from
// SOURCED_FORMATS.wise (src/data/company-interviews.js), built on the R1
// dossier docs/reads/companies/wise.md (sources read 2026-11-22). This test
// binds the rows to that dossier: every source is a fetched, dated row there;
// the take-home numbers are Wise's own (W3); nothing the dossier rates low
// (a separate SQL test's tool or length, a 30-minute SQL round) is stated.
// It also pins the first screen's closest-mock line: the mock exists, the
// link names Pro, and its free count is the mock's own freeQuestionCount.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { SOURCED_FORMATS, SOURCED_COMPANY_NAMES } from '../src/data/company-interviews.js';
import { SOURCED_SLUGS } from '../scripts/build-company-pages.mjs';
import { FIRST_SCREENS } from '../scripts/company-first-screen.mjs';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const read = rel => readFileSync(here(rel), 'utf8');

const W = SOURCED_FORMATS.wise;
const DOSSIER = read('../docs/reads/companies/wise.md');
const RECHECK = read('../docs/reads/companies/wise-recheck-2026-12-01.md');
const PAGES = [['src', read('../src/wise-sql-interview.html')], ['public', read('../public/wise-sql-interview/index.html')]];
const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = html => unescape(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

// Each source key -> the dossier row id it was read as.
const DOSSIER_ID = {
  'wise-step2': 'W1', 'wise-process': 'W2', 'wise-case': 'W3', 'wise-ai': 'W4',
  'tw-pa-post': 'W7', 'dataford-da-wise': 'W11',
  'dataford-pa-wise': 'W12', 'prachub-ds-wise': 'W13', 'ophyai-wise': 'W15',
};
const FIRST_PARTY = ['wise-step2', 'wise-process', 'wise-case', 'wise-ai'];
const row = label => W.format.find(r => r[0] === label);

function loadMocks() {
  const ctx = { window: {}, console: { log() {}, warn() {} } };
  vm.createContext(ctx);
  vm.runInContext(read('../src/data/mock-interviews.js'), ctx);
  return ctx.window.mockInterviewsData;
}

describe('Wise sourced rows are the dossier, no more', () => {
  it('Wise is a sourced page everywhere the lists are read', () => {
    expect(W.name).toBe('Wise');
    expect(SOURCED_SLUGS.has('wise')).toBe(true);
    expect(SOURCED_COMPANY_NAMES.has('Wise')).toBe(true);
  });

  it('every source is a fetched row of the dossier, with the same URL', () => {
    expect(Object.keys(W.sources).sort()).toEqual(Object.keys(DOSSIER_ID).sort());
    for (const [key, [label, url, date]] of Object.entries(W.sources)) {
      const line = DOSSIER.split('\n').find(l => l.startsWith(`| ${DOSSIER_ID[key]} |`));
      expect(line, key).toBeTruthy();
      expect(line, `${key}: URL`).toContain(`| ${url} |`);
      expect(line, `${key}: fetched`).toMatch(/\| (Apify )?200( \(WebFetch 403\))? \|$/);
      expect(date, `${key}: read date`).toMatch(/read 22 Nov and 1 Dec 2026$/);
      if (FIRST_PARTY.includes(key)) {
        expect(line, `${key}: first-party`).toMatch(/\| first-party \|/);
        expect(label).toMatch(/Wise's own hiring page/);
      }
    }
  });

  it('every row but "Not stated here" cites a source that exists', () => {
    for (const [label, , keys] of W.format) {
      if (label === 'Not stated here') { expect(keys).toEqual([]); continue; }
      expect(keys.length, label).toBeGreaterThan(0);
      for (const k of keys) expect(W.sources[k], `${label}: ${k}`).toBeTruthy();
    }
  });

  it('the take-home numbers are Wise\'s own (W3), cited to W3 alone', () => {
    const [, body, keys] = row('The analytics case study');
    expect(keys).toEqual(['wise-case']);
    expect(DOSSIER).toMatch(/\*\*Analyst take-home case study: 7 days to return it, about 2 hours suggested, no more than 3 hours in total\*\*/);
    expect(body).toContain('7 days to return it, about 2 hours of work suggested and no more than 3 hours in total');
    expect(body).toContain('Wise names no SQL or tool for it.');
    expect(DOSSIER).toMatch(/\*\*No SQL or tool named\.\*\*/);
  });

  it('states nothing the dossier rates low or leaves unsourced', () => {
    const all = W.format.map(r => r[1]).join(' ');
    // A platform for an SQL test (W16 / Glassdoor snippets only).
    expect(all).not.toMatch(/HackerRank|CodeSignal|CoderPad|Glassdoor|shared document/i);
    // A length for any SQL round. The one "30-minute" sentence says no source describes one.
    for (const m of all.matchAll(/\b(\d+)[- ]minutes?\b/gi)) {
      expect(m[1], 'only the 30-minute screen is named').toBe('30');
    }
    expect(row('The 30-minute call')[1]).toMatch(/recruiter or phone screens\. None we opened describes a 30-minute SQL interview\./);
    expect(DOSSIER).toMatch(/\*\*A ~30-minute SQL interview:\*\* \*\*no opened source describes one\.\*\*/);
    // W15's 3-6 hour estimate is contradicted by W3 and must not appear.
    expect(all).not.toMatch(/6 hours|3[–-]6/);
  });

  it('the page and its public copy carry the rows, and no stale "no source" line', () => {
    for (const [where, html] of PAGES) {
      const t = text(html);
      expect(t, where).toContain('How the interview runs (sourced)');
      expect(t, where).toContain('Wise publishes its interview stages and its analytics case study on its own careers site');
      for (const [label] of W.format) expect(t, `${where}: ${label}`).toContain(label);
      expect(t, where).not.toMatch(/no source for a round length, tool or process/);
      expect(t, where).not.toMatch(/states no round length, no tool and no process for this company/);
    }
  });
});

// Q1 item 9 (2026-11-30 hold): a row may cite a page only if the re-check
// (2026-12-01) holds a quote from that page for that row.
const recheckRows = () => {
  const out = new Map();
  const sec = RECHECK.slice(RECHECK.indexOf('## Quotes per row'), RECHECK.indexOf('## What changed'));
  for (const l of sec.split('\n')) {
    const m = l.match(/^\| ([^|]+?) \| ([a-z0-9-]+) \| (.+) \|$/);
    if (!m || m[1] === 'row') continue;
    if (!out.has(m[1])) out.set(m[1], new Set());
    out.get(m[1]).add(m[2]);
  }
  return out;
};

describe('Wise rows: every citation has a quote in the 12-01 re-check', () => {
  const quoted = recheckRows();

  it('each row cites exactly the pages quoted for it', () => {
    for (const [label, , keys] of W.format) {
      if (label === 'Not stated here') continue;
      expect([...(quoted.get(label) || [])].sort(), label).toEqual([...keys].sort());
    }
    expect([...quoted.keys()].sort()).toEqual(W.format.map(r => r[0]).filter(l => l !== 'Not stated here').sort());
  });

  it('every cited page was re-fetched on 12-01, same URL', () => {
    for (const [key, [, url]] of Object.entries(W.sources)) {
      const line = RECHECK.split('\n').find(l => l.startsWith(`| ${key} |`));
      expect(line, key).toBeTruthy();
      expect(line, `${key}: URL`).toContain(`| ${url} |`);
    }
    expect(W.accessed).toBe('1 Dec 2026');
  });

  it('says what the pages say, not the 11-30 overstatements', () => {
    const all = W.format.map(r => r[1]).join(' ');
    expect(all).not.toMatch(/Zoom by default|if you say so|Four prep guides/);
    expect(row('Stages (Wise\'s own words)')[1]).toContain('Most interviews run on Zoom');
    expect(row('Using AI')[1]).toContain('be transparent about how you used them');
    expect(W.sources['iq-da-wise']).toBeUndefined();
    for (const [where, html] of PAGES) expect(html, where).not.toContain('interviewquery.com');
  });
});

describe('Wise first screen: the closest mock', () => {
  const cfg = FIRST_SCREENS.wise;
  const mock = loadMocks().find(m => m.id === cfg.mock.id);
  const block = PAGES[0][1].slice(PAGES[0][1].indexOf('<!-- company-first-screen:start -->'), PAGES[0][1].indexOf('<!-- company-first-screen:end -->'));

  it('is a real, general mock, sold as Pro, with its own free count', () => {
    expect(mock).toBeTruthy();
    expect(mock.company).toBe('General');
    expect(mock.isFree).toBe(false);
    expect(cfg.mock.note).toContain(`the first ${mock.freeQuestionCount} of its questions free`);
    expect(cfg.mock.note).toContain('not modelled on Wise');
  });

  it('describes what the mock contains, in the mock\'s own terms', () => {
    for (const s of ['define', 'wrong denominator', 'retention counted from signup with retention counted from the first transaction', 'non-technical reader', 'write the SQL for the metric']) {
      expect(cfg.mock.note.toLowerCase(), s).toContain(s.toLowerCase());
      expect(mock.description.toLowerCase(), s).toContain(s.toLowerCase());
    }
  });

  it('links to the mock from the Wise door and names Pro', () => {
    const a = block.match(/<a href="([^"]+)" data-track="cta_first_mock"[^>]*>([^<]+)<\/a>/);
    expect(a).toBeTruthy();
    const q = new URL(unescape(a[1]), 'https://x').searchParams;
    expect([q.get('interview'), q.get('src')]).toEqual(['metrics-case-round', 'company-wise']);
    expect(unescape(a[2])).toBe('the Metrics & Case Round mock (Pro)');
  });
});
