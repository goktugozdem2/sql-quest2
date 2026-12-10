// The app bundle slim (2026-11-27). public/app.js had reached 436 kB gzipped
// against a 442 kB budget. Two page registries rode along in it for a few
// values: src/data/company-interviews.js (every sourced format row, ~15.7 kB
// gzipped, for one Set of 15 names) and src/data/sql-patterns.js (the trap
// pages' copy and queries, for a slug → mock map). The app now imports a
// generated slice of each (scripts/build-app-data-slices.mjs →
// src/data/app-data-slices.js). The weekly report's last inline date helpers
// were replaced by the util's own exports.
//
// This file keeps all of it from coming back: the slice must equal what the
// registries say, the app must not import the registries, and no util export
// may be re-declared inline in app.jsx beyond the mirrors that were already
// there on 2026-11-27.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { renderAppDataSlices } from '../scripts/build-app-data-slices.mjs';
import { SOURCED_COMPANY_NAMES as REGISTRY_NAMES } from '../src/data/company-interviews.js';
import { SQL_PATTERNS, PATTERN_FOR_MOCK_QUESTION as REGISTRY_TRAP_MAP } from '../src/data/sql-patterns.js';
import { SOURCED_COMPANY_NAMES, SQL_PATTERN_LINKS, PATTERN_FOR_MOCK_QUESTION } from '../src/data/app-data-slices.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const app = read('src/app.jsx');

describe('the generated data slices equal their registries', () => {
  it('src/data/app-data-slices.js is what the generator writes now (run node scripts/build-app-data-slices.mjs)', () => {
    expect(read('src/data/app-data-slices.js')).toBe(renderAppDataSlices());
  });

  it('SOURCED_COMPANY_NAMES is the registry set', () => {
    expect([...SOURCED_COMPANY_NAMES].sort()).toEqual([...REGISTRY_NAMES].sort());
  });

  it('SQL_PATTERN_LINKS carries every trap page with its slug, short name and mock references', () => {
    expect(SQL_PATTERN_LINKS.map(p => p.slug)).toEqual(SQL_PATTERNS.map(p => p.slug));
    for (const p of SQL_PATTERNS) {
      const row = SQL_PATTERN_LINKS.find(r => r.slug === p.slug);
      expect(row.short, p.slug).toBe(p.short);
      expect(row.mock, p.slug).toEqual(p.mock);
      expect(row.alsoIn, p.slug).toEqual(p.alsoIn);
    }
  });

  it('PATTERN_FOR_MOCK_QUESTION is the registry map', () => {
    expect(PATTERN_FOR_MOCK_QUESTION).toEqual(REGISTRY_TRAP_MAP);
  });

  it('npm run build:jsx writes the slices before vite builds the app', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts['build:jsx']).toMatch(/^node scripts\/build-app-data-slices\.mjs && vite build/);
  });
});

describe('app.jsx does not pull page registries into the bundle', () => {
  it('imports neither company-interviews.js nor sql-patterns.js', () => {
    expect(app).not.toMatch(/from '\.\/data\/company-interviews\.js'/);
    expect(app).not.toMatch(/from '\.\/data\/sql-patterns\.js'/);
    expect(app).toContain("from './data/app-data-slices.js';");
  });
});

// util export name → declared at column 0 or inside the component as
// `const NAME =` / `function NAME(` in app.jsx without importing it.
const UTIL_DIR = path.join(ROOT, 'src/utils');
const utilExports = () => {
  const names = new Map();
  for (const f of fs.readdirSync(UTIL_DIR).filter(f => f.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(UTIL_DIR, f), 'utf8');
    for (const m of src.matchAll(/^export (?:async )?(?:const|let|function\*?) ([A-Za-z_$][\w$]*)/gm)) names.set(m[1], f);
    for (const m of src.matchAll(/^export \{([^}]*)\}/gm)) {
      for (const part of m[1].split(',')) {
        const name = part.trim().split(/\s+as\s+/).pop();
        if (name && name !== 'default') names.set(name, f);
      }
    }
  }
  return names;
};
const importedNames = new Set(
  [...app.matchAll(/^import\s*\{([^}]*)\}\s*from/gms)]
    .flatMap(m => m[1].split(',').map(s => s.trim().split(/\s+as\s+/).pop()).filter(Boolean)),
);
const inlineMirrors = () => {
  const out = [];
  for (const [name, file] of utilExports()) {
    if (name.length < 5 || importedNames.has(name)) continue;
    if (new RegExp(`^(?:const|let|function) ${name}\\b`, 'm').test(app)) out.push(`${file}:${name}`);
  }
  return out.sort();
};

describe('inline mirrors of src/utils do not grow back', () => {
  // The mirrors still in app.jsx on 2026-11-27 (each a top-level copy of a
  // tested util). Shrink this list by importing; never add to it.
  const KNOWN = [
    'account-access.js:withLocalAccountKeys',
    'challenge-helpers.js:calculateRecommendedDifficulty',
    'challenge-helpers.js:checkIfStruggling',
    'challenge-helpers.js:getPasswordStrength',
    'challenge-helpers.js:pickNextChallenge',
    'challenge-helpers.js:simpleHash',
    'formatters.js:formatCell',
    'formatters.js:formatTime',
    'formatters.js:highlightSQL',
    'sql-analysis.js:detectAllSqlConcepts',
    'sql-analysis.js:detectSqlTopic',
    'sql-analysis.js:extractTablesFromSql',
    'streak-freeze.js:dateNDaysBefore',
    'streak-freeze.js:daysBetweenDateStrings',
  ];

  it('no util export is re-declared in app.jsx beyond the known list (and the list is current)', () => {
    expect(inlineMirrors()).toEqual([...KNOWN].sort());
  });

  it('the removed mirrors stay removed: getTopicStats, getAiLessonForTopic, the _wr week helpers', () => {
    for (const name of ['getTopicStats', 'getAiLessonForTopic', '_wrGetWeekStart', '_wrGetWeekEnd', '_wrFormatDate', '_wrEntryTs']) {
      expect(app, name).not.toMatch(new RegExp(`\\b(?:const|function) ${name}\\b`));
    }
  });

  it('the week-boundary render sites use weekly-report.js', () => {
    expect(app).toMatch(/import \{[^}]*\bgetIsoWeekStart\b[^}]*\bformatDate as formatWeekDate\b[^}]*\bentryTs as weekEntryTs\b[^}]*\} from '\.\/utils\/weekly-report\.js';/);
  });
});

