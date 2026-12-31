// The hired status takes two explicit choices (2026-12-06, BACKLOG
// FB-2026-12-06-1). A paying user pressed the Coach's "Got the offer?" once,
// without an offer: the whole product switched to First 90 Days and the
// founder's congratulations note went out. The link now only opens a
// question; only its explicit yes writes 'hired'. The `?outcome=passed`
// dialog was already a second explicit choice and is left as it is.
// Kept apart from tests/post-hire.test.js, which needs native better-sqlite3.
// Follow-up (review of #575): one writer of 'hired' is pinned by source AND
// by running the real handlers out of app.jsx in a sandbox; the undo's two
// sources (the synced record's `prev`, this browser's saved copy) are run.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { hiredConfirmStep, intentAfterLeavingHired, hiredRecordPrev, restorableGoal, minutesHired, HIRED_INTENT } from '../src/utils/post-hire.js';
import { t as i18nT, setLang, _resetLangCache } from '../src/utils/i18n.js';

const app = fs.readFileSync(new URL('../src/app.jsx', import.meta.url), 'utf8');
const between = (from, to) => {
  const a = app.indexOf(from);
  expect(a, from).toBeGreaterThan(-1);
  const b = app.indexOf(to, a + from.length);
  expect(b, to).toBeGreaterThan(a);
  return app.slice(a, b);
};
const SET_HIRED = '  const setHiredStatus = (source) => {';
const ANSWER_CONFIRM = '  const answerHiredConfirm = (action) => {';
const OFFER = '  const answerOfferAsk = (answer) => {';
const SET_INTENT = '  const setUserIntent = (goal, source) => {';
const bodyOf = (start) => between(start, '\n  };\n') + '\n  };\n';

// Runs the real handlers from app.jsx (setHiredStatus … leaveHiredStatus,
// answerOfferAsk) against stubs. Each call gets its own closure, as each
// React render does.
function handlers({ intentRecord = null, hiredConfirm = 'idle', store = {} } = {}) {
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const calls = { intent: [], events: [], confirm: [] };
  const src = between(SET_HIRED, '  const ticketDbFor = (dataset) => {') + bodyOf(OFFER);
  const make = new Function(
    'localStorage', 'getUserIntent', 'setUserIntent', 'trackActivationEvent', 'setActiveTab', 'setOfferAskOpen',
    'hiredConfirmStep', 'hiredConfirm', 'setHiredConfirm', 'intentAfterLeavingHired', 'minutesHired', 'intentRecord', 'HIRED_INTENT', 'offerAskSourceRef',
    `${src}\nreturn { setHiredStatus, answerHiredConfirm, leaveHiredStatus, answerOfferAsk };`);
  const h = make(ls, () => store.sqlquest_user_intent || null, (g, s) => calls.intent.push([g, s]), (n, m) => calls.events.push([n, m]),
    () => {}, () => {}, hiredConfirmStep, hiredConfirm, v => calls.confirm.push(v), intentAfterLeavingHired, minutesHired, intentRecord, HIRED_INTENT, { current: 'outcome_link' });
  return { ...h, calls, store };
}

// Runs the real setUserIntent from app.jsx.
function intentWriter({ intentRecord = null, store = {}, currentUser = 'u1' } = {}) {
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const out = { records: [], saved: [] };
  const make = new Function('localStorage', 'getUserIntent', 'setIntentRecord', 'currentUser', 'saveUserData', 'intentRecord', 'hiredRecordPrev',
    `${bodyOf(SET_INTENT)}\nreturn setUserIntent;`);
  const fn = make(ls, () => store.sqlquest_user_intent || null, r => out.records.push(r), currentUser,
    (u, d) => out.saved.push(JSON.parse(JSON.stringify(d))), intentRecord, hiredRecordPrev);
  return { setUserIntent: fn, out, store };
}

