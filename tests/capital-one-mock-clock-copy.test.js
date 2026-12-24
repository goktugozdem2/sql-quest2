// The Capital One page says how the mock's clock works (2026-12-24), after
// #795 made the total the only clock that ends a mock and a question's
// timeLimit a guide. A payer asked how the Capital One mock's clock works;
// the page now answers it. Every number in the sentence is read from the
// mock itself, so a change to a guide time or a total fails here by name.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const PAGES = ['src/capital-one-sql-interview.html', 'public/capital-one-sql-interview/index.html'];

let mocks, screen, live;
beforeAll(() => {
  const sb = { window: {}, console: { log() {} } };
  vm.createContext(sb);
  vm.runInContext(read('src/data/mock-interviews.js'), sb);
  mocks = sb.window.mockInterviewsData;
  screen = mocks.find(m => m.id === 'capital-one-codesignal');
  live = mocks.find(m => m.id === 'capital-one-live-sql');
});

const clockLine = html => {
  const m = html.match(/<p data-section="mock-clock"[^>]*>([\s\S]*?)<\/p>/);
  expect(m, 'the mock-clock paragraph').toBeTruthy();
  return m[1].replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '\u2019');
};

describe('Capital One page: how the mock clock works', () => {
  it('the guide times and totals on the page are the mock\'s own', () => {
    const q = screen.questions;
    const mcq = q.filter(x => x.type === 'mcq');
    const sql = q.filter(x => x.type !== 'mcq');
    expect(q.length).toBe(15);
    expect(sql.length).toBe(1);
    const first = q.slice(0, 6), last = q.slice(7);
    expect(first.every(x => x.type === 'mcq')).toBe(true);
    expect(last.every(x => x.type === 'mcq')).toBe(true);
    expect(mcq.length).toBe(14);
    const firstGuide = new Set(first.map(x => x.timeLimit / 60));
    const lastGuide = new Set(last.map(x => x.timeLimit / 60));
    expect(firstGuide.size).toBe(1);
    expect(lastGuide.size).toBe(1);
    for (const rel of PAGES) {
      const t = clockLine(read(rel));
      expect(t, rel).toContain(`One ${screen.totalTime / 60}-minute clock ends the mock.`);
      expect(t, rel).toContain(`${[...firstGuide][0]} minutes for each of the first six`);
      expect(t, rel).toContain(`${sql[0].timeLimit / 60} for the SQL task`);
      expect(t, rel).toContain(`${[...lastGuide][0]} for each of the last eight`);
      expect(t, rel).toContain(`on its ${live.totalTime / 60}-minute clock`);
    }
  });

  it('never promises a limit per question', () => {
    for (const rel of PAGES) {
      const t = read(rel);
      expect(t, rel).not.toMatch(/limit per question|its own (time )?limit|one for each question|per-question (time )?limit/i);
      expect(clockLine(t), rel).toMatch(/guide time cuts nothing off/i);
    }
  });
});
