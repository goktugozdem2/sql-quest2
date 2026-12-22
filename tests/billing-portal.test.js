// One-click cancel (2026-12-10): supabase/functions/billing-portal and the
// app's half, src/utils/billing-portal.js. A trial customer pressed Cancel,
// met the portal's LOGIN link (email + emailed code), never got through and
// was charged $99 on day 7. Pins: the request check, the subscription the
// cancel flow is opened on, the URL is only ever https://billing.stripe.com
// (server and app, one table, look-alikes included), the CORS header list
// covers every header the app sends, and the app still falls back to
// STRIPE_CUSTOMER_PORTAL_URL on every failure.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  parsePortalRequest, pickCancellableSubscription, pickCancellable, portalSessionParams, isBillingPortalUrl as serverIsPortalUrl,
  portalAnswer, httpStatusFor, isCustomerId, RETURN_URL, CANCELLED_URL,
} from '../supabase/functions/billing-portal/portal.ts';
import {
  BILLING_PORTAL_HEADERS, billingPortalHeaders, isBillingPortalUrl as appIsPortalUrl, requestPortalUrl, launchPortal,
  readBillingReturn, stripBillingParam, portalIntent, PORTAL_REENTRY_MS, BILLING_PORTAL_TIMEOUT_MS,
} from '../src/utils/billing-portal.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const FN = read('supabase/functions/billing-portal/index.ts');
const APP = read('src/app.jsx');
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const SESSION = 'https://billing.stripe.com/p/session/live_YWNjdF8xQWJDxyz';
const LOGIN = 'https://billing.stripe.com/p/login/eVq6oI9WN11G31I9YodMI00';
// A portal URL carrying user info (a username before the host) must be refused.
const withUserInfo = (url) => { const u = new URL(url); u.username = 'someone'; return u.href; };

describe('the request', () => {
  it('takes a registered username, a token and manage | cancel', () => {
    expect(parsePortalRequest({ username: 'Learner', token: 't'.repeat(64), intent: 'cancel' }))
      .toEqual({ ok: true, username: 'learner', token: 't'.repeat(64), intent: 'cancel' });
    expect(parsePortalRequest({ username: 'learner', token: 'x' })).toMatchObject({ ok: true, intent: 'manage' });
  });
  it('refuses a guest, a missing token, an unknown intent', () => {
    expect(parsePortalRequest({ username: 'guest_1733', token: 'x', intent: 'cancel' })).toEqual({ ok: false, status: 'account_required' });
    expect(parsePortalRequest({ username: '', token: 'x' })).toEqual({ ok: false, status: 'account_required' });
    expect(parsePortalRequest({ username: 'learner', token: '' })).toEqual({ ok: false, status: 'session_required' });
    expect(parsePortalRequest({ username: 'learner', token: 'x'.repeat(257) })).toEqual({ ok: false, status: 'session_required' });
    expect(parsePortalRequest({ username: 'learner', token: 'x', intent: 'reactivate' })).toEqual({ ok: false, status: 'invalid_request' });
    expect(parsePortalRequest(null)).toEqual({ ok: false, status: 'invalid_request' });
  });
  it('maps statuses the way profile-review does, plus 404 for no customer', () => {
    expect([httpStatusFor('ok'), httpStatusFor('invalid_request'), httpStatusFor('account_required'), httpStatusFor('session_required'), httpStatusFor('no_customer'), httpStatusFor('unavailable')])
      .toEqual([200, 400, 401, 401, 404, 503]);
  });
  it('a customer id is cus_…', () => {
    expect(isCustomerId('cus_Q1w2E3r4T5')).toBe(true);
    for (const bad of [null, '', 'sub_123456', 'cus_', 'cus_12 34', 'cus_123456;drop']) expect(isCustomerId(bad), String(bad)).toBe(false);
  });
  it('copies profile-review\'s session check: sha256 of the token, this username, account_sessions', () => {
    expect(FN).toContain('.from("account_sessions").select("username")');
    expect(FN).toContain('.eq("token_hash", await sha256Hex(token)).eq("username", username).limit(1);');
    expect(FN).toMatch(/if \(!sessionRows \|\| sessionRows\.length === 0\) return refuse\("session_required"\);/);
    expect(FN).toContain('data->>stripeCustomerId');
  });
});