describe('hiredConfirmStep', () => {
  it('one press never sets the status: the link only opens the question', () => {
    const r = hiredConfirmStep('idle', 'open', 'coach_link');
    expect(r.setHired).toBe(false);
    expect(r.state).toBe('confirming');
    expect(r.event).toEqual({ name: 'hired_confirm_shown', meta: { source: 'coach_link' } });
    // pressing the link again is still not a yes
    expect(hiredConfirmStep('confirming', 'open', 'coach_link')).toMatchObject({ setHired: false, state: 'confirming', event: null });
  });

  it('a yes without the question open writes nothing', () => {
    expect(hiredConfirmStep('idle', 'yes', 'coach_link')).toEqual({ state: 'idle', setHired: false, event: null });
    expect(hiredConfirmStep(undefined, 'yes', 'coach_link').setHired).toBe(false);
  });

  it('only the explicit yes, while asked, writes it; "Not yet" closes without writing', () => {
    expect(hiredConfirmStep('confirming', 'yes', 'coach_link')).toEqual({
      state: 'idle', setHired: true,
      event: { name: 'hired_confirm_answered', meta: { source: 'coach_link', outcome: 'confirmed' } },
    });
    expect(hiredConfirmStep('confirming', 'not_yet', 'coach_link')).toEqual({
      state: 'idle', setHired: false,
      event: { name: 'hired_confirm_answered', meta: { source: 'coach_link', outcome: 'not_yet' } },
    });
  });

  it('the events carry only source and outcome: no date, no free text', () => {
    for (const [st, a] of [['idle', 'open'], ['confirming', 'yes'], ['confirming', 'not_yet']]) {
      const { meta } = hiredConfirmStep(st, a, 'coach_link').event;
      expect(Object.keys(meta).sort()).toEqual(a === 'open' ? ['source'] : ['outcome', 'source']);
    }
  });
});

describe('the undo', () => {
  it('puts back any goal the intent ask offers — interview, job-ready, learning — else interview', () => {
    expect(intentAfterLeavingHired('job_ready')).toBe('job_ready');
    expect(intentAfterLeavingHired('interview')).toBe('interview');
    expect(intentAfterLeavingHired('learning')).toBe('learning');
    expect(intentAfterLeavingHired('')).toBe('interview');
    expect(intentAfterLeavingHired(null)).toBe('interview');
    expect(intentAfterLeavingHired(undefined)).toBe('interview');
    expect(intentAfterLeavingHired('hired')).toBe('interview');
    // 'exploring' never reaches the browser key, so restoring it would leave 'hired' there
    expect(intentAfterLeavingHired('exploring')).toBe('interview');
    expect(restorableGoal('exploring')).toBe(null);
  });

  it('tries the synced record first, then the browser copy', () => {
    expect(intentAfterLeavingHired('learning', 'job_ready')).toBe('learning');
    expect(intentAfterLeavingHired(undefined, 'job_ready')).toBe('job_ready');
    expect(intentAfterLeavingHired('hired', '')).toBe('interview');
  });

  it('hiredRecordPrev stamps the replaced goal only on a move to hired', () => {
    expect(hiredRecordPrev('hired', 'learning')).toBe('learning');
    expect(hiredRecordPrev('hired', 'exploring', 'job_ready')).toBe('job_ready');
    expect(hiredRecordPrev('hired', 'hired', null)).toBe(null);
    expect(hiredRecordPrev('interview', 'learning')).toBe(null);
  });

  it('minutesHired is a duration in whole minutes, null when unknown', () => {
    const now = Date.parse('2026-12-06T12:00:00Z');
    expect(minutesHired('2026-12-06T11:58:30Z', now)).toBe(1);
    expect(minutesHired('2026-12-06T12:00:00Z', now)).toBe(0);
    expect(minutesHired(null, now)).toBe(null);
    expect(minutesHired('not a date', now)).toBe(null);
    expect(minutesHired('2026-12-07T00:00:00Z', now)).toBe(null);
  });
});

describe('copy', () => {
  it('every line is in English and Turkish', () => {
    const keys = ['gotOffer', 'switchLink', 'confirmQuestion', 'confirmWhat', 'confirmYes', 'confirmNotYet', 'backToPrep', 'offerTitle', 'offerBody', 'cardEyebrow', 'cardTitle', 'cardBody', 'ticketDone', 'ticketOpen'];
    const store = {};
    const had = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try {
      _resetLangCache(); setLang('en');
      const en = keys.map(k => i18nT('postHire', k));
      setLang('tr');
      const tr = keys.map(k => i18nT('postHire', k));
      keys.forEach((k, i) => {
        expect(en[i], k).not.toBe(k);
        expect(tr[i], k).not.toBe(k);
        expect(tr[i], k).not.toBe(en[i]);
      });
      expect(en[keys.indexOf('confirmYes')]).toBe('Yes, I accepted an offer');
      expect(en[keys.indexOf('confirmNotYet')]).toBe('Not yet');
    } finally { _resetLangCache(); globalThis.localStorage = had; }
  });
});

