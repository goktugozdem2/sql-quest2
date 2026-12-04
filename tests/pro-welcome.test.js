// The first step after checkout (`proWelcomeStep`, dark, 2026-12-01).
// Pure half: src/utils/pro-welcome.js — bound to the LIVE bank, tags and
// mocks, so the picks are the bank's. Source guards over src/app.jsx: the
// flag is read `=== true`, the hooks sit above the early returns, the client
// writes no plan field, the accent is on the primary CTA only, and the
// events never carry a price or a card.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  proWelcomeSignal, shouldShowProWelcome, pickProWelcomeStep, proWelcomeCopy, proWelcomeSwitchingCopy,
  proWelcomeRecord, proWelcomeShownMeta, proWelcomeSeen, isStripeTrial, PRO_WELCOME_KIND, PRO_WELCOME_SIGNAL,
} from '../src/utils/pro-welcome.js';
import { findPlanTarget, TARGET_KIND } from '../src/utils/interview-prep.js';
import { isFreePreview, makeChallengeComparator } from '../src/utils/challenge-order.js';
import { companySetOrder, companySetFreeIds, pickProMockId } from '../src/utils/free-tier-boundary.js';
import { challengeMatchesSkill } from '../src/utils/skill-drill.js';
import { planPrices } from '../src/utils/regional-price.js';
import { SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { loadQuestionBank } from '../scripts/question-slugs.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(join(ROOT, p), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('src/data/mock-interviews.js'), ctx);
const mocks = ctx.window.mockInterviewsData || [];
const { bank, tags } = loadQuestionBank();
const order = SQL_ROADMAP_CHALLENGE_ORDER;
const cmp = makeChallengeComparator(order);

const NOW = Date.parse('2026-12-01T12:00:00Z');
const DAY = 24 * 3600 * 1000;
const paid = { proStatus: true, proType: 'monthly', proExpiry: new Date(NOW + 30 * DAY).toISOString() };
const trial = { ...paid, proTrial: true, proTrialEnd: new Date(NOW + 7 * DAY - 60000).toISOString() };
const show = (o) => shouldShowProWelcome({ flagOn: true, registered: true, account: paid, record: null, signal: PRO_WELCOME_SIGNAL.PAYMENT_RETURN, now: NOW, ...o });
const pick = (o) => pickProWelcomeStep({ bank, mocks, order, solved: new Set(), attempts: [], userSkill: {}, interviewHistory: [], prepTarget: {}, target: null, now: NOW, ...o });

describe('shouldShowProWelcome — once, only on server-granted Pro, only behind the flag', () => {
  it('shows for a registered account the server says is Pro, with a return signal, never seen before', () => {
    expect(show({})).toBe(true);
    expect(show({ account: trial, signal: PRO_WELCOME_SIGNAL.FRESH_TRIAL })).toBe(true);
  });
  it('the flag must be exactly true', () => {
    expect(show({ flagOn: false })).toBe(false);
    expect(show({ flagOn: 'true' })).toBe(false);
    expect(show({ flagOn: 1 })).toBe(false);
  });
  it('a guest buyer keeps today\'s modal', () => {
    expect(show({ registered: false })).toBe(false);
  });
  it('never claims Pro the server has not granted', () => {
    expect(show({ account: null })).toBe(false);
    expect(show({ account: { ...paid, proStatus: false } })).toBe(false);
    expect(show({ account: { ...paid, proExpiry: new Date(NOW - 10 * DAY).toISOString() } })).toBe(false);
    // the post-expiry webhook-lag window is a payer in flight, not a new Pro
    expect(show({ account: { ...paid, proExpiry: new Date(NOW - DAY).toISOString() } })).toBe(false);
    // the retired in-app trial type is not a checkout
    expect(show({ account: { ...paid, proType: 'trial' } })).toBe(false);
  });
  it('once per account: a record on state or on the account row stops it', () => {
    const rec = proWelcomeRecord({ nextKind: 'hard_question', now: NOW - DAY });
    expect(proWelcomeSeen(rec)).toBe(true);
    expect(show({ record: rec })).toBe(false);
    expect(show({ account: { ...paid, proWelcome: rec } })).toBe(false);
    expect(proWelcomeSeen({})).toBe(false);
    expect(proWelcomeSeen(null)).toBe(false);
  });
  it('no return signal → no screen', () => {
    expect(show({ signal: null })).toBe(false);
  });
});

describe('proWelcomeSignal — what says "just back from checkout"', () => {
  it('the success param wins', () => {
    expect(proWelcomeSignal({ paymentReturn: true, now: NOW })).toBe(PRO_WELCOME_SIGNAL.PAYMENT_RETURN);
  });
  it('a plan-click breadcrumb inside 24 h; older or in the future is nothing', () => {
    expect(proWelcomeSignal({ markerAt: NOW - 3600 * 1000, now: NOW })).toBe(PRO_WELCOME_SIGNAL.CHECKOUT_MARKER);
    expect(proWelcomeSignal({ markerAt: NOW - 2 * DAY, now: NOW })).toBeNull();
    expect(proWelcomeSignal({ markerAt: NOW + 60000, now: NOW })).toBeNull();
  });
  it('a Stripe trial whose end is more than six days away started in the last 24 h', () => {
    expect(proWelcomeSignal({ account: trial, now: NOW })).toBe(PRO_WELCOME_SIGNAL.FRESH_TRIAL);
    expect(proWelcomeSignal({ account: { ...trial, proTrialEnd: new Date(NOW + 3 * DAY).toISOString() }, now: NOW })).toBeNull();
    // a paid plan's expiry moves on every renewal: it never dates a start
    expect(proWelcomeSignal({ account: paid, now: NOW })).toBeNull();
    expect(isStripeTrial(paid)).toBe(false);
  });
});

describe('pickProWelcomeStep — ONE next step from the person\'s own record (live bank)', () => {
  it('a signed archetype (Capital One, Revolut): its mock first', () => {
    for (const company of ['Capital One', 'Revolut']) {
      const target = findPlanTarget(company, bank, tags, mocks);
      expect(target.kind, company).toBe(TARGET_KIND.ARCHETYPE);
      const step = pick({ prepTarget: { company }, target });
      expect(step).toEqual({ kind: PRO_WELCOME_KIND.COMPANY_MOCK, mockId: target.mockId, company });
    }
  });
  it('mock already sat → the first Pro question of the set, past the free three, in the set\'s own order', () => {
    const target = findPlanTarget('Capital One', bank, tags, mocks);
    const set = target.challengeIds.map(id => bank.find(c => c.id === id));
    const free = companySetFreeIds(set);
    const ordered = companySetOrder(set);
    const solved = new Set([ordered[3].id]);
    const step = pick({ prepTarget: { company: 'Capital One' }, target, interviewHistory: [{ interviewId: target.mockId }], solved });
    expect(step.kind).toBe(PRO_WELCOME_KIND.COMPANY_QUESTION);
    expect(free.has(step.challengeId)).toBe(false);
    expect(step.challengeId).toBe(ordered[4].id);
  });
  it('a tagged set → its first unsolved locked Hard, in curriculum order', () => {
    const target = findPlanTarget('Wise', bank, tags, mocks);
    expect(target.kind).toBe(TARGET_KIND.TAGGED);
    const expected = target.challengeIds.map(id => bank.find(c => c.id === id))
      .filter(c => c.difficulty === 'Hard' && !isFreePreview(c)).sort(cmp)[0];
    const step = pick({ prepTarget: { company: 'Wise', date: '2026-12-20' }, target });
    expect(step.kind).toBe(PRO_WELCOME_KIND.COMPANY_QUESTION);
    expect(step.challengeId).toBe(expected.id);
  });
  it('no company set, a date ahead → the timed Pro mock; a past date does not count', () => {
    const step = pick({ prepTarget: { date: '2026-12-11' } });
    expect(step).toEqual({ kind: PRO_WELCOME_KIND.TIMED_MOCK, mockId: pickProMockId(mocks, null), days: 10 });
    expect(mocks.find(m => m.id === step.mockId).isFree).toBeFalsy();
    expect(pick({ prepTarget: { date: '2026-11-20' } }).kind).not.toBe(PRO_WELCOME_KIND.TIMED_MOCK);
  });
  it('otherwise → a Hard on the strongest solved skill, one level above, never raw order', () => {
    const joinsMedium = bank.filter(c => c.difficulty === 'Medium' && challengeMatchesSkill(c, 'Joins')).sort(cmp)[0];
    const attempts = [{ challengeId: joinsMedium.id, success: true, topics: [...(joinsMedium.skills || []), joinsMedium.category] }];
    const userSkill = { Joins: { mastery: 62 }, 'Window Functions': { mastery: 20 } };
    const step = pick({ attempts, userSkill, solved: new Set([joinsMedium.id]) });
    expect(step.kind).toBe(PRO_WELCOME_KIND.HARD_QUESTION);
    expect(step.skill).toBe('Joins');
    const ch = bank.find(c => c.id === step.challengeId);
    expect(ch.difficulty).toBe('Hard');
    expect(isFreePreview(ch)).toBe(false);
    expect(challengeMatchesSkill(ch, 'Joins')).toBe(true);
    const curriculumFirst = bank.filter(c => c.difficulty === 'Hard' && !isFreePreview(c) && challengeMatchesSkill(c, 'Joins')).sort(cmp)[0];
    expect(step.challengeId).toBe(curriculumFirst.id);
  });
  it('nothing Pro left → the plan', () => {
    const all = new Set(bank.map(c => c.id));
    expect(pick({ solved: all })).toEqual({ kind: PRO_WELCOME_KIND.PLAN });
  });
});

describe('proWelcomeCopy — what they have, the trial in one plain line, no "unlimited"', () => {
  it('a monthly trial: the end date, the region\'s price, Manage plan, pay nothing', () => {
    const c = proWelcomeCopy({ step: { kind: 'plan' }, account: trial, prices: planPrices('default'), timeZone: 'UTC' });
    expect(c.trialLine).toMatch(/^Your free week runs to Tuesday, December 8\. Then \$29\/month — cancel before then from Manage plan and you pay nothing\.$/);
    const india = proWelcomeCopy({ step: { kind: 'plan' }, account: { ...trial, proType: 'annual' }, prices: planPrices('IN'), timeZone: 'UTC' });
    expect(india.trialLine).toContain('$39/year');
  });
  it('a paid plan has no trial line', () => {
    expect(proWelcomeCopy({ step: { kind: 'plan' }, account: paid, prices: planPrices('default') }).trialLine).toBeNull();
  });
  it('every kind, both languages: a line and a CTA, never "unlimited"', () => {
    const steps = [
      { kind: 'company_mock', company: 'Capital One', mockTitle: 'X Mock' },
      { kind: 'company_question', company: 'Wise', title: 'Q' },
      { kind: 'timed_mock', days: 0, mockTitle: 'M' },
      { kind: 'timed_mock', days: 5, mockTitle: 'M' },
      { kind: 'hard_question', skill: 'Joins', title: 'H' },
      { kind: 'hard_question', skill: null, title: 'H' },
      { kind: 'plan' },
    ];
    for (const lang of ['en', 'tr']) {
      for (const step of steps) {
        const c = proWelcomeCopy({ step, account: trial, prices: planPrices('default'), lang });
        expect(c.line && c.cta, `${lang} ${step.kind}`).toBeTruthy();
        expect(Object.values(c).join(' ')).not.toMatch(/unlimited|sınırsız/i);
      }
      expect(Object.values(proWelcomeSwitchingCopy(lang)).join(' ')).not.toMatch(/unlimited|sınırsız/i);
    }
  });
});

describe('the record and the event never carry a price or a card', () => {
  it('pro_welcome_shown carries trial, region, nextKind, signal — nothing else', () => {
    const meta = proWelcomeShownMeta({ account: trial, region: 'IN', step: { kind: 'hard_question', challengeId: 7 }, signal: 'payment_return' });
    expect(Object.keys(meta).sort()).toEqual(['nextKind', 'region', 'signal', 'trial']);
    expect(meta).toEqual({ trial: true, region: 'IN', nextKind: 'hard_question', signal: 'payment_return' });
  });
  it('the saved record is the shown time, the kind and the signal', () => {
    expect(Object.keys(proWelcomeRecord({ nextKind: 'plan', now: NOW })).sort()).toEqual(['nextKind', 'shownAt', 'signal', 'v']);
  });
});

describe('source guards over src/app.jsx', () => {
  const app = read('src/app.jsx');
  const flags = read('src/data/feature-flags.js');
  const util = read('src/utils/pro-welcome.js');

  it('ships dark', () => {
    expect(flags).toMatch(/\n\s*proWelcomeStep: false,/);
  });
  it('every read of the flag is `=== true`', () => {
    const reads = app.match(/feature\?\.\('proWelcomeStep'\)[^\n]{0,12}/g) || [];
    expect(reads.length).toBeGreaterThanOrEqual(3);
    for (const r of reads) expect(r).toMatch(/\('proWelcomeStep'\) (===|!==) true/);
  });
  it('the welcome hooks sit above the early returns', () => {
    const early = Math.min(app.indexOf('  if (showAuth) {'), app.indexOf('  if (!dbReady) return ('));
    expect(early).toBeGreaterThan(0);
    for (const marker of ['useState(null);\n  const [showProModal', "The no-param return", "trackActivationEvent('pro_welcome_shown'"]) {
      const at = app.indexOf(marker);
      expect(at, marker).toBeGreaterThan(0);
      expect(at, marker).toBeLessThan(early);
    }
  });
  it('no client write of a plan field in the welcome code or the module', () => {
    const start = app.indexOf('── The first step after checkout (`proWelcomeStep`, dark)');
    const end = app.indexOf('const proWelcomeClose');
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const block = app.slice(start, end);
    const modal = app.slice(app.indexOf('const proWelcomeModal'), app.indexOf('// Auth Screen'));
    for (const src of [block, modal, util]) {
      expect(src).not.toMatch(/setUserProStatus\(|setProExpiry\(|setProType\(|setProAutoRenew\(/);
      expect(src).not.toMatch(/\.(proStatus|proExpiry|proType|proTrial|proTrialEnd)\s*=[^=]/);
      expect(src).not.toMatch(/\b(proStatus|proExpiry)\s*:/);
    }
  });
  it('the accent appears once in the welcome screen, on the primary CTA', () => {
    const modal = app.slice(app.indexOf('const proWelcomeModal'), app.indexOf('// Auth Screen'));
    expect(modal.length).toBeGreaterThan(500);
    const hits = modal.match(/#FFE34D|#F5C518/gi) || [];
    expect(hits.length).toBe(1);
    const line = modal.split('\n').find(l => /#FFE34D/i.test(l));
    expect(line).toContain('data-testid="pro-welcome-next"');
  });
  it('the three events carry no price, amount or card', () => {
    const calls = app.match(/trackActivationEvent\('pro_welcome_[a-z]+'[^\n]*/g) || [];
    expect(calls.map(c => c.match(/pro_welcome_[a-z]+/)[0]).sort()).toEqual(['pro_welcome_clicked', 'pro_welcome_clicked', 'pro_welcome_closed', 'pro_welcome_shown']);
    // `priceRegion` is the region ('default' | 'IN'), not a price.
    for (const c of calls) expect(c.replace(/priceRegion/g, '')).not.toMatch(/price|amount|card|\$\d/i);
  });
  it('the welcome record rides the autosave', () => {
    expect(app).toMatch(/\.\.\.\(proWelcomeRecordState \? \{ proWelcome: proWelcomeRecordState \} : \{\}\)/);
  });
});
