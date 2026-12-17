// Design review 2026-12-16, B3: the Skillmap, the lesson screen, the result box.
//
// - Skillmap (the Coach's radar panel, the one people see on Learning Path):
//   "its layout and size are poor; on first entry it shows nothing — two
//   blocks, a big clear radar and the explanation beside it".
// - Lesson: the dataset's name in the title is yellow and in Title Case
//   ("Read HR table…"); the concept notes are an accordion.
// - Result: "when it matches show nothing; when it doesn't, turn red".
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('../', import.meta.url).pathname;
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');
const i18nSrc = fs.readFileSync(path.join(ROOT, 'src/utils/i18n.js'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'src/input.css'), 'utf8');
const slice = (a, b) => {
  const i = app.indexOf(a);
  const j = app.indexOf(b, i + a.length);
  expect(i, a).toBeGreaterThan(-1);
  expect(j, b).toBeGreaterThan(i);
  return app.slice(i, j);
};
const panel = () => slice('data-testid="coach-radar-panel"', 'data-testid="coach-retrieval-card"');

describe('the Skillmap is two blocks: a big radar, the explanation beside it', () => {
  it('a two-column grid from md up, radar first', () => {
    const p = panel();
    expect(p).toContain('data-testid="skillmap-two-blocks" className="grid items-center gap-5 md:grid-cols-2"');
    expect(p.indexOf('data-testid="skillmap-radar"')).toBeLessThan(p.indexOf("data-testid={hasRadar ? 'skillmap-summary' : 'skillmap-empty'}"));
  });

  it('the radar grows to its column (up to 360 px), no longer a fixed 240', () => {
    const p = panel();
    expect(p).toContain('mx-auto w-full max-w-[360px] [&_svg]:h-auto [&_svg]:w-full');
    expect(p).toContain('<SkillRadar skills={normalized} size={320}');
    expect(p).not.toContain('size={240}');
  });

  it('the explanation and the colour legend show in every state, not only after solves', () => {
    const p = panel();
    const right = p.slice(p.indexOf("data-testid={hasRadar ? 'skillmap-summary' : 'skillmap-empty'}"));
    const beforeBranch = right.slice(0, right.indexOf('{hasRadar ? ('));
    for (const k of ['skillmapEmptyBody', 'skillmapLegendStrong', 'skillmapLegendMid', 'skillmapLegendWeak', 'skillmapLegendNew']) {
      expect(beforeBranch, k).toContain(`i18n_t('coach', '${k}')`);
    }
  });

  it('before any solve: a title and the first challenge; after: the weakest three as bars and the next step', () => {
    const p = panel();
    expect(p).toContain("i18n_t('coach', 'skillmapEmptyTitle')");
    expect(p).toContain('data-testid="skillmap-start"');
    expect(p).toContain("trackActivationEvent('skillmap_start_clicked', { surface: 'coach_skillmap' });");
    expect(p).toContain('data-testid="skillmap-next"');
    expect(p).toContain("trackActivationEvent('skillmap_next_clicked', { skill: weakest[0][0], surface: 'coach_skillmap' });");
    expect(p).toContain('startSkillDrill(weakest[0][0]);');
    expect(p).toMatch(/const bar = n >= 70 \? 'bg-green-500' : n >= 40 \? 'bg-yellow-500' : n > 0 \? 'bg-red-500' : 'bg-gray-600';/);
  });

  it('no emoji before the archetype name, and the panel offers no second yellow button', () => {
    const p = panel();
    expect(p).not.toContain('archetype.emoji');
    expect(p).not.toContain('bg-[#FFE34D]');
  });

  it('both languages carry every new string', () => {
    for (const k of ['skillmapEmptyTitle', 'skillmapEmptyBody', 'skillmapLegendStrong', 'skillmapLegendMid', 'skillmapLegendWeak', 'skillmapLegendNew', 'skillmapStart', 'skillmapWeakest']) {
      expect((i18nSrc.match(new RegExp(`\\b${k}: '`, 'g')) || []).length, k).toBe(2);
    }
  });
});

describe('the lesson title marks its dataset', () => {
  it('Title Case, with the dataset name as titleMark', () => {
    expect(app).toContain("title: context.sectorId === 'hr' ? 'Read an HR Table Before Writing SQL' : `Read ${context.sectorName} Data Before Writing SQL`,");
    expect(app).toContain("titleMark: context.sectorId === 'hr' ? 'HR' : `${context.sectorName} Data`,");
  });

  it('the mark is drawn in the accent, only when the title contains it', () => {
    const h = slice('data-testid="foundation-lesson-title"', '</h2>');
    expect(h).toContain('lesson.titleMark && lesson.title.includes(lesson.titleMark)');
    expect(h).toContain('<span data-testid="foundation-lesson-title-mark" className="text-[#FFE34D]">{lesson.titleMark}</span>');
  });

  it('DESIGN.md names the new accent use', () => {
    const design = fs.readFileSync(path.join(ROOT, 'DESIGN.md'), 'utf8');
    expect(design).toContain('**the dataset name in a lesson title**');
  });
});

describe('the concept notes are an accordion', () => {
  it('each note is a closed <details>, never a card grid', () => {
    const block = slice('data-testid="foundation-concepts"', '{showVisualIntro && (');
    expect(block).toContain('<details key={step.label} className="group">');
    expect(block).not.toMatch(/<details[^>]*\bopen\b/);
    expect(block).toContain('<summary');
    expect(block).not.toMatch(/xl:grid-cols-4|md:grid-cols-2/);
    expect(block).toContain('text-sm leading-relaxed text-gray-300">{step.body}</p>');
  });
});

describe('the result box: neutral when it matches, red when it does not', () => {
  const box = () => slice('data-testid="challenge-output"', '<ResultsTable columns={challengeResult.columns}');

  it('red only after a wrong Submit or a failed query', () => {
    const b = box();
    expect(b).toContain("data-output-state={challengeResult.error || challengeStatus === 'wrong' ? 'mismatch' : 'neutral'}");
    expect(b).toContain("${challengeResult.error || challengeStatus === 'wrong' ? 'border-red-500/60' : 'border-gray-700'}");
    expect(b).toContain("${challengeResult.error || challengeStatus === 'wrong' ? 'text-red-300' : 'text-[#F2F0EA]'}");
  });

  it('never green: not the border, not the title, not the run flash', () => {
    // up to the title; the run/submit nudge below it is its own experiment
    const b = box().slice(0, box().indexOf('</h3>'));
    expect(b).not.toMatch(/border-green|text-green-300/);
    const flash = css.slice(css.indexOf('@keyframes runflash'), css.indexOf('.animate-runflash'));
    expect(flash).not.toContain('34, 197, 94');
    expect(flash).toContain('192, 132, 252');
  });

  it('the results table is neutral too: no green header, border, row hover or fix button', () => {
    const table = slice('function ResultsTable(', '\n}\n');
    expect(table).not.toMatch(/green-/);
    expect(table).toContain('<thead className="bg-[#1F222B] sticky top-0">');
  });
});