describe('app.jsx wiring', () => {
  it('the status is written only after an explicit yes: the Coach confirm or the offer dialog', () => {
    const calls = app.match(/setHiredStatus\('[a-z_]+'\)/g) || [];
    expect(calls.sort()).toEqual(["setHiredStatus('coach_link')", "setHiredStatus('outcome_link')"]);
    expect(app).toContain("if (r.setHired) setHiredStatus('coach_link');");
    expect(app).toContain("if (answer === 'yes') setHiredStatus('outcome_link');");
    expect(app).toContain("trackActivationEvent('post_hire_status_set', { status: 'hired', source, confirmed: true });");
  });

  it('the Coach link opens the question and never writes; no accent on it', () => {
    const link = app.slice(app.indexOf('const renderGotTheJobLink = () =>'), app.indexOf('const renderTicketOverlay = () =>'));
    expect(link).toContain("onClick={() => answerHiredConfirm('open')}");
    expect(link).toContain("onClick={() => answerHiredConfirm('yes')}");
    expect(link).toContain("onClick={() => answerHiredConfirm('not_yet')}");
    expect(link).not.toContain('setHiredStatus(');
    expect(link).not.toContain('#FFE34D');
  });

  it('the offer dialog keeps its two explicit answers, styled alike, no accent', () => {
    const ask = app.slice(app.indexOf('const renderOfferAsk = () =>'), app.indexOf('const renderFirst90Card = () =>'));
    expect(ask).toContain("onClick={() => answerOfferAsk('yes')}");
    expect(ask).toContain("onClick={() => answerOfferAsk('not_yet')}");
    expect(ask).toContain("i18n_t('postHire', 'confirmYes')");
    expect(ask).not.toMatch(/#FFE34D|#F5C518/i);
    const cls = [...ask.matchAll(/onClick=\{\(\) => answerOfferAsk\('[a-z_]+'\)\} className="([^"]+)"/g)].map(m => m[1]);
    expect(cls).toHaveLength(2);
    expect(cls[0]).toBe(cls[1]);
  });

  it('the Coach confirm answers are styled alike too', () => {
    const link = app.slice(app.indexOf('const renderGotTheJobLink = () =>'), app.indexOf('const renderTicketOverlay = () =>'));
    const yes = link.match(/data-testid="hired-confirm-yes" className="([^"]+)"/);
    const no = link.match(/data-testid="hired-confirm-no" className="([^"]+)"/);
    expect(yes && no).toBeTruthy();
    expect(yes[1]).toBe(no[1]);
  });

  it('the First 90 card copy goes through i18n', () => {
    const card = app.slice(app.indexOf('const renderFirst90Card = () =>'), app.indexOf('const renderGotTheJobLink = () =>'));
    for (const k of ['cardEyebrow', 'cardTitle', 'cardBody', 'ticketDone', 'ticketOpen']) expect(card).toContain(`i18n_t('postHire', '${k}'`);
    expect(card).not.toContain('Requests from the business');
  });

  it('the confirm hook sits above the early returns', () => {
    const hook = app.indexOf("const [hiredConfirm, setHiredConfirm] = useState('idle');");
    expect(hook).toBeGreaterThan(0);
    expect(hook).toBeLessThan(app.indexOf('\n  if (showAuth) {\n'));
    expect(hook).toBeLessThan(app.indexOf('\n  if (!dbReady) return ('));
  });

  it('the First 90 card carries its undo at the top, above the tickets', () => {
    const card = app.slice(app.indexOf('const renderFirst90Card = () =>'), app.indexOf('const renderGotTheJobLink = () =>'));
    expect(card).toContain('data-testid="first90-back"');
    expect(card.indexOf('onClick={leaveHiredStatus}')).toBeGreaterThan(0);
    expect(card.indexOf('onClick={leaveHiredStatus}')).toBeLessThan(card.indexOf('TICKETS.map('));
  });
});