describe('the subscription the cancel flow opens on', () => {
  const sub = (id, status, created, extra = {}) => ({ id, status, created, cancel_at_period_end: false, cancel_at: null, ...extra });
  it('the one trialing or active subscription', () => {
    expect(pickCancellableSubscription([sub('sub_t', 'trialing', 200)])).toBe('sub_t');
    expect(pickCancellable([sub('sub_a', 'active', 300), sub('sub_gone', 'canceled', 400)])).toEqual({ id: 'sub_a' });
  });
  it('several live subscriptions → no guess: the plain portal, which lists them all', () => {
    expect(pickCancellable([sub('sub_old', 'active', 100), sub('sub_new', 'trialing', 200)])).toEqual({ id: null, reason: 'multiple' });
    expect(pickCancellableSubscription([sub('sub_a', 'active', 300), sub('sub_t', 'trialing', 200)])).toBeNull();
    expect(pickCancellable([sub('sub_ending', 'trialing', 500, { cancel_at_period_end: true })])).toEqual({ id: null, reason: 'none' });
    expect(FN).toMatch(/why === "multiple" \? "plain_multiple"/);
    expect(FN).toContain('const pick = pickCancellable(');
  });
  it('never one already ending, cancelled, past due or incomplete', () => {
    expect(pickCancellableSubscription([
      sub('sub_ending', 'trialing', 500, { cancel_at_period_end: true }),
      sub('sub_dated', 'active', 400, { cancel_at: 1767225600 }),
      sub('sub_gone', 'canceled', 300),
      sub('sub_late', 'past_due', 250),
      sub('sub_inc', 'incomplete', 220),
      sub('sub_live', 'active', 100),
    ])).toBe('sub_live');
    expect(pickCancellableSubscription([sub('sub_ending', 'trialing', 500, { cancel_at_period_end: true })])).toBeNull();
    expect(pickCancellableSubscription([])).toBeNull();
    expect(pickCancellableSubscription(null)).toBeNull();
  });
  it('the cancel flow\'s params, and the plain portal without a subscription', () => {
    expect(portalSessionParams('cus_X1Y2Z3', 'sub_1')).toEqual({
      customer: 'cus_X1Y2Z3', return_url: RETURN_URL,
      flow_data: { type: 'subscription_cancel', subscription_cancel: { subscription: 'sub_1' }, after_completion: { type: 'redirect', redirect: { return_url: CANCELLED_URL } } },
    });
    expect(portalSessionParams('cus_X1Y2Z3', null)).toEqual({ customer: 'cus_X1Y2Z3', return_url: RETURN_URL });
    expect(RETURN_URL).toBe('https://sqlquest.app/app/?billing=returned');
    expect(CANCELLED_URL).toBe('https://sqlquest.app/app/?billing=cancelled');
  });
  it('the function lists subscriptions with status all and falls back to the plain portal when the flow throws', () => {
    expect(FN).toContain('stripe.subscriptions.list({ customer, status: "all", limit: 10 })');
    expect(FN).toContain('pickCancellable(');
    expect(FN).toMatch(/portalSessionParams\(customer, subId\)[\s\S]*catch \(e\)[\s\S]*if \(!session\)[\s\S]*portalSessionParams\(customer, null\)/);
  });
});

describe('the URL is only ever Stripe\'s portal', () => {
  const TABLE = [
    [SESSION, true],
    [LOGIN, true],
    ['http://billing.stripe.com/p/session/x', false],
    ['https://billing.stripe.com.evil.example/p/session/x', false],
    ['https://evilbilling.stripe.com/p/session/x', false],
    ['https://billing-stripe.com/p/session/x', false],
    ['https://billing.stripe.co/p/session/x', false],
    ['https://checkout.stripe.com/c/pay/x', false],
    ['https://billing.stripe.com@evil.example/p', false],
    [withUserInfo(SESSION), false],
    ['https://billing.stripe.com:8443/p/session/x', false],
    ['javascript:alert(1)', false],
    ['//billing.stripe.com/p/session/x', false],
    ['', false], [null, false], [undefined, false], [42, false],
  ];
  it('server and app agree on one table', () => {
    for (const [url, want] of TABLE) {
      expect(serverIsPortalUrl(url), `server ${url}`).toBe(want);
      expect(appIsPortalUrl(url), `app ${url}`).toBe(want);
    }
  });
  it('portalAnswer turns anything that is not Stripe\'s into unavailable', () => {
    expect(portalAnswer(SESSION)).toEqual({ status: 200, body: { ok: true, url: SESSION } });
    for (const [url, want] of TABLE) if (!want) expect(portalAnswer(url), String(url)).toEqual({ status: 503, body: { ok: false, error: 'unavailable' } });
  });
  it('the function answers a URL only through portalAnswer', () => {
    const code = stripComments(FN);
    const jsonCalls = [...code.matchAll(/\bjson\(([^;]*)\);/g)].map((m) => m[1]);
    expect(jsonCalls.length).toBeGreaterThan(0);
    for (const call of jsonCalls) expect(call, call).not.toMatch(/\burl\b|session/);
    expect(code).toMatch(/const answer = portalAnswer\(session\?\.url\);[\s\S]*return json\(answer\.body, answer\.status\);/);
    expect(code).not.toMatch(/new Response\([^)]*url/);
  });
});

