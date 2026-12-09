// A practice screen says what it is (2026-12-04, A2's flip blocker for
// `stripeInterviewSet`, docs/reads/live-qa-2026-12-04.md section 5).
//
// With Stripe live, the Interview tab pinned the Stripe mock under "The one
// screen format we could source." while the mock itself says "A practice
// screen, not Stripe's format … The length and the count are ours." The prep
// card ("The mock follows a format candidates describe") and the Coach's mock
// offer said the same of it. A company page never states a format without a
// dated source; neither may the app.
//
// The fix is a MOCK property, not a company-name check: a mock may carry its
// own `pinSub` and `formatLine` (EN + `_tr`), and the three surfaces read
// them before their sourced-format copy. Capital One's and Revolut's mocks
// carry none, so their lines are unchanged.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { SIGNED_INTERVIEW_ARCHETYPES } from '../src/data/interview-archetypes.js';

const here = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const app = readFileSync(here('../src/app.jsx'), 'utf8');
const KEYS = ['pinSub', 'pinSub_tr', 'formatLine', 'formatLine_tr', 'clockLine'];
// The real-round claims a practice screen must never sit under (English-only surfaces).
const REAL_ROUND = /real round|sit the screen before you sit the screen/i;
// The sourced-format claims: the i18n lines a practice screen must never sit under.
const SOURCED_CLAIM = /format we could source|format candidates describe|kaynağını gösterebildiğimiz|adayların anlattığı (bir )?format/i;

let mocks;
beforeAll(() => {
  const sb = { window: {}, console: { log() {} } };
  vm.createContext(sb);
  vm.runInContext(readFileSync(here('../src/data/mock-interviews.js'), 'utf8'), sb);
  mocks = sb.window.mockInterviewsData;
});

const practiceScreens = () => mocks.filter(m => m.company && new RegExp(`not ${m.company}'s format`).test(m.description || ''));

describe('a practice-screen mock carries its own lines', () => {
  it('finds the Stripe practice screen, and only practice screens are found', () => {
    expect(practiceScreens().map(m => m.id)).toEqual(['stripe-payments-screen']);
  });

  it('every practice screen has all five lines, each naming its company and saying it is not its format', () => {
    for (const m of practiceScreens()) {
      for (const k of KEYS) {
        expect(typeof m[k], `${m.id}.${k}`).toBe('string');
        expect(m[k], `${m.id}.${k}`).toContain(m.company);
        expect(m[k], `${m.id}.${k}`).not.toMatch(SOURCED_CLAIM);
        expect(m[k], `${m.id}.${k}`).not.toMatch(REAL_ROUND);
      }
      expect(m.pinSub).toMatch(new RegExp(`not ${m.company}'s format`));
      expect(m.formatLine).toMatch(new RegExp(`not ${m.company}'s format`));
      expect(m.pinSub_tr).toMatch(new RegExp(`${m.company}'ın formatı değil`));
      expect(m.formatLine_tr).toMatch(new RegExp(`${m.company}'ın formatı değil`));
      expect(m.clockLine).toMatch(new RegExp(`^Our practice screen, not ${m.company}'s format: .+\\.$`));
      expect(m.formatLine).toMatch(/not affiliated with/);
      expect(m.formatLine_tr).toMatch(/bağlantılı değildir/);
    }
  });

  it('a mock of a signed member that is not a practice screen keeps the i18n lines (Capital One, Revolut)', () => {
    const signed = new Set(SIGNED_INTERVIEW_ARCHETYPES.flatMap(a => a.members.map(x => x.company)));
    const others = mocks.filter(m => signed.has(m.company) && !practiceScreens().includes(m));
    expect(others.map(m => m.company).sort()).toEqual(['Capital One', 'Capital One', 'Revolut']);
    for (const m of others) for (const k of KEYS) expect(m[k], `${m.id}.${k}`).toBeUndefined();
  });

  it('every signed member\'s mock is either sourced-format copy or a practice screen — nothing in between', () => {
    // A new member whose mock says "practice" but forgets the lines would fall
    // back to "The one screen format we could source." This keeps it honest.
    for (const a of SIGNED_INTERVIEW_ARCHETYPES) {
      for (const member of a.members) {
        const own = mocks.filter(m => m.company === member.company);
        expect(own.length, member.company).toBeGreaterThan(0);
        for (const m of own) {
          const saysPractice = /practice screen/i.test(m.description || '');
          if (saysPractice) expect(m.pinSub, `${m.id} says "practice screen" and has no pinSub`).toBeTruthy();
        }
      }
    }
  });
});