// data.js headroom (2026-12-05). public/data.js shipped two registries no
// code had read since the Learning Path and the old 30-day curriculum UI
// were removed: src/data/curriculum.js (window.sqlCurriculum, weeklyRewards,
// masterReward, ~13.6 kB gzipped) and src/data/skill-tracks.js
// (window.skillTracksData, ~1.6 kB). Both files are gone. This block keeps a
// global with no reader from riding along again: every `window.X =` in a
// data.js file must be read somewhere else under src/, beyond the small
// known list below (each a helper or a set another file or a test reads).
import { dataFiles } from '../scripts/data-files.js';

const walkSrc = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return walkSrc(p);
  return /\.(js|jsx|mjs|html)$/.test(e.name) ? [p] : [];
});

const unreadDataGlobals = () => {
  const srcFiles = walkSrc(path.join(ROOT, 'src')).map(p => [p, fs.readFileSync(p, 'utf8')]);
  const out = [];
  for (const f of dataFiles) {
    const p = path.join(ROOT, 'src/data', f);
    const body = fs.readFileSync(p, 'utf8');
    const names = new Set([...body.matchAll(/^window\.([A-Za-z_$][\w$]*)\s*=(?!=)/gm)].map(m => m[1]));
    for (const name of names) {
      const re = new RegExp(`\\b${name.replace(/\$/g, '\\$')}\\b`);
      if (!srcFiles.some(([q, s]) => q !== p && re.test(s))) out.push(`${f}:${name}`);
    }
  }
  return out.sort();
};

describe('data.js carries no global nobody reads', () => {
  const KNOWN_UNREAD = [
    'debug-challenges.js:debugChallengesData',
    'mock-interviews.js:getInterviewCategory',
    'mock-interviews.js:interviewCategories',
    'sector-challenges.js:sectorChallengesData',
    'sectors.js:getSectorById',
    'sectors.js:listSectorIds',
    'thirty-day-complete-2.js:challengeScoring',
    'thirty-day-complete-2.js:getDayData',
  ];

  it('every window global a data.js file sets is read elsewhere in src/, beyond the known list (and the list is current)', () => {
    expect(unreadDataGlobals()).toEqual([...KNOWN_UNREAD].sort());
  });

  it('the dropped registries stay dropped: curriculum.js and skill-tracks.js', () => {
    expect(dataFiles).not.toContain('curriculum.js');
    expect(dataFiles).not.toContain('skill-tracks.js');
    expect(fs.existsSync(path.join(ROOT, 'src/data/curriculum.js'))).toBe(false);
    expect(fs.existsSync(path.join(ROOT, 'src/data/skill-tracks.js'))).toBe(false);
  });
});

// The Warm-Up quiz bank (2026-12-05). 130 questions, ~13.7 kB gzipped, sat as
// an array literal inside the SQLQuest component. It now rides in data.js as
// window.warmUpQuizBank (src/data/warm-up-questions.js) and app.jsx reads it.
// The global must NOT be named warmUpQuestions: app.jsx passes
// `window.warmUpQuestions || []` to calculateSkillLevels, a name that has
// never been set; setting it would start crediting warm-up answers on the
// Skillmap.
describe('the Warm-Up quiz bank rides in data.js, not app.js', () => {
  const bankSrc = read('src/data/warm-up-questions.js');
  const win = {};
  new Function('window', bankSrc)(win);
  const bank = win.warmUpQuizBank;

  it('app.jsx reads window.warmUpQuizBank and carries no inline bank', () => {
    expect(app).toContain('const warmUpQuestions = window.warmUpQuizBank || [];');
    expect(app).not.toMatch(/\{ id: 'w\d+', q: /);
  });

  it('data.js bundles warm-up-questions.js', () => {
    expect(dataFiles).toContain('warm-up-questions.js');
  });

  // 130 → 136 on 2026-12-09: w131-w136, the engine-concept questions of the
  // joins and records pack (tests/challenges-372-379.test.js). 136 → 141 on
  // 2026-12-10: w137-w141, ask-first (tests/ask-first-concepts.test.js).
  it('the bank is whole: 141 questions, unique ids, an in-range answer and an explanation each', () => {
    expect(Array.isArray(bank)).toBe(true);
    expect(bank).toHaveLength(141);
    expect(new Set(bank.map(q => q.id)).size).toBe(bank.length);
    for (const q of bank) {
      expect(q.id, JSON.stringify(q)).toMatch(/^w\d+$/);
      expect(typeof q.q, q.id).toBe('string');
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(2);
      expect(q.correct, q.id).toBeGreaterThanOrEqual(0);
      expect(q.correct, q.id).toBeLessThan(q.options.length);
      expect(typeof q.topic, q.id).toBe('string');
      expect(typeof q.explain, q.id).toBe('string');
    }
  });

  it('no data.js file sets window.warmUpQuestions (the Skillmap input stays empty, as before)', () => {
    for (const f of dataFiles) {
      expect(read(`src/data/${f}`), f).not.toMatch(/window\.warmUpQuestions\s*=/);
    }
  });
});
