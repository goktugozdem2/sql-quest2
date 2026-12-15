// Pilot seat codes (2026-12-01). An institution's people open
// /app/?pilot=<CODE> and get Pro for the code's term while it has seats.
// Orchestrator decision 2026-11-30 (founder-delegated): "(a) P1 pilots as
// drafted" — Fullstack Academy, Georgia Tech MSA. Runbook docs/plans/pilot-codes.md.
//
// Pins:
//   - the client's pure half (src/utils/pilot-code.js): the code from the
//     link, kept across sign-in, the resolver's decision, the one line;
//   - the server's pure half (supabase/functions/_shared/pilot-code.ts): every
//     refusal (unknown, closed, already used, full, guest, paying, Pro for
//     longer) and the grant's expiry and seats;
//   - the three copies of one rule agree (client regex, server regex, SQL
//     check; server statuses, SQL statuses, client reasons);
//   - the function grants ONLY through the service-role RPC, after the
//     session token and the decision, and logs the audit row without the code;
//   - the migration: RLS, nothing for anon/authenticated, no code in git;
//   - app.jsx reads the flag with === true, follows the deep-link rule, and
//     the hooks sit above the early returns;
//   - a pilot gets no post-expiry grace and the tutor's Pro cap.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  PILOT_CODE_RE as CLIENT_RE, PILOT_PENDING_KEY, PILOT_PENDING_TTL_MS, PILOT_REASONS, PILOT_HEADERS,
  normalizePilotCode as clientNormalize, readPilotParam, stripPilotParam, savePendingPilot, readPendingPilot,
  clearPendingPilot, pilotAction, isFinalPilotResult, pilotHeaders, redeemPilotCode, pilotResultLine,
} from '../src/utils/pilot-code.js';
import {
  PILOT_CODE_RE as SERVER_RE, PILOT_STATUSES, PAID_PRO_TYPES, normalizePilotCode as serverNormalize,
  decidePilotRedemption, pilotHttpStatus, pilotEventMetadata,
} from '../supabase/functions/_shared/pilot-code.ts';
import { resolveProAccess, planLabel } from '../src/utils/pro-access.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const fn = read('supabase/functions/redeem-pilot-code/index.ts');
const migration = read('supabase/migrations/20261201100000_pilot_codes.sql');
const app = read('src/app.jsx');
const flags = read('src/data/feature-flags.js');

const NOW = Date.parse('2026-12-01T12:00:00Z');
const DAY = 24 * 60 * 60 * 1000;
const iso = t => new Date(t).toISOString();

function memStorage() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: k => { m.delete(k); },
  };
}

// ── client ───────────────────────────────────────────────────────────────────

describe('the code from the link', () => {
  it('normalises case and spaces, refuses anything else', () => {
    expect(clientNormalize('  fsa-dec-7k2q ')).toBe('FSA-DEC-7K2Q');
    expect(clientNormalize('GT-MSA-2027')).toBe('GT-MSA-2027');
    for (const bad of ['', 'abc', '-ABCD', 'AB CD', 'ABC_D', 'ÄBCD', 'A'.repeat(41), null, 42, undefined]) {
      expect(clientNormalize(bad), String(bad)).toBe(null);
    }
  });

  it('is read from ?pilot= and taken off the URL, every other parameter kept', () => {
    expect(readPilotParam('?src=email&pilot=fsa-dec-7k2q')).toBe('FSA-DEC-7K2Q');
    expect(readPilotParam('?pilot=no')).toBe(null);
    expect(readPilotParam('')).toBe(null);
    expect(stripPilotParam('?src=email&pilot=X1Y2&lang=tr')).toBe('?src=email&lang=tr');
    expect(stripPilotParam('?pilot=X1Y2')).toBe('');
  });

  it('is kept across sign-in for two weeks, then forgotten', () => {
    const s = memStorage();
    expect(savePendingPilot(s, 'gt-msa-2027', NOW)).toBe(true);
    expect(readPendingPilot(s, NOW + DAY)).toEqual({ code: 'GT-MSA-2027', at: NOW });
    expect(readPendingPilot(s, NOW + PILOT_PENDING_TTL_MS)).toBe(null);
    expect(readPendingPilot(s, NOW - 5 * 60 * 1000), 'a record from the future is not trusted').toBe(null);
    s.setItem(PILOT_PENDING_KEY, '{not json');
    expect(readPendingPilot(s, NOW)).toBe(null);
    s.setItem(PILOT_PENDING_KEY, JSON.stringify({ code: 'bad code', at: NOW }));
    expect(readPendingPilot(s, NOW)).toBe(null);
    savePendingPilot(s, 'GT-MSA-2027', NOW);
    clearPendingPilot(s);
    expect(readPendingPilot(s, NOW)).toBe(null);
    expect(savePendingPilot(s, 'no', NOW)).toBe(false);
    expect(readPendingPilot(null, NOW)).toBe(null);
  });
});

