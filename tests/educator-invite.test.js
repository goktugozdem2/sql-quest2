// Educator invites (2026-12-15, founder's go: "evet kur, 6 ay olsun").
// A teacher written to by hand who answered with the email they would sign up
// with gets Pro (six months) the moment the account exists, and one welcome
// screen. The server grants (sq_claim_educator_invite); the client asks with
// the session token and shows what the server answered.
//
// Pins:
//   - the client's pure half (src/utils/educator-invite.js): when to ask,
//     reading the answer, once-per-account welcome, the words, the link;
//   - the client's statuses and focus keys are the SQL function's and the
//     table's (one rule, two copies);
//   - each focus opens something that exists (challenge 91, the Capital One
//     mock, the Capital One set);
//   - the migration: the session-token check, the account's OWN email, one
//     claim, RLS on and nothing for anon on the table, the function callable
//     by the browser, the event without the email, no real email in git;
//   - app.jsx: the flag read with === true, the hooks above the early
//     returns, the claim body carries only username and token, the record
//     rides the autosave, the accent only on the primary button;
//   - an educator grant gets no post-expiry grace and says "Pro · Educator".
// The SQL behaviour itself runs in supabase/manual/educator-invites-replica-test.sql
// (local Postgres): wrong token, other account, already claimed, paying
// account, Pro for longer.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  EDUCATOR_CLAIM_STATUSES, EDUCATOR_FOCUS, EDUCATOR_FOCUS_TARGET, EDUCATOR_RPC,
  shouldClaimEducatorInvite, educatorWelcomeSeen, educatorWelcomeRecord, claimResultFrom,
  grantsPro, shouldShowEducatorWelcome, claimEducatorInvite, educatorEventMeta,
  EDUCATOR_WELCOME_SRC, EDUCATOR_WELCOME_GLOBAL,
} from '../src/utils/educator-invite.js';
import { studentLink, educatorWelcomeCopy } from '../src/utils/educator-welcome-copy.js';
import { resolveProAccess, planLabel } from '../src/utils/pro-access.js';
import { loadBank } from '../scripts/build-company-pages.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const migration = read('supabase/migrations/20261215120000_educator_invites.sql');
const template = read('supabase/manual/educator-invites-insert.sql');
const app = read('src/app.jsx');
const flags = read('src/data/feature-flags.js');
const entry = read('src/educator-welcome/entry.jsx');
const pkg = JSON.parse(read('package.json'));
const fnBody = migration.slice(migration.indexOf('create or replace function public.sq_claim_educator_invite'), migration.indexOf('$function$;'));

const base = { flagOn: true, currentUser: 'teach', isGuest: false, isSessionLoading: false, hasToken: true, asked: false, record: null };

describe('when the app asks the server', () => {
  it('asks once a registered account with a token has loaded', () => {
    expect(shouldClaimEducatorInvite(base)).toBe(true);
  });
  it('never with the flag off, for a guest, while loading, without a token, twice, or after the welcome', () => {
    expect(shouldClaimEducatorInvite({ ...base, flagOn: false })).toBe(false);
    expect(shouldClaimEducatorInvite({ ...base, isGuest: true })).toBe(false);
    expect(shouldClaimEducatorInvite({ ...base, currentUser: 'guest_1790000000000' })).toBe(false);
    expect(shouldClaimEducatorInvite({ ...base, currentUser: null })).toBe(false);
    expect(shouldClaimEducatorInvite({ ...base, isSessionLoading: true })).toBe(false);
    expect(shouldClaimEducatorInvite({ ...base, hasToken: false })).toBe(false);
    expect(shouldClaimEducatorInvite({ ...base, asked: true })).toBe(false);
    expect(shouldClaimEducatorInvite({ ...base, record: educatorWelcomeRecord({ src: 'edu_tea', focus: 'general', now: 1 }) })).toBe(false);
  });
});

