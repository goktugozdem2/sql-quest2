// Post-hire status and the First 90 Days track (2026-10-04,
// docs/plans/post-hire-track-2026-09-21.md).
//
// The status is a person's own answer — never inferred from behaviour. It is
// stored as the intent goal 'hired' through setUserIntent (the one writer of
// userData.intent), so a hired person stops being an interview person to
// interview-first (HIRING_INTENTS does not hold 'hired') and the Coach shows
// the track instead.

export const HIRED_INTENT = 'hired';

export function isHired(intentRecord) {
  return !!intentRecord && intentRecord.goal === HIRED_INTENT;
}

// The first ticket is free for everyone who says they got the job; the rest
// are Pro — the point of the track is that Pro still has a job after the
// interview. Solved tickets never lock.
export const FREE_TICKETS = 1;

export function ticketLocked({ index, isPro, solved }) {
  if (isPro || solved) return false;
  return index >= FREE_TICKETS;
}

// The offer question after `?outcome=passed`: asked once per outcome record.
export function shouldAskOffer({ outcome, intentRecord, alreadyAsked }) {
  return outcome === 'passed' && !isHired(intentRecord) && !alreadyAsked;
}

// ── One press never sets the status (2026-12-06, BACKLOG FB-2026-12-06-1) ──
// The Coach's "Got the offer?" link used to write 'hired' on a single press.
// A paying user pressed it without an offer: the Coach switched to First 90
// Days and the founder's congratulations note went out. Now the link only
// opens a question — "Yes, I accepted an offer" / "Not yet" — and only the
// explicit yes, given while that question is open, writes the status.
//
// The `?outcome=passed` offer ask is already this second choice and is left
// as it is: a dialog asking "Did you get the offer?" with the same two
// answers, reached only from the outcome email's "passed" link, answered
// once and logged as `offer_ask_answered`. Nothing there is one press.
//
// state: 'idle' | 'confirming'. action: 'open' | 'yes' | 'not_yet'.
// Returns the next state, whether to write the status, and the event to log
// (null when nothing happened). No date, no free text in the event.
export function hiredConfirmStep(state, action, source) {
  const src = source || null;
  if (action === 'open') {
    if (state === 'confirming') return { state, setHired: false, event: null };
    return { state: 'confirming', setHired: false, event: { name: 'hired_confirm_shown', meta: { source: src } } };
  }
  if (state !== 'confirming') return { state: 'idle', setHired: false, event: null };
  if (action === 'yes') {
    return { state: 'idle', setHired: true, event: { name: 'hired_confirm_answered', meta: { source: src, outcome: 'confirmed' } } };
  }
  if (action === 'not_yet') {
    return { state: 'idle', setHired: false, event: { name: 'hired_confirm_answered', meta: { source: src, outcome: 'not_yet' } } };
  }
  return { state, setHired: false, event: null };
}

// "Back to interview prep" puts back the goal the person had before the
// status (interview or job-ready); anything else falls back to interview,
// the goal the Coach link is shown to.
export function intentAfterLeavingHired(prevGoal) {
  return prevGoal === 'interview' || prevGoal === 'job_ready' ? prevGoal : 'interview';
}

// How long the status lasted, in whole minutes (null when unknown), so a
// mis-tap undone at once reads apart from a real change of plan. A duration,
// never the date.
export function minutesHired(setAt, now = Date.now()) {
  const t = typeof setAt === 'string' ? Date.parse(setAt) : Number(setAt);
  if (!Number.isFinite(t) || t <= 0 || now < t) return null;
  return Math.floor((now - t) / 60000);
}