describe('the resolver decides (the deep-link rule)', () => {
  const pending = { code: 'GT-MSA-2027', at: NOW };
  const base = { flagOn: true, pending, waitForSession: false, currentUser: 'ada', isGuest: false, inFlight: false };
  it('does nothing with the flag off, nothing pending, or a call in flight', () => {
    expect(pilotAction({ ...base, flagOn: false })).toBe('none');
    expect(pilotAction({ ...base, flagOn: 'true' }), 'only === true').toBe('none');
    expect(pilotAction({ ...base, pending: null })).toBe('none');
    expect(pilotAction({ ...base, inFlight: true })).toBe('none');
  });
  it('waits for a session being restored; a cold visitor by the link gets guest mode first', () => {
    expect(pilotAction({ ...base, waitForSession: true })).toBe('wait');
    expect(pilotAction({ ...base, currentUser: null, fromLink: true })).toBe('start_guest');
    // a code kept from an earlier visit: the mount path starts the guest, never a second one
    expect(pilotAction({ ...base, currentUser: null, fromLink: false })).toBe('wait');
    expect(pilotAction({ ...base, currentUser: null })).toBe('wait');
  });
  it('asks a guest for an account; redeems for a registered one', () => {
    expect(pilotAction({ ...base, currentUser: 'guest_1790000000000', isGuest: true })).toBe('ask_account');
    expect(pilotAction({ ...base, currentUser: 'guest_1790000000000', isGuest: false }), 'a guest_ name is a guest').toBe('ask_account');
    expect(pilotAction(base)).toBe('redeem');
  });
});