describe('CORS: every header the app sends is allowed', () => {
  it('Access-Control-Allow-Headers covers the app\'s headers, and OPTIONS is answered', () => {
    const allowed = (/"Access-Control-Allow-Headers":\s*"([^"]+)"/.exec(FN)?.[1] || '').split(',').map((h) => h.trim().toLowerCase());
    expect(allowed.length).toBeGreaterThan(0);
    const sent = Object.keys(billingPortalHeaders('anon')).map((h) => h.toLowerCase());
    expect(sent.sort()).toEqual(BILLING_PORTAL_HEADERS.map((h) => h.toLowerCase()).sort());
    for (const h of sent) expect(allowed, h).toContain(h);
    expect(FN).toMatch(/if \(req\.method === "OPTIONS"\) return new Response\(null, \{ headers: corsHeaders \}\);/);
  });
  it('the app calls the function only through requestPortalUrl (no headers of its own)', () => {
    const i = APP.indexOf('functions/v1/billing-portal');
    expect(i).toBeGreaterThan(-1);
    expect(APP.indexOf('functions/v1/billing-portal', i + 1)).toBe(-1);
    const around = APP.slice(APP.lastIndexOf('requestPortalUrl({', i), i + 200);
    expect(around).toContain('requestPortalUrl({');
    expect(around).not.toMatch(/headers\s*:/);
  });
});

describe('the app\'s call', () => {
  const okFetch = (body, status = 200) => async () => ({ status, json: async () => body });
  const base = { endpoint: 'https://x.supabase.co/functions/v1/billing-portal', anonKey: 'anon', username: 'learner', token: 'tok', intent: 'cancel' };
  it('sends username, token and the intent, with only the allowed headers', async () => {
    let seen = null;
    const fetchImpl = async (url, init) => { seen = { url, init }; return { status: 200, json: async () => ({ ok: true, url: SESSION }) }; };
    expect(await requestPortalUrl({ ...base, fetchImpl })).toEqual({ ok: true, url: SESSION });
    expect(JSON.parse(seen.init.body)).toEqual({ username: 'learner', token: 'tok', intent: 'cancel' });
    expect(Object.keys(seen.init.headers).sort()).toEqual([...BILLING_PORTAL_HEADERS].sort());
  });
  it('reactivate asks for the plain portal', () => {
    expect([portalIntent('cancel'), portalIntent('reactivate'), portalIntent('manage'), portalIntent(undefined)]).toEqual(['cancel', 'manage', 'manage', 'manage']);
  });
  it('refusals, a non-Stripe URL, a network error and a guest are failures', async () => {
    expect(await requestPortalUrl({ ...base, fetchImpl: okFetch({ ok: false, error: 'no_customer' }, 404) })).toEqual({ ok: false, error: 'no_customer' });
    expect(await requestPortalUrl({ ...base, fetchImpl: okFetch({ ok: true, url: 'https://billing.stripe.com.evil.example/p' }) })).toEqual({ ok: false, error: 'bad_url' });
    expect(await requestPortalUrl({ ...base, fetchImpl: async () => { throw new Error('x'); } })).toEqual({ ok: false, error: 'network' });
    expect(await requestPortalUrl({ ...base, fetchImpl: okFetch({}, 502) })).toEqual({ ok: false, error: 'http_502' });
    expect(await requestPortalUrl({ ...base, username: 'guest_1', fetchImpl: okFetch({ ok: true, url: SESSION }) })).toEqual({ ok: false, error: 'guest' });
    expect(await requestPortalUrl({ ...base, token: null, fetchImpl: okFetch({ ok: true, url: SESSION }) })).toEqual({ ok: false, error: 'no_session' });
  });
  it('gives up after the timeout', async () => {
    const never = (_u, init) => new Promise((_, reject) => { init.signal?.addEventListener('abort', () => reject(new Error('aborted'))); });
    expect(await requestPortalUrl({ ...base, fetchImpl: never, timeoutMs: 20 })).toEqual({ ok: false, error: 'timeout' });
  });
});

