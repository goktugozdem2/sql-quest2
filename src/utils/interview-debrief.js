// The interview debrief (2026-12-02, flag `interviewDebrief`, dark; lane R1).
//
// Our own users are the best first-hand source for what a company's SQL
// screen actually asks. The interview-outcome-note email ends in three links
// (`/app/?src=outcome_note&outcome=passed|failed|moved`); the app's outcome
// door records `interview_outcome` and takes the past date off the record
// (src/app.jsx, "The outcome from a link"). After a `passed` or `failed`
// click — never `moved`, which also means "I never had one" — the screen the
// person lands on shows ONE inline, skippable card: "What did they ask?".
//
//   - a textarea: the question or task, in their own words (required: an
//     empty answer is not sent);
//   - the company, read-only, from `prepTarget.company` when there is one;
//   - the quote-consent checkbox, default OFF, the consent stamped at the
//     moment it is ticked — the feedback widget's own consent, same columns
//     (supabase/migrations/20260907_feedback_quote_consent.sql). The copy
//     says "without my name", so `quote_name` is always null here.
//
// The answer goes through the widget's `submitFeedback` (the anon insert
// into `public.feedback`): kind `interview_debrief`, trigger `outcome_note`,
// promptContext { company, outcome, daysSince } — never the date. No new
// table, no migration. Skip, close or a send closes it for good for that
// interview: the done record is kept per outcome (the date it answered and
// the outcome), so a second click on the email link does not ask again.
//
// Events (no message text, ever — pro_events is behavioural; the words stay
// in the feedback row, which anon cannot read back):
//   interview_debrief_shown     {outcome, hasCompany, daysSince}
//   interview_debrief_submitted {outcome, hasCompany, consent, length}
//   interview_debrief_skipped   {outcome, hasCompany, via}
// Metric `interview_debrief` (docs/agent/metrics.md).
//
// Pure: no React, no storage. app.jsx reads/writes the record and asks these
// functions. Guards: tests/interview-debrief.test.js.

export const INTERVIEW_DEBRIEF_FLAG = 'interviewDebrief';
export const DEBRIEF_KIND = 'interview_debrief';
export const DEBRIEF_TRIGGER = 'outcome_note';
// The outcomes that had an interview to describe. `moved` is "not yet" or
// "never had one" — there is nothing to ask about.
export const DEBRIEF_OUTCOMES = Object.freeze(['passed', 'failed']);
// One record: the keys of the interviews already answered or skipped.
export const DEBRIEF_DONE_KEY = 'sqlquest_interview_debrief_done_v1';
// Under the feedback table's 4,000-character message check, with room.
export const DEBRIEF_TEXT_MAX = 2000;
export const DEBRIEF_DONE_MAX = 50;

// i18n keys the card reads (both languages must carry every one).
export const DEBRIEF_I18N_KEYS = Object.freeze([
  'title', 'sub', 'placeholder', 'companyLabel', 'consent', 'consentHelp',
  'send', 'sending', 'skip', 'thanks', 'error',
]);

// The interview this outcome answered: the date that came off the record
// plus the outcome. Local only (the browser's own record); never an event.
export function debriefKey({ outcome, date } = {}) {
  if (!DEBRIEF_OUTCOMES.includes(outcome)) return null;
  if (typeof date !== 'string' || !date) return null;
  return `${date}|${outcome}`;
}

export function readDoneKeys(raw) {
  try {
    const v = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(v) ? v.filter(k => typeof k === 'string') : [];
  } catch { return []; }
}

export function addDoneKey(keys, key) {
  const list = readDoneKeys(keys);
  if (!key || list.includes(key)) return list;
  return [...list, key].slice(-DEBRIEF_DONE_MAX);
}

// Armed by the outcome door, at the moment it records the outcome: the flag
// on, a passed or failed outcome, a date that was on record (the door only
// records when there is one), and this interview not already answered or
// skipped in this browser.
export function shouldArmDebrief({ flagOn, outcome, date, doneKeys } = {}) {
  if (flagOn !== true) return false;
  const key = debriefKey({ outcome, date });
  if (!key) return false;
  if (readDoneKeys(doneKeys).includes(key)) return false;
  return true;
}

// Rendered while armed and only where it can be seen: never inside a timed
// mock, never under a modal (the offer ask on a pass, the Pro modal), never
// while the intake is open. A card nobody sees must not count as shown.
export function shouldRenderDebrief({ flagOn, armed, inTimedMock, overlayOpen, intakeOpen } = {}) {
  if (flagOn !== true || !armed) return false;
  if (inTimedMock || overlayOpen || intakeOpen) return false;
  return true;
}

export function cleanDebriefText(text) {
  return String(text == null ? '' : text).replace(/\r\n/g, '\n').trim().slice(0, DEBRIEF_TEXT_MAX);
}

// True when there is something to send. An empty (or whitespace) answer is
// never sent — Skip is the way to say nothing.
export function canSubmitDebrief(text) {
  return cleanDebriefText(text).length > 0;
}

// The event carries a bucket, never the length itself and never the words.
export function lengthBucket(n) {
  const len = Number(n) || 0;
  if (len <= 0) return '0';
  if (len < 50) return '1-49';
  if (len < 200) return '50-199';
  if (len < 500) return '200-499';
  return '500+';
}

const cleanCompany = (c) => (typeof c === 'string' && c.trim() ? c.trim().slice(0, 80) : null);
const cleanDays = (d) => (Number.isFinite(d) ? Math.round(d) : null);

// What submitFeedback receives. Null when there is nothing to send.
// Consent only when the box is ticked (`=== true`), with the moment it was
// ticked; otherwise false and no timestamp — the table's coherence check
// (quote_consent is true, or name and timestamp are both null) holds either
// way. No name: the copy promises the quote goes without one.
export function buildDebriefSubmission({ text, company, outcome, daysSince, quoteConsent, quoteConsentAt } = {}) {
  const message = cleanDebriefText(text);
  if (!message) return null;
  if (!DEBRIEF_OUTCOMES.includes(outcome)) return null;
  const consent = quoteConsent === true;
  return {
    message,
    contact: null,
    topic: null,
    quoteConsent: consent,
    quoteName: null,
    quoteConsentAt: consent ? (quoteConsentAt || null) : null,
    kind: DEBRIEF_KIND,
    trigger: DEBRIEF_TRIGGER,
    // Never the date: the outcome door's own rule (daysSince only).
    promptContext: { company: cleanCompany(company), outcome, daysSince: cleanDays(daysSince) },
  };
}

// Event payloads. Whitelisted fields only — no message, no text, no date.
export function debriefShownEvent({ outcome, company, daysSince } = {}) {
  return { outcome: outcome || null, hasCompany: !!cleanCompany(company), daysSince: cleanDays(daysSince) };
}

export function debriefSubmittedEvent({ outcome, company, consent, length } = {}) {
  return { outcome: outcome || null, hasCompany: !!cleanCompany(company), consent: consent === true, length: lengthBucket(length) };
}

export function debriefSkippedEvent({ outcome, company, via } = {}) {
  return { outcome: outcome || null, hasCompany: !!cleanCompany(company), via: via === 'close' ? 'close' : 'skip' };
}
