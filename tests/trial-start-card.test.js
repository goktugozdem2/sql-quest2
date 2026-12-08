// The trial start card (`trialStartCard`, dark, 2026-12-08).
// Pure half: src/utils/trial-start-card.js — bound to the LIVE bank, tags,
// mocks and roadmap. Lazy half: src/trial-start/entry.jsx → public/trial-start.js.
// Wiring: src/app.jsx (flag read, loader, shown event, render — above the
// early returns). Pins: who sees it (a Stripe trial, < 3 first solves since
// its start, not dismissed), what it hands over (the company plan, else the
// curriculum — never raw bank order), what it says (prices from planPrices,
// the M-10 sentence), and that flag off leaves the app as it was.
import { describe, it, expect, vi, afterEach } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TRIAL_START_FLAG, TRIAL_START_SOLVES, trialStartedAt, trialSolveCount, shouldShowTrialStartCard,
  trialStartDismissKey, trialStartDismissed, pickTrialStartChallenge, trialStartCardCopy, trialStartShownMeta, trialCardPrices,
} from '../src/utils/trial-start-card.js';
import { trialEndingLine } from '../src/utils/trial-ending.js';
import { followUpsLoader, FOLLOW_UPS_RETRY_MS, FOLLOW_UPS_TIMEOUT_MS } from '../src/utils/challenge-follow-ups.js';
import { TRIAL_DAYS } from '../src/utils/checkout-session.js';
import { findPlanTarget, TARGET_KIND, planLeadIds } from '../src/utils/interview-prep.js';
import { makeChallengeComparator } from '../src/utils/challenge-order.js';
import { companySetOrder } from '../src/utils/free-tier-boundary.js';
import { planPrices } from '../src/utils/regional-price.js';
import { SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { loadQuestionBank } from '../scripts/question-slugs.mjs';
import { trialStartApi } from '../src/trial-start/entry.jsx';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(join(ROOT, p), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('src/data/mock-interviews.js'), ctx);
const mocks = ctx.window.mockInterviewsData || [];
const { bank, tags } = loadQuestionBank();
const order = SQL_ROADMAP_CHALLENGE_ORDER;
const cmp = makeChallengeComparator(order);

const DAY = 24 * 3600 * 1000;
const NOW = Date.parse('2026-12-08T12:00:00Z');
// A trial that started a day ago: six days left.
const END = new Date(NOW + 6 * DAY).toISOString();
const START = NOW - DAY;
const ok = (id, t) => ({ challengeId: id, success: true, timestamp: t });
const show = (o) => shouldShowTrialStartCard({ flagOn: true, isPro: true, proTrialEnd: END, attempts: [], dismissed: false, now: NOW, ...o });

describe('when the card shows', () => {
  it('a trial starts TRIAL_DAYS before it ends', () => {
    expect(TRIAL_DAYS).toBe(7);
    expect(trialStartedAt(END)).toBe(START);
    expect(trialStartedAt(null)).toBeNull();
    expect(trialStartedAt('not a date')).toBeNull();
  });
  it('a Stripe trial with no solves yet sees it', () => {
    expect(TRIAL_START_FLAG).toBe('trialStartCard');
    expect(show({})).toBe(true);
  });
  it('the third first solve in the trial ends it; two do not', () => {
    expect(TRIAL_START_SOLVES).toBe(3);
    const two = [ok(91, START + 1000), ok(92, START + 2000)];
    expect(show({ attempts: two })).toBe(true);
    expect(show({ attempts: [...two, ok(93, START + 3000)] })).toBe(false);
  });
  it('counts first solves in the trial only — not solves before it, not re-solves, not wrong answers', () => {
    const attempts = [
      ok(91, START - 5000), ok(91, START + 1000),               // solved before: a re-solve is not a first solve
      ok(92, START - 1), ok(93, START - 2),                      // before the start
      { challengeId: 94, success: false, timestamp: START + 10 }, // wrong
      ok(95, START + 20), ok(95, START + 30),                    // one challenge twice
      ok(96, START),                                             // at the start counts
    ];
    expect(trialSolveCount(attempts, START)).toBe(2);
    expect(show({ attempts })).toBe(true);
    expect(trialSolveCount(attempts, NaN)).toBe(0);
    expect(trialSolveCount(null, START)).toBe(0);
  });
  it('never with the flag anything but true, without Pro, without a trial, after the end', () => {
    expect(show({ flagOn: false })).toBe(false);
    expect(show({ flagOn: 'true' })).toBe(false);
    expect(show({ isPro: false })).toBe(false);
    expect(show({ proTrial: false })).toBe(false);
    expect(show({ proTrialEnd: null })).toBe(false);
    expect(show({ proTrialEnd: new Date(NOW - 1).toISOString() })).toBe(false);
    expect(shouldShowTrialStartCard()).toBe(false);
  });
  it('dismissed once, for this trial', () => {
    expect(show({ dismissed: true })).toBe(false);
    expect(trialStartDismissKey('ana')).toBe('sqlquest_trial_start_dismissed_ana');
    expect(trialStartDismissed(END, END)).toBe(true);
    expect(trialStartDismissed(null, END)).toBe(false);
    expect(trialStartDismissed('', END)).toBe(false);
    expect(trialStartDismissed('2026-01-01T00:00:00.000Z', END)).toBe(false);
  });
});

describe('the one challenge it hands over', () => {
  it('no company: the curriculum\'s next unsolved — never raw bank order', () => {
    const rawFirst = bank[0];
    const p = pickTrialStartChallenge({ target: null, bank, solved: new Set(), order });
    expect(p.company).toBeNull();
    expect(p.challenge.id).toBe(91);
    expect(p.challenge.id).not.toBe(rawFirst.id);
    // And with 91 solved, the next on the path — the comparator's second.
    const second = bank.slice().sort(cmp)[1];
    expect(pickTrialStartChallenge({ bank, solved: new Set([91]), order }).challenge.id).toBe(second.id);
  });
  it('a signed company (Capital One): its set in the company view\'s order, first unsolved', () => {
    const target = findPlanTarget('Capital One', bank, tags, mocks);
    expect(target.kind).toBe(TARGET_KIND.ARCHETYPE);
    const set = companySetOrder(target.challengeIds.map(id => bank.find(c => c.id === id)).filter(Boolean));
    const p = pickTrialStartChallenge({ target, bank, solved: new Set(), order });
    expect(p).toEqual({ challenge: set[0], company: 'Capital One' });
    const p2 = pickTrialStartChallenge({ target, bank, solved: new Set([set[0].id]), order });
    expect(p2.challenge.id).toBe(set[1].id);
  });
  it('a tagged company (Wise): its plan leads, then the set, in curriculum order', () => {
    const target = findPlanTarget('Wise', bank, tags, mocks);
    expect(target.kind).toBe(TARGET_KIND.TAGGED);
    const set = target.challengeIds.map(id => bank.find(c => c.id === id)).filter(Boolean);
    const leads = new Set(planLeadIds(target));
    const expected = [...set.filter(c => leads.has(c.id)).sort(cmp), ...set.filter(c => !leads.has(c.id)).sort(cmp)][0];
    expect(pickTrialStartChallenge({ target, bank, solved: new Set(), order }).challenge.id).toBe(expected.id);
  });
  it('a company set all solved falls back to the curriculum', () => {
    const target = findPlanTarget('Capital One', bank, tags, mocks);
    const p = pickTrialStartChallenge({ target, bank, solved: new Set(target.challengeIds), order });
    expect(p.company).toBeNull();
    expect(target.challengeIds).not.toContain(p.challenge.id);
  });
  it('everything solved: nothing to hand over', () => {
    expect(pickTrialStartChallenge({ bank, solved: new Set(bank.map(c => c.id)), order })).toBeNull();
  });
});

describe('what it says', () => {
  const pick = { challenge: { id: 91, title: 'Passenger List', difficulty: 'Easy' }, company: null };
  const base = { pick, proTrialEnd: END, plan: 'annual', prices: planPrices('default'), timeZone: 'UTC' };
  it('the title, the challenge, what Pro opened, the date + the charge, Manage subscription', () => {
    const c = trialStartCardCopy(base);
    expect(c.title).toBe('Your trial: start here');
    expect(c.next).toBe('Next on your path: Passenger List (Easy).');
    expect(c.opened).toBe('Pro opened every Hard question, the full company sets and the timed mocks.');
    expect(c.charge).toBe('Your free week ends on Monday, December 14. Then $99/year.');
    expect(c.manage).toBe('Manage subscription');
  });
  it('the charge is the M-10 line\'s own sentence, from planPrices — default and India, monthly and annual', () => {
    for (const region of ['default', 'IN']) {
      for (const plan of ['monthly', 'annual']) {
        const prices = planPrices(region);
        const ending = trialEndingLine({ proTrial: true, proTrialEnd: new Date(NOW + DAY).toISOString(), plan, prices, now: NOW, timeZone: 'UTC' });
        const c = trialStartCardCopy({ ...base, proTrialEnd: new Date(NOW + DAY).toISOString(), plan, prices });
        expect(c.charge).toBe(ending.lead);
        expect(c.charge).toContain(plan === 'annual' ? `${prices.annual}/year` : `${prices.monthly}/month`);
      }
    }
  });
  it('a cancelled trial (proAutoRenew false) is never told it will be charged — the card and the M-10 line', () => {
    const c = trialStartCardCopy({ ...base, autoRenew: false });
    expect(c.charge).toBe('Pro ends on Monday, December 14. You cancelled, so nothing is charged.');
    expect(c.charge).not.toMatch(/\$|Then/);
    const end = new Date(NOW + DAY).toISOString();
    for (const plan of ['monthly', 'annual']) {
      const line = trialEndingLine({ proTrial: true, proTrialEnd: end, plan, prices: planPrices('default'), autoRenew: false, now: NOW, timeZone: 'UTC' });
      expect(line.lead).toBe('Pro ends on Wednesday, December 9. You cancelled, so nothing is charged.');
      // Renewing (the default, and `true`) still says the charge.
      expect(trialEndingLine({ proTrial: true, proTrialEnd: end, plan, prices: planPrices('default'), autoRenew: true, now: NOW, timeZone: 'UTC' }).lead).toMatch(/Then \$/);
    }
  });
  it('the region is not known until /api/geo/ answers: no amount, the plan named', () => {
    expect(trialCardPrices({ prices: planPrices('default'), geoCountry: null })).toBeNull();
    expect(trialCardPrices({ prices: planPrices('default'), geoCountry: '' })).toBeNull();
    expect(trialCardPrices({ prices: planPrices('IN'), geoCountry: 'IN' })).toEqual(planPrices('IN'));
    expect(trialStartCardCopy({ ...base, prices: null }).charge).toBe('Your free week ends on Monday, December 14. Then the annual plan is charged.');
    expect(trialStartCardCopy({ ...base, plan: 'monthly', prices: null }).charge).toBe('Your free week ends on Monday, December 14. Then the monthly plan is charged.');
  });
  it('an unknown plan says the date and no price', () => {
    expect(trialStartCardCopy({ ...base, plan: null }).charge).toBe('Your free week ends on Monday, December 14.');
  });
  it('a company: its plan, and the Pro mock only when the caller found one', () => {
    const co = { challenge: { id: 275, title: 'X', difficulty: 'Easy' }, company: 'Capital One' };
    expect(trialStartCardCopy({ ...base, pick: co }).next).toBe('Next in your Capital One plan: X (Easy).');
    expect(trialStartCardCopy({ ...base, pick: co, mockTitle: 'Capital One CodeSignal Mock' }).opened)
      .toBe('Pro opened the Capital One CodeSignal Mock, every Hard question and the full Capital One set.');
    expect(trialStartCardCopy({ ...base, pick: co }).opened).toBe('Pro opened the full Capital One set, every Hard question and the timed mocks.');
  });
  it('never a literal price, never "unlimited"', () => {
    const src = read('src/utils/trial-start-card.js') + read('src/trial-start/entry.jsx');
    expect(src).not.toMatch(/\$\d/);
    expect(src.toLowerCase()).not.toContain('unlimited');
  });
  it('the shown event carries whole days left, a target and solves — never a date or a price', () => {
    expect(trialStartShownMeta({ proTrialEnd: END, hasTarget: true, solves: 1, now: NOW })).toEqual({ daysLeft: 6, hasTarget: true, solves: 1 });
    expect(trialStartShownMeta({ proTrialEnd: new Date(NOW + 1000).toISOString(), now: NOW })).toEqual({ daysLeft: 1, hasTarget: false, solves: 0 });
  });
});

describe('the lazy bundle (public/trial-start.js)', () => {
  const store = new Map();
  globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
  const session = new Map();
  globalThis.sessionStorage = { getItem: k => (session.has(k) ? session.get(k) : null), setItem: (k, v) => session.set(k, String(v)) };
  const events = [];
  const opened = [];
  let refreshed = 0;
  const appCtx = (o = {}) => ({
    user: 'ana', trialEnd: END, plan: 'monthly', prices: planPrices('default'), attempts: [], solved: new Set(),
    bank, order, company: 'Capital One', companyMap: tags, mocks, manageHref: 'https://billing.stripe.com/p/login/x',
    track: (n, p) => events.push([n, p]), open: (ch) => opened.push(ch.id), refresh: () => { refreshed += 1; }, ...o,
  });
  // A tiny h() that keeps the tree, so the test can find and press things.
  const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat().filter(c => c !== false && c != null) });
  const find = (node, id) => {
    if (!node || typeof node !== 'object') return null;
    if (node.props && node.props['data-testid'] === id) return node;
    for (const c of node.children || []) { const f = find(c, id); if (f) return f; }
    return null;
  };
  const text = (node) => (typeof node === 'string' ? node : (node.children || []).map(text).join(' '));

  it('the model: a Capital One trial gets its plan\'s first question; past 3 solves, null', () => {
    const m = trialStartApi.model(appCtx(), NOW);
    const target = findPlanTarget('Capital One', bank, tags, mocks);
    const first = companySetOrder(target.challengeIds.map(id => bank.find(c => c.id === id)).filter(Boolean))[0];
    expect(m.pick.challenge.id).toBe(first.id);
    expect(m.meta).toEqual({ daysLeft: 6, hasTarget: true, solves: 0 });
    const three = [ok(91, START + 1), ok(92, START + 2), ok(93, START + 3)];
    expect(trialStartApi.model(appCtx({ attempts: three }), NOW)).toBeNull();
  });
  it('before /api/geo/ answers the card names the plan, no amount; after, the region\'s price', () => {
    session.delete('sqlquest_geo_country');
    expect(trialStartApi.model(appCtx(), NOW).copy.charge).toBe('Your free week ends on Monday, December 14. Then the monthly plan is charged.');
    session.set('sqlquest_geo_country', 'IN');
    expect(trialStartApi.model(appCtx({ prices: planPrices('IN') }), NOW).copy.charge).toBe('Your free week ends on Monday, December 14. Then $9/month.');
  });
  it('a cancelled trial: the card stays (it is still Pro) and says no charge', () => {
    session.set('sqlquest_geo_country', 'US');
    expect(trialStartApi.model(appCtx({ autoRenew: false }), NOW).copy.charge).toBe('Pro ends on Monday, December 14. You cancelled, so nothing is charged.');
  });
  it('the card: the copy, Open it → the challenge + clicked, Manage subscription → the portal, ✕ → dismissed once', () => {
    session.set('sqlquest_geo_country', 'US');
    const m = trialStartApi.model(appCtx(), NOW);
    const card = trialStartApi.card(h, m);
    const t = text(card);
    expect(t).toContain('Your trial: start here');
    expect(t).toContain('Next in your Capital One plan:');
    expect(t).toContain('Then $29/month.');
    const manage = find(card, 'trial-start-manage');
    expect(manage.props.href).toBe('https://billing.stripe.com/p/login/x');
    expect(text(manage)).toBe('Manage subscription');
    find(card, 'trial-start-open').props.onClick();
    expect(opened).toEqual([m.pick.challenge.id]);
    expect(events.at(-1)[0]).toBe('trial_start_card_clicked');
    expect(events.at(-1)[1]).toMatchObject({ choice: 'challenge', challengeId: m.pick.challenge.id, fromCompany: true });
    manage.props.onClick();
    expect(events.at(-1)[1]).toMatchObject({ choice: 'manage' });
    find(card, 'trial-start-dismiss').props.onClick();
    expect(events.at(-1)[0]).toBe('trial_start_card_dismissed');
    expect(refreshed).toBe(1);
    expect(trialStartApi.model(appCtx(), NOW)).toBeNull();
    // Another person on the same browser still sees theirs.
    expect(trialStartApi.model(appCtx({ user: 'ben' }), NOW)).not.toBeNull();
  });
  it('rides in public/trial-start.js only — not in app.js', () => {
    const app = read('src/app.jsx');
    expect(app).not.toMatch(/from ['"][^'"]*(trial-start-card|trial-start\/entry)/);
    expect(read('package.json')).toContain('vite build --config vite.trial-start.config.js');
    expect(read('vite.trial-start.config.js')).toContain("fileName: () => 'trial-start.js'");
    expect(fs.existsSync(join(ROOT, 'public/trial-start.js'))).toBe(true);
    expect(read('public/trial-start.js')).toContain('SQLQuestTrialStart');
    expect(read('public/app.js')).not.toContain('Your trial: start here');
  });
});

describe('the loader: one in flight, a retry after 2 s, a 10 s timeout (followUpsLoader, name SQLQuestTrialStart)', () => {
  afterEach(() => { vi.useRealTimers(); });
  const page = (outcomes) => {
    vi.useFakeTimers();
    const tags = [];
    const win = { setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms), clearTimeout: (t) => globalThis.clearTimeout(t) };
    const doc = { createElement: () => ({ removed: false, remove() { this.removed = true; } }), head: { appendChild: (el) => tags.push(el) } };
    const settle = () => {
      const el = tags[tags.length - 1];
      const how = outcomes[tags.length - 1];
      if (how === 'ok') { win.SQLQuestTrialStart = { api: true }; el.onload(); } else if (how === 'err') el.onerror();
    };
    return { tags, win, settle, load: followUpsLoader({ doc, win, src: '/trial-start.js', name: 'SQLQuestTrialStart' }) };
  };
  const tick = (ms) => vi.advanceTimersByTimeAsync(ms);
  it('one tag for two calls; the API is the trial-start global', async () => {
    const p = page(['ok']);
    const a = p.load();
    expect(p.load()).toBe(a);
    p.settle();
    expect(await a).toEqual({ api: true });
    expect(p.tags.map(t => t.src)).toEqual(['/trial-start.js']);
  });
  it('a failed tag is removed and retried once 2 s later', async () => {
    const p = page(['err', 'ok']);
    const pr = p.load();
    p.settle();
    await tick(0);
    expect(p.tags[0].removed).toBe(true);
    await tick(FOLLOW_UPS_RETRY_MS - 1);
    expect(p.tags).toHaveLength(1);
    await tick(1);
    expect(p.tags).toHaveLength(2);
    p.settle();
    expect(await pr).toEqual({ api: true });
  });
  it('a hung load times out at 10 s, retries once, then gives up for the page', async () => {
    const p = page(['hang', 'hang']);
    const caught = p.load().catch(e => e);
    await tick(FOLLOW_UPS_TIMEOUT_MS);
    expect(p.tags[0].removed).toBe(true);
    await tick(FOLLOW_UPS_RETRY_MS + FOLLOW_UPS_TIMEOUT_MS);
    expect(p.tags).toHaveLength(2);
    expect(p.tags[1].removed).toBe(true);
    expect(await caught).toBeInstanceOf(Error);
    expect(p.tags).toHaveLength(2);
  });
  it('the follow-ups global is not the trial-start one: a follow-ups API on the page does not satisfy it', async () => {
    const p = page(['ok']);
    p.win.SQLQuestFollowUps = { other: true };
    const pr = p.load();
    expect(p.tags).toHaveLength(1);
    p.settle();
    expect(await pr).toEqual({ api: true });
  });
});