describe('the app reads the mock\'s line before the sourced-format copy', () => {
  it('one helper, current language first, English after', () => {
    expect(app).toContain("const mockLine = (m, k) => m && (m[k + '_' + getCurrentLang()] || m[k]);");
  });

  it('the Interview tab\'s target pin', () => {
    expect(app).toContain("{mockLine(m, 'pinSub') || i18n_t('interview', moreMocks.length > 0 ? 'targetPinSubMore' : 'targetPinSub')}");
    // and no other render of targetPinSub skips the helper
    expect(app.match(/'targetPinSub'/g)).toHaveLength(1);
  });

  it('the prep card\'s honesty line, from the target\'s own mock', () => {
    // buildInterviewPlan's `mock` is the target's own (target.mockId)
    expect(app).toContain('const mock = target ? mockInterviews.find(i => i.id === target.mockId) : null;');
    expect(app).toContain("formatLine={mockLine(mock, 'formatLine')}");
    expect(app).toMatch(/function InterviewPrepCard\(\{\n[^}]*\bformatLine,/);
    expect(app).toContain("{formatLine || i18n_t('interviewPrep', 'notAffiliated', { company })}");
    expect(app.match(/'notAffiliated'/g)).toHaveLength(1);
  });

  it('the Coach\'s mock offer', () => {
    expect(app).toContain("{mockLine(mock, 'formatLine') || i18n_t('interviewPrep', 'coachMockWhat', { company: company || '' })}");
    expect(app.match(/'coachMockWhat'/g)).toHaveLength(1);
  });
});

// 2026-12-04 (review of #554): three English-only lines said the mock is the
// real round — the curriculum mock step on the Coach, the `coach_mock` and the
// `mock_link` Pro modals. All three are reachable with the Stripe mock today
// (`pickProMockId` keys on the mock's company). A practice screen's
// `clockLine` replaces the claim; the others keep their words byte for byte.
describe('no practice screen is called the real round', () => {
  it('the curriculum mock step on the Coach', () => {
    expect(app).toContain("`${minutes ?? '—'} minutes under a timer, scored. ${mockLine(mock, 'clockLine') || 'The way the real round is asked.'}`");
  });
  it('the mock_link Pro modal (a company page\'s ?interview= link)', () => {
    expect(app).toContain("{(cl => cl ? `. ${cl} ` : ' — sit the screen before you sit the screen. ')(mockLine(mockInterviews.find(i => i.title === proModalReason.mockTitle), 'clockLine'))}");
    // the reason carries the mock's own title
    expect(app).toContain("type: 'mock_link', topic: interview.company || null, mockTitle: interview.title || null,");
  });
  it('the coach_mock Pro modal', () => {
    expect(app).toContain("{`A timed, scored sitting${(cl => cl ? `. ${cl}` : ' — the way the real round is asked.')(mockLine(mockInterviews.find(i => i.title === proModalReason.topic), 'clockLine'))} Pro opens every mock");
    expect(app).toContain("setProModalReason({ type: 'coach_mock', topic: mock ? mock.title : null,");
  });
  it('the claim appears nowhere else in app.jsx, so no fourth surface skips the helper', () => {
    expect((app.match(/real round is asked/gi) || [])).toHaveLength(2);
    expect((app.match(/sit the screen before you sit the screen/g) || [])).toHaveLength(1);
  });
  it('titles are unique, so a lookup by title finds the one mock', () => {
    const titles = mocks.map(m => m.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
  it('every surface, rendered: Capital One and Revolut unchanged, Stripe says practice screen', () => {
    const line = (m) => m.clockLine || null;
    const step = (m) => `30 minutes under a timer, scored. ${line(m) || 'The way the real round is asked.'}`;
    const link = (m) => `A timed, scored sitting${line(m) ? `. ${line(m)} ` : ' — sit the screen before you sit the screen. '}`;
    for (const m of mocks.filter(x => ['Capital One', 'Revolut'].includes(x.company))) {
      expect(step(m)).toBe('30 minutes under a timer, scored. The way the real round is asked.');
      expect(link(m)).toBe('A timed, scored sitting — sit the screen before you sit the screen. ');
    }
    const st = mocks.find(x => x.id === 'stripe-payments-screen');
    expect(step(st)).not.toMatch(REAL_ROUND);
    expect(link(st)).not.toMatch(REAL_ROUND);
    expect(link(st)).toContain("not Stripe's format");
  });
});

// The prep card's honesty line named "card-transaction tables" — untrue of
// Stripe's merchant ledger. It now says what is true of every signed set.
describe('the prep card\'s whatItIs is dataset-neutral', () => {
  it('EN and TR say the same tables as the mock, never card transactions', () => {
    const i18n = readFileSync(here('../src/utils/i18n.js'), 'utf8');
    const lines = i18n.split('\n').filter(l => /^\s+whatItIs: 'This counts|^\s+whatItIs: 'Bu sayı/.test(l));
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('{n} challenges written on the same tables as the mock');
    expect(lines[1]).toContain('provayla aynı tablolar üzerine yazılmış {n} soru');
    for (const l of lines) expect(l).not.toMatch(/card-transaction|kart işlemi/);
  });
});

