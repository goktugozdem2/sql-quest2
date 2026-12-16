// The first challenge's banner runs the query — `firstRunBannerRun`, desktop
// A/B (builder, 2026-12-07). 30 days to 12-06: desktop #91 first-session
// opens 113 / 233 ran (48.5%); #91 opens with its query written and Run below
// the first screen. The `run` arm's banner button runs it in place; control
// keeps "Start writing →". Metric: first_run_banner_run_split.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import initSqlJs from 'sql.js';
import {
  FIRST_RUN_BANNER_RUN_ARMS, FIRST_RUN_BANNER_RUN_KEY, FIRST_RUN_BANNER_RUN_TEST_ID, FIRST_RUN_BANNER_RUN_CHALLENGE_ID,
  FIRST_RUN_BANNER_RUN_LABEL, firstRunBannerRunArm, isUntouchedPrefill, isPrefilledFirstOpen,
  normalizeFirstRunBannerRunRecord, firstRunBannerRunDecision, showBannerRun,
} from '../src/utils/first-run-banner-run.js';
import { runnableStarterArm } from '../src/utils/runnable-starter.js';
import { companyDirectArm } from '../src/utils/company-direct.js';
import { companyAskArm } from '../src/utils/company-ask.js';
import { firstScreenArm } from '../src/utils/first-screen.js';
import { mobileRunBarArm } from '../src/utils/mobile-run-bar.js';
import { mobileOneLayerArm } from '../src/utils/mobile-one-layer.js';
import { runSubmitNudgeArm } from '../src/utils/run-submit-nudge.js';
import { modalLayoutHashArm } from '../src/utils/modal-layout.js';
import { quotaWallHashArm } from '../src/utils/quota-wall-inline.js';
import { freeQuotaArm } from '../src/utils/free-quota-holdout.js';
import { challengeTablePlan } from '../src/utils/challenge-datasets.js';

const here = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const app = readFileSync(here('../src/app.jsx'), 'utf8');
const flags = readFileSync(here('../src/data/feature-flags.js'), 'utf8');

// The prefill #91 opens with, read out of app.jsx so it cannot drift.
const PREFILL = (() => {
  const m = app.match(/const ZERO_SQL_FIRST_QUERY = '([^']+)';/);
  expect(m).toBeTruthy();
  return m[1].replace(/\\n/g, '\n');
})();

const aidIn = (arm) => { for (let i = 0; i < 1000; i++) { const a = `aid-${i}`; if (firstRunBannerRunArm(a) === arm) return a; } throw new Error('no aid'); };
const RUN = aidIn('run');
const CONTROL = aidIn('control');

describe('the arm — 50/50 by aid, murmur-finalised, independent of every other two-arm test', () => {
  const N = 10000;
  const aids = Array.from({ length: N }, (_, i) => `aid-${i}-${(i * 7919) % 1000}`);
  it('is deterministic and one of the two arms', () => {
    expect(FIRST_RUN_BANNER_RUN_TEST_ID).toBe('first_run_banner_run_v1');
    expect(FIRST_RUN_BANNER_RUN_ARMS).toEqual(['control', 'run']);
    expect(firstRunBannerRunArm('x')).toBe(firstRunBannerRunArm('x'));
  });
  it('splits within ±3 points of 50/50 over 10,000 aids', () => {
    const run = aids.filter((a) => firstRunBannerRunArm(a) === 'run').length;
    expect(Math.abs(run / N - 0.5)).toBeLessThan(0.03);
  });
  // The parity trap (CLAUDE.md): without the finalizer this arm would agree
  // with another FNV `% 2` test on 0% or 100% of aids.
  const others = {
    runnableStarterArm: (a) => runnableStarterArm(a) === 'starter',
    companyDirectArm: (a) => companyDirectArm(a) === 'direct',
    companyAskArm: (a) => companyAskArm(a) === 'ask',
    firstScreenArm: (a) => firstScreenArm(a) === 'challenge',
    mobileRunBarArm: (a) => mobileRunBarArm(a) === 'bar',
    mobileOneLayerArm: (a) => mobileOneLayerArm(a) === 'one',
    runSubmitNudgeArm: (a) => runSubmitNudgeArm(a) === 'nudge',
    modalLayoutHashArm: (a) => modalLayoutHashArm(a) === 'plans_first',
    quotaWallHashArm: (a) => quotaWallHashArm(a) === 'inline',
    freeQuotaArm: (a) => freeQuotaArm(a) === 'holdout',
  };
  for (const [name, isFirst] of Object.entries(others)) {
    it(`is independent of ${name} (agreement within 50 ± 3%)`, () => {
      let same = 0;
      for (const a of aids) if ((firstRunBannerRunArm(a) === 'run') === isFirst(a)) same++;
      expect(Math.abs(same / N - 0.5)).toBeLessThan(0.03);
    });
  }
  it('each 2×2 cell with firstScreenChallenge (the door into #91) holds about a quarter', () => {
    const cells = {};
    for (const a of aids) {
      const k = `${firstRunBannerRunArm(a)}/${firstScreenArm(a)}`;
      cells[k] = (cells[k] || 0) + 1;
    }
    expect(Object.keys(cells)).toHaveLength(4);
    for (const n of Object.values(cells)) expect(Math.abs(n / N - 0.25)).toBeLessThan(0.02);
  });
});

