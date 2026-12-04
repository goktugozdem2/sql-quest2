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
const KEYS = ['pinSub', 'pinSub_tr', 'formatLine', 'formatLine_tr'];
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

  it('every practice screen has all four lines, each naming its company and saying it is not its format', () => {
    for (const m of practiceScreens()) {
      for (const k of KEYS) {
        expect(typeof m[k], `${m.id}.${k}`).toBe('string');
        expect(m[k], `${m.id}.${k}`).toContain(m.company);
        expect(m[k], `${m.id}.${k}`).not.toMatch(SOURCED_CLAIM);
      }
      expect(m.pinSub).toMatch(new RegExp(`not ${m.company}'s format`));
      expect(m.formatLine).toMatch(new RegExp(`not ${m.company}'s format`));
      expect(m.pinSub_tr).toMatch(new RegExp(`${m.company}'ın formatı değil`));
      expect(m.formatLine_tr).toMatch(new RegExp(`${m.company}'ın formatı değil`));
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
