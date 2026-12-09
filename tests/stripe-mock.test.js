// Stripe — the third interview-prep member (signed by Göktuğ 2026-12-04,
// chat: "Stripe için başlat"), behind `stripeInterviewSet` — ON from
// 2026-12-04 (founder's go: "öneriyorsan yap").
//
// Mirrors tests/revolut-mock.test.js. The mock keyed to the exact name runs
// on the payments ledger and nothing else; it is four WRITTEN questions,
// because no dated Stripe source describes multiple choice; it is labelled a
// practice screen whose length and count are ours; every reference number
// its grading notes quote is what the data says. Then the registry: Stripe
// is signed and every validator check passes on the live bank, and the
// committed flag is on — the committed pages and (in a browser, through
// window.FF) the app's registry and gate carry Stripe. Rollback is the flag.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { isMcqQuestion } from '../src/utils/mock-interview.js';
import { INTERVIEW_ARCHETYPES, SIGNED_INTERVIEW_ARCHETYPES, liveArchetypes, archetypeForCompany, archetypeMemberCompanies } from '../src/data/interview-archetypes.js';
import { archetypeProblems, eligibleTargets, findTarget, MIN_TARGET_CHALLENGES } from '../src/utils/interview-prep.js';
import { COMMITTED_ARCHETYPES, committedFlag } from '../scripts/committed-archetypes.mjs';
import { practiceSentence } from '../scripts/build-company-pages.mjs';

const here = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const MOCK_ID = 'stripe-payments-screen';
const DATASET = 'finans_payments';
const ALL_LIVE = liveArchetypes(() => true);

let win, mock, db;
beforeAll(() => {
  const sb = { window: { challengesData: [] }, console: { log() {} } };
  vm.createContext(sb);
  for (const f of ['payments-data.js', 'challenges.js', 'sector-challenges.js', 'challenge-companies.js', 'mock-interviews.js']) {
    vm.runInContext(readFileSync(here(`../src/data/${f}`), 'utf8'), sb);
  }
  win = sb.window;
  mock = win.mockInterviewsData.find(i => i.id === MOCK_ID);
  db = new Database(':memory:');
  for (const [name, t] of Object.entries(win.publicDatasetsData[DATASET].tables)) {
    const types = t.columns.map((_, i) => { const s = t.data[0]?.[i]; return typeof s === 'number' ? (Number.isInteger(s) ? 'INTEGER' : 'REAL') : 'TEXT'; });
    db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
    db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
  }
});
const run = id => db.prepare(mock.questions.find(q => q.id === id).solution).all().map(r => Object.values(r));

