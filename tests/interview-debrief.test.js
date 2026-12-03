// The interview debrief (2026-12-02, flag `interviewDebrief`, dark; lane R1).
// After a passed / failed click on the interview-outcome-note link, one
// inline, skippable card asks "What did they ask?" with the feedback widget's
// quote consent (default off). Pure rules executed; the wiring in app.jsx,
// the email's wording switch and the docs pinned as source guards.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  INTERVIEW_DEBRIEF_FLAG, DEBRIEF_KIND, DEBRIEF_TRIGGER, DEBRIEF_OUTCOMES, DEBRIEF_DONE_KEY,
  DEBRIEF_TEXT_MAX, DEBRIEF_DONE_MAX, DEBRIEF_I18N_KEYS,
  debriefKey, readDoneKeys, addDoneKey, shouldArmDebrief, shouldRenderDebrief,
  cleanDebriefText, canSubmitDebrief, lengthBucket, buildDebriefSubmission,
  debriefShownEvent, debriefSubmittedEvent, debriefSkippedEvent,
} from '../src/utils/interview-debrief.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(join(ROOT, p), 'utf8');
const app = read('src/app.jsx');
const flags = read('src/data/feature-flags.js');
const i18n = read('src/utils/i18n.js');
const fn = read('supabase/functions/interview-outcome-note/index.ts');
const queue = read('docs/agent/flag-queue.md');
const metrics = read('docs/agent/metrics.md');
const ledger = read('docs/agent/ledger.md');

const DATE = '2026-11-28';

describe('interview debrief: who is asked', () => {
  it('arms only on passed or failed, with the flag strictly on and a date that was on record', () => {
    expect(DEBRIEF_OUTCOMES).toEqual(['passed', 'failed']);
    expect(shouldArmDebrief({ flagOn: true, outcome: 'passed', date: DATE, doneKeys: [] })).toBe(true);
    expect(shouldArmDebrief({ flagOn: true, outcome: 'failed', date: DATE, doneKeys: null })).toBe(true);
    // `moved` also means "I never had one": nothing to describe.
    expect(shouldArmDebrief({ flagOn: true, outcome: 'moved', date: DATE, doneKeys: [] })).toBe(false);
    expect(shouldArmDebrief({ flagOn: true, outcome: 'nope', date: DATE, doneKeys: [] })).toBe(false);
    expect(shouldArmDebrief({ flagOn: false, outcome: 'passed', date: DATE, doneKeys: [] })).toBe(false);
    expect(shouldArmDebrief({ flagOn: 'true', outcome: 'passed', date: DATE, doneKeys: [] })).toBe(false);
    expect(shouldArmDebrief({ flagOn: true, outcome: 'passed', date: null, doneKeys: [] })).toBe(false);
    expect(shouldArmDebrief({})).toBe(false);
  });

  it('never asks twice about the same interview (skip, close or send all write the done record)', () => {
    const key = debriefKey({ outcome: 'passed', date: DATE });
    expect(key).toBe(`${DATE}|passed`);
    expect(debriefKey({ outcome: 'moved', date: DATE })).toBe(null);
    const done = addDoneKey(null, key);
    expect(shouldArmDebrief({ flagOn: true, outcome: 'passed', date: DATE, doneKeys: JSON.stringify(done) })).toBe(false);
    // A new interview date is a new interview.
    expect(shouldArmDebrief({ flagOn: true, outcome: 'passed', date: '2027-01-10', doneKeys: JSON.stringify(done) })).toBe(true);
    expect(addDoneKey(done, key)).toEqual(done);
    let many = [];
    for (let i = 0; i < DEBRIEF_DONE_MAX + 5; i++) many = addDoneKey(many, `k${i}`);
    expect(many.length).toBe(DEBRIEF_DONE_MAX);
    expect(readDoneKeys('not json')).toEqual([]);
    expect(readDoneKeys('{"a":1}')).toEqual([]);
    expect(DEBRIEF_DONE_KEY).toBe('sqlquest_interview_debrief_done_v1');
  });

  it('renders only where it can be seen: not in a timed mock, under a modal, or over the intake', () => {
    const base = { flagOn: true, armed: true, inTimedMock: false, overlayOpen: false, intakeOpen: false };
    expect(shouldRenderDebrief(base)).toBe(true);
    expect(shouldRenderDebrief({ ...base, flagOn: false })).toBe(false);
    expect(shouldRenderDebrief({ ...base, armed: false })).toBe(false);
    expect(shouldRenderDebrief({ ...base, inTimedMock: true })).toBe(false);
    expect(shouldRenderDebrief({ ...base, overlayOpen: true })).toBe(false);
    expect(shouldRenderDebrief({ ...base, intakeOpen: true })).toBe(false);
  });
});

