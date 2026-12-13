// A signed company's page never presents a walled challenge as free, or as
// the first step (C8, 2026-12-05).
//
// Under `companySetGate`, the app's company view of a signed company (Capital
// One, Revolut, Stripe from 2026-12-04) frees only `companySetFreeIds` — the
// first three of the set written for it — and walls the rest for a free
// person. The Stripe page, flipped on 12-04, still said "Start with: #280"
// (walled in that view) while its hero named #360.
//
// What a page link opens decides what it may say:
//   - a link with `company=<Name>` opens INSIDE the company view: a walled id
//     there must carry a Pro mark;
//   - a link without it (`/app/?src=…&challenge=<id>`) opens that challenge on
//     its own in the general practice list, where the set gate never applies
//     (src/app.jsx: `companyFilter` is read from `?company=` only, and the
//     `?challenge=` resolver never sets it — pinned below). Free there means
//     the general quota. A block that labels such a link "<Name> set" says so
//     in words (`signedLinkSentence`).
//   - the first screen's "Start with" is a first step, so it is one of the
//     free three, whatever the link: the app's first free question, the
//     hero's.
// Every rule follows the committed flags: `stripeInterviewSet: false` + a
// build gives back the old page, so the flag-dependent cases are also run
// with the registry forced on and off.

import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, URLSearchParams } from 'node:url';
import { loadBank, facts } from '../scripts/build-company-pages.mjs';
import { firstScreenBlock, pageData, FIRST_SCREENS } from '../scripts/company-first-screen.mjs';
import { followupsBlock, FOLLOWUPS, signedLinkSentence } from '../scripts/company-followups.mjs';
import { COMMITTED_ARCHETYPES, committedFlag } from '../scripts/committed-archetypes.mjs';
import { SIGNED_INTERVIEW_ARCHETYPES, liveArchetypes, archetypeForCompany } from '../src/data/interview-archetypes.js';
import { companySetFreeIds } from '../src/utils/free-tier-boundary.js';
import { withoutNofollow } from '../scripts/app-links-nofollow.mjs';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
// built pages carry rel="nofollow" on app links (scripts/app-links-nofollow.mjs); read them as the generators wrote them
const read = rel => withoutNofollow(readFileSync(here(rel), 'utf8'));
const bank = loadBank();
const GATE_ON = committedFlag('companySetGate');
const ALL_LIVE = liveArchetypes(() => true);
const ALL_DARK = liveArchetypes(() => false);

const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = html => unescape(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

// Every signed member's page: [company name, slug].
const MEMBERS = SIGNED_INTERVIEW_ARCHETYPES.flatMap(a => a.members.map(m => [m.company, m.pageSlug]));

/**
 * Every `/app/` link that names a challenge on a page, with what decides its
 * honesty: the id, whether it opens in the company view, its track name, and
 * the label the reader sees with it (the anchor text plus the short
 * parenthetical right after it, where the level and "Pro" go).
 */
function challengeLinks(html) {
  const out = [];
  const re = /<a\s[^>]*href="(\/app\/\?[^"]*)"[^>]*>([\s\S]*?)<\/a>([^<]{0,4}(?:<span[^>]*>)?[^<]{0,80})/g;
  for (const m of html.matchAll(re)) {
    const url = new URLSearchParams(unescape(m[1]).split('?')[1]);
    const id = Number(url.get('challenge'));
    if (!id) continue;
    const track = (m[0].match(/data-track="([^"]+)"/) || [])[1] || null;
    out.push({ id, inCompanyView: url.has('company'), track, label: text(`${m[2]} ${m[3]}`), href: m[1] });
  }
  return out;
}

/** The ids a free person meets the wall on in `name`'s company view, by the committed flags. */
function walledIds(name, archetypes = COMMITTED_ARCHETYPES, gateOn = GATE_ON) {
  if (!gateOn || !archetypeForCompany(name, archetypes)) return { walled: new Set(), free: new Set() };
  const f = facts(bank, name);
  const free = companySetFreeIds(f.ordered, name, archetypes);
  return { walled: new Set(f.ordered.map(c => c.id).filter(id => !free.has(id))), free };
}