describe('who is in the test — a prefilled #91 open, zero solves, no draft, banner on screen', () => {
  const OPEN = { challengeId: 91, savedQuery: '', solvedCount: 0, bannerShown: true, ranThisSession: false };
  it('only #91, only with no solve and no saved draft', () => {
    expect(FIRST_RUN_BANNER_RUN_CHALLENGE_ID).toBe(91);
    expect(isPrefilledFirstOpen(OPEN)).toBe(true);
    expect(isPrefilledFirstOpen({ ...OPEN, challengeId: 92 })).toBe(false);
    expect(isPrefilledFirstOpen({ ...OPEN, savedQuery: 'SELECT name FROM passengers' })).toBe(false);
    expect(isPrefilledFirstOpen({ ...OPEN, solvedCount: 1 })).toBe(false);
    expect(isPrefilledFirstOpen()).toBe(false);
  });
  // Review of #601, item 1: assignment dilution. A person the banner does not
  // render for (first run completed, lesson-first, deep links, hired, path
  // arms) sees no difference between the arms and must never be assigned.
  it('never when the first-run banner does not render for the open (item 1)', () => {
    expect(isPrefilledFirstOpen({ ...OPEN, bannerShown: false })).toBe(false);
    const noBanner = { ...OPEN };
    delete noBanner.bannerShown;
    expect(isPrefilledFirstOpen(noBanner)).toBe(false);
  });
  // Review of #601, minor 6.
  it('never when #91 already ran earlier in this page session (minor 6)', () => {
    expect(isPrefilledFirstOpen({ ...OPEN, ranThisSession: true })).toBe(false);
  });
  it('untouched = the prefill as placed (whitespace and a final semicolon aside)', () => {
    expect(isUntouchedPrefill(`${PREFILL};`, PREFILL)).toBe(true);
    expect(isUntouchedPrefill(PREFILL, PREFILL)).toBe(true);
    expect(isUntouchedPrefill('SELECT * FROM passengers LIMIT 10;\n', PREFILL)).toBe(true);
    expect(isUntouchedPrefill('SELECT * FROM passengers LIMIT 5;', PREFILL)).toBe(false);
    expect(isUntouchedPrefill('', PREFILL)).toBe(false);
    expect(isUntouchedPrefill(PREFILL, '')).toBe(false);
  });
});

