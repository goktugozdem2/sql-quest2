// The 1:1 session door (flag `tutoringDoor`, dark). Pure rules + source guards.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  tutoringDoorOn, tutoringDoorModel, tutoringDismissed, safeBookingUrl, tutoringDoorCopy,
  TUTORING_SURFACES, STUCK_WRONGS, COACH_MIN_SOLVES, DISMISS_DAYS, TUTORING_FEEDBACK_TOPIC,
} from '../src/utils/tutoring-door.js';

const read = rel => fs.readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');
const app = read('src/app.jsx');
const flags = read('src/data/feature-flags.js');
const i18n = read('src/utils/i18n.js');

const NOW = Date.UTC(2026, 11, 13);
const stuck = (over = {}) => tutoringDoorModel({
  doorOn: true, surface: 'stuck', now: NOW,
  challengeStatus: 'wrong', wrongAttemptCount: STUCK_WRONGS, stuckAsk: 'answered', ...over,
});
const mock = (over = {}) => tutoringDoorModel({
  doorOn: true, surface: 'mock_result', now: NOW, mockCompleted: true, mockPassed: false, ...over,
});
const coach = (over = {}) => tutoringDoorModel({
  doorOn: true, surface: 'coach', now: NOW, solveCount: COACH_MIN_SOLVES, ...over,
});

describe('the flag', () => {
  it('is on only when literally true', () => {
    expect(tutoringDoorOn({ features: { tutoringDoor: true } })).toBe(true);
    expect(tutoringDoorOn({ features: {} })).toBe(false);
    expect(tutoringDoorOn({ features: { tutoringDoor: 'true' } })).toBe(false);
    expect(tutoringDoorOn(null)).toBe(false);
  });
  it('ships dark', () => {
    expect(flags).toMatch(/tutoringDoor:\s*false/);
  });
  it('hides every surface while off, and for a non-boolean truthy value', () => {
    for (const s of TUTORING_SURFACES) {
      expect(tutoringDoorModel({ doorOn: false, surface: s, challengeStatus: 'wrong', wrongAttemptCount: 9, stuckAsk: 'answered', mockCompleted: true, solveCount: 99 })).toBeNull();
      expect(tutoringDoorModel({ doorOn: 1, surface: s, challengeStatus: 'wrong', wrongAttemptCount: 9, stuckAsk: 'answered', mockCompleted: true, solveCount: 99 })).toBeNull();
    }
  });
});

describe('the stuck surface', () => {
  it('shows at the third wrong submit once the stuck ask is out of the way', () => {
    expect(stuck()).not.toBeNull();
    expect(stuck({ stuckAsk: 'dismissed' })).not.toBeNull();
  });
  it('never stacks on the unanswered stuck ask', () => {
    expect(stuck({ stuckAsk: null })).toBeNull();
  });
  it('needs a wrong verdict and three wrong submits', () => {
    expect(stuck({ wrongAttemptCount: STUCK_WRONGS - 1 })).toBeNull();
    expect(stuck({ challengeStatus: 'error' })).toBeNull();
    expect(stuck({ challengeStatus: 'correct' })).toBeNull();
  });
});

describe('the mock surface', () => {
  it('shows after a mock that was not passed', () => {
    expect(mock()).not.toBeNull();
  });
  it('is silent on a pass, on the free preview cut-off, and before the end', () => {
    expect(mock({ mockPassed: true })).toBeNull();
    expect(mock({ mockPreview: true })).toBeNull();
    expect(mock({ mockCompleted: false })).toBeNull();
  });
});

describe('the Coach surface', () => {
  it('waits for an engaged person', () => {
    expect(coach({ solveCount: COACH_MIN_SOLVES - 1 })).toBeNull();
    expect(coach()).not.toBeNull();
  });
});