/** Problems on one page's html: [] when honest. */
function gatedLinkProblems(html, name, archetypes = COMMITTED_ARCHETYPES, gateOn = GATE_ON) {
  const { walled, free } = walledIds(name, archetypes, gateOn);
  if (!walled.size) return [];
  const problems = [];
  const fu = Object.values(FOLLOWUPS).find(c => c.name === name);
  const sentence = fu ? signedLinkSentence(name, facts(bank, name).ordered, { archetypes, gateOn }).trim() : '';
  for (const l of challengeLinks(html)) {
    const proMarked = /\bPro\b/.test(l.label);
    if (l.track === 'cta_first_question' && !free.has(l.id)) {
      problems.push(`#${l.id} is the first screen's first step, but the ${name} view walls it (free: ${[...free].join(', ')})`);
    }
    if (l.inCompanyView && walled.has(l.id) && !proMarked) {
      problems.push(`#${l.id} opens in the ${name} company view, which walls it, with no Pro mark: "${l.label}"`);
    }
    if (!l.inCompanyView && walled.has(l.id) && !proMarked && new RegExp(`\\b${name} set\\b`).test(l.label)
      && !(sentence && text(html).includes(text(sentence)))) {
      problems.push(`#${l.id} is labelled "${name} set" and free, but the page never says the link opens outside the ${name} view: "${l.label}"`);
    }
  }
  return problems;
}

describe('the deep link a company page uses never opens the company view on its own', () => {
  const app = read('../src/app.jsx');
  it('`companyFilter` starts from `?company=` only', () => {
    const init = app.slice(app.indexOf('const [companyFilter, setCompanyFilter] = useState('), app.indexOf("const [companyFilter, setCompanyFilter] = useState(") + 600);
    expect(init).toMatch(/p\.get\('company'\)/);
    expect(init).not.toMatch(/get\('challenge'\)|get\('src'\)/);
  });
  it('the `?challenge=` resolver and its effect never set a company filter', () => {
    const a = app.indexOf("const challengeParam = urlParams.get('challenge');");
    const resolver = app.slice(a, app.indexOf("const interviewParam = urlParams.get('interview');", a));
    expect(resolver.length).toBeGreaterThan(100);
    expect(resolver).not.toMatch(/setCompanyFilter/);
    const b = app.indexOf('const pendingChallengeRef = useRef(null);');
    const effect = app.slice(b, app.indexOf('pendingChallengeRef.current = null; // consume once', b));
    expect(effect.length).toBeGreaterThan(100);
    expect(effect).not.toMatch(/setCompanyFilter/);
  });
});