describe('the call and its answer', () => {
  const call = (respond) => redeemPilotCode({
    fetchImpl: async (url, init) => respond(url, init),
    endpoint: 'https://x.supabase.co/functions/v1/redeem-pilot-code', anonKey: 'anon', code: 'GT-MSA-2027', username: 'ada', token: 't0k',
  });

  it('sends the code, the account and its session token', async () => {
    let seen;
    await call((url, init) => { seen = { url, init }; return { json: async () => ({ ok: true, org: 'Org', proExpiry: iso(NOW + 90 * DAY) }) }; });
    expect(seen.url).toMatch(/\/functions\/v1\/redeem-pilot-code$/);
    expect(seen.init.method).toBe('POST');
    expect(JSON.parse(seen.init.body)).toEqual({ code: 'GT-MSA-2027', username: 'ada', token: 't0k' });
    expect(Object.keys(seen.init.headers).sort()).toEqual([...PILOT_HEADERS].sort());
  });

  it('reads a grant, a refusal, an unknown answer and a dead network', async () => {
    expect(await call(() => ({ json: async () => ({ ok: true, org: 'Org', proExpiry: '2027-03-01T12:00:00.000Z' }) })))
      .toEqual({ ok: true, org: 'Org', proType: 'pilot', proExpiry: '2027-03-01T12:00:00.000Z' });
    expect(await call(() => ({ json: async () => ({ ok: false, error: 'full' }) }))).toEqual({ ok: false, reason: 'full' });
    expect(await call(() => ({ json: async () => ({ ok: false, error: 'weird' }) }))).toEqual({ ok: false, reason: 'unavailable' });
    expect(await call(() => ({ json: async () => { throw new Error('html'); } }))).toEqual({ ok: false, reason: 'unavailable' });
    expect(await call(() => { throw new TypeError('Failed to fetch'); })).toEqual({ ok: false, reason: 'unavailable' });
  });

  it('a final answer forgets the code; sign-in-again and offline keep it', () => {
    expect(isFinalPilotResult({ ok: true })).toBe(true);
    for (const r of ['not_found', 'expired', 'already_redeemed', 'full', 'paid_pro', 'already_pro_longer']) {
      expect(isFinalPilotResult({ ok: false, reason: r }), r).toBe(true);
    }
    for (const r of ['account_required', 'session_required', 'unavailable']) {
      expect(isFinalPilotResult({ ok: false, reason: r }), r).toBe(false);
    }
  });

  it('says one plain line: the date and the organisation, or the reason', () => {
    const ok = pilotResultLine({ ok: true, org: 'Georgia Tech MSA', proExpiry: '2027-03-01T12:00:00.000Z' });
    expect(ok).toEqual({ tone: 'ok', text: 'Pro is on until March 1, 2027 — courtesy of Georgia Tech MSA.' });
    expect(pilotResultLine({ ok: true, org: 'Georgia Tech MSA', proExpiry: '2027-03-01T12:00:00.000Z' }, 'tr').text).toMatch(/Georgia Tech MSA katkısıyla\.$/);
    for (const lang of ['en', 'tr']) {
      for (const reason of PILOT_REASONS) {
        const line = pilotResultLine({ ok: false, reason }, lang);
        expect(line.tone, reason).toBe('info');
        expect(typeof line.text === 'string' && line.text.length > 10, `${lang} ${reason}`).toBe(true);
      }
    }
    // never a price, a percentage or the accent's words
    expect(JSON.stringify(PILOT_REASONS.map(r => pilotResultLine({ ok: false, reason: r }).text))).not.toMatch(/\$|%|upgrade|buy/i);
  });
});

// ── server ───────────────────────────────────────────────────────────────────