describe('rules shared by every surface', () => {
  it('is hidden for a hired person and while a timed mock runs', () => {
    for (const make of [stuck, mock, coach]) {
      expect(make({ hired: true })).toBeNull();
      expect(make({ timedMockRunning: true })).toBeNull();
    }
  });
  it('a dismissal hides all three for DISMISS_DAYS, then it may return', () => {
    const justNow = NOW - 1000;
    const longAgo = NOW - (DISMISS_DAYS + 1) * 86400000;
    for (const make of [stuck, mock, coach]) {
      expect(make({ dismissedAt: String(justNow) })).toBeNull();
      expect(make({ dismissedAt: String(longAgo) })).not.toBeNull();
    }
    expect(tutoringDismissed('garbage', NOW)).toBe(false);
    expect(tutoringDismissed(null, NOW)).toBe(false);
  });
  it('an unknown surface renders nothing', () => {
    expect(tutoringDoorModel({ doorOn: true, surface: 'header', solveCount: 99 })).toBeNull();
  });
  it('Turkish copy for a Turkish reader, English otherwise', () => {
    expect(coach({ lang: 'tr' }).cta).toBe('Seans iste');
    expect(coach({ lang: 'de' }).cta).toBe('Ask for a session');
  });
});

describe('the link', () => {
  it('has no link until a booking page is set, and the click then goes to feedback', () => {
    expect(coach().href).toBeNull();
  });
  it('opens only an https URL', () => {
    expect(safeBookingUrl('https://calendar.app.google/abc')).toBe('https://calendar.app.google/abc');
    expect(safeBookingUrl('http://calendar.app.google/abc')).toBeNull();
    expect(safeBookingUrl('javascript:alert(1)')).toBeNull();
    expect(safeBookingUrl('//evil.example')).toBeNull();
    expect(safeBookingUrl('https://x y.com')).toBeNull();
    expect(safeBookingUrl(42)).toBeNull();
    expect(coach({ bookingUrl: 'https://calendar.app.google/abc' }).href).toBe('https://calendar.app.google/abc');
  });
});

describe('the copy', () => {
  const all = tutoringDoorCopy();
  it('names no price and makes no promise the product cannot keep', () => {
    for (const line of all) {
      expect(line).not.toMatch(/[$€₺₹]|\bfree\b|ücretsiz|unlimited|sınırsız|guarantee|garanti/i);
    }
  });
  it('says nothing about any company or how often anything is asked', () => {
    for (const line of all) {
      expect(line).not.toMatch(/amazon|stripe|google|meta|most[- ]asked|frequen/i);
    }
  });
  it('carries no emoji', () => {
    for (const line of all) expect(line).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

describe('app.jsx wiring (source guards)', () => {
  it('renders the three surfaces through the one helper', () => {
    for (const s of TUTORING_SURFACES) {
      expect(app).toContain(`renderTutoringDoor('${s}'`);
    }
    expect(app.match(/tutoringDoorModel\(/g).length).toBe(1);
  });
  it('reads the flag through ftbFlag (=== true), never a truthy read', () => {
    expect(app).toMatch(/doorOn:\s*ftbFlag\('tutoringDoor'\)/);
  });
  it('the card never uses the accent colour', () => {
    const start = app.indexOf('const renderTutoringDoor');
    const end = app.indexOf('\n  };\n', start);
    const block = app.slice(start, end);
    expect(block.length).toBeGreaterThan(500);
    expect(block).not.toMatch(/#FFE34D/i);
    expect(block).not.toMatch(/setShowProModal|beginCheckout/);
  });
  it('reads Pro from the component\'s own isPro (userData is not in scope there)', () => {
    const start = app.indexOf('const renderTutoringDoor');
    const block = app.slice(start, app.indexOf('\n  };\n', start));
    expect(block).not.toMatch(/userData/);
    expect(block).toMatch(/pro: !!isPro/);
  });
  it('logs shown, clicked and dismissed with the surface', () => {
    for (const ev of ['tutoring_door_shown', 'tutoring_door_clicked', 'tutoring_door_dismissed']) {
      expect(app).toContain(`'${ev}'`);
    }
  });
  it('the feedback box knows the hidden topic in both languages', () => {
    expect(app).toMatch(new RegExp(`id: '${TUTORING_FEEDBACK_TOPIC}'[^}]*hidden: true`));
    expect(i18n.match(/placeholderTutoring:/g).length).toBe(2);
  });
  it('the helper stays above the early returns (it holds a useState)', () => {
    const helper = app.indexOf('setTutoringDoorTick] = useState');
    const firstUse = app.indexOf("renderTutoringDoor('");
    expect(helper).toBeGreaterThan(0);
    expect(helper).toBeLessThan(firstUse);
  });
});