describe('firstRunBannerRunDecision — sticky, assigned once, only in the population', () => {
  const IN = { flagOn: true, desktop: true, eligible: true, stored: null };
  it('flag off: nothing assigned or shown, whatever is stored', () => {
    expect(firstRunBannerRunDecision({ ...IN, flagOn: false, aid: RUN })).toEqual({ arm: null, assign: false, show: false });
    expect(firstRunBannerRunDecision({ ...IN, flagOn: false, stored: { arm: 'run' }, aid: RUN })).toEqual({ arm: null, assign: false, show: false });
    expect(firstRunBannerRunDecision()).toEqual({ arm: null, assign: false, show: false });
  });
  it('a phone or tablet, or an open that is not a prefilled #91, is never assigned', () => {
    expect(firstRunBannerRunDecision({ ...IN, desktop: false, aid: RUN })).toEqual({ arm: null, assign: false, show: false });
    expect(firstRunBannerRunDecision({ ...IN, eligible: false, aid: RUN })).toEqual({ arm: null, assign: false, show: false });
    expect(firstRunBannerRunDecision({ ...IN, aid: null })).toEqual({ arm: null, assign: false, show: false });
  });
  it('first eligible open assigns by the hash; only `run` shows the button', () => {
    expect(firstRunBannerRunDecision({ ...IN, aid: RUN })).toEqual({ arm: 'run', assign: true, show: true });
    expect(firstRunBannerRunDecision({ ...IN, aid: CONTROL })).toEqual({ arm: 'control', assign: true, show: false });
  });
  it('a stored arm is kept and never re-announced; it shows only inside the population', () => {
    expect(firstRunBannerRunDecision({ ...IN, stored: { arm: 'run' }, aid: CONTROL })).toEqual({ arm: 'run', assign: false, show: true });
    expect(firstRunBannerRunDecision({ ...IN, stored: { arm: 'run' }, eligible: false, aid: CONTROL })).toEqual({ arm: 'run', assign: false, show: false });
    expect(firstRunBannerRunDecision({ ...IN, stored: { arm: 'control' }, aid: RUN })).toEqual({ arm: 'control', assign: false, show: false });
  });
  it('a junk record reads as no record', () => {
    expect(normalizeFirstRunBannerRunRecord({ arm: 'banana' })).toEqual({ arm: null });
    expect(normalizeFirstRunBannerRunRecord(null)).toEqual({ arm: null });
  });
});

describe('showBannerRun — only while the prefill is untouched and nothing has run', () => {
  const ON = { offered: true, query: `${PREFILL};`, prefill: PREFILL, hasResult: false };
  it('shows on the offered open with the prefill as placed', () => {
    expect(showBannerRun(ON)).toBe(true);
  });
  it('not when the open did not offer it (control arm, flag off, not #91)', () => {
    expect(showBannerRun({ ...ON, offered: false })).toBe(false);
    expect(showBannerRun()).toBe(false);
  });
  it('after an edit or a run the banner is today\'s again', () => {
    expect(showBannerRun({ ...ON, query: 'SELECT name FROM passengers;' })).toBe(false);
    expect(showBannerRun({ ...ON, hasResult: true })).toBe(false);
  });
});

// The query the button runs is #91's prefill: it must run on #91's own data
// and return rows, or the button would show an error as the first output.
// sql.js, the engine the app loads.
describe("the prefill runs on #91's dataset", { timeout: 30_000 }, () => {
  const sb = { window: { challengesData: [] }, console: { log() {}, warn() {} } };
  vm.createContext(sb);
  for (const f of ['datasets.js', 'challenges.js']) vm.runInContext(readFileSync(here(`../src/data/${f}`), 'utf8'), sb);
  const datasets = sb.window.publicDatasetsData;
  const c91 = sb.window.challengesData.find((c) => c.id === 91);
  let SQL;
  beforeAll(async () => { SQL = await initSqlJs(); });
  it('returns 10 rows with every column of the table', () => {
    expect(c91).toBeTruthy();
    const db = new SQL.Database();
    let tableCols = null;
    for (const step of challengeTablePlan(c91, datasets)) {
      for (const [name, t] of Object.entries(datasets[step.dataset].tables)) {
        if (step.tables && !step.tables.includes(name)) continue;
        if (name === c91.tables[0]) tableCols = t.columns;
        db.run(`DROP TABLE IF EXISTS ${name}`);
        db.run(`CREATE TABLE ${name} (${t.columns.join(', ')})`);
        const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
        for (const r of t.data) ins.run(r.map((v) => (v === undefined ? null : v)));
        ins.free();
      }
    }
    const [out] = db.exec(`${PREFILL};`);
    expect(out.values.length).toBe(10);
    expect(tableCols).toBeTruthy();
    expect(out.columns).toEqual(tableCols);
    db.close();
  });
});

