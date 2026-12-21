// "1 completed" counted a mock as done that was not (design review, Interview
// screen, 2026-12-21). interviewHistory holds two kinds of row that are not a
// sitting: the free questions of a Pro mock (`preview`) and a retry of the
// wrong answers only. A two-question retry answered right scored 100% and
// passed, so the mock read as passed, its best score 100%, Interviews
// Completed went up per retry, and the Capital One readiness used it.
// isFullSitting / fullSittings decide; every count reads mockSittings.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { isFullSitting, fullSittings } from '../src/utils/mock-interview.js';
import { isStepComplete } from '../src/utils/coach.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');

const MOCK = { id: 'm', totalTime: 4200, questions: new Array(15).fill({ points: 10 }) };
const row = (o = {}) => ({ interviewId: 'm', questionsTotal: 15, timeUsed: 3000, passed: false, percentage: 50, ...o });

describe('isFullSitting', () => {
  it('a full sitting counts', () => {
    expect(isFullSitting(row(), MOCK)).toBe(true);
  });
  it('the free questions of a Pro mock never count', () => {
    expect(isFullSitting(row({ preview: { of: 'm' }, questionsTotal: 3 }), MOCK)).toBe(false);
    expect(isFullSitting(row({ preview: { of: 'm' } }), null)).toBe(false);
  });
  it('a row flagged as a retry never counts, a row flagged not-a-retry always does', () => {
    expect(isFullSitting(row({ retry: true, questionsTotal: 15 }), MOCK)).toBe(false);
    expect(isFullSitting(row({ retry: false, questionsTotal: 2 }), MOCK)).toBe(true);
  });
  it('a legacy row with fewer questions and time to spare is a retry', () => {
    // startRetryMode scales the clock to the questions retried: 2/15 of 4200 s
    expect(isFullSitting(row({ questionsTotal: 2, timeUsed: 400, passed: true, percentage: 100 }), MOCK)).toBe(false);
  });
  it('a legacy row cut short by the clock is still a sitting', () => {
    expect(isFullSitting(row({ questionsTotal: 9, timeUsed: 4200 }), MOCK)).toBe(true);
  });
  it('without the mock record a legacy row counts; nothing that is not a row counts', () => {
    expect(isFullSitting(row({ questionsTotal: 2 }), null)).toBe(true);
    expect(isFullSitting(null, MOCK)).toBe(false);
    expect(isFullSitting('x', MOCK)).toBe(false);
  });
  it('fullSittings keeps the sittings in order and looks each mock up by id', () => {
    const h = [row({ id: 1 }), row({ id: 2, retry: true }), row({ id: 3, preview: {} }), row({ id: 4, questionsTotal: 2, timeUsed: 300 }), row({ id: 5 })];
    expect(fullSittings(h, [MOCK]).map(r => r.id)).toEqual([1, 5]);
    expect(fullSittings(null, [MOCK])).toEqual([]);
  });
});

describe('the Coach mock step is completed by a sitting only', () => {
  const step = { id: 'm1', type: 'mock_interview', interviewId: 'm' };
  const ts = new Date('2026-12-20T10:00:00Z').toISOString();
  it('a preview or a flagged retry does not complete it; a sitting does', () => {
    expect(isStepComplete(step, { interviewHistory: [row({ preview: {}, timestamp: ts })] })).toBe(false);
    expect(isStepComplete(step, { interviewHistory: [row({ retry: true, timestamp: ts })] })).toBe(false);
    expect(isStepComplete(step, { interviewHistory: [row({ retry: false, timestamp: ts })] })).toBe(true);
  });
});

describe('app.jsx reads sittings wherever a person reads about their mocks', () => {
  it('a finished run says whether it was a retry', () => {
    expect(app).toMatch(/preview: activeInterview\.previewOf \? \{ \.\.\.activeInterview\.previewOf \} : undefined,\s*retry: !!retryMode,/);
  });
  it('one list, built once from the history', () => {
    expect(app).toContain('const mockSittings = fullSittings(interviewHistory, mockInterviews);');
  });
  it('the Interview tab header, the cards and the solved filter count sittings', () => {
    expect(app).toContain('<div className="text-2xl font-bold text-purple-400">{mockSittings.length}</div>');
    expect(app).toContain('{mockSittings.filter(i => i.passed).length}');
    expect(app).toContain('const hasPassed = mockSittings.some(h => h.interviewId === interview.id && h.passed);');
    expect(app).toContain('const completedCount = mockSittings.filter(h => h.interviewId === interview.id).length;');
    expect(app).not.toContain('{interviewHistory.length}</div>');
    expect(app).not.toMatch(/interviewHistory\.some\(h => h\.interviewId === interview\.id && h\.passed\)/);
  });
  it('the readiness best score and the last-mock date read sittings', () => {
    expect(app).not.toMatch(/interviewHistory\.filter\(h => (h && )?h\.interviewId === target\.mockId\)/);
    expect((app.match(/mockSittings\.filter\(h => (h && )?h\.interviewId === target\.mockId\)/g) || []).length).toBe(2);
  });
  it('interview badges fire on sittings, not on a retry', () => {
    expect(app).toContain('const passedInterviews = mockSittings.filter(i => i.passed);');
    expect(app).not.toContain('const passedInterviews = interviewHistory.filter(');
  });
  it('Recent Attempts names a retry or the free questions instead of PASSED / FAILED', () => {
    expect(app).toContain("const kind = sitting ? null : (result.preview ? 'FREE QUESTIONS' : 'RETRY');");
    expect(app).toContain("{kind || (result.passed ? 'PASSED' : 'FAILED')}");
  });
});