describe('the tab: the session URL, or the login link on any failure', () => {
  const fakeTab = () => ({ opener: {}, location: { href: '' }, document: { title: '', body: { textContent: '' } } });
  it('opens the blank tab first, cuts its opener, then sends it to the session URL', async () => {
    const tab = fakeTab(); const self = [];
    const r = await launchPortal({ openTab: () => tab, navigateSelf: (u) => self.push(u), fallbackUrl: LOGIN, request: async () => ({ ok: true, url: SESSION }) });
    expect(tab.location.href).toBe(SESSION);
    expect(tab.opener).toBeNull();
    expect(self).toEqual([]);
    expect(r).toEqual({ via: 'session', error: null, tab: true });
  });
  it('a refusal, a timeout, a throw or a non-Stripe URL sends the tab to the login link', async () => {
    for (const request of [
      async () => ({ ok: false, error: 'no_customer' }),
      async () => ({ ok: false, error: 'timeout' }),
      async () => { throw new Error('boom'); },
      async () => ({ ok: true, url: 'https://evil.example/' }),
    ]) {
      const tab = fakeTab();
      const r = await launchPortal({ openTab: () => tab, navigateSelf: () => {}, fallbackUrl: LOGIN, request });
      expect(tab.location.href).toBe(LOGIN);
      expect(r.via).toBe('login_link');
      expect(r.error).toBeTruthy();
    }
  });
  it('a tab the person closed while waiting: nothing navigates, not the tab, not this page', async () => {
    for (const request of [async () => ({ ok: true, url: SESSION }), async () => ({ ok: false, error: 'timeout' })]) {
      const tab = { ...fakeTab(), closed: true }; const self = [];
      const r = await launchPortal({ openTab: () => tab, navigateSelf: (u) => self.push(u), fallbackUrl: LOGIN, request });
      expect(tab.location.href).toBe('');
      expect(self).toEqual([]);
      expect(r).toMatchObject({ via: 'none', error: 'tab_closed', tab: true });
    }
  });
  it('a blocked tab navigates this page instead', async () => {
    const self = [];
    await launchPortal({ openTab: () => null, navigateSelf: (u) => self.push(u), fallbackUrl: LOGIN, request: async () => ({ ok: true, url: SESSION }) });
    await launchPortal({ openTab: () => { throw new Error('blocked'); }, navigateSelf: (u) => self.push(u), fallbackUrl: LOGIN, request: async () => ({ ok: false, error: 'x' }) });
    expect(self).toEqual([SESSION, LOGIN]);
  });
});