describe('reading the answer', () => {
  it('reads the function row and keeps an unknown focus as general', () => {
    const r = claimResultFrom([{ status: 'ok', name: 'Tea', src: 'edu_tea', focus: 'company_sets', pro_expiry: '2027-06-15T10:00:00.000Z', term_days: 182 }]);
    expect(r).toEqual({ status: 'ok', name: 'Tea', src: 'edu_tea', focus: 'company_sets', proExpiry: '2027-06-15T10:00:00.000Z', termDays: 182 });
    expect(claimResultFrom([{ status: 'ok', focus: 'something_else', pro_expiry: 'x' }]).focus).toBe('general');
  });
  it('anything unreadable is unavailable', () => {
    for (const bad of [null, [], [{}], [{ status: 'granted' }], 'x']) expect(claimResultFrom(bad).status).toBe('unavailable');
  });
  it('Pro is shown only for a grant that carries an end date', () => {
    expect(grantsPro({ status: 'ok', proExpiry: '2027-06-15T10:00:00.000Z' })).toBe(true);
    expect(grantsPro({ status: 'already_claimed', proExpiry: '2027-06-15T10:00:00.000Z' })).toBe(true);
    for (const status of ['not_invited', 'paid_pro', 'account_required', 'token_invalid', 'unavailable']) {
      expect(grantsPro({ status, proExpiry: '2027-06-15T10:00:00.000Z' })).toBe(false);
    }
    expect(grantsPro({ status: 'ok', proExpiry: null })).toBe(false);
  });
  it('the welcome shows once per account, only for a grant', () => {
    const ok = { status: 'ok' };
    expect(shouldShowEducatorWelcome(ok, null)).toBe(true);
    expect(shouldShowEducatorWelcome({ status: 'already_claimed' }, null)).toBe(true);
    const rec = educatorWelcomeRecord({ src: 'edu_tea', focus: 'general', now: 1765800000000 });
    expect(educatorWelcomeSeen(rec)).toBe(true);
    expect(shouldShowEducatorWelcome(ok, rec)).toBe(false);
    expect(shouldShowEducatorWelcome({ status: 'paid_pro' }, null)).toBe(false);
    expect(shouldShowEducatorWelcome({ status: 'not_invited' }, null)).toBe(false);
  });
});

describe('the call', () => {
  it('posts only the username and the token to the function', async () => {
    let seen = null;
    const fetchImpl = async (url, init) => { seen = { url, init }; return { ok: true, status: 200, text: async () => JSON.stringify([{ status: 'not_invited' }]) }; };
    const r = await claimEducatorInvite({ fetchImpl, baseUrl: 'https://x.supabase.co', anonKey: 'anon', username: 'teach', token: 'tok' });
    expect(r.status).toBe('not_invited');
    expect(seen.url).toBe(`https://x.supabase.co/rest/v1/${EDUCATOR_RPC}`);
    expect(JSON.parse(seen.init.body)).toEqual({ p_username: 'teach', p_token: 'tok' });
  });
  it('a 404 (migration not applied) or a network failure is unavailable, never a throw', async () => {
    const r404 = await claimEducatorInvite({ fetchImpl: async () => ({ ok: false, status: 404, text: async () => '' }), baseUrl: 'u', anonKey: 'a', username: 'teach', token: 't' });
    expect(r404.status).toBe('unavailable');
    const rNet = await claimEducatorInvite({ fetchImpl: async () => { throw new Error('offline'); }, baseUrl: 'u', anonKey: 'a', username: 'teach', token: 't' });
    expect(rNet.status).toBe('unavailable');
  });
});

describe('the words', () => {
  it('greets by name, says six months, gives the students link', () => {
    const c = educatorWelcomeCopy({ name: 'Tea', src: 'edu_tea', focus: 'company_sets', termDays: 182 });
    expect(c.headline).toBe('Welcome, Tea. Your Pro is on.');
    expect(c.have).toBe('Six months, on me. No card, nothing to set up.');
    expect(c.link).toBe('https://sqlquest.app/app/?src=edu_tea');
    expect(c.ask).toMatch(/Capital One and Stripe/);
    expect(c.cta).toBe('Open the Capital One set');
  });
  it('every focus has its own ask and button, in both languages', () => {
    for (const lang of ['en', 'tr']) {
      const lines = Object.values(EDUCATOR_FOCUS).map(f => educatorWelcomeCopy({ name: 'A', src: 'edu_a', focus: f, termDays: 182, lang }));
      expect(new Set(lines.map(l => l.ask)).size).toBe(4);
      expect(new Set(lines.map(l => l.cta)).size).toBe(4);
    }
  });
  it('no price, no discount, no cancel or refund line, no invented student count', () => {
    for (const lang of ['en', 'tr']) {
      for (const f of Object.values(EDUCATOR_FOCUS)) {
        const all = Object.values(educatorWelcomeCopy({ name: 'A', src: 'edu_a', focus: f, termDays: 182, lang })).join(' ');
        expect(all).not.toMatch(/\$|€|£|\d+\s*%|discount|indirim|cancel|refund|iptal|iade/i);
      }
    }
  });
  it('a bad src gives no link rather than a broken one', () => {
    expect(studentLink('teacher')).toBeNull();
    expect(studentLink('edu_X Y')).toBeNull();
    expect(educatorWelcomeCopy({ name: 'A', src: null, focus: 'general' }).link).toBeNull();
  });
  it('the event metadata never carries the name', () => {
    expect(educatorEventMeta({ status: 'ok', name: 'Tea', src: 'edu_tea', focus: 'beginners' })).toEqual({ src: 'edu_tea', focus: 'beginners', status: 'ok' });
  });
});

