// Ask before you write: w137-w141 (FB-2026-12-10-1, 2026-12-10). A live
// mock showed a strong candidate solving every problem without asking a
// question first. These five concept questions train the first question of
// a live round: the right option is the one whose answer changes the query.
// Guards: each is in the Interview concepts set, the right answer is a
// question about the DATA (never tooling, naming or speed), the right
// position varies, and each explanation names what the answer changes.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { conceptSetQuestions } from '../src/utils/concept-set.js';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const sb = { window: {} };
vm.createContext(sb);
vm.runInContext(readFileSync(here('../src/data/warm-up-questions.js'), 'utf8'), sb);
const bank = sb.window.warmUpQuizBank;
const IDS = ['w137', 'w138', 'w139', 'w140', 'w141'];
const Q = IDS.map(id => bank.find(q => q.id === id));
const right = q => q.options[q.correct];

describe('ask-first concept questions, w137-w141', () => {
  it('all five exist, are in the concept set, and open with "Ask before you write."', () => {
    const set = conceptSetQuestions(bank).map(q => q.id);
    for (const q of Q) {
      expect(q, 'missing').toBeTruthy();
      expect(set).toContain(q.id);
      expect(q.q.startsWith('Ask before you write.')).toBe(true);
      expect(q.options).toHaveLength(4);
    }
  });
  it('the right answer is a question about the data, never about tooling, naming, format or speed', () => {
    expect(right(Q[0])).toMatch(/same project twice/);
    expect(right(Q[1])).toMatch(/active.*no assignment/);
    expect(right(Q[2])).toMatch(/unique in payroll_feed/);
    expect(right(Q[3])).toMatch(/tie/);
    expect(right(Q[4])).toMatch(/refunds/);
    for (const q of Q) expect(right(q)).not.toMatch(/CTE|alias|faster|slow|chart|round|window function|NOT EXISTS|decimals|sorted/i);
  });
  it('the right option sits in more than two positions (no answer-position pattern)', () => {
    expect(new Set(Q.map(q => q.correct)).size).toBeGreaterThan(2);
  });
  it('the right option is not always the longest (review of #655: "pick the longest" answered the set)', () => {
    const longest = q => q.options.reduce((b, o, i) => (o.length > q.options[b].length ? i : b), 0);
    expect(Q.filter(q => longest(q) === q.correct).length).toBeLessThan(3);
  });
  it('each question has one plausible data question as a distractor, not only tooling strawmen', () => {
    for (const q of Q) {
      const dataDistractors = q.options.filter((o, i) => i !== q.correct && /\b(project|people|person|customers?|merchants?|zero|ended|several)\b/i.test(o) && !/alias|CTE|column called/i.test(o));
      expect(dataDistractors.length, q.id).toBeGreaterThan(0);
    }
  });
  it('each explanation says what the answer changes in the query', () => {
    expect(Q[0].explain).toMatch(/COUNT\(DISTINCT project_id\)/);
    expect(Q[2].explain).toMatch(/HAVING COUNT\(\*\) > 1/);
    expect(Q[2].explain).toMatch(/the side you SUM/);
    expect(Q[3].explain).toMatch(/ROW_NUMBER\(\).*tie-breaker/);
    for (const q of Q) expect(q.explain.length).toBeGreaterThan(80);
  });
});
