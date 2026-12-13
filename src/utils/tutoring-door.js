// The 1:1 session door (founder, 2026-12-13, flag `tutoringDoor`, dark).
//
// Why it exists: the two subscribers who use the product most got a plan, a
// critique and a live mock from the founder by hand, and one of them named a
// price for it. Before a booking and payment system is built into the app,
// this door measures who asks: one neutral card, at three moments where a
// person is stuck or has just failed, that says a live session with the
// person who builds SQL Quest exists.
//
// It is a door, not a sale: it shows no price, opens no checkout and gates
// nothing. A click opens the founder's booking page when one is configured
// (`TUTORING_BOOKING_URL`, https only) and otherwise the feedback box with
// the hidden `tutoring` topic, so the request reaches the founder through
// the channel that already exists.
//
// Pure: no window, no React. Guards: tests/tutoring-door.test.js.
// Events: tutoring_door_shown / tutoring_door_clicked / tutoring_door_dismissed
// (each carries `surface`); metric `tutoring_door` in docs/agent/metrics.md.

/** The founder's booking page. Empty until he sets one; the click then goes to the feedback box. */
export const TUTORING_BOOKING_URL = '';

export const TUTORING_SURFACES = ['stuck', 'mock_result', 'coach'];

/** Wrong submits on one challenge before the stuck surface may show. */
export const STUCK_WRONGS = 3;
/** Challenge solves before the Coach surface may show: an engaged person (data-driven-product.md). */
export const COACH_MIN_SOLVES = 5;
/** A dismissal hides every surface for this long. */
export const DISMISS_DAYS = 30;

export const TUTORING_DISMISS_KEY = 'sqlquest_tutoring_door_dismissed';
export const TUTORING_FEEDBACK_TOPIC = 'tutoring';

/** The flag is on only when it is literally true (a missing key reads true in FF). */
export const tutoringDoorOn = (flags) =>
  !!(flags && flags.features && flags.features.tutoringDoor === true);

/** An https URL, or null. Nothing else is ever opened from the door. */
export function safeBookingUrl(url) {
  if (typeof url !== 'string') return null;
  const u = url.trim();
  if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[^\s]*)?$/i.test(u)) return null;
  return u;
}

/** True while a stored dismissal (epoch ms) is younger than DISMISS_DAYS. */
export function tutoringDismissed(dismissedAt, now = Date.now()) {
  const t = Number(dismissedAt);
  if (!Number.isFinite(t) || t <= 0) return false;
  return now - t < DISMISS_DAYS * 86400000;
}

const COPY = {
  en: {
    stuck: {
      title: 'Want to work through this one live?',
      body: 'A 1:1 session with the person who builds SQL Quest, on a question like this one.',
    },
    mock_result: {
      title: 'Go through this mock with a person',
      body: 'A 1:1 session with the person who builds SQL Quest: your answers, the follow-up questions, written notes after.',
    },
    coach: {
      title: '1:1 session with the founder',
      body: 'A live session on your own plan, using the questions here. Written notes after.',
    },
    cta: 'Ask for a session',
    dismiss: 'Not now',
  },
  tr: {
    stuck: {
      title: 'Bu soruyu canlı çözmek ister misin?',
      body: "SQL Quest'i geliştiren kişiyle, böyle bir soru üzerinde birebir seans.",
    },
    mock_result: {
      title: 'Bu mülakatın üzerinden biriyle geç',
      body: "SQL Quest'i geliştiren kişiyle birebir seans: cevapların, takip soruları, sonrasında yazılı notlar.",
    },
    coach: {
      title: 'Kurucuyla birebir seans',
      body: 'Kendi planın üzerinde, buradaki sorularla canlı seans. Sonrasında yazılı notlar.',
    },
    cta: 'Seans iste',
    dismiss: 'Şimdi değil',
  },
};

/**
 * The card's model for one surface, or null when it is hidden.
 *
 * Hidden when: the flag is off; the surface is unknown; the person dismissed
 * the door in the last DISMISS_DAYS; a timed mock is running; the person is
 * hired (the First 90 Days card owns the Coach for them); or the surface's
 * own moment has not come:
 *   stuck       — a wrong verdict, STUCK_WRONGS wrong submits on this
 *                 challenge, and the "is this badly written?" ask already
 *                 answered or dismissed (never two asks stacked);
 *   mock_result — a finished mock that was not passed and is not the free
 *                 preview's cut-off screen;
 *   coach       — COACH_MIN_SOLVES challenge solves.
 *
 * @returns {null | { surface, title, body, cta, dismiss, href: string|null }}
 */
export function tutoringDoorModel({
  doorOn = false,
  surface = '',
  lang = 'en',
  dismissedAt = null,
  now = Date.now(),
  hired = false,
  timedMockRunning = false,
  bookingUrl = TUTORING_BOOKING_URL,
  // stuck
  challengeStatus = '',
  wrongAttemptCount = 0,
  stuckAsk = null,
  // mock_result
  mockCompleted = false,
  mockPassed = false,
  mockPreview = false,
  // coach
  solveCount = 0,
} = {}) {
  if (doorOn !== true) return null;
  if (!TUTORING_SURFACES.includes(surface)) return null;
  if (hired || timedMockRunning) return null;
  if (tutoringDismissed(dismissedAt, now)) return null;

  if (surface === 'stuck') {
    if (challengeStatus !== 'wrong') return null;
    if (!(wrongAttemptCount >= STUCK_WRONGS)) return null;
    if (stuckAsk !== 'answered' && stuckAsk !== 'dismissed') return null;
  } else if (surface === 'mock_result') {
    if (!mockCompleted || mockPassed || mockPreview) return null;
  } else if (surface === 'coach') {
    if (!(solveCount >= COACH_MIN_SOLVES)) return null;
  }

  const c = COPY[lang === 'tr' ? 'tr' : 'en'];
  return {
    surface,
    title: c[surface].title,
    body: c[surface].body,
    cta: c.cta,
    dismiss: c.dismiss,
    href: safeBookingUrl(bookingUrl),
  };
}

/** Every string the door can show, for the copy guards. */
export function tutoringDoorCopy() {
  const out = [];
  for (const lang of Object.keys(COPY)) {
    const c = COPY[lang];
    for (const s of TUTORING_SURFACES) out.push(c[s].title, c[s].body);
    out.push(c.cta, c.dismiss);
  }
  return out;
}
