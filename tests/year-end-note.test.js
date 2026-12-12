// year-end-note: one year-end email to warm non-payers, 25% off the first
// year of the annual plan with NEWYEAR27 until 31 December 2026 (founder's go
// in chat, 2026-12-12). The sender is TypeScript for Deno and founder-run, so
// it is tested two ways: source checks in the activated-note style, and the
// whole handler run here against a fake Supabase, a fake Resend and a fake
// Deno — the audience rules are exercised, not just grepped.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FREE_SOLVE_QUOTA } from '../src/utils/free-tier-boundary.js';
import { bankCountLabel } from '../src/utils/display-count.js';
import { FREE_QUOTA_HOLDOUT_START_ISO } from '../src/utils/free-quota-holdout.js';
import { buildCheckoutSessionBody, PROMO_RE } from '../src/utils/checkout-session.js';
import { loadBank } from '../scripts/build-llms-txt.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(join(ROOT, p), 'utf8');
const fn = read('supabase/functions/year-end-note/index.ts');
const app = read('src/app.jsx');
const checkoutFn = read('supabase/functions/create-checkout-session/index.ts');

const DAY = 86400000;
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
// The handler reads only method, url and the authorization header.
const fakeRequest = (url, auth) => ({ method: 'GET', url, headers: { get: (k) => (k === 'authorization' ? auth ?? null : null) } });
const SECRET = 's'.repeat(40);

// ── the harness ──────────────────────────────────────────────────────────
let serveModule; // (env) => handler
beforeAll(async () => {
  const { transformWithOxc } = await import('vite');
  const strip = (src) => src.replace(/^import .*$/gm, '').replace(/^export /gm, '');
  const shared = (await transformWithOxc(strip(read('supabase/functions/_shared/email-history.ts')), 'h.ts')).code;
  const body = (await transformWithOxc(strip(fn), 'year-end-note.ts')).code;
  const fetchAllRows = new Function(`${shared}; return fetchAllRows;`)();
  serveModule = (deps) => {
    let handler = null;
    const Deno = { serve: (h) => { handler = h; }, env: { get: (k) => deps.env[k] } };
    new Function('createClient', 'fetchAllRows', 'Deno', 'fetch', 'crypto', body)(
      () => deps.supabase, fetchAllRows, Deno, deps.fetch, { randomUUID: () => 'tok-' + Math.random().toString(36).slice(2) });
    return handler;
  };
});

// A fake PostgREST client: enough of the builder for this function's reads.
function fakeSupabase({ users, paid = [], recent = [], prior = [] }) {
  const db = new Map(users.map(u => [u.username, clone(u)]));
  const writes = { updates: [], events: [] };
  const q = (table) => {
    const f = { table, eq: {}, gte: null };
    const b = {
      select() { return b; },
      not() { return b; },
      like() { return b; },
      order() { return b; },
      gte(k, v) { f.gte = [k, v]; return b; },
      eq(k, v) { f.eq[k] = v; return b; },
      range(from, to) {
        let rows;
        if (table === 'users') rows = [...db.values()].map(u => ({ username: u.username, email: u.email, data: clone(u.data) }));
        else if (table === 'pro_events') rows = paid.map(username => ({ username }));
        else if (table === 'email_events' && f.eq.template) rows = prior.map(username => ({ username }));
        else if (table === 'email_events' && f.gte) rows = recent.map(username => ({ username }));
        else rows = [];
        return Promise.resolve({ data: rows.slice(from, to + 1), error: null });
      },
      maybeSingle() {
        const u = db.get(f.eq.username);
        return Promise.resolve({ data: u ? { data: clone(u.data) } : null, error: null });
      },
      update(patch) {
        return { eq: (_k, username) => { writes.updates.push({ username, patch }); const u = db.get(username); if (u) u.data = clone(patch.data); return Promise.resolve({ error: null }); } };
      },
      insert(row) { writes.events.push(row); return Promise.resolve({ error: null }); },
    };
    return b;
  };
  return { client: { from: q }, db, writes };
}

const now = Date.now();
const user = (username, data, email = `${username}@mail.test`) => ({ username, email, data });
const solved = (n) => Array.from({ length: n }, (_, i) => i + 1);
const base = (over = {}) => ({ solvedChallenges: solved(8), lastActive: new Date(now - DAY).toISOString(), createdAt: '2026-06-01T00:00:00Z', ...over });