describe('the mock — keyed to the exact name, on the ledger, four written questions', () => {
  it('exists, is Pro with no free questions, names the company exactly, every question on finans_payments', () => {
    expect(mock).toBeTruthy();
    expect(mock.company).toBe('Stripe');
    expect(mock.isFree).toBe(false);
    expect(mock.freeQuestionCount || 0).toBe(0);
    expect(mock.questions.length).toBe(mock.questionsCount);
    for (const q of mock.questions) expect(q.dataset, q.id).toBe(DATASET);
  });

  it('is our practice shape: 4 written, no multiple choice, 30 minutes, 100 points', () => {
    expect(mock.questions.filter(isMcqQuestion)).toEqual([]);
    expect(mock.questions).toHaveLength(4);
    expect(mock.totalTime).toBe(30 * 60);
    expect(mock.questions.reduce((s, q) => s + q.timeLimit, 0)).toBe(mock.totalTime);
    expect(mock.questions.reduce((s, q) => s + q.points, 0)).toBe(100);
    expect(mock.questions.map(q => q.order)).toEqual([1, 2, 3, 4]);
    for (const q of mock.questions) {
      expect(q.solution && q.gradingNotes && q.gradingNotes_tr, q.id).toBeTruthy();
      expect(q.title_tr && q.description_tr, q.id).toBeTruthy();
      expect(q.hints).toHaveLength(2);
      expect(q.hints_tr).toHaveLength(2);
      expect('explainApproach' in q, q.id).toBe(false);
    }
  });

  it('says it is a practice screen and ours, never Stripe\'s format, in both languages', () => {
    const copy = `${mock.title} ${mock.description}`;
    expect(copy).toMatch(/practice screen, not Stripe's format/i);
    expect(copy).toMatch(/The length and the count are ours/);
    expect(copy).toMatch(/does not publish/);
    expect(copy).toMatch(/not affiliated with or endorsed by Stripe/);
    expect(mock.description_tr).toMatch(/Stripe'ın formatı değil/);
    expect(mock.description_tr).toMatch(/bağlantılı ya da onun onaylı değildir/);
    const all = JSON.stringify(mock);
    expect(all).not.toMatch(/HackerRank/i);
    expect(all).not.toMatch(/45[- ]minute|45 dakika/i);
    expect(all).not.toMatch(/most[- ]asked|frequently asked/i);
  });

  it('every reference runs, and the grading notes quote the rows it returns', () => {
    const q1 = run('sp-q1');
    expect(q1).toEqual([['marketplace', 17, 76.5], ['travel', 13, 84.6], ['digital_goods', 14, 85.7], ['saas', 30, 93.3], ['ecommerce', 12, 100], ['food_delivery', 11, 100]]);
    const q2 = run('sp-q2');
    expect(q2[0]).toEqual(['digital_goods', 409.81, 172.38, 42.06]);
    expect(q2.map(r => r[3])).toEqual([42.06, 13.28, 6.19, 4.35, 0, 0]);
    const q3 = run('sp-q3');
    expect(q3).toHaveLength(11);
    expect(q3[0]).toEqual(['Harbor Stays', 6, 20.47]);
    expect(q3.find(r => r[0] === 'Pixelvault')).toEqual(['Pixelvault', 7, 11.56]);
    expect(q3.find(r => r[0] === 'Lumen Notes')).toEqual(['Lumen Notes', 8, 7.31]);
    expect(q3.find(r => r[0] === 'Saltbox Kitchen')).toEqual(['Saltbox Kitchen', 11, 4.2]);
    const q4 = run('sp-q4');
    expect(q4[0]).toEqual(['saas', 52, 22, 42.3]);
    expect(q4.at(-1)).toEqual(['ecommerce', 26, 6, 23.1]);
    const note = id => mock.questions.find(q => q.id === id).gradingNotes;
    expect(note('sp-q1')).toContain('76.5% of 17 attempts');
    expect(note('sp-q2')).toContain('42.06% (172.38 of 409.81)');
    expect(note('sp-q3')).toContain('Pixelvault 11.56% on 7 charges');
    expect(note('sp-q4')).toContain('42.3% (22 of 52)');
  });

  it('the traps the notes name are real: they change the answer', () => {
    // sp-q1: the status filter in WHERE makes every rate 100.
    const q1 = mock.questions.find(q => q.id === 'sp-q1').solution.replace("WHERE c.created_at", "WHERE c.status = 'succeeded' AND c.created_at");
    expect(db.prepare(q1).all().every(r => r.approval_pct === 100)).toBe(true);
    // sp-q3: refunds joined row by row — the note's 9.92% on 8 charges.
    const fan = db.prepare("SELECT m.name, COUNT(*) AS n, ROUND(100.0 * COALESCE(SUM(r.amount), 0) / SUM(c.amount), 2) AS p FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id LEFT JOIN refunds r ON r.charge_id = c.charge_id WHERE c.status = 'succeeded' AND c.created_at >= '2026-10-01' AND c.created_at < '2026-11-01' GROUP BY m.merchant_id HAVING COUNT(*) >= 5").all();
    expect(fan.find(r => r.name === 'Pixelvault')).toEqual({ name: 'Pixelvault', n: 8, p: 9.92 });
    expect(mock.questions.find(q => q.id === 'sp-q3').gradingNotes).toContain('9.92% on 8 charges');
  });
});

describe('the registry — Stripe signed 2026-12-04, dark until the flag flips', () => {
  const bank = () => win.challengesData;
  const map = () => win.challengeCompanies;

  it('is signed by a person, in its own archetype, on the authored ledger, behind its flag', () => {
    const a = SIGNED_INTERVIEW_ARCHETYPES.find(x => x.id === 'payments-platform-analyst');
    expect(a).toBeTruthy();
    expect(a.dataset).toBe(DATASET);
    expect(a.members).toHaveLength(1);
    expect(a.members[0]).toMatchObject({ company: 'Stripe', pageSlug: 'stripe', declaredOn: '2026-12-04', declaredBy: 'Göktuğ', flag: 'stripeInterviewSet' });
    expect(a.members[0].screenSource).toMatch(/2026/);
    expect(a.claim.length).toBeGreaterThan(80);
    expect(a.whyThisDataset.length).toBeGreaterThan(80);
    expect(archetypeMemberCompanies(SIGNED_INTERVIEW_ARCHETYPES)).toEqual(['Capital One', 'Revolut', 'Stripe']);
  });

  it('every registry check passes on the live bank with Stripe live, and the target is the twelve', () => {
    expect(archetypeProblems(bank(), map(), win.mockInterviewsData, ALL_LIVE)).toEqual([]);
    expect(eligibleTargets(bank(), map(), win.mockInterviewsData, ALL_LIVE).map(t => t.company)).toEqual(['Capital One', 'Revolut', 'Stripe']);
    const st = findTarget('Stripe', bank(), map(), win.mockInterviewsData, ALL_LIVE);
    expect(st.mockId).toBe(MOCK_ID);
    expect(st.dataset).toBe(DATASET);
    expect(st.archetypeId).toBe('payments-platform-analyst');
    expect(st.challengeCount).toBeGreaterThanOrEqual(MIN_TARGET_CHALLENGES);
    expect(st.challengeIds).toEqual([360, 361, 362, 363, 364, 365, 366, 367, 368, 369, 370, 371]);
  });

  // Read from the committed flag, not asserted on: "flag false + build" is the
  // rollback, and it must leave this file green (2026-12-04 review of #554).
  const ON = committedFlag('stripeInterviewSet');

  it('the committed flag decides the committed registry; Node\'s default reads a flagged member as dark', () => {
    const flags = readFileSync(here('../src/data/feature-flags.js'), 'utf8');
    expect(flags).toMatch(/\n\s*stripeInterviewSet: (true|false),/);
    expect(archetypeMemberCompanies(COMMITTED_ARCHETYPES)).toEqual(ON ? ['Capital One', 'Revolut', 'Stripe'] : ['Capital One', 'Revolut']);
    // Node has no window.FF, so the default (browser) registry reads every
    // flagged member as dark here; in the app the same flag turns it on.
    expect(archetypeMemberCompanies(INTERVIEW_ARCHETYPES)).toEqual(['Capital One', 'Revolut']);
    expect(archetypeForCompany('Stripe')).toBeNull();
    expect(findTarget('Stripe', bank(), map(), win.mockInterviewsData)).toBeNull();
    // A flag reader that says yes is all it takes.
    expect(archetypeForCompany('stripe', ALL_LIVE)?.member.company).toBe('Stripe');
    expect(!!archetypeForCompany('stripe', COMMITTED_ARCHETYPES)).toBe(ON);
    expect(liveArchetypes(n => n === 'somethingElse').map(a => a.id)).toEqual(['card-payments-analyst', 'neobank-analyst']);
    // committedFlag's edge cases: tests/committed-flag.test.js.
    expect(committedFlag('stripeInterviewSet', '\n    stripeInterviewSet: true,\n')).toBe(true);
    expect(committedFlag('stripeInterviewSet', '\n    stripeInterviewSet: false,\n')).toBe(false);
  });

  it('the page says the line the committed flag decides, in the sentence and the FAQ', () => {
    const name = 'Stripe';
    const signed = practiceSentence({ slug: 'stripe', name, bank: '300+', archetypes: ALL_LIVE });
    expect(signed).toMatch(/A Stripe set written for their reported screen/);
    expect(signed).toMatch(/the first 3 are free to try/);
    const dark = practiceSentence({ slug: 'stripe', name, bank: '300+', archetypes: liveArchetypes(() => false) });
    expect(dark).toMatch(/matched to the topics candidates report for Stripe/);
    expect(practiceSentence({ slug: 'stripe', name, bank: '300+' })).toBe(ON ? signed : dark);
    const html = readFileSync(here('../src/stripe-sql-interview.html'), 'utf8');
    expect(html).toContain(`data-practice-kind="${ON ? 'archetype' : 'sourced'}"`);
    expect(html).toContain(ON ? signed : dark);
    expect(html).toMatch(/Sources:/);
    expect(html).toMatch(/Stripe does not publish the format/);
    expect(html).toContain('/app/?interview=stripe-payments-screen&amp;src=stripe');
    expect(html).toContain('/app/?interview=stripe-payments-screen&amp;src=company-stripe');
    // the FAQ (JSON-LD and the visible array) says what the gate does
    const signedFaq = /the first 3 of the 12 written for its reported screen are free to try/g;
    const quotaFaq = /pick them from the Easy and Medium challenges in this set/g;
    expect((html.match(ON ? signedFaq : quotaFaq) || [])).toHaveLength(2);
    expect(html).not.toMatch(ON ? quotaFaq : signedFaq);
  });
});
