// The Interview tab and a running mock in balanced blocks (2026-12-23, design
// review 2026-12-16: "the question area is too narrow; balanced blocks, like
// 2-2-2-2"). The mock list was one card a row, 3,445 px long at 1440x900 with
// the first card at 795 px; in a mock the tables and the expected output were
// two small scrolling boxes on the left while half of the right was empty.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

const app = fs.readFileSync(new URL('../src/app.jsx', import.meta.url), 'utf8');
const mock = app.slice(app.indexOf('data-testid="interview-window"'), app.indexOf('data-testid="interview-window"') + 60000);
const tab = app.slice(app.indexOf("{activeTab === 'trials' && ("), app.indexOf('{/* Interview History */}'));
const at = (src, s) => { const i = src.indexOf(s); expect(i, s).toBeGreaterThan(-1); return i; };
const cls = (src, marker) => { const i = at(src, marker); return src.slice(src.lastIndexOf('<', i), src.indexOf('>', i + marker.length)); };

describe('a running mock: two columns, two blocks each', () => {
  it('question and tables left; editor, result, expected output right', () => {
    const order = ['data-testid="interview-question"', 'data-testid="interview-hint"', 'data-testid="interview-schema"',
      'data-testid="interview-answer-column"', 'data-testid="interview-submit-answer"', 'data-testid="interview-result-anchor"',
      'data-testid="interview-result-table"', 'data-testid="interview-expected"'].map(m => at(mock, m));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(mock.match(/data-testid="interview-expected"/g)).toHaveLength(1);
  });
  it('the expected output is never shown on a multiple-choice question', () => {
    const i = at(mock, 'data-testid="interview-expected"');
    expect(mock.slice(i - 200, i)).toMatch(/\{!isMcq && \(\s*<div className="[^"]*" $/);
  });
  it('on a wide screen the tables and the expected output are not small scrolling boxes', () => {
    expect(cls(mock, 'data-testid="interview-schema"')).toMatch(/lg:max-h-none/);
    const i = at(mock, 'data-testid="interview-expected"');
    expect(mock.slice(i, i + 900)).toMatch(/max-h-32 lg:max-h-none/);
  });
  it('the answer stays beside long tables until there is a result, which is then brought into view', () => {
    expect(cls(mock, 'data-testid="interview-answer-column"')).toMatch(/interviewResult\.error \|\| interviewResult\.columns\?\.length > 0 \? '' : 'lg:sticky lg:top-0 lg:self-start'/);
    expect(app).toMatch(/if \(ar\.top > bottom - 120 \|\| ar\.top < pr\.top\) pane\.scrollTop/);
  });
  it('the result and the expected output use one table style, so they can be compared', () => {
    const table = m => { const i = at(mock, m); return mock.slice(i).match(/<table className="([^"]+)"/)[1]; };
    expect(table('data-testid="interview-result-table"')).toBe(table('data-testid="interview-expected"'));
  });
});

describe('the mock list: two cards a row', () => {
  it('two columns from lg, one below, and a section heading takes the whole row', () => {
    expect(cls(tab, 'data-testid="mock-list"')).toMatch(/grid gap-4 lg:grid-cols-2/);
    expect(tab).toMatch(/'mocks-section-general'\} className=\{`lg:col-span-2 /);
  });
  it('in a half-width card the buttons sit under the text, on the bottom line', () => {
    expect(cls(tab, 'data-testid="mock-card-row"')).toMatch(/lg:flex-col lg:items-stretch lg:h-full/);
  });
  it('the numbers wait for a first attempt, two by two on a phone', () => {
    const i = at(tab, 'data-testid="interview-stats"');
    expect(tab.slice(i - 160, i)).toMatch(/interviewHistory\.length > 0 && \(\s*<div className="grid grid-cols-2 sm:grid-cols-4/);
  });
  it('the free mock is announced once before a first attempt, and not to someone who sat it', () => {
    const i = at(tab, "i18n_t('practice', 'freeTrialAvailable')");
    expect(tab.slice(i - 500, i)).toMatch(/!userProStatus && interviewHistory\.length > 0 && !mockSittings\.some\([^\n]*\?\.isFree\) && \(/);
  });
});