function population() {
  return [
    user('anna', base({ lastActive: new Date(now - 2 * DAY).toISOString() })),
    // epoch-ms as a digit string, the quota passed, a weak skill, a signed company
    user('baris', base({ solvedChallenges: solved(14), lastActive: String(now - 3600000), weaknessTracking: { skillLevels: { Joins: 55, 'Window Functions': 22, 'Date Functions': 0 } }, prepTarget: { company: 'Capital One' } })),
    // epoch-ms as a number, a tagged company
    user('cem', base({ solvedChallenges: solved(9), lastActive: now - 5 * DAY, prepTarget: { company: 'Stripe' } })),
    user('payer', base()),
    user('pro', base({ proStatus: true })),
    user('trialling', base({ proTrial: true })),
    user('optout', base({ emailOptOut: true })),
    user('staff', base(), 'staff@datrick.com'),
    user('test2', base()),
    user('five', base({ solvedChallenges: solved(5) })),
    user('dupes', base({ solvedChallenges: [1, 1, 2, 2, 3, 3, 4, 4, 5, '5'] })),
    user('marked', base({ yearEndNoteAt: '2026-12-13T10:00:00Z' })),
    user('logged', base()),
    user('lapsed', base({ lastActive: new Date(now - 120 * DAY).toISOString() })),
    user('nodate', base({ lastActive: undefined })),
    user('quiet', base()),
    user('holdout', base({ createdAt: '2026-12-01T09:00:00Z' })),
    user('holdoutms', base({ createdAt: Date.parse('2026-11-28T00:00:00Z') })),
    user('noemail', base(), ''),
  ];
}
const ELIGIBLE = ['baris', 'anna', 'cem'];   // by recency

async function run(url, { users = population(), auth = `Bearer ${SECRET}`, ...rest } = {}) {
  const fake = fakeSupabase({ users, paid: ['payer'], recent: ['quiet'], prior: ['logged'], ...rest });
  const sends = [];
  const handler = serveModule({
    env: { SENDER_SECRET: SECRET, SUPABASE_SERVICE_ROLE_KEY: 'k'.repeat(40), SUPABASE_URL: 'https://x.supabase.co', RESEND_API_KEY: 're_key' },
    supabase: fake.client,
    fetch: async (_u, init) => { sends.push(JSON.parse(init.body)); return { ok: true, status: 200, json: async () => ({ id: `re_${sends.length}` }) }; },
  });
  const res = await handler(fakeRequest(`https://x.supabase.co/functions/v1/year-end-note${url}`, auth));
  return { status: res.status, body: await res.json(), sends, fake };
}

describe('year-end-note: the gate', () => {
  it('refuses a caller without the sender secret or the service role', async () => {
    expect((await run('?dry=1', { auth: null })).status).toBe(401);
    expect((await run('?dry=1', { auth: 'Bearer anon-key-from-the-browser-000000000000' })).status).toBe(401);
    const ok = await run('?dry=1');
    expect(ok.status).toBe(200);
  });
});

