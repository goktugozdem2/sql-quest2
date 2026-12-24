// The challenge screen in four numbered steps (2026-12-23, design review
// 2026-12-16: "1-2-3-4, in order, so no scrolling is needed"). Run and Submit
// sat 319 px below a 1440x900 screen: a card of five big buttons, a repeated
// schema card and a single column stood above them.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');
const i18n = fs.readFileSync(path.join(ROOT, 'src/utils/i18n.js'), 'utf8');
const from = app.indexOf('data-testid="challenge-steps"');
const screen = app.slice(from, app.indexOf('{/* Explain This Query Tab */}', from));
const at = s => { const i = screen.indexOf(s); expect(i, s).toBeGreaterThan(-1); return i; };

describe('the challenge screen is four steps, in order', () => {
  it('numbers 1 to 4, each once, in reading order', () => {
    expect([...screen.matchAll(/<StepTitle n=\{(\d)\}>\{i18n_t\('practice', '(\w+)'\)\}/g)].map(m => [m[1], m[2]]).filter(([n]) => n !== '4'))
      .toEqual([['1', 'stepRead'], ['2', 'stepWrite'], ['3', 'stepCheck']]);
    expect(screen.match(/<StepTitle n=\{4\}>/g)).toHaveLength(1);
  });
  it('step 4 comes under the verdict and above both result tables', () => {
    const next = at('<StepTitle n={4}>');
    expect(next).toBeGreaterThan(at('{/* Result Status */}'));
    expect(next).toBeLessThan(at('data-testid="challenge-output"'));
    expect(next).toBeLessThan(at('data-onboarding="expected"'));
  });
  it('every step has a label in both languages', () => {
    for (const k of ['stepRead', 'stepWrite', 'stepCheck', 'stepCheckHint', 'stepNext']) {
      expect(i18n.match(new RegExp(`^      ${k}: '.+',$`, 'gm')), k).toHaveLength(2);
    }
  });
});

describe('the editor is beside the question on a wide screen', () => {
  const cls = marker => { const i = at(marker); const open = screen.lastIndexOf('<div', i); return screen.slice(open, screen.indexOf('>', i + marker.length)); };
  it('question left, work right, both from the first row', () => {
    expect(cls('data-onboarding="problem"')).toMatch(/lg:col-span-5 lg:col-start-1 lg:row-start-1/);
    expect(cls('data-testid="challenge-work"')).toMatch(/lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2/);
  });
  it('the editor stays beside a long question only until there is a result, and the result is then brought into view', () => {
    const work = cls('data-testid="challenge-work"');
    expect(work).toMatch(/challengeStatus \|\| challengeResult\.columns\.length/);
    expect(work).toMatch(/\? '' : 'lg:sticky lg:top-36'/);
    expect(app).toMatch(/if \(r\.top > window\.innerHeight - 140 \|\| r\.top < stickyNavHeight\(\)\) window\.scrollTo\(/);
  });
  it('a phone reads question, editor, result, then the sample rows', () => {
    const order = ['data-onboarding="problem"', 'data-onboarding="editor"', 'data-testid="challenge-result-anchor"', 'data-testid="challenge-sample-data"'].map(at);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
  it('a wide table cannot widen a column (min-w-0 on all three)', () => {
    for (const m of ['data-onboarding="problem"', 'data-testid="challenge-work"', 'data-testid="challenge-sample-data"']) expect(cls(m), m).toMatch(/\bmin-w-0\b/);
  });
});

describe('nothing is said twice', () => {
  it('the columns are listed once, in step 1, for a first-run person too', () => {
    expect(app.match(/ data-onboarding="schema"/g)).toHaveLength(1);
    const schema = at('data-onboarding="schema"');
    expect(schema).toBeGreaterThan(at('data-onboarding="problem"'));
    expect(schema).toBeLessThan(at('data-onboarding="editor"'));
    expect(screen.slice(schema - 200, schema)).not.toMatch(/showFirstRunSimpleShell/);
  });
  it('the row above the question is links, not filled buttons', () => {
    const nav = app.slice(app.indexOf('data-testid="challenge-nav"'), from);
    expect(nav).not.toMatch(/px-4 py-2 bg-purple/);
    expect(nav).toMatch(/hidden sm:flex/);
  });
});
