// The hired status takes two explicit choices (2026-12-06, BACKLOG
// FB-2026-12-06-1). A paying user pressed the Coach's "Got the offer?" once,
// without an offer: the whole product switched to First 90 Days and the
// founder's congratulations note went out. The link now only opens a
// question; only its explicit yes writes 'hired'. The `?outcome=passed`
// dialog was already a second explicit choice and is left as it is.
// Kept apart from tests/post-hire.test.js, which needs native better-sqlite3.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { hiredConfirmStep, intentAfterLeavingHired, minutesHired } from '../src/utils/post-hire.js';
import { t as i18nT, setLang, _resetLangCache } from '../src/utils/i18n.js';

const app = fs.readFileSync(new URL('../src/app.jsx', import.meta.url), 'utf8');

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
  it('puts back the goal held before the status, else interview', () => {
    expect(intentAfterLeavingHired('job_ready')).toBe('job_ready');
    expect(intentAfterLeavingHired('interview')).toBe('interview');
    expect(intentAfterLeavingHired('')).toBe('interview');
    expect(intentAfterLeavingHired(null)).toBe('interview');
    expect(intentAfterLeavingHired('hired')).toBe('interview');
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
    const keys = ['gotOffer', 'switchLink', 'confirmQuestion', 'confirmWhat', 'confirmYes', 'confirmNotYet', 'backToPrep', 'offerTitle', 'offerBody'];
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

  it('the offer dialog keeps its two explicit answers', () => {
    const ask = app.slice(app.indexOf('const renderOfferAsk = () =>'), app.indexOf('const renderFirst90Card = () =>'));
    expect(ask).toContain("onClick={() => answerOfferAsk('yes')}");
    expect(ask).toContain("onClick={() => answerOfferAsk('not_yet')}");
    expect(ask).toContain("i18n_t('postHire', 'confirmYes')");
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