describe('client and server agree', () => {
  it('the statuses are the SQL function\'s', () => {
    const sqlStatuses = new Set([...fnBody.matchAll(/select '([a-z_]+)'::text/g)].map(m => m[1]));
    expect([...sqlStatuses].sort()).toEqual([...EDUCATOR_CLAIM_STATUSES].sort());
  });
  it('the focus keys are the table\'s check', () => {
    const check = migration.match(/check \(focus in \(([^)]+)\)\)/)[1];
    const sqlFocus = [...check.matchAll(/'([a-z_]+)'/g)].map(m => m[1]);
    expect(sqlFocus.sort()).toEqual(Object.values(EDUCATOR_FOCUS).sort());
    expect(Object.keys(EDUCATOR_FOCUS_TARGET).sort()).toEqual(Object.values(EDUCATOR_FOCUS).sort());
  });
  it('the src rule is the same in the table and the link', () => {
    expect(migration).toContain("check (src ~ '^edu_[a-z0-9_]{2,40}$')");
    expect(read('src/utils/educator-welcome-copy.js')).toContain('/^edu_[a-z0-9_]{2,40}$/');
  });
});

describe('each focus opens something that exists', () => {
  let bank, mocks;
  beforeAll(() => {
    bank = loadBank();
    const sb = { window: { publicDatasetsData: {} }, console: { log() {} } };
    vm.createContext(sb);
    vm.runInContext(read('src/data/mock-interviews.js'), sb);
    mocks = sb.window.mockInterviewsData;
  });
  it('the beginner question, the mock and the company set', () => {
    const ch = bank.byId.get(EDUCATOR_FOCUS_TARGET.beginners.challengeId);
    expect(ch && ch.difficulty).toBe('Easy');
    expect(mocks.some(m => m.id === EDUCATOR_FOCUS_TARGET.interview_habit.mockId)).toBe(true);
    const co = EDUCATOR_FOCUS_TARGET.company_sets.company;
    expect(Object.values(bank.tags).some(list => (list || []).includes(co))).toBe(true);
  });
});

describe('the migration', () => {
  it('checks the session token the way sq_load_account does', () => {
    expect(fnBody).toContain("s.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')");
    expect(fnBody).toMatch(/if p_token is null or p_token = '' or not exists/);
  });
  it('reads the account\'s own email from the row, never from the caller', () => {
    expect(fnBody).toContain("coalesce(nullif(u.email, ''), u.data->>'email', '')");
    expect(migration).toMatch(/sq_claim_educator_invite\(p_username text, p_token text\)/);
  });
  it('one claim: another account is told not_invited, the claimer already_claimed', () => {
    expect(fnBody).toContain("i.claimed_by is not null and i.claimed_by <> p_username");
    expect(migration).toMatch(/claimed_by\s+text unique/);
  });
  it('never touches a paying account', () => {
    expect(fnBody).toContain("v_type in ('monthly', 'annual', 'lifetime', 'quarterly') or coalesce(u.data->>'proTrial', '') = 'true'");
  });
  it('merges the plan keys and writes an event with no email', () => {
    expect(fnBody).toContain("coalesce(uu.data, '{}'::jsonb) || jsonb_build_object(");
    expect(fnBody).toContain("'proType', 'educator'");
    expect(fnBody).toContain("'proGrantReason', 'educator:' || i.src");
    const ev = fnBody.slice(fnBody.indexOf('insert into public.pro_events'), fnBody.indexOf('return query select \'ok\''));
    expect(ev).toContain("jsonb_build_object('src', i.src, 'focus', i.focus, 'term_days', i.term_days)");
    expect(ev).not.toMatch(/email/);
  });
  it('the table is the service role\'s; the function is the browser\'s', () => {
    expect(migration).toContain('alter table public.educator_invites enable row level security;');
    expect(migration).toContain('revoke all on public.educator_invites from anon, authenticated;');
    expect(migration).not.toMatch(/create policy/i);
    expect(fnBody).toMatch(/security definer\s+set search_path to 'public'/);
    expect(migration).toContain('grant execute on function public.sq_claim_educator_invite(text, text) to anon, authenticated, service_role;');
  });
  it('six months by default', () => {
    expect(migration).toMatch(/term_days\s+int\s+not null default 182/);
  });
  it('no real email is committed: the template holds only example.com', () => {
    const emails = [...template.matchAll(/'([^'\s]+@[^'\s]+)'/g)].map(m => m[1]);
    expect(emails.length).toBeGreaterThan(0);
    for (const e of emails) expect(e.endsWith('@example.com')).toBe(true);
    const replica = read('supabase/manual/educator-invites-replica-test.sql');
    for (const m of replica.matchAll(/'([^'\s]+@[^'\s]+)'/g)) expect(m[1].toLowerCase().endsWith('@example.com')).toBe(true);
  });
});

