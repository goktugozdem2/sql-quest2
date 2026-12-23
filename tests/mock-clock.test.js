// The mock's clock (2026-12-23): one clock ends a mock, the total. A
// question's timeLimit is a guide: shown, never a cut-off. Until this date a
// question whose limit ran out was recorded as unanswered, whatever was in the
// box, and the total clock could end the mock without the last answer.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  totalClockLevel, totalClockEnded, overQuestionGuide, hasAnswerInTheBox, unreachedAnswers,
} from '../src/utils/mock-clock.js';
import { weakConceptsFromHistory, isFullSitting } from '../src/utils/mock-interview.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');
const between = (a, b) => {
  const i = app.indexOf(a);
  expect(i, a).toBeGreaterThan(-1);
  const j = app.indexOf(b, i);
  expect(j, b).toBeGreaterThan(i);
  return app.slice(i, j);
};

describe('the clock rules', () => {
  it('only the total ends a mock', () => {
    expect(totalClockEnded(4199, 4200)).toBe(false);
    expect(totalClockEnded(4200, 4200)).toBe(true);
    expect(totalClockEnded(10, undefined)).toBe(false);
  });
  it('the total warns at five minutes and at one', () => {
    expect([0, 3899, 3900, 4139, 4140, 4200].map(u => totalClockLevel(u, 4200)))
      .toEqual([null, null, 'low', 'low', 'last', 'last']);
  });
  it('past the guide is information', () => {
    expect(overQuestionGuide(300, 300)).toBe(false);
    expect(overQuestionGuide(301, 300)).toBe(true);
    expect(overQuestionGuide(301, undefined)).toBe(false);
  });
  it('an answer in the box is graded, an empty box is not', () => {
    expect(hasAnswerInTheBox({ isMcq: true, selectedOption: 'b', query: '' })).toBe(true);
    expect(hasAnswerInTheBox({ isMcq: true, selectedOption: null, query: 'SELECT 1' })).toBe(false);
    expect(hasAnswerInTheBox({ isMcq: false, selectedOption: 'b', query: '  ' })).toBe(false);
    expect(hasAnswerInTheBox({ isMcq: false, selectedOption: null, query: 'SELECT 1' })).toBe(true);
  });
});

describe('the questions never reached', () => {
  const qs = [
    { id: 'a', title: 'A', points: 10, solution: 'SELECT 1', concepts: ['Joins'], timeLimit: 60 },
    { id: 'b', title: 'B', points: 20, solution: 'SELECT 2', concepts: ['CTE'], timeLimit: 60 },
    { id: 'c', title: 'C', points: 5, type: 'mcq', correctOptionId: 'y', options: [{ id: 'x', text: 'no' }, { id: 'y', text: 'yes' }], concepts: ['NULL'] },
  ];
  it('are listed as time-outs worth 0, from the right question on', () => {
    const rest = unreachedAnswers(qs, 1);
    expect(rest.map(a => [a.questionIndex, a.questionId, a.score, a.maxScore, a.timedOut, a.correct]))
      .toEqual([[1, 'b', 0, 20, true, false], [2, 'c', 0, 5, true, false]]);
    expect(rest[1].correctSolution).toBe('yes');
    expect(unreachedAnswers(qs, 3)).toEqual([]);
  });
  it('take the option text from the localized question', () => {
    const tr = (q) => ({ ...q, options: [{ id: 'y', text: 'evet' }] });
    expect(unreachedAnswers(qs, 2, tr)[0].correctSolution).toBe('evet');
  });
  it('are no evidence of a weak skill, and the sitting still counts', () => {
    const row = { interviewId: 'm', retry: false, questionsTotal: 3, questionResults: unreachedAnswers(qs, 0) };
    expect(weakConceptsFromHistory([row])).toEqual([]);
    expect(isFullSitting(row, { questions: qs, totalTime: 180 })).toBe(true);
  });
});

describe('app.jsx', () => {
  const tick = () => between('  // Mock Interview Timer. It only counts', '  // Calculate expected output for current interview question');
  it('no code ends a question on its own time', () => {
    expect(tick()).not.toMatch(/timeLimit|submitInterviewAnswer/);
    expect(app).not.toMatch(/submitInterviewAnswer\(true/);
    expect(app).not.toMatch(/timerWarning/);
  });
  it('the total clock ends the mock from an effect, on current state', () => {
    expect(tick()).toMatch(/if \(totalClockEnded\(interviewTotalTimer, activeInterview\.totalTime\)\) endInterviewOnClock\(\);/);
    expect(tick()).toMatch(/\}, \[interviewTotalTimer\]\);/);
    expect(tick()).not.toMatch(/setTimeout/);
  });
  it('an answer whose verdict is on screen is kept, one in the box is graded', () => {
    const end = between('  const endInterviewOnClock = () => {', '  // Wired to the "Sonraki Soru');
    expect(end).toMatch(/interviewFeedback\.pendingAnswers \|\| interviewAnswers/);
    expect(end).toMatch(/setInterviewFeedback\(null\)/);
    expect(end).toMatch(/submitInterviewAnswer\(!canGrade, \{ clockEnded: true \}\)/);
    const submit = between('  const submitInterviewAnswer = (', '  // The total clock ran out. What is in the box');
    expect(submit.match(/if \(opts\.clockEnded\) \{ finishOnClock\((nextAnswers|newAnswers)\); return; \}/g)).toHaveLength(2);
    expect(submit).toMatch(/timedOut \|\| \(!!opts\.clockEnded && !graded\.correct\)/);
    expect(submit).toMatch(/timedOut \|\| \(!!opts\.clockEnded && !isCorrect\)/);
  });
  it('interview_completed says how the mock ended', () => {
    const done = between("trackActivationEvent('interview_completed'", '});');
    for (const k of ['clockEnded', 'reached', 'overGuide']) expect(done).toContain(k);
  });
  it('the guide is labelled as one, and the results say when the clock ended it', () => {
    const head = between('data-testid="interview-header"', 'data-testid="interview-quit"');
    expect(head).toMatch(/interview-question-guide/);
    expect(head).toMatch(/interview-total-clock/);
    expect(head).not.toMatch(/animate-pulse|scale-/);
    expect(app).toMatch(/interviewResults\.clockEnded && \(/);
    // "the questions after it score 0" is false on the last question
    expect(app).toMatch(/interviewResults\.reached < interviewResults\.questionsTotal \? 'clockEndedNote' : 'clockEndedLastNote'/);
  });
});

describe('the words match', () => {
  it('no page promises a limit per question', () => {
    const files = ['src/sql-mock-interview.html', 'src/data-analyst-roadmap.html', 'src/data/sql-mock-interview.js',
      'src/data/data-analyst-roadmap.js', 'public/llms.txt'];
    for (const f of files) {
      const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
      expect(t, f).not.toMatch(/limit per question|its own (time )?limit|one for each question/i);
      expect(t, f).toMatch(/guide time/i);
    }
  });
});