describe('the app wires it the way the test reads', () => {
  const sliceFrom = (start, end) => {
    const a = app.indexOf(start);
    expect(a, start).toBeGreaterThan(-1);
    return app.slice(a, app.indexOf(end, a + start.length));
  };
  const open = sliceFrom('const openChallenge = (challenge, opts = {}) => {', 'setChallengeResult({ columns: [], rows: [], error: null });');
  const helper = sliceFrom('const firstRunBannerRunOpen = (challenge, { savedQuery = \'\', bannerShown = false } = {}) => {', '\n  };\n');
  const effect = sliceFrom('useEffect(() => {\n    if (!bannerRunCandidate) return;', '}, [bannerRunCandidate]);');
  const firstRun = sliceFrom('const markChallengeFirstRun = (via, extra = {}) => {', '\n  };');
  const banner = sliceFrom('{showFirstRunSimpleShell && currentChallenge && !pathUi.active && (', 'or start with a lesson');

  it('the flag ships dark, an explicit boolean', () => {
    expect(flags).toMatch(/\n\s*firstRunBannerRun: false,\n/);
  });
  it('the offer and the candidate are reset on every open; only the #91 prefill branch makes a candidate', () => {
    expect(open).toMatch(/setChallengeRunnableStarter\(null\);\s*setBannerRunOffered\(false\);\s*setBannerRunCandidate\(null\);/);
    expect(open).toMatch(/challenge\.id === 91\) \{\s*setChallengeQuery\(`\$\{ZERO_SQL_FIRST_QUERY\};`\);[\s\S]{0,300}setBannerRunCandidate\(\{ savedQuery \}\);/);
    expect(open.match(/setBannerRunCandidate\(/g)).toHaveLength(2);
    expect(open).not.toMatch(/firstRunBannerRunOpen\(/);
  });
  // Item 1: the decision reads the banner's OWN render condition, on the
  // render after the open (fresh values, not openChallenge's closure).
  it('assignment reads the banner\'s own render condition (item 1)', () => {
    const cond = app.match(/\{(showFirstRunSimpleShell) && currentChallenge && (!pathUi\.active) && \(\s*<div className="mb-3 rounded-xl border border-purple-500\/30/);
    expect(cond, 'the banner render condition').toBeTruthy();
    expect(effect).toContain(`bannerShown: ${cond[1]} && ${cond[2]},`);
    expect(effect).toMatch(/const decision = firstRunBannerRunOpen\(currentChallenge, \{\s*savedQuery: candidate\.savedQuery,/);
    expect(effect).toMatch(/setBannerRunOffered\(decision\.show\);/);
    expect(helper).toMatch(/isPrefilledFirstOpen\(\{[\s\S]*?bannerShown,[\s\S]*?\}\);/);
  });
  it('a person who already ran #91 this page session is not assigned (minor 6)', () => {
    expect(helper).toMatch(/ranThisSession: firstRunSentRef\.current\.has\(challenge\?\.id\),/);
  });
  // Item 3: flag off must be cheap. These two guards are the ones the
  // reviewer's break (an unconditional localStorage.setItem +
  // first_run_banner_run_assigned at the top of the helper) must fail.
  it('flag off reads, writes and sends nothing: the flag check precedes every matchMedia / localStorage / anon-id / event call (item 3)', () => {
    const flagAt = helper.indexOf("if (!ftbFlag('firstRunBannerRun') || tournamentSupersedesNow()) return none;");
    expect(flagAt, 'the early flag return').toBeGreaterThan(-1);
    for (const call of ['localStorage', 'trackActivationEvent', 'getAnonId', 'matchMedia', 'isDesktopScreen', 'firstRunSentRef']) {
      const at = helper.indexOf(call);
      expect(at, `${call} appears in the helper`).toBeGreaterThan(-1);
      expect(at, `${call} before the flag check`).toBeGreaterThan(flagAt);
    }
  });
  it('nothing is stored or sent outside `if (decision.assign)` (item 3)', () => {
    const assignAt = helper.indexOf('if (decision.assign) {');
    expect(assignAt).toBeGreaterThan(-1);
    const writes = [...helper.matchAll(/localStorage\.setItem|trackActivationEvent\(/g)].map((m) => m.index);
    expect(writes.length).toBe(2);
    for (const at of writes) expect(at, 'a write before if (decision.assign)').toBeGreaterThan(assignAt);
  });
  it('assigns on a desktop screen with a fine pointer, behind the flag, outside tournament challengers', () => {
    expect(helper).toMatch(/isDesktopScreen\(\{ width: window\.innerWidth, finePointer: !!window\.matchMedia\?\.\('\(pointer: fine\)'\)\?\.matches \}\)/);
    expect(helper).toMatch(/if \(!ftbFlag\('firstRunBannerRun'\) \|\| tournamentSupersedesNow\(\)\) return none;/);
    expect(helper).toMatch(/if \(decision\.assign\) \{[\s\S]*localStorage\.setItem\(FIRST_RUN_BANNER_RUN_KEY/);
    expect(helper).toMatch(/trackActivationEvent\('first_run_banner_run_assigned', \{ arm: decision\.arm, test: FIRST_RUN_BANNER_RUN_TEST_ID, challengeId: challenge\.id, viewport \}\)/);
    expect(FIRST_RUN_BANNER_RUN_KEY).toBe('sqlquest_first_run_banner_run_v1');
  });
  it('flag off, challenge_first_run is today\'s row: bannerRunArm only when an arm is held', () => {
    expect(app).toMatch(/const firstRunBannerRunArmNow = \(\) => \{\s*if \(!ftbFlag\('firstRunBannerRun'\)\) return null;/);
    expect(firstRun).toMatch(/\.\.\.\(bannerRunArm \? \{ bannerRunArm \} : \{\}\)/);
    expect(firstRun).not.toMatch(/bannerRunArm: /);
  });
  it('flag off, the banner is today\'s: the old button is the else branch, byte for byte', () => {
    expect(banner).toMatch(/showBannerRun\(\{\s*offered: bannerRunOffered && currentChallenge\.id === 91,/);
    expect(banner).toMatch(/\) : \(\s*<button\s*onClick=\{\(\) => \{\s*trackActivationEvent\('first_run_start_writing', \{\s*challengeId: currentChallenge\?\.id \?\? null,\s*\}\);\s*scrollToChallengeEditor\(\);\s*\}\}\s*className="shrink-0 rounded-lg border border-purple-400\/50 bg-purple-500\/15 px-4 py-2 text-sm font-bold text-purple-100 transition-all hover:bg-purple-500\/25"\s*>\s*Start writing →\s*<\/button>\s*\)\}/);
  });
  it('the run arm runs the same handler as Run, then shows the editor and output; no accent', () => {
    const m = banner.match(/data-testid="first-run-banner-run"[\s\S]*?<\/button>/);
    expect(m).toBeTruthy();
    expect(m[0]).toMatch(/trackActivationEvent\('first_run_banner_run_clicked', \{[\s\S]*?arm: 'run',/);
    expect(m[0]).toMatch(/runChallengeQuery\(\);\s*scrollToChallengeEditor\(\);/);
    expect(m[0]).not.toMatch(/yellow|FFE34D|accent/i);
    expect(m[0]).toMatch(/\{FIRST_RUN_BANNER_RUN_LABEL\}/);
    expect(FIRST_RUN_BANNER_RUN_LABEL).toBe('Run this query');
  });
  it('the state and the effect live above the showAuth / dbReady early returns', () => {
    for (const hook of [
      'const [bannerRunOffered, setBannerRunOffered] = useState(false);',
      'const [bannerRunCandidate, setBannerRunCandidate] = useState(null);',
      'useEffect(() => {\n    if (!bannerRunCandidate) return;',
    ]) {
      const decl = app.indexOf(hook);
      expect(decl, hook).toBeGreaterThan(-1);
      // The real early returns, not the comments that name them.
      expect(decl).toBeLessThan(app.indexOf('\n  if (showAuth) {\n'));
      expect(decl).toBeLessThan(app.indexOf('\n  if (!dbReady) return ('));
    }
  });
});