describe('one writer of the hired status (review F1)', () => {
  it("exactly one setUserIntent(HIRED_INTENT …) in app.jsx, inside setHiredStatus; never a literal 'hired'", () => {
    const writes = app.match(/setUserIntent\(\s*HIRED_INTENT\b/g) || [];
    expect(writes).toHaveLength(1);
    expect(bodyOf(SET_HIRED)).toMatch(/setUserIntent\(HIRED_INTENT, source\);/);
    expect(app).not.toMatch(/setUserIntent\(\s*['"`]hired['"`]/);
    expect(app).not.toMatch(/setIntentRecord\(\s*\{[^}]*goal:\s*(HIRED_INTENT|['"`]hired['"`])/);
  });

  it('setHiredStatus is called only with a literal source, only from the two yes branches', () => {
    expect(app.match(/\bsetHiredStatus\b/g)).toHaveLength(3); // the definition + two calls; no alias, no pass-by-reference
    const calls = [...app.matchAll(/\bsetHiredStatus\(([^)]*)\)/g)].map(m => m[1]);
    expect(calls.sort()).toEqual(["'coach_link'", "'outcome_link'"]); // literals only: no variable source
    expect(bodyOf(ANSWER_CONFIRM)).toContain("if (r.setHired) setHiredStatus('coach_link');");
    expect(bodyOf(OFFER)).toContain("if (answer === 'yes') setHiredStatus('outcome_link');");
  });

  it('answerHiredConfirm and answerOfferAsk never write an intent themselves', () => {
    expect(bodyOf(ANSWER_CONFIRM)).not.toMatch(/setUserIntent|setIntentRecord/);
    expect(bodyOf(OFFER)).not.toMatch(/setUserIntent|setIntentRecord/);
  });

  it('run: one press on the Coach link writes no intent; the yes while asked writes hired once', () => {
    const first = handlers({ hiredConfirm: 'idle' });
    first.answerHiredConfirm('open');
    expect(first.calls.intent).toEqual([]);
    expect(first.calls.confirm).toEqual(['confirming']);
    const yesUnasked = handlers({ hiredConfirm: 'idle' });
    yesUnasked.answerHiredConfirm('yes');
    expect(yesUnasked.calls.intent).toEqual([]);
    const second = handlers({ hiredConfirm: 'confirming' });
    second.answerHiredConfirm('yes');
    expect(second.calls.intent).toEqual([['hired', 'coach_link']]);
    const no = handlers({ hiredConfirm: 'confirming' });
    no.answerHiredConfirm('not_yet');
    expect(no.calls.intent).toEqual([]);
  });

  it('run: the offer dialog writes hired only on yes', () => {
    const notYet = handlers();
    notYet.answerOfferAsk('not_yet');
    expect(notYet.calls.intent).toEqual([]);
    const yes = handlers();
    yes.answerOfferAsk('yes');
    expect(yes.calls.intent).toEqual([['hired', 'outcome_link']]);
  });
});

describe('the undo, run (review F2–F4)', () => {
  it('this browser: the goal saved at the yes comes back — job-ready and learning, not always interview', () => {
    for (const goal of ['job_ready', 'learning', 'interview']) {
      const set = handlers({ hiredConfirm: 'confirming', store: { sqlquest_user_intent: goal } });
      set.answerHiredConfirm('yes');
      expect(set.store.sqlquest_pre_hired_intent, goal).toBe(goal);
      // a record without `prev` (written before the follow-up): the browser copy is the only source
      const leave = handlers({ intentRecord: { goal: 'hired', source: 'coach_link', at: null }, store: set.store });
      leave.leaveHiredStatus();
      expect(leave.calls.intent, goal).toEqual([[goal, 'post_hire_back']]);
      expect(leave.store.sqlquest_pre_hired_intent).toBeUndefined();
      const ev = leave.calls.events.find(([n, m]) => n === 'post_hire_status_set' && m.status === 'preparing');
      expect(ev[1].backTo).toBe(goal);
    }
  });

  it('another device: the record’s prev comes back with nothing in this browser', () => {
    const leave = handlers({ intentRecord: { goal: 'hired', source: 'coach_link', at: null, prev: 'learning' }, store: {} });
    leave.leaveHiredStatus();
    expect(leave.calls.intent).toEqual([['learning', 'post_hire_back']]);
  });

  it('nothing known: back to interview', () => {
    const leave = handlers({ intentRecord: { goal: 'hired' }, store: {} });
    leave.leaveHiredStatus();
    expect(leave.calls.intent).toEqual([['interview', 'post_hire_back']]);
  });

  it('setUserIntent stamps prev on the synced record when (and only when) the goal becomes hired', () => {
    const w = intentWriter({ intentRecord: { goal: 'learning', source: 'ask', at: null }, store: { sqlquest_user_intent: 'learning', sqlquest_user_u1: '{}' } });
    w.setUserIntent('hired', 'coach_link');
    expect(w.out.records[0]).toMatchObject({ goal: 'hired', source: 'coach_link', prev: 'learning' });
    expect(w.out.saved[0].intent).toMatchObject({ goal: 'hired', prev: 'learning' });
    const v = intentWriter({ intentRecord: { goal: 'hired', prev: 'learning' }, store: { sqlquest_user_intent: 'hired', sqlquest_user_u1: '{}' } });
    v.setUserIntent('learning', 'post_hire_back');
    expect(v.out.records[0]).not.toHaveProperty('prev');
  });
});