describe('app.jsx', () => {
  it('reads the flag with === true and the flag is on', () => {
    expect(app).toContain("window.FF?.feature?.('educatorInvites') === true");
    expect(flags).toMatch(/educatorInvites: true,/);
  });
  it('the hooks sit above the early returns', () => {
    const hook = app.indexOf('const educatorAskedRef = useRef(null);');
    const copied = app.indexOf('const [educatorLinkCopied, setEducatorLinkCopied] = useState(false);');
    expect(hook).toBeGreaterThan(0);
    expect(copied).toBeGreaterThan(0);
    expect(hook).toBeLessThan(app.indexOf('  if (showAuth) {'));
    expect(copied).toBeLessThan(app.indexOf('  if (showAuth) {'));
    expect(hook).toBeLessThan(app.indexOf('  if (!dbReady) return ('));
  });
  it('the record rides the autosave and is read back on load', () => {
    expect(app).toContain('...(educatorRecordState ? { educatorWelcome: educatorRecordState } : {}),');
    expect(app).toContain('setEducatorRecordState(educatorWelcomeSeen(userData.educatorWelcome) ? userData.educatorWelcome : null);');
    expect(app).toMatch(/proWelcomeRecordState, educatorRecordState, dailyRewardClaimedDate/);
  });
  it('the claim sends the session token, and a sign-out during the call shows nothing', () => {
    expect(app).toContain('const token = currentUser ? sessionTokenFor(currentUser) : null;');
    expect(app).toContain('if (username !== educatorUserRef.current) return;');
  });
  it('the accent is on the primary button only', () => {
    const code = entry.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
    expect((code.match(/#FFE34D/g) || []).length).toBe(1);
    const accentUses = entry.split('\n').filter(l => /C\.accent/.test(l));
    expect(accentUses.length).toBe(1);
    expect(accentUses[0]).toContain("'data-testid': 'educator-welcome-next'");
  });
  it('the modal renders in the main app, never over the Pro welcome, only once its bundle is in', () => {
    expect(app).toContain('{proWelcomeModal}\n      {educatorWelcomeModal}');
    expect(app).toContain('const educatorWelcomeModal = (educatorWelcome && !proWelcome && educatorWelcomeApi)');
    expect(app).toContain('if (educatorWelcome) loadEducatorWelcome().then(');
  });
  it('the words and the view stay out of app.js: a lazy bundle, built and committed', () => {
    expect(app).not.toMatch(/educator-welcome-copy/);
    expect(app).not.toMatch(/Where I would most like your eye/);
    expect(app).toContain('const loadEducatorWelcome = followUpsLoader({ src: EDUCATOR_WELCOME_SRC, name: EDUCATOR_WELCOME_GLOBAL });');
    expect(EDUCATOR_WELCOME_SRC).toBe('/educator-welcome.js');
    expect(entry).toContain(`window.${EDUCATOR_WELCOME_GLOBAL} = api;`);
    expect(pkg.scripts['build:jsx']).toContain('vite build --config vite.educator-welcome.config.js');
    const built = read('public/educator-welcome.js');
    expect(built).toContain('Where I would most like your eye');
    expect(built).toContain(EDUCATOR_WELCOME_GLOBAL);
  });
  it('"Write the order" opens the feedback box on its own hidden topic', () => {
    expect(app).toContain("{ id: 'course_set', label: 'topicOther', placeholder: 'placeholderCourseSet', hidden: true }");
    expect(app).toContain("setReviewFeedbackTopic('course_set');");
  });
});

describe('the plan', () => {
  const now = Date.parse('2026-12-15T12:00:00Z');
  it('an educator grant says so and gets no grace after its end', () => {
    const live = { proStatus: true, proType: 'educator', proExpiry: '2027-06-15T12:00:00.000Z' };
    expect(planLabel(live, now).label).toBe('Pro · Educator');
    expect(planLabel(live, now).canUpgrade).toBe(false);
    const ended = { proStatus: true, proType: 'educator', proExpiry: '2026-12-14T12:00:00.000Z' };
    expect(resolveProAccess(ended, now).isPro).toBe(false);
  });
});