describe('year-end-note: the audience', () => {
  it('a dry run picks exactly the warm, active, never-paid, unmailed registered accounts, most recent first', async () => {
    const { body, sends, fake } = await run('?dry=1');
    expect(body.dry).toBe(true);
    expect(body.preview.map(p => p.username)).toEqual(ELIGIBLE);
    expect(body.candidates).toBe(3);
    expect(sends).toHaveLength(0);
    expect(fake.writes.events).toHaveLength(0);
    expect(fake.writes.updates).toHaveLength(0);
  });

  it('returns three samples, for three different people', async () => {
    const { body } = await run('?dry=1');
    expect(body.samples).toHaveLength(3);
    expect(new Set(body.samples.map(s => s.username)).size).toBe(3);
    expect(new Set(body.samples.map(s => s.html)).size).toBe(3);
  });

  it('?limit= lowers the cap and never raises it past 40', async () => {
    expect((await run('?dry=1&limit=1')).body.batch).toBe(1);
    const big = Array.from({ length: 60 }, (_, i) => user(`p${i}`, base()));
    const wide = await run('?dry=1&limit=500', { users: big });
    expect(wide.body.cap).toBe(40);
    expect(wide.body.batch).toBe(40);
    expect(wide.body.candidates).toBe(60);
    expect(Number(/const MAX_PER_RUN = (\d+)/.exec(fn)[1])).toBe(40);
  });

  it('reads the accounts and every history WHOLE (paged), registered accounts only', () => {
    expect(fn).toContain(".not('username', 'like', 'guest_%')");
    expect(fn).toContain(".not('email', 'is', null)");
    expect(fn).toMatch(/fetchAllRows\(\(from, to\) => supabase\s*\n\s*\.from\('users'\)/);
    expect(fn).not.toMatch(/\.range\(0, \d+\)/);
    expect(fn).toContain("eq('reason', 'stripe_webhook')");
    expect(fn).toMatch(/const QUIET_DAYS = 7\b/);
    expect(fn).toMatch(/const ACTIVE_DAYS = 90\b/);
    expect(fn).toMatch(/const MIN_SOLVES = 6\b/);
  });

  it('keeps the free-quota holdout out of the list, from the holdout module\'s own date', () => {
    expect(fn).toContain(`const HOLDOUT_FROM = '${FREE_QUOTA_HOLDOUT_START_ISO}'`);
  });
});

describe('year-end-note: a send', () => {
  it('mails each eligible person once, logs the resend id, marks them on the CURRENT record', async () => {
    const { body, sends, fake } = await run('');
    expect(body.sent).toBe(3);
    expect(sends.map(s => s.to)).toEqual(ELIGIBLE.map(u => `${u}@mail.test`));
    const sent = fake.writes.events.filter(e => e.event === 'sent');
    expect(sent.map(e => e.template)).toEqual(['year_end_note', 'year_end_note', 'year_end_note']);
    expect(sent.every(e => /^re_\d+$/.test(e.resend_id))).toBe(true);
    for (const u of ELIGIBLE) {
      const d = fake.db.get(u).data;
      expect(d.yearEndNoteAt).toBeTruthy();
      expect(d.unsubToken).toBeTruthy();
      expect(d.solvedChallenges.length).toBeGreaterThan(0);   // progress kept
    }
    for (const s of sends) {
      expect(s.reply_to).toBe('goktug@datrick.com');
      expect(s.headers['List-Unsubscribe']).toMatch(/email-unsubscribe\?ut=tok-/);
      expect(s.html).toMatch(/email-unsubscribe\?ut=tok-/);
    }
  });

  it('a second run mails nobody (the marker), and the send log alone also stops it', async () => {
    const first = await run('');
    const again = await run('', { users: [...first.fake.db.values()] });
    expect(again.body.sent).toBe(0);
    expect(again.sends).toHaveLength(0);
    // marker lost (a browser saved over it) — the send log still holds
    const viaLog = await run('?dry=1', { prior: ['logged', 'anna'] });
    expect(viaLog.body.preview.map(p => p.username)).toEqual(['baris', 'cem']);
  });

  it('re-checks the marker, the opt-out and Pro at the moment of sending', async () => {
    const users = population();
    const fake = fakeSupabase({ users, paid: ['payer'], recent: ['quiet'], prior: ['logged'] });
    // between the audience read and the send, anna was marked by another run
    const origFrom = fake.client.from;
    fake.client.from = (t) => {
      const b = origFrom(t);
      const ms = b.maybeSingle;
      b.maybeSingle = () => { const u = fake.db.get('anna'); u.data.yearEndNoteAt = 'x'; return ms(); };
      return b;
    };
    const sends = [];
    const handler = serveModule({
      env: { SENDER_SECRET: SECRET, SUPABASE_URL: 'https://x', RESEND_API_KEY: 're' },
      supabase: fake.client,
      fetch: async (_u, init) => { sends.push(JSON.parse(init.body)); return { ok: true, status: 200, json: async () => ({ id: 're_1' }) }; },
    });
    const res = await handler(fakeRequest('https://x/functions/v1/year-end-note', `Bearer ${SECRET}`));
    const body = await res.json();
    expect(sends.map(s => s.to)).not.toContain('anna@mail.test');
    expect(body.sent).toBe(2);
  });
});

describe('year-end-note: the copy', () => {
  let samples;
  beforeAll(async () => { samples = (await run('?dry=1')).body.samples; });
  const byUser = (u) => samples.find(s => s.username === u);

  it('every subject names the founder', () => {
    const subjects = [...fn.matchAll(/\(_?n: number\) => `([^`]*)`/g)].map(m => m[1]);
    expect(subjects.length).toBeGreaterThanOrEqual(3);
    for (const s of subjects) expect(s).toMatch(/SQL Quest's founder|I build SQL Quest|person who builds SQL Quest/);
    for (const s of samples) expect(s.subject).toMatch(/SQL Quest's founder|I build SQL Quest|person who builds SQL Quest/);
  });

  it('is hand-written to a short list, signed by the founder, one CTA, the only email about it', () => {
    for (const s of samples) {
      expect(s.html).toMatch(/writing this myself|writing by hand/);
      expect(s.html).toContain('short list');
      expect(s.html).toContain('Founder, SQL Quest');
      expect(s.html).toContain('Göktuğ');
      expect(s.html).toContain('the only email I will send about the offer');
      expect((s.html.match(/<a href=/g) || []).length).toBe(1);
    }
  });

  it('states the offer plainly, with the real date and no price', () => {
    for (const s of samples) {
      expect(s.html).toContain('25% off the first year of the annual plan');
      expect(s.html).toContain('<strong>NEWYEAR27</strong>');
      expect(s.html).toContain('until 31 December 2026');
      expect(s.html + s.subject).not.toMatch(/\$\s?\d/);
      expect(s.html + s.subject).not.toMatch(/\d+(\.\d+)?\s?(USD|usd|dollars)/);
    }
    expect(fn).not.toMatch(/\$\s?\d/);
  });

  it('the CTA opens the Pro modal on the annual plan with the code, and is tagged', () => {
    for (const s of samples) {
      const href = /<a href="([^"]+)"/.exec(s.html)[1];
      const u = new URL(href);
      expect(u.origin + u.pathname).toBe('https://sqlquest.app/app/');
      expect(u.searchParams.get('src')).toBe('year_end_note');
      expect(u.searchParams.get('pro')).toBe('1');
      expect(u.searchParams.get('plan')).toBe('annual');
      expect(u.searchParams.get('promo')).toBe('NEWYEAR27');
      expect(u.searchParams.get('utm_source')).toBe('email');
      expect(u.searchParams.get('utm_campaign')).toBe('year_end_note');
    }
  });

  it('never says unlimited, lifetime, or a free bank', () => {
    expect(fn).not.toMatch(/unlimited/i);
    expect(fn).not.toMatch(/lifetime/i);
    expect(fn).not.toMatch(/every (Easy|Medium)[^.]*free/i);
  });

  it('says the free tier honestly, with the gate\'s own numbers', () => {
    expect(fn).toContain(`const FREE_SOLVE_QUOTA = ${FREE_SOLVE_QUOTA} `);
    const bank = loadBank(ROOT).challengesData;
    expect(fn).toContain(`const BANK_LABEL = '${bankCountLabel(bank.length)}'`);
    for (const s of samples) expect(s.html).toContain('stays open, and the lessons, warm-ups, the daily challenge, the Coach and the Skillmap stay free');
  });

  it('personalises: solves, weakest skill, company, and which side of the quota they are on', () => {
    const b = byUser('baris').html;
    expect(b).toContain('<strong>14</strong> challenges');
    expect(b).toContain('<strong>Window Functions</strong>');   // lowest practised; 0 is left out
    expect(b).toContain('<strong>Capital One</strong>');
    expect(b).toContain('timed Capital One mock');
    expect(b).toContain('You are past the 10 free challenge solves');
    const a = byUser('anna').html;
    expect(a).toContain('<strong>8</strong> challenges');
    expect(a).toContain('Free accounts get 10 challenge solves; after ten');
    expect(a).not.toContain('You are past');
    expect(a).not.toContain('Skillmap is <strong>');
    const c = byUser('cem').html;
    expect(c).toContain('<strong>Stripe</strong>');
    expect(c).toContain('questions tagged to it');
    expect(c).not.toMatch(/timed Stripe mock/);
  });

  it('greets by a real first name only, never by a username or a handle-like name', async () => {
    const people = [
      user('bois_126', base({ displayName: 'bois126' })),            // the handle without its digits/underscore
      user('handle_only', base()),                                   // no displayName at all
      user('dana_92', base({ displayName: 'Dana' })),                // = the handle minus digits/underscore: could be derived, so no
      user('dk_7', base({ displayName: 'Dana' })),                   // a real first name
      user('emre', base({ displayName: 'emre' })),                   // the username itself
      user('x_77', base({ displayName: 'x_77' })),                   // not letters only
      user('long1', base({ displayName: 'A'.repeat(31) })),          // over 30
      user('mehmet.k', base({ displayName: 'Mehmet K' })),           // a space is not a first name
      user('zk_3', base({ displayName: 'Zeynep' })),
    ];
    const { body } = await run('?dry=1', { users: people, prior: [], recent: [] });
    expect(body.preview.map(p => p.username).sort()).toEqual(people.map(p => p.username).sort());
    const { body: sent, sends } = await run('', { users: people, prior: [], recent: [] });
    expect(sent.sent).toBe(people.length);
    const greet = Object.fromEntries(sends.map(m => [m.to.split('@')[0], /<p[^>]*>(Hi[^<]*)<\/p>/.exec(m.html)[1]]));
    expect(greet['bois_126']).toBe('Hi,');
    expect(greet['handle_only']).toBe('Hi,');
    expect(greet['emre']).toBe('Hi,');
    expect(greet['x_77']).toBe('Hi,');
    expect(greet['long1']).toBe('Hi,');
    expect(greet['mehmet.k']).toBe('Hi,');
    expect(greet['dana_92']).toBe('Hi,');
    expect(greet['dk_7']).toBe('Hi Dana,');
    expect(greet['zk_3']).toBe('Hi Zeynep,');
    for (const m of sends) {
      const u = m.to.split('@')[0];
      expect(m.html, u).not.toContain(`Hi ${u}`);
    }
  });

  it('never builds a greeting from the username or the address', () => {
    expect(fn).not.toMatch(/Hi \$\{username\}/);
    expect(fn).not.toMatch(/Hi \$\{(c\.)?email/);
    expect(fn).toContain("${name ? `Hi ${name},` : 'Hi,'}");
  });

  it('two different people never get byte-identical bodies', () => {
    const strip = (h) => h.replace(/Hi [^,]+,/, 'Hi X,');
    expect(new Set(samples.map(s => strip(s.html))).size).toBe(samples.length);
  });
});

// The link path, end to end in code: URL → sessionStorage → the session body
// → the function resolving it as an active promotion code.
describe('year-end-note: the promo reaches checkout', () => {
  it('the app captures ?promo= and keeps NEWYEAR27 as is', () => {
    expect(app).toContain("const raw = params.get('promo');");
    expect(app).toContain("raw.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 40)");
    expect(app).toContain("sessionStorage.setItem('sqlquest_promo', clean);");
    expect('NEWYEAR27'.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 40)).toBe('NEWYEAR27');
  });

  it('the plan click carries it to the session body and the Payment Link fallback', () => {
    expect(app).toMatch(/const promo = \(\(\) => \{ try \{ return sessionStorage\.getItem\('sqlquest_promo'\)/);
    expect(app).toContain('buildCheckoutSessionBody({ plan, username: currentUser, email, trial, promo, region: priceRegion })');
    expect(app).toContain('prefilled_promo_code=${encodeURIComponent(promo)}');
    expect(PROMO_RE.test('NEWYEAR27')).toBe(true);
    const body = buildCheckoutSessionBody({ plan: 'annual', username: 'anna', promo: 'NEWYEAR27', region: 'default' });
    expect(body.promo).toBe('NEWYEAR27');
    expect(body.plan).toBe('annual');
  });

  it('create-checkout-session applies it only as an ACTIVE Stripe promotion code', () => {
    expect(checkoutFn).toContain('stripe.promotionCodes.list({ code, active: true, limit: 1 })');
    expect(checkoutFn).toContain('params.discounts = [{ promotion_code: promotionCode }]');
  });

  // Pinned as the app is today, so a change to it brings this email back
  // into view: ?plan= does not pre-select a plan, it only names the reason.
  it('?pro=1 opens the modal; ?plan=annual labels it pricing_link and selects nothing', () => {
    expect(app).toContain("get('pro') === '1'");
    expect(app).toContain("setProModalReason({ type: plan ? 'pricing_link' : 'email_link', plan,");
    expect(app).toContain('Nothing pre-selects.');
  });
});