describe('app.jsx wiring', () => {
  const app = read('src/app.jsx');
  const flags = read('src/data/feature-flags.js');
  it('the flag exists and ships dark', () => {
    expect(flags).toMatch(/\btrialStartCard: false,/);
  });
  it('reads the flag with === true, needs Pro and the webhook\'s trial end, and only on the Coach and the list', () => {
    const line = app.split('\n').find(l => l.includes('const trialStartOn ='));
    expect(line).toContain("ftbFlag('trialStartCard')");
    expect(line).toContain('userProStatus');
    expect(line).toContain('!!stripeTrialEnd');
    expect(line).toContain('!currentChallenge');
    expect(line).toContain("activeTab === 'guide'");
    expect(app).toMatch(/const ftbFlag = \(name\) => window\.FF\?\.feature\?\.\(name\) === true;/);
  });
  it('loads /trial-start.js through the retrying loader, only behind trialStartOn, and the model only when it is on', () => {
    expect(app.match(/['"`]\/trial-start\.js/g)).toHaveLength(1);
    expect(app).toContain("const loadTrialStart = followUpsLoader({ src: '/trial-start.js', name: 'SQLQuestTrialStart' });");
    expect(app).toContain('if (trialStartOn) loadTrialStart().then(bumpTrialStart, () => {});');
    expect(app).toContain('const trialStart = trialStartOn && window.SQLQuestTrialStart ? window.SQLQuestTrialStart.model(');
    expect(app).toContain('{trialStart && window.SQLQuestTrialStart.card(React.createElement, trialStart)}');
  });
  it('passes the prices from planPrices, the order from the roadmap, and the portal link', () => {
    const at = app.indexOf('window.SQLQuestTrialStart.model(');
    const call = app.slice(at, app.indexOf('}) : null;', at));
    expect(call).toContain('prices: planPrices(priceRegion)');
    expect(call).toContain('autoRenew: proAutoRenew');
    // The M-10 line gets the same: a cancelled trial is never told it will be charged.
    const m10 = app.slice(app.indexOf('? trialEndingLine({'), app.indexOf('    : null;', app.indexOf('? trialEndingLine({')));
    expect(m10).toContain('autoRenew: proAutoRenew');
    expect(call).toContain('order: SQL_ROADMAP_CHALLENGE_ORDER');
    expect(call).toContain('manageHref: getManageSubscriptionHref(currentUser, proType)');
    expect(call).toContain('openChallenge(ch)');
  });
  it('the shown event fires from an effect, once a day', () => {
    expect(app).toMatch(/trackActivationEvent\('trial_start_card_shown', trialStart\.meta, \{ onceKey: `trial_start_card_shown_\$\{/);
  });
  it('the last-48-hours line yields while the card shows (flag off: trialStart is null, so unchanged)', () => {
    expect(app).toContain("const trialEndingOnSurface = !!trialEnding && !trialStart && (activeTab === 'guide' || (activeTab === 'quests' && !currentChallenge));");
    expect(app.indexOf('const trialStart = ')).toBeLessThan(app.indexOf('const trialEndingOnSurface'));
  });
  it('every hook sits above the `if (showAuth)` / `if (!dbReady) return` early returns', () => {
    const early = Math.min(app.indexOf('\n  if (showAuth) {'), app.indexOf('\n  if (!dbReady) return'));
    expect(early).toBeGreaterThan(0);
    for (const marker of ['const [, setTrialStartTick] = useState(0);', 'if (trialStartOn) loadTrialStart()', "trackActivationEvent('trial_start_card_shown'"]) {
      const i = app.indexOf(marker);
      expect(i, marker).toBeGreaterThan(0);
      expect(i, marker).toBeLessThan(early);
    }
  });
});