describe('every signed company page, src and built', () => {
  it('covers the three signed members', () => {
    expect(MEMBERS.map(m => m[0]).sort()).toEqual(['Capital One', 'Revolut', 'Stripe']);
  });
  for (const [name, slug] of MEMBERS) {
    for (const where of [`../src/${slug}-sql-interview.html`, `../public/${slug}-sql-interview/index.html`]) {
      it(`${name} (${where.split('/')[1]}): no walled challenge linked as free or as the first step`, () => {
        expect(existsSync(here(where)), where).toBe(true);
        expect(gatedLinkProblems(read(where), name)).toEqual([]);
      });
    }
  }
  it('the scanner sees the links it judges (Stripe: the first step and the follow-ups; Capital One: the card-data button)', () => {
    const stripe = challengeLinks(read('../src/stripe-sql-interview.html'));
    expect(stripe.filter(l => l.track === 'cta_first_question')).toHaveLength(1);
    expect(stripe.filter(l => l.track === 'cta_followup_challenge').length).toBeGreaterThanOrEqual(10);
    const co = challengeLinks(read('../src/capital-one-sql-interview.html'));
    expect(co.some(l => l.inCompanyView)).toBe(true);
  });
  it('catches the defect it was written for (the 12-04 Stripe page, rebuilt in memory)', () => {
    const f = facts(bank, 'Stripe');
    // The block as it was written before Stripe was signed (#280 first), read
    // with the registry on — the page live on 2026-12-05.
    const old = firstScreenBlock('stripe', f, pageData('stripe'), ALL_DARK, true);
    expect(old).toContain('challenge=280&amp;src=company-stripe" data-track="cta_first_question"');
    expect(gatedLinkProblems(old, 'Stripe', ALL_LIVE, true).join('\n')).toMatch(/#280 is the first screen's first step/);
    // A walled id sent into the company view with no Pro mark.
    const inView = '<a href="/app/?company=Stripe&amp;challenge=292&amp;src=company-stripe">Busiest Merchants</a> (Medium, Stripe set)';
    expect(gatedLinkProblems(inView, 'Stripe', ALL_LIVE, true).join('\n')).toMatch(/#292 opens in the Stripe company view/);
    expect(gatedLinkProblems(inView.replace('(Medium, Stripe set)', '(Medium, Stripe set, Pro)'), 'Stripe', ALL_LIVE, true)).toEqual([]);
    // "Stripe set", free, outside the view, and nothing says so.
    const unsaid = '<a href="/app/?src=company-stripe&amp;challenge=292">Busiest Merchants</a> <span>(Medium, Stripe set)</span>';
    expect(gatedLinkProblems(unsaid, 'Stripe', ALL_LIVE, true).join('\n')).toMatch(/#292 is labelled "Stripe set" and free/);
  });
});

describe('the first screen and the follow-ups follow the flag', () => {
  const f = facts(bank, 'Stripe');
  const free = companySetFreeIds(f.ordered, 'Stripe', ALL_LIVE);
  const startWith = html => Number((html.match(/challenge=(\d+)&amp;src=company-stripe" data-track="cta_first_question"/) || [])[1]);

  it('signed: "Start with" is the app\'s first free question, the hero\'s (#360), and says the set\'s first three are free', () => {
    const block = firstScreenBlock('stripe', f, pageData('stripe'), ALL_LIVE, true);
    expect(free.has(startWith(block))).toBe(true);
    expect(startWith(block)).toBe(FIRST_SCREENS.stripe.signed.firstId);
    expect(startWith(block)).toBe(360);
    expect(text(block)).toContain('Start with: Failed Charges by Decline Code (Easy)');
    expect(text(block)).toContain('where the first 3 are free to try');
  });
  it('not signed (registry dark, or the gate off): the config\'s own pick, #280, and its sourced line', () => {
    for (const [arch, gate] of [[ALL_DARK, true], [ALL_LIVE, false]]) {
      const block = firstScreenBlock('stripe', f, pageData('stripe'), arch, gate);
      expect(startWith(block)).toBe(280);
      expect(text(block)).toContain(FIRST_SCREENS.stripe.firstMeasures);
    }
  });
  it('the built Stripe page starts where the committed flags say', () => {
    const signed = GATE_ON && !!archetypeForCompany('Stripe', COMMITTED_ARCHETYPES);
    for (const p of ['../src/stripe-sql-interview.html', '../public/stripe-sql-interview/index.html']) {
      expect(startWith(read(p)), p).toBe(signed ? 360 : 280);
    }
  });
  it('a signed set whose free three no longer hold the configured first question fails the build, not the reader', () => {
    const cfg = FIRST_SCREENS.stripe;
    const was = cfg.signed.firstId;
    try {
      cfg.signed.firstId = 361;
      expect(() => firstScreenBlock('stripe', f, pageData('stripe'), ALL_LIVE, true)).toThrow(/first free question is #360/);
    } finally {
      cfg.signed.firstId = was;
    }
  });
  it('follow-ups: the signed sentence only when signed; dark, the block is the old one', () => {
    const inSet = new Set(f.ordered.map(c => c.id));
    const on = text(followupsBlock('stripe', bank.byId, inSet, { archetypes: ALL_LIVE, gateOn: true }));
    expect(on).toContain("Each link opens that one challenge in the app's practice list, where it counts toward your 10 free challenge solves");
    expect(on).toContain("In the app's Stripe set view the first 3 are free to try and Pro opens the rest.");
    for (const opts of [{ archetypes: ALL_DARK, gateOn: true }, { archetypes: ALL_LIVE, gateOn: false }]) {
      const off = followupsBlock('stripe', bank.byId, inSet, opts);
      expect(off).not.toContain('Each link opens that one challenge');
      expect(gatedLinkProblems(off, 'Stripe', opts.archetypes, opts.gateOn)).toEqual([]);
    }
    expect(gatedLinkProblems(followupsBlock('stripe', bank.byId, inSet, { archetypes: ALL_LIVE, gateOn: true }), 'Stripe', ALL_LIVE, true)).toEqual([]);
  });
});