describe('the server decides (supabase/functions/_shared/pilot-code.ts)', () => {
  const code = { code: 'GT-MSA-2027', org: 'Georgia Tech MSA', seats: 50, term_days: 90, expires_at: iso(NOW + 30 * DAY) };
  const base = { code, used: 3, alreadyRedeemed: false, username: 'ada', user: {}, now: NOW };
  const d = over => decidePilotRedemption({ ...base, ...over });

  it('grants a free account Pro for the term, and counts the seat', () => {
    expect(d({})).toEqual({ ok: true, status: 'ok', proExpiry: iso(NOW + 90 * DAY), seatsLeft: 46, org: 'Georgia Tech MSA', termDays: 90 });
    expect(d({ used: 49 })).toMatchObject({ ok: true, seatsLeft: 0 });
  });

  it('refuses an unknown or closed code', () => {
    expect(d({ code: null })).toEqual({ ok: false, status: 'not_found' });
    expect(d({ code: { ...code, expires_at: iso(NOW - 1) } })).toEqual({ ok: false, status: 'expired' });
    expect(d({ code: { ...code, expires_at: iso(NOW) } }), 'closes AT expires_at').toEqual({ ok: false, status: 'expired' });
    expect(d({ code: { ...code, expires_at: 'nonsense' } })).toEqual({ ok: false, status: 'expired' });
  });

  it('one seat per account; none past the cap', () => {
    expect(d({ alreadyRedeemed: true })).toEqual({ ok: false, status: 'already_redeemed' });
    expect(d({ used: 50 })).toEqual({ ok: false, status: 'full' });
    expect(d({ used: 51 })).toEqual({ ok: false, status: 'full' });
  });

  it('a guest, or an account the server cannot find, is told to sign in', () => {
    expect(d({ username: 'guest_1790000000000' })).toEqual({ ok: false, status: 'account_required' });
    expect(d({ user: null })).toEqual({ ok: false, status: 'account_required' });
  });

  it('never touches a paying account', () => {
    for (const proType of PAID_PRO_TYPES) {
      const expiry = proType === 'lifetime' ? null : iso(NOW + 10 * DAY);
      expect(d({ user: { proStatus: true, proType, proExpiry: expiry } }), proType).toEqual({ ok: false, status: 'paid_pro' });
    }
    // a Stripe trial bills on day 7: paid
    expect(d({ user: { proStatus: true, proType: 'monthly', proTrial: true, proExpiry: iso(NOW + 5 * DAY) } })).toEqual({ ok: false, status: 'paid_pro' });
    // even when the subscription ends before the pilot would
    expect(d({ user: { proStatus: true, proType: 'annual', proExpiry: iso(NOW + DAY) } })).toEqual({ ok: false, status: 'paid_pro' });
  });

  it('a free Pro that runs past the pilot is kept; a shorter one is replaced', () => {
    expect(d({ user: { proStatus: true, proType: 'referral_trial', proExpiry: iso(NOW + 400 * DAY) } })).toEqual({ ok: false, status: 'already_pro_longer' });
    expect(d({ user: { proStatus: true, proType: 'pilot', proExpiry: iso(NOW + 90 * DAY) } }), 'equal counts as longer').toEqual({ ok: false, status: 'already_pro_longer' });
    expect(d({ user: { proStatus: true, proType: 'trial', proExpiry: iso(NOW + 3 * DAY) } })).toMatchObject({ ok: true });
  });

  it('a lapsed plan is not live: the seat is given', () => {
    expect(d({ user: { proStatus: true, proType: 'monthly', proExpiry: iso(NOW - 40 * DAY) } })).toMatchObject({ ok: true });
    expect(d({ user: { proStatus: false, proType: 'annual', proExpiry: iso(NOW + 40 * DAY) } }), 'proStatus false is not live').toMatchObject({ ok: true });
  });

  it('answers in HTTP and logs no code', () => {
    expect(pilotHttpStatus('ok')).toBe(200);
    expect(pilotHttpStatus('not_found')).toBe(404);
    expect(pilotHttpStatus('session_required')).toBe(401);
    expect(pilotHttpStatus('account_required')).toBe(401);
    for (const s of ['expired', 'already_redeemed', 'full', 'paid_pro', 'already_pro_longer']) expect(pilotHttpStatus(s), s).toBe(409);
    const meta = pilotEventMetadata({ org: 'Org', seatsLeft: 4, termDays: 90, proExpiry: iso(NOW) });
    expect(meta).toEqual({ code_org: 'Org', seats_left: 4, term_days: 90, pro_expiry: iso(NOW) });
    expect(Object.keys(meta)).not.toContain('code');
  });
});

// ── one rule, three copies ───────────────────────────────────────────────────

describe('client, server and SQL agree', () => {
  it('one code pattern', () => {
    expect(CLIENT_RE.source).toBe(SERVER_RE.source);
    const sqlCheck = /code\s+text primary key check \(code ~ '([^']+)'\)/.exec(migration)?.[1];
    expect(sqlCheck).toBe(SERVER_RE.source);
    for (const s of ['fsa-1234', 'X', 'GT MSA']) expect(clientNormalize(s), s).toBe(serverNormalize(s));
  });

  it('one set of statuses', () => {
    const fnBody = migration.slice(migration.indexOf('create or replace function public.sq_claim_pilot_seat'));
    const sqlStatuses = [...new Set([...fnBody.matchAll(/select '([a-z_]+)'::text/g)].map(m => m[1]))].sort();
    expect(sqlStatuses).toEqual([...PILOT_STATUSES].sort());
    for (const s of PILOT_STATUSES.filter(s => s !== 'ok')) expect(PILOT_REASONS, s).toContain(s);
    expect(PILOT_REASONS).toContain('session_required');
  });

  it('one list of paid plans', () => {
    const sqlPaid = /v_type in \(([^)]+)\)/.exec(migration)?.[1].match(/'([a-z_]+)'/g).map(s => s.slice(1, -1)).sort();
    expect(sqlPaid).toEqual([...PAID_PRO_TYPES].sort());
    expect(migration).toMatch(/coalesce\(u\.data->>'proTrial', ''\) = 'true'/);
  });
});

