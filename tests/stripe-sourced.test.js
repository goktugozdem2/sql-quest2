// The Stripe page as a sourced page (C5, 2026-12-03, B6 routing S6). Its rows
// come from SOURCED_FORMATS.stripe (src/data/company-interviews.js), built on
// the R1 dossier docs/reads/companies/stripe.md and re-read on 2026-12-03
// (docs/reads/companies/stripe-recheck-2026-12-03.md). This test binds:
//   - every cited source to a dossier row AND to today's re-check, with the
//     re-read date on the page;
//   - the one tool-and-length claim (HackerRank, 45 minutes) to a row that
//     says it is one report, and to nowhere else on the page;
//   - nothing the dossier keeps off a page (S5, S7, S10, S11, "bug squash",
//     a dialect) reaching it;
//   - the first screen: #280 is Stripe-tagged and free, the frame cites a
//     source that is on the page, the mock's free count is its own;
//   - no line on the page still says it has no source.
// The debug query's numbers are run by tests/company-first-screen.test.js.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { SOURCED_FORMATS, SOURCED_COMPANY_NAMES } from '../src/data/company-interviews.js';
import { SOURCED_SLUGS, loadBank, facts, freeFaqAnswer, withFreeFaq, FREE_FAQ_PAGES } from '../scripts/build-company-pages.mjs';
import { FIRST_SCREENS, firstScreenBlock } from '../scripts/company-first-screen.mjs';
import { isFreePreview } from '../src/utils/challenge-order.js';
import { liveArchetypes } from '../src/data/interview-archetypes.js';
import { committedFlag } from '../scripts/committed-archetypes.mjs';
// The page is built from the committed flags; a rollback (flag false) must stay green.
const SIGNED_ON = committedFlag('stripeInterviewSet') && committedFlag('companySetGate');
import { pageData } from '../scripts/company-first-screen.mjs';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const read = rel => readFileSync(here(rel), 'utf8');