describe('app.jsx still falls back to the login link', () => {
  const fnStart = APP.indexOf('const openManageSubscription = ');
  const body = APP.slice(fnStart, APP.indexOf('const cancelProSubscription', fnStart));
  it('keeps STRIPE_CUSTOMER_PORTAL_URL as the launch fallback and the no-token path', () => {
    expect(fnStart).toBeGreaterThan(-1);
    expect(APP).toMatch(/const STRIPE_CUSTOMER_PORTAL_URL = 'https:\/\/billing\.stripe\.com\/p\/login\//);
    expect(body).toContain('fallbackUrl: STRIPE_CUSTOMER_PORTAL_URL');
    expect(body).toContain('const href = getManageSubscriptionHref(currentUser, proType, intent);');
    expect(body).toMatch(/if \(!token\) \{[\s\S]*window\.open\(href, '_blank', 'noopener'\)/);
  });
  it('opens the blank tab inside the click, and records clicked {via} then opened {via, error}', () => {
    expect(body).toContain("openTab: () => window.open('', '_blank')");
    expect(body).toMatch(/writeProEvent\('manage_subscription_clicked', 'subscription', \{ \.\.\.meta, via: token \? 'session' : 'login_link' \}\)/);
    expect(body).toMatch(/writeProEvent\('manage_subscription_opened', 'subscription', \{ \.\.\.meta, via: r\.via, error: r\.error/);
    expect(body).toContain('token = currentUser && !isGuestUsername(currentUser)');
    expect(body).toContain('sessionTokenFor(currentUser)');
  });
  it('a second click while the first is opening is dropped before window.open', () => {
    const guard = body.indexOf('if (checkoutInFlight(manageStartedAtRef.current, Date.now(), PORTAL_REENTRY_MS)) return;');
    expect(guard).toBeGreaterThan(-1);
    expect(guard).toBeLessThan(body.indexOf('window.open('));
    expect(guard).toBeLessThan(body.indexOf("writeProEvent('manage_subscription_clicked'"));
    expect(body).toMatch(/manageStartedAtRef\.current = Date\.now\(\);/);
    const ref = APP.indexOf('const manageStartedAtRef = useRef(0);');
    expect(ref).toBeGreaterThan(-1);
    expect(ref).toBeLessThan(APP.indexOf('  if (showAuth) {'));
    expect(PORTAL_REENTRY_MS).toBeGreaterThan(BILLING_PORTAL_TIMEOUT_MS);
  });
  it('no "Manage…" / "change" door sends cancel; only the Cancel button does', () => {
    // The inventory: every call and its arguments. A new call site fails
    // here until its intent is looked at.
    const calls = [...APP.matchAll(/openManageSubscription\(([^)]*)\)/g)]
      .filter((m) => APP.slice(m.index - 6, m.index) !== 'const ')
      .map((m) => m[1].trim());
    expect(calls.filter((a) => !a.startsWith('intent = ')).sort()).toEqual([
      "'cancel'", "'manage', 'trial_ending'", "'manage', 'trial_start'", "'reactivate'", 'intent', "proAutoRenew ? 'manage' : 'reactivate'",
    ].sort());
    // Each JSX door: from the call to its closing tag, the label it shows.
    // A label that says Manage / Change never sits on a call that sends cancel.
    let i = -1; let doors = 0;
    while ((i = APP.indexOf('openManageSubscription(', i + 1)) !== -1) {
      const close = APP.slice(i).search(/<\/button>|<\/a>/);
      const next = APP.indexOf('openManageSubscription(', i + 1);
      if (close < 0 || close > 1500 || (next !== -1 && i + close > next)) continue;
      doors += 1;
      const site = APP.slice(Math.max(APP.lastIndexOf('.map(', i), APP.lastIndexOf('<button', i), APP.lastIndexOf('<a', i)) - 120, i + close);
      if (/manageSubscription|Manage (plan|subscription)|Change plan|change subscription/i.test(APP.slice(i, i + close))) {
        expect(/openManageSubscription\([^)]*'cancel'/.test(site), site.slice(0, 160)).toBe(false);
      }
    }
    expect(doors).toBeGreaterThanOrEqual(3);
    // The Pro panel's two buttons: cancel is labelled Cancel, manage is not.
    expect(APP).toContain("[['cancel', 'Cancel subscription'], ['manage', 'Change plan or card']]");
    expect(APP).toContain("openManageSubscription(proAutoRenew ? 'manage' : 'reactivate');");
    // cancelProSubscription ('cancel') is not wired to any element.
    expect(APP.split('cancelProSubscription').length - 1).toBe(1);
    expect(portalIntent('reactivate')).toBe('manage');
  });
  it('the trial lines hand their Manage click to the same door', () => {
    expect(APP).toContain("e.preventDefault(); openManageSubscription('manage', 'trial_ending');");
    expect(APP).toContain("onManage: () => openManageSubscription('manage', 'trial_start')");
  });
  it('the ?billing= return is recorded once, above the early returns, and stripped', () => {
    const hook = APP.indexOf('const billingReturnRef = useRef(');
    expect(hook).toBeGreaterThan(-1);
    expect(hook).toBeLessThan(APP.indexOf('  if (showAuth) {'));
    const h = APP.slice(hook, hook + 900);
    expect(h).toContain('billingReturnRef.current = null;');
    expect(h).toContain("writeProEvent('manage_subscription_returned', 'subscription', { result");
    expect(h).toContain('stripBillingParam(window.location.search)');
  });
});

describe('?billing= on /app/', () => {
  it('reads cancelled | returned, nothing else', () => {
    expect(readBillingReturn('?billing=cancelled')).toBe('cancelled');
    expect(readBillingReturn('?src=x&billing=returned')).toBe('returned');
    expect(readBillingReturn('?billing=granted')).toBeNull();
    expect(readBillingReturn('')).toBeNull();
  });
  it('strips only billing', () => {
    expect(stripBillingParam('?billing=cancelled')).toBe('');
    expect(stripBillingParam('?src=x&billing=returned&pro=1')).toBe('?src=x&pro=1');
  });
});