// ── the function ─────────────────────────────────────────────────────────────

describe('redeem-pilot-code grants only through the service-role path', () => {
  it('pins supabase-js and runs as the service role', () => {
    expect(fn).toMatch(/from 'https:\/\/esm\.sh\/@supabase\/supabase-js@2\.119\.0'/);
    expect(fn).toMatch(/Deno\.env\.get\('SUPABASE_SERVICE_ROLE_KEY'\)/);
  });

  it('never writes users itself — the only grant is sq_claim_pilot_seat', () => {
    expect(fn).not.toMatch(/\.from\('users'\)\s*\.(update|insert|upsert)\(/);
    expect(fn).not.toMatch(/\.from\('pilot_redemptions'\)\s*\.(insert|upsert|update|delete)\(/);
    expect(fn.match(/\.rpc\(/g)).toHaveLength(1);
    expect(fn).toMatch(/\.rpc\('sq_claim_pilot_seat', \{ p_code: code, p_username: username \}\)/);
  });

  it('checks the session token, then decides, then claims, then audits', () => {
    const at = s => { const i = fn.indexOf(s); expect(i, s).toBeGreaterThan(-1); return i; };
    const token = at(".from('account_sessions')");
    const hash = at(".eq('token_hash', await sha256Hex(token))");
    const decide = at('decidePilotRedemption({');
    const refusal = at('if (!decision.ok) return refuse(decision.status)');
    const claim = at(".rpc('sq_claim_pilot_seat'");
    const audit = at("await supabase.from('pro_events').insert({");
    expect(hash).toBeGreaterThan(token);
    expect(decide).toBeGreaterThan(hash);
    expect(refusal).toBeGreaterThan(decide);
    expect(claim).toBeGreaterThan(refusal);
    expect(audit).toBeGreaterThan(claim);
    expect(fn).toMatch(/if \(!sessionRows \|\| sessionRows\.length === 0\) return refuse\('session_required'\)/);
    expect(fn).toMatch(/if \(status !== 'ok'\) return refuse\(status\)/);
  });

  it('the audit row is checked, named pilot_redeemed, and carries no code', () => {
    expect(fn).toMatch(/const \{ error: auditErr \} = await supabase\.from\('pro_events'\)\.insert/);
    expect(fn).toMatch(/if \(auditErr\)/);
    expect(fn).toMatch(/event: 'pilot_redeemed'/);
    const insert = fn.slice(fn.indexOf(".from('pro_events').insert({"), fn.indexOf('if (auditErr)'));
    expect(insert).toMatch(/metadata: pilotEventMetadata\(/);
    expect(insert).not.toMatch(/\bcode\b(?!_org)/);
  });

  it('a guest name is refused before anything is read', () => {
    expect(fn).toMatch(/username\.startsWith\('guest_'\)\) return refuse\('account_required'\)/);
  });

  it('the browser headers are on the function’s CORS allow-list', () => {
    const allowed = (/'Access-Control-Allow-Headers':\s*'([^']+)'/.exec(fn)?.[1] || '').split(',').map(h => h.trim().toLowerCase());
    expect(allowed.length).toBeGreaterThan(0);
    for (const h of PILOT_HEADERS) expect(allowed, h).toContain(h.toLowerCase());
    expect(Object.keys(pilotHeaders('k')).map(h => h.toLowerCase()).filter(h => !allowed.includes(h))).toEqual([]);
  });

  it('is deployed without the gateway JWT check (it checks the session itself)', () => {
    expect(read('supabase/config.toml')).toMatch(/\[functions\.redeem-pilot-code\]\s*\nverify_jwt = false/);
  });
});

// ── the migration ────────────────────────────────────────────────────────────

describe('the migration', () => {
  it('both tables have RLS and nothing for anon or authenticated', () => {
    for (const t of ['pilot_codes', 'pilot_redemptions']) {
      expect(migration).toMatch(new RegExp(`alter table public\\.${t} enable row level security;`));
      expect(migration).toMatch(new RegExp(`revoke all on public\\.${t} from anon, authenticated;`));
      expect(migration, `no policy on ${t}`).not.toMatch(new RegExp(`create policy[^;]*on public\\.${t}`, 'i'));
    }
    expect(migration).toMatch(/unique \(code, username\)/);
  });

  it('the claim is service-role only and locks the code row', () => {
    expect(migration).toMatch(/security definer/);
    expect(migration).toMatch(/revoke all on function public\.sq_claim_pilot_seat\(text, text\) from public;/);
    expect(migration).toMatch(/revoke all on function public\.sq_claim_pilot_seat\(text, text\) from anon, authenticated;/);
    expect(migration).toMatch(/grant execute on function public\.sq_claim_pilot_seat\(text, text\) to service_role;/);
    expect(migration).toMatch(/from public\.pilot_codes pc where pc\.code = v_code for update;/);
    expect(migration).toMatch(/from public\.users uu where uu\.username = p_username for update;/);
  });

  it('merges the plan keys, never replaces data', () => {
    expect(migration).toMatch(/set data = coalesce\(uu\.data, '\{\}'::jsonb\) \|\| jsonb_build_object\(/);
    for (const k of ["'proStatus', true", "'proType', 'pilot'", "'proAutoRenew', false", "'proGrantReason', 'pilot:' || c.org", "'proExpiry', to_char("]) {
      expect(migration, k).toContain(k);
    }
  });

  it('holds no code and touches no users trigger or anon grant', () => {
    expect(migration).not.toMatch(/insert into public\.pilot_codes/i);
    expect(migration).not.toMatch(/create (or replace )?trigger/i);
    expect(migration).not.toMatch(/revoke [^;]* on function public\.(?!sq_claim_pilot_seat)/i);
    expect(fs.existsSync(path.join(ROOT, 'supabase/manual/20261201_pilot_codes_rollback.sql'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'supabase/manual/pilot-codes-replica-test.sql'))).toBe(true);
  });
});

// ── the app ──────────────────────────────────────────────────────────────────

describe('app.jsx', () => {
  it('is on (2026-12-14), and reads the flag only with === true', () => {
    expect(flags).toMatch(/\n {4}pilotCodes: true,\n/);
    const reads = [...app.matchAll(/['"]pilotCodes['"]/g)].map(m => app.slice(m.index - 22, m.index + 22));
    expect(reads.length).toBeGreaterThanOrEqual(2);
    for (const r of reads) expect(r, r).toMatch(/window\.FF\?\.feature\?\.\('pilotCodes'\) === true/);
    expect(app).toMatch(/const pilotCodesOn = window\.FF\?\.feature\?\.\('pilotCodes'\) === true;/);
    expect(app).not.toMatch(/ftbFlag\('pilotCodes'\)/);
  });

  it('the resolver follows the deep-link rule: guest mode, then RETURN', () => {
    const block = app.slice(app.indexOf("if (action === 'start_guest') {"), app.indexOf("if (action === 'ask_account') {"));
    expect(block).toMatch(/startGuestMode\(\);\n {6}\}\n {6}return;/);
    expect(app).toMatch(/\|\| \(window\.FF\?\.feature\?\.\('pilotCodes'\) === true && !!readPilotParam\(window\.location\.search\)\)/);
    // the resolver starts a guest only when the mount path left it to (same condition)
    expect(app).toMatch(/const pilotFromLinkRef = useRef\(pilotCodesOn && !!pilotLinkCodeRef\.current\);/);
    expect(app).toMatch(/fromLink: pilotFromLinkRef\.current,/);
  });

  it('a guest is asked for an account; only the server’s ok turns Pro on', () => {
    // held on tournament arm B's ladder like every automatic ask (walk fix B1)
    expect(app).toMatch(/if \(pathUi\.holdSignupAsks\) pathHeldSignupRef\.current = 'pilot';\n\s*else triggerSignupPrompt\('pilot'\);/);
    const redeem = app.slice(app.indexOf('const result = await redeemPilotCode({'), app.indexOf('}, [pilotCodesOn, pilotPending, isSessionLoading, currentUser, isGuest]);'));
    expect(redeem).toMatch(/token: sessionTokenFor\(username\)/);
    expect(redeem).toMatch(/if \(result\.ok\) \{\n[^}]*setUserProStatus\(true\);\n\s*setProType\('pilot'\);/);
    expect(redeem.match(/setUserProStatus\(/g)).toHaveLength(1);
    // the one fetch to the function goes through the pure helper
    const sites = [...app.matchAll(/functions\/v1\/redeem-pilot-code/g)];
    expect(sites).toHaveLength(1);
    expect(app.slice(sites[0].index - 300, sites[0].index)).toMatch(/redeemPilotCode\(\{/);
  });

  it('the hooks sit above the early returns', () => {
    const firstEarly = app.indexOf('\n  if (showAuth) {');
    expect(firstEarly).toBeGreaterThan(0);
    for (const s of ['const pilotLinkCodeRef = useRef(', 'const [pilotPending, setPilotPending] = useState(', 'const [pilotNotice, setPilotNotice] = useState(null);', '}, [pilotCodesOn, pilotPending, isSessionLoading, currentUser, isGuest]);']) {
      const i = app.indexOf(s);
      expect(i, s).toBeGreaterThan(0);
      expect(i, s).toBeLessThan(firstEarly);
    }
  });

  it('never sends the code in an event', () => {
    for (const m of app.matchAll(/trackActivationEvent\('pilot_[a-z_]+', ([^)]*)\)/g)) {
      expect(m[1], m[0]).not.toMatch(/\bcode\b/);
    }
  });
});

// ── what a pilot is everywhere else ──────────────────────────────────────────

describe('a pilot plan elsewhere', () => {
  it('gets no grace after its term, and says so in the label', () => {
    expect(resolveProAccess({ proStatus: true, proType: 'pilot', proExpiry: iso(NOW + DAY) }, NOW)).toMatchObject({ isPro: true, reason: 'active' });
    expect(resolveProAccess({ proStatus: true, proType: 'pilot', proExpiry: iso(NOW - 3600 * 1000) }, NOW)).toMatchObject({ isPro: false, inGrace: false, reason: 'expired' });
    expect(planLabel({ proStatus: true, proType: 'pilot', proExpiry: iso(NOW + 10 * DAY) }, NOW)).toMatchObject({ label: 'Pro · Pilot', tone: 'pro', canUpgrade: false });
    expect(planLabel({ proStatus: true, proType: 'pilot', proExpiry: iso(NOW - 9 * DAY) }, NOW)).toMatchObject({ label: 'Free', detail: 'Pilot ended', canUpgrade: true });
  });

  it('gets the tutor’s Pro cap, not the guest one', () => {
    const tutor = read('supabase/functions/ai-tutor/index.ts');
    const table = /const DAILY_LIMITS[^=]*=\s*\{([\s\S]*?)\};/.exec(tutor)[1];
    const cap = plan => Number(new RegExp(`\\b${plan}:\\s*(\\d+)`).exec(table)?.[1]);
    expect(cap('pilot')).toBe(cap('monthly'));
  });

  it('is never offered a renewal it does not have', () => {
    expect(app).toMatch(/\{proType !== 'lifetime' && proType !== 'pilot' && proType !== 'educator' && !proAutoRenew && \(/);
    expect(app).toMatch(/\{userProStatus && proType !== 'lifetime' && proType !== 'pilot' && proType !== 'educator' && \(/);
  });
});