const S = SOURCED_FORMATS.stripe;
const DOSSIER = read('../docs/reads/companies/stripe.md');
const RECHECK = read('../docs/reads/companies/stripe-recheck-2026-12-03.md');
const PAGES = [['src', read('../src/stripe-sql-interview.html')], ['public', read('../public/stripe-sql-interview/index.html')]];
const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&rsquo;/g, '’').replace(/&amp;/g, '&');
const text = html => unescape(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

// Each source key -> the dossier row it was read as on 2026-11-22.
const DOSSIER_ID = {
  'prachub-etl-st': 'S1', 'prachub-takehome-st': 'S2', 'prachub-onsite-st': 'S3',
  'prachub-terrific-st': 'S4', 'aced-st': 'S6', 'iq-da-st': 'S8', 'iq-ds-st': 'S9',
};
const row = label => S.format.find(r => r[0] === label);

function loadMocks() {
  const ctx = { window: {}, console: { log() {}, warn() {} } };
  vm.createContext(ctx);
  vm.runInContext(read('../src/data/mock-interviews.js'), ctx);
  return ctx.window.mockInterviewsData;
}

describe('Stripe is a sourced page', () => {
  it('is in the generator\'s sourced list and the app\'s sourced names', () => {
    expect(SOURCED_SLUGS.has('stripe')).toBe(true);
    expect(SOURCED_COMPANY_NAMES.has('Stripe')).toBe(true);
  });

  it('every cited source is a dossier row and a row of today\'s re-check, read 3 Dec 2026', () => {
    expect(Object.keys(S.sources).sort()).toEqual(Object.keys(DOSSIER_ID).sort());
    for (const [key, [, url, date]] of Object.entries(S.sources)) {
      const id = DOSSIER_ID[key];
      const bare = url.replace(/^https:\/\/(www\.)?/, '');
      expect(DOSSIER, `${key}: ${id} in the dossier`).toContain(`| ${id} |`);
      expect(DOSSIER, `${key}: its URL in the dossier`).toContain(url);
      expect(RECHECK, `${key}: re-checked today`).toMatch(new RegExp(`\\| ${key} \\| ${id} \\| ${bare.replace(/[.?*+^$()[\]{}|\\]/g, '\\$&')} \\|[^\\n]*\\| 200 \\|`));
      expect(date, `${key}: the page says when we read it`).toMatch(/3 Dec 2026/);
    }
    expect(S.accessed).toBe('3 Dec 2026');
  });

  it('every row cites only sources on the page, and only a "Not stated" row cites none', () => {
    for (const [label, , keys] of S.format) {
      for (const k of keys) expect(Object.keys(S.sources), `${label}: ${k}`).toContain(k);
      if (!keys.length) expect(label).toBe('Not stated here');
    }
  });

  it('a PracHub row\'s interview date is the one the report states, not its publish date', () => {
    expect(S.sources['prachub-terrific-st'][0]).toContain('interview Nov 2025');
    for (const k of ['prachub-etl-st', 'prachub-takehome-st', 'prachub-onsite-st']) expect(S.sources[k][0]).toContain('interview Oct 2025');
    for (const k of Object.keys(S.sources).filter(k => k.startsWith('prachub-'))) expect(S.sources[k][2]).toMatch(/^published 25 Aug 2026; read 3 Dec 2026$/);
  });
});

describe('the single-report facts stay worded as one report', () => {
  const ONE = row('One analyst round, as reported');

  it('HackerRank and 45 minutes sit in one row that cites one source and says it is one report', () => {
    expect(ONE[2]).toEqual(['iq-da-st']);
    expect(ONE[1]).toMatch(/^One data-analyst candidate \(interviewed Q4 2026\)/);
    expect(ONE[1]).toMatch(/That is one report, not a rule for every team\.$/);
    const others = S.format.filter(r => r !== ONE).map(r => r[1]).join(' ');
    expect(others).not.toMatch(/HackerRank|45-minute|25 minutes/i);
  });

  it('the page names HackerRank only inside that row', () => {
    for (const [where, html] of PAGES) {
      const t = text(html);
      const hits = t.match(/HackerRank/g) || [];
      expect(hits.length, where).toBe(1);
      expect(t, where).toContain('describes a 45-minute round on HackerRank');
    }
  });

  it('nothing the dossier keeps off a page reaches it', () => {
    for (const [where, html] of PAGES) {
      const t = text(html);
      expect(t, `${where}: S5 (sign-in body)`).not.toMatch(/five-round onsite|Five-round/i);
      expect(html, `${where}: S7 (engineering doc)`).not.toContain('docs.google.com');
      expect(t, `${where}: "bug squash"`).not.toMatch(/bug squash/i);
      expect(t, `${where}: S11, the private reconciliation round`).not.toMatch(/reconciliation round|reported to us/i);
      expect(t, `${where}: a frequency claim`).not.toMatch(/most[- ]asked|most common question|frequently asked at Stripe/i);
      expect(t, `${where}: a dialect`).not.toMatch(/Stripe (uses|runs|writes) (PostgreSQL|MySQL|Snowflake|BigQuery|Presto|Trino)/i);
    }
  });

  it('no line on the page still says it has no source', () => {
    for (const [where, html] of PAGES) {
      expect(html, where).not.toMatch(/no dated, citable source|we have no dated public source for how Stripe/i);
      expect(html, where).toContain('data-provenance="sourced"');
      expect(html, where).toContain('How the interview runs (sourced)');
    }
  });
});

describe('the first screen', () => {
  const cfg = FIRST_SCREENS.stripe;
  const bank = loadBank();
  const f = facts(bank, 'Stripe');

  it('starts with #280: Stripe-tagged, not Hard, open to a cold visitor', () => {
    const c = f.ordered.find(x => x.id === cfg.firstId);
    expect(c, '#280 in the Stripe set').toBeTruthy();
    expect(c.title).toBe('Chargeback Rate Per Merchant');
    expect(c.difficulty).not.toBe('Hard');
    expect(isFreePreview(c)).toBe(false); // not a preview: free because it is not Hard
  });

  it('the frame cites a source that is on the page, the report the shape comes from', () => {
    expect(cfg.sourceKey).toBe('iq-da-st');
    const t = text(firstScreenBlock('stripe', f));
    expect(t).toContain('interviewed at Stripe in Q4 2026');
    expect(t).toContain('One report is not a format.');
    for (const [where, html] of PAGES) {
      expect(html, where).toContain('href="#src-iq-da-st"');
      expect(html, where).toContain('id="src-iq-da-st"');
    }
  });

  it('every first-screen app link carries src=company-stripe; the hero keeps its own', () => {
    const block = firstScreenBlock('stripe', f);
    const links = [...block.matchAll(/href="(\/app\/\?[^"]+)"/g)].map(m => m[1]);
    expect(links.length).toBeGreaterThanOrEqual(4);
    for (const l of links) expect(l).toContain('src=company-stripe');
    for (const [where, html] of PAGES) {
      // `stripeInterviewSet` on (2026-12-04): question 1 is the authored set's
      // first, 360 — the one the app's Stripe view opens; off, 174.
      const q1 = SIGNED_ON ? 'Failed Charges by Decline Code' : 'JOIN with a Filter';
      expect(html, where).toContain(`data-track="cta_hero_primary">Solve Stripe question 1 now: ${q1} — free, no sign-up<`);
    }
  });

  // 2026-12-04, the flip: in a signed set the company view frees three and Pro
  // opens the rest, Easy and Medium included. "the 17 Hard questions past the
  // free preview" undersold what is walled there; the line says the set.
  it('the first screen\'s Pro line follows the committed registry and gate (signed: the set past its free three)', () => {
    const signedLine = `Pro, for this interview: the other ${f.n - 3} questions of the ${f.n} in the Stripe set (its first 3 are free)`;
    const plainLine = `Pro, for this interview: the ${f.hard - f.previews} Hard questions in this set past the free preview`;
    const allLive = liveArchetypes(() => true);
    const on = text(firstScreenBlock('stripe', f, pageData('stripe'), allLive, true));
    expect(on).toContain(signedLine);
    expect(on).not.toMatch(/Hard questions in this set past the free preview/);
    // flag off, or the gate off: nothing is walled in the company view
    expect(text(firstScreenBlock('stripe', f, pageData('stripe'), liveArchetypes(() => false), true))).toContain(plainLine);
    expect(text(firstScreenBlock('stripe', f, pageData('stripe'), allLive, false))).toContain(plainLine);
    for (const [where, html] of PAGES) expect(text(html), where).toContain(SIGNED_ON ? signedLine : plainLine);
  });

  // 2026-12-04 review of #554: the FAQ "Are the Stripe practice challenges
  // free?" is written by the generator from the committed flags, so flag
  // false + `npm run build` is a rollback of the page.
  it('the free-set FAQ answer follows the flag, in the JSON-LD and the visible array', () => {
    const opts = FREE_FAQ_PAGES.stripe;
    const allLive = liveArchetypes(() => true);
    const dark = liveArchetypes(() => false);
    const on = freeFaqAnswer('Stripe', f, { ...opts, archetypes: allLive, gateOn: true });
    const off = freeFaqAnswer('Stripe', f, { ...opts, archetypes: dark, gateOn: true });
    expect(on).toBe(`In the Stripe set in the app, the first 3 of the 12 written for its reported screen are free to try, with no signup — they count toward your 10 free challenge solves. Pro ($29/mo or $99/yr) opens all ${f.n}, the timed practice screen and the rest of the ${f.bank} bank.`);
    expect(off).toBe(`Your first 10 challenge solves are free, with no signup — pick them from the Easy and Medium challenges in this set or its ${f.previews} Hard previews. Pro ($29/mo or $99/yr) opens all ${f.n}, and the rest of the ${f.bank} bank.`);
    expect(freeFaqAnswer('Stripe', f, { ...opts, archetypes: allLive, gateOn: false })).toBe(off);
    const page = PAGES[0][1];
    const toOff = withFreeFaq(page, 'stripe', 'Stripe', f, { archetypes: dark });
    expect(toOff.split(off).length - 1).toBe(2);
    expect(toOff).not.toContain(on);
    const back = withFreeFaq(toOff, 'stripe', 'Stripe', f, { archetypes: allLive, gateOn: true });
    expect(back.split(on).length - 1).toBe(2);
    // the committed page is the committed state, and the generator leaves it alone
    for (const [where, html] of PAGES) {
      expect(html.split(SIGNED_ON ? on : off).length - 1, where).toBe(2);
      expect(withFreeFaq(html, 'stripe', 'Stripe', f), where).toBe(html);
    }
    // an unlisted page is never touched
    expect(withFreeFaq(page, 'wise', 'Stripe', f, { archetypes: dark })).toBe(page);
  });

  // 2026-12-04: the closest mock is Stripe's own practice screen (the third
  // interview-prep member). It is Pro with no free questions, so the note
  // promises none, and it says the length and the count are ours.
  it('the Stripe practice screen: Pro, no free questions promised, our length and count said as ours', () => {
    const m = loadMocks().find(x => x.id === cfg.mock.id);
    expect(m, cfg.mock.id).toBeTruthy();
    expect(m.company).toBe('Stripe');
    expect(m.isFree).toBe(false);
    expect(m.freeQuestionCount || 0).toBe(0);
    expect(cfg.mock.note).not.toMatch(/\bfree\b/i);
    expect(cfg.mock.note).toContain('the length and the count are our choice, not Stripe\'s format');
    expect(cfg.mock.note).toContain(`${m.questionsCount === 4 ? 'four' : m.questionsCount} written SQL and metrics questions in ${m.totalTime / 60} minutes`);
    const t = text(firstScreenBlock('stripe', f));
    expect(t).toContain(`${cfg.mock.label} (Pro)`);
    expect(t).not.toMatch(/\$\d|unlimited/i);
    for (const [where, html] of PAGES) {
      expect(html, where).toContain('href="/app/?interview=stripe-payments-screen&amp;src=stripe"');
      expect(text(html), where).toContain('Start the Stripe practice screen · Pro');
    }
  });
});
