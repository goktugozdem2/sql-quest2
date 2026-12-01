// India pays now, with no 7-day trial (2026-11-30).
//
// Decision: docs/agent/fleet/orchestrator-decisions.md, "Supersedes (d)
// above: India gets a pay-now checkout with no trial" — the orchestrator's
// call under the founder's delegation in chat ("hepsine sen karar ver").
// Data: W49 scorecard — 0 of 10 India-priced checkouts completed with the
// trial on. A trial charges the card later, off-session, and Indian card
// mandates refuse that charge.
//
// Two halves: the pure rule the modal and the click read
// (src/utils/checkout-session.js), and create-checkout-session, which refuses
// an IN trial on its own (Deno, no harness here — source guards).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  trialOffered,
  wantsTrial,
  payNowRegion,
  PAY_NOW_REGIONS,
  buildCheckoutSessionBody,
} from '../src/utils/checkout-session.js';
import { PRICE_TABLE } from '../src/utils/regional-price.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(join(ROOT, p), 'utf8');
const stripComments = src => src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');

const ON = { sessionsOn: true, trialOn: true };

describe('the pay-now rule', () => {
  it('names the region key the price table uses', () => {
    expect(PAY_NOW_REGIONS).toEqual(['IN']);
    for (const r of PAY_NOW_REGIONS) expect(PRICE_TABLE[r], `${r} is a priced region`).toBeTruthy();
  });

  it('is on only for IN with the flag strictly true', () => {
    expect(payNowRegion({ region: 'IN', indiaPayNow: true })).toBe(true);
    expect(payNowRegion({ region: 'IN', indiaPayNow: false })).toBe(false);
    expect(payNowRegion({ region: 'IN', indiaPayNow: 'true' })).toBe(false);
    expect(payNowRegion({ region: 'IN' })).toBe(false);
    expect(payNowRegion({ region: 'default', indiaPayNow: true })).toBe(false);
    expect(payNowRegion({ region: 'US', indiaPayNow: true })).toBe(false);
    expect(payNowRegion()).toBe(false);
  });
});

describe('trialOffered: the cards promise no trial to an India-priced person', () => {
  it('IN with the flag on → no trial, even with no trial on record', () => {
    expect(trialOffered({ ...ON, userData: null, region: 'IN', indiaPayNow: true })).toBe(false);
    expect(trialOffered({ ...ON, userData: { proStatus: false }, region: 'IN', indiaPayNow: true })).toBe(false);
  });

  it('IN with the flag off → today’s rule (trial when none on record)', () => {
    expect(trialOffered({ ...ON, userData: null, region: 'IN', indiaPayNow: false })).toBe(true);
    expect(trialOffered({ ...ON, userData: { proTrial: true }, region: 'IN', indiaPayNow: false })).toBe(false);
  });

  it('default region → unchanged, and the record still decides', () => {
    expect(trialOffered({ ...ON, userData: null, region: 'default', indiaPayNow: true })).toBe(true);
    expect(trialOffered({ ...ON, userData: null, indiaPayNow: true })).toBe(true);
    expect(trialOffered({ ...ON, userData: { proTrial: true }, region: 'default', indiaPayNow: true })).toBe(false);
    expect(trialOffered({ ...ON, userData: { proTrialEnd: '2026-10-08T00:00:00Z' }, region: 'default', indiaPayNow: true })).toBe(false);
    expect(trialOffered({ ...ON, userData: { proType: 'monthly' }, region: 'default', indiaPayNow: true })).toBe(false);
    expect(trialOffered({ sessionsOn: true, trialOn: false, region: 'default', indiaPayNow: true })).toBe(false);
  });
});

describe('wantsTrial: an India-priced click asks Stripe for no trial', () => {
  it('IN with the flag on → false for both plans', () => {
    expect(wantsTrial({ ...ON, plan: 'monthly', region: 'IN', indiaPayNow: true })).toBe(false);
    expect(wantsTrial({ ...ON, plan: 'annual', region: 'IN', indiaPayNow: true })).toBe(false);
  });
  it('default region, or the flag off → unchanged', () => {
    expect(wantsTrial({ ...ON, plan: 'monthly', region: 'default', indiaPayNow: true })).toBe(true);
    expect(wantsTrial({ ...ON, plan: 'annual', indiaPayNow: true })).toBe(true);
    expect(wantsTrial({ ...ON, plan: 'monthly', region: 'IN', indiaPayNow: false })).toBe(true);
  });
  it('the request body then carries trial: false with region IN', () => {
    const trial = wantsTrial({ ...ON, plan: 'annual', region: 'IN', indiaPayNow: true });
    expect(buildCheckoutSessionBody({ plan: 'annual', username: 'u_1', trial, region: 'IN' }))
      .toMatchObject({ plan: 'annual', region: 'IN', trial: false });
  });
});

describe('app.jsx wiring', () => {
  const app = read('src/app.jsx');
  const flags = read('src/data/feature-flags.js');

  it('the flag is on', () => {
    expect(flags).toMatch(/^\s+indiaPayNow: true,/m);
  });

  it('the modal’s offer reads the modal’s own priceRegion and the flag, and recomputes when the region arrives', () => {
    expect(app).toMatch(/trialOffered\(\{[^}]*userData: d,\s*region: priceRegion,\s*indiaPayNow: window\.FF\?\.feature\?\.\('indiaPayNow'\) === true,\s*\}\);\s*\}, \[currentUser, showProModal, priceRegion\]\);/);
  });

  it('the click’s trial (pro_checkout_clicked.trial and the session body) reads the same region and flag', () => {
    expect(app).toContain("const trial = wantsTrial({ sessionsOn, trialOn: window.FF?.feature?.('checkoutTrial') === true, plan, region: priceRegion, indiaPayNow: window.FF?.feature?.('indiaPayNow') === true });");
  });
});

describe('create-checkout-session refuses an India trial on its own', () => {
  const code = stripComments(read('supabase/functions/create-checkout-session/index.ts'));

  it('turns the trial off for an IN session (asked or applied), with a note', () => {
    expect(code).toMatch(/if \(trial && \(regionAsked === "IN" \|\| chosen\.region === "IN"\)\) \{\s*trial = false;\s*notes\.push\("india_pay_now"\);\s*\}/);
  });

  it('decides before the metadata and before trial_period_days is ever read', () => {
    const guard = code.indexOf('notes.push("india_pay_now")');
    expect(guard).toBeGreaterThan(code.indexOf('const chosen = priceFor('));
    expect(guard).toBeLessThan(code.indexOf('const metadata = {'));
    expect(guard).toBeLessThan(code.indexOf('trial_period_days'));
    // trial is never set back to true after the guard
    expect(code.slice(guard)).not.toMatch(/\btrial = true\b/);
    // and trial_period_days only ever rides on that one `trial`
    expect((code.match(/trial_period_days/g) || []).length).toBe(1);
    expect(code).toMatch(/\.\.\.\(trial\s*\?\s*\{\s*trial_period_days: TRIAL_DAYS,/);
  });

  it('keeps the supabase-js import exactly as it was', () => {
    // Pinned to 2.119.0 on main by #493 (esm.sh's 2.120.0 build 404s); this PR leaves it alone.
    expect(read('supabase/functions/create-checkout-session/index.ts'))
      .toContain('import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.0";');
  });
});