describe('interview debrief: what is sent', () => {
  it('an empty or whitespace answer is never sent', () => {
    expect(canSubmitDebrief('')).toBe(false);
    expect(canSubmitDebrief('   \n\t ')).toBe(false);
    expect(canSubmitDebrief(null)).toBe(false);
    expect(canSubmitDebrief('LAG over card spend')).toBe(true);
    expect(buildDebriefSubmission({ text: '  ', outcome: 'passed' })).toBe(null);
    expect(buildDebriefSubmission({ text: 'x', outcome: 'moved' })).toBe(null);
    expect(cleanDebriefText('a'.repeat(DEBRIEF_TEXT_MAX + 50)).length).toBe(DEBRIEF_TEXT_MAX);
    expect(DEBRIEF_TEXT_MAX).toBeLessThanOrEqual(4000);   // feedback_message_len
  });

  it('goes through submitFeedback as kind interview_debrief, trigger outcome_note, with no date and no name', () => {
    const sub = buildDebriefSubmission({ text: ' Top 3 merchants by spend per month ', company: 'Capital One', outcome: 'failed', daysSince: 3, quoteConsent: false, quoteConsentAt: '2026-12-02T10:00:00Z' });
    expect(sub).toEqual({
      message: 'Top 3 merchants by spend per month',
      contact: null, topic: null,
      quoteConsent: false, quoteName: null, quoteConsentAt: null,
      kind: DEBRIEF_KIND, trigger: DEBRIEF_TRIGGER,
      promptContext: { company: 'Capital One', outcome: 'failed', daysSince: 3 },
    });
    expect(DEBRIEF_KIND).toBe('interview_debrief');
    expect(DEBRIEF_TRIGGER).toBe('outcome_note');
    expect(Object.keys(sub.promptContext).sort()).toEqual(['company', 'daysSince', 'outcome']);
    expect(JSON.stringify(sub.promptContext)).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it('consent only when the box is ticked (=== true), carrying the moment it was ticked', () => {
    const at = '2026-12-02T10:00:00.000Z';
    const on = buildDebriefSubmission({ text: 'q', outcome: 'passed', quoteConsent: true, quoteConsentAt: at });
    expect(on.quoteConsent).toBe(true);
    expect(on.quoteConsentAt).toBe(at);
    expect(on.quoteName).toBe(null);
    const truthy = buildDebriefSubmission({ text: 'q', outcome: 'passed', quoteConsent: 'yes', quoteConsentAt: at });
    expect(truthy.quoteConsent).toBe(false);
    expect(truthy.quoteConsentAt).toBe(null);
    // The table's coherence check: consent true, or no name and no timestamp.
    for (const s of [on, truthy]) expect(s.quoteConsent === true || (s.quoteName === null && s.quoteConsentAt === null)).toBe(true);
  });

  it('events carry a whitelist — never the words, never the date', () => {
    expect(['0', '1-49', '50-199', '200-499', '500+'].map((b, i) => lengthBucket([0, 10, 120, 300, 1900][i]))).toEqual(['0', '1-49', '50-199', '200-499', '500+']);
    const d = { outcome: 'passed', company: 'Revolut', daysSince: 2, date: DATE, message: 'secret words', text: 'secret words' };
    const shown = debriefShownEvent(d);
    const submitted = debriefSubmittedEvent({ ...d, consent: true, length: 140 });
    const skipped = debriefSkippedEvent({ ...d, via: 'close' });
    expect(Object.keys(shown).sort()).toEqual(['daysSince', 'hasCompany', 'outcome']);
    expect(submitted).toEqual({ outcome: 'passed', hasCompany: true, consent: true, length: '50-199' });
    expect(skipped).toEqual({ outcome: 'passed', hasCompany: true, via: 'close' });
    expect(debriefSkippedEvent({ outcome: 'failed' }).via).toBe('skip');
    for (const ev of [shown, submitted, skipped]) {
      expect(JSON.stringify(ev)).not.toContain('secret');
      expect(JSON.stringify(ev)).not.toContain(DATE);
      expect(JSON.stringify(ev)).not.toContain('Revolut');
    }
  });
});

describe('interview debrief: the app wiring (source guards)', () => {
  const earlyReturn = app.indexOf('  if (showAuth) {');
  const dbReadyReturn = app.indexOf('  if (!dbReady) return (');

  it('ships dark, and every read of the flag is `=== true`', () => {
    expect(INTERVIEW_DEBRIEF_FLAG).toBe('interviewDebrief');
    expect(flags).toMatch(/\n\s+interviewDebrief: false,\n/);
    // Every read of the flag (not the i18n namespace of the same name).
    const reads = (app.match(/[^\n]*'interviewDebrief'[^\n]*/g) || []).filter(l => !/i18n_t\('interviewDebrief'/.test(l));
    expect(reads.length).toBe(2);
    for (const line of reads) expect(line).toMatch(/feature\?\.\('interviewDebrief'\) === true/);
    expect(app).not.toMatch(/ftbFlag\('interviewDebrief'\)|isEnabled\('features', 'interviewDebrief'\)/);
  });

  it('the state, the arm and every hook sit above the showAuth / dbReady early returns', () => {
    expect(earlyReturn).toBeGreaterThan(0);
    expect(dbReadyReturn).toBeGreaterThan(earlyReturn);
    const marks = [
      'const [interviewDebrief, setInterviewDebrief] = useState(null);',
      'const [debriefConsent, setDebriefConsent] = useState(false);',
      'const interviewDebriefVisible = shouldRenderDebrief({',
      'const debriefShownRef = useRef(null);',
      "trackActivationEvent('interview_debrief_shown', debriefShownEvent(interviewDebrief));",
      'const submitInterviewDebrief = async () => {',
      'const skipInterviewDebrief = (via) => {',
    ];
    for (const m of marks) {
      const at = app.indexOf(m);
      expect(at, m).toBeGreaterThan(0);
      expect(at, m).toBeLessThan(earlyReturn);
    }
    // The card renders after them, in the main layout.
    expect(app.indexOf('data-testid="interview-debrief"')).toBeGreaterThan(dbReadyReturn);
  });

  it('the outcome door arms it after recording the outcome, with daysSince and never a date in an event', () => {
    const door = app.slice(app.indexOf('// ── The outcome from a link (2026-09-19)'), app.indexOf('// ── The goal from a link'));
    const record = door.indexOf("setPrepPreference({ date: null, outcome: { value: outcome, at: new Date().toISOString() } });");
    const arm = door.indexOf('if (shouldArmDebrief({');
    expect(record).toBeGreaterThan(0);
    expect(arm).toBeGreaterThan(record);
    expect(door).toContain("setInterviewDebrief({ key: debriefKey({ outcome, date: prepTarget.date }), outcome, company: prepTarget.company || null, daysSince: until === null ? null : -until });");
  });

  it('no message text goes into trackActivationEvent — each debrief event is built by its whitelist', () => {
    const calls = app.match(/trackActivationEvent\('interview_debrief_[a-z]+',[^\n]*/g) || [];
    expect(calls.length).toBe(3);
    for (const c of calls) {
      expect(c).toMatch(/trackActivationEvent\('interview_debrief_(shown|submitted|skipped)', debrief(Shown|Submitted|Skipped)Event\(/);
      expect(c).not.toMatch(/debriefText|message:|text:/);
    }
    // The submit goes through the widget's own insert, kind and context from the pure half.
    const submit = app.slice(app.indexOf('const submitInterviewDebrief = async () => {'), app.indexOf('const submitInterviewDebrief = async () => {') + 1400);
    expect(submit).toContain('const ok = await submitFeedback(sub);');
    expect(submit).toContain('buildDebriefSubmission({ text: debriefText,');
  });

  it('the consent checkbox defaults off, is stamped when ticked, and is reset off when the card clears', () => {
    expect(app).toContain('const [debriefConsent, setDebriefConsent] = useState(false);');
    expect(app).toContain('const [debriefConsentAt, setDebriefConsentAt] = useState(null);');
    const card = app.slice(app.indexOf('data-testid="interview-debrief"'), app.indexOf('data-testid="interview-debrief"') + 6000);
    expect(card).toContain('checked={debriefConsent}');
    expect(card).toContain('setDebriefConsentAt(on ? new Date().toISOString() : null);');
    expect(card).not.toMatch(/defaultChecked/);
    const clear = app.slice(app.indexOf('const debriefClear = () => {'), app.indexOf('const debriefClear = () => {') + 300);
    expect(clear).toContain('setDebriefConsent(false);');
  });

  it('inline, skippable, accent only on Send (DESIGN.md)', () => {
    const start = app.indexOf('{interviewDebriefVisible && (');
    const card = app.slice(start, app.indexOf('{/* The quota wall, inline', start));
    expect(card).not.toMatch(/fixed inset-0|aria-modal/);
    expect(card).toContain("onClick={() => skipInterviewDebrief('skip')}");
    expect(card).toContain("onClick={() => skipInterviewDebrief('close')}");
    expect(card).toContain('disabled={!canSubmitDebrief(debriefText)');
    expect((card.match(/#FFE34D/g) || []).length).toBe(1);
    const send = card.slice(card.indexOf('data-testid="interview-debrief-send"'), card.indexOf('data-testid="interview-debrief-skip"'));
    expect(send).toContain('#FFE34D');
    // The company is shown, never edited.
    expect(card).toContain('{interviewDebrief.company}');
    expect(card).not.toMatch(/setInterviewDebrief\(\{[^}]*company/);
  });

  it('spends the session one ask, and day2 never stacks on it', () => {
    const shown = app.slice(app.indexOf('const debriefShownRef = useRef(null);'), app.indexOf('const debriefMarkDone = '));
    expect(shown).toContain('markPromptShown(fbSessionRef.current || fbTouchSession())');
    expect(app).toContain('overlayOpen: !!(fbPrompt || showProModal || showFeedback || goalAsk || showIntake || interviewDebrief),');
  });

  it('carries every card string in English and Turkish', () => {
    const blocks = i18n.split('    interviewDebrief: {').slice(1).map(b => b.slice(0, b.indexOf('\n    },')));
    expect(blocks.length).toBe(2);
    for (const block of blocks) for (const k of DEBRIEF_I18N_KEYS) expect(block, k).toMatch(new RegExp(`\\n\\s+${k}: '`));
    expect(blocks[0]).toContain("consent: 'You can quote this on SQL Quest without my name'");
  });
});

describe('interview debrief: the email says what follows the click (source only, not deployed)', () => {
  it('switches the line only with ?debrief=1, keeps reply as the fallback and the founder rule untouched', () => {
    expect(fn).toContain("const debrief = url.searchParams.get('debrief') === '1'");
    const after = fn.slice(fn.indexOf('const AFTER_LINKS = {'), fn.indexOf('} as const', fn.indexOf('const AFTER_LINKS = {')));
    const on = after.match(/on: '[^\n]*'/g) || [];
    const off = after.match(/off: '[^\n]*'/g) || [];
    expect(on.length).toBe(2);
    expect(off.length).toBe(2);
    for (const line of on) {
      expect(line).toMatch(/one optional question/);
      expect(line).toMatch(/quote it without your name/);
      expect(line).toMatch(/Or just reply/);
    }
    for (const line of off) {
      expect(line).not.toMatch(/optional question/);
      expect(line).toMatch(/reply/);
    }
    expect(fn).toContain("const after = AFTER_LINKS[variant][args.debrief === true ? 'on' : 'off']");
    expect(fn).toContain('renderBody({ username: c.username, note: c.note, variant: c.variant, debrief })');
    expect((fn.match(/Founder, SQL Quest/g) || []).length).toBe(1);
  });
});

describe('interview debrief: queue, metric and claim are written before the data', () => {
  it('flag-queue row 26 is an activation row for interviewDebrief', () => {
    const row = (queue.match(/\n\| 26 \| `interviewDebrief` \|[^\n]*/) || [''])[0];
    expect(row).toMatch(/activation/);
    expect(row).not.toMatch(/\*\*money\*\*/);
    expect(row).toContain('`interview_debrief`');
  });
  it('the metric is defined and the ledger claim names it with a read date and a falsification', () => {
    expect(metrics).toContain('## `interview_debrief`');
    const claim = ledger.slice(ledger.indexOf('### the interview debrief'), ledger.indexOf('### ', ledger.indexOf('### the interview debrief') + 5));
    expect(claim).toContain('`interview_debrief`');
    expect(claim).toContain('2027-01-15');
    expect(claim).toMatch(/Falsification/);
    expect(claim).toMatch(/Baseline\*\* 0/);
  });
});
