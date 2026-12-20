// Actions minutes before the repo goes private on GitHub Pro (2026-12-02).
// What was cut, and what must keep running: ci.yml is one job that still runs
// every check on every code PR and every push to main, a docs-only PR still
// runs the whole vitest suite, superseded runs cancel, and smoke's rollback
// guard only ever got wider. lighthouse.yml's schedule is pinned in
// tests/lighthouse-ci.test.js; fleet watch's cancelled-run rule in
// tests/fleet-watch.test.js.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// Ruby's stdlib YAML, as tests/deploy-prod.test.js does (no YAML dependency).
// YAML 1.1 reads the key `on` as true, hence wf.on ?? wf.true.
function parseYaml(rel) {
  const out = execFileSync('ruby', ['-ryaml', '-rjson', '-e', 'puts JSON.generate(YAML.load(File.read(ARGV[0])))', path.join(ROOT, rel)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  return JSON.parse(out);
}

const docsOnly = (files) => execFileSync('bash', [path.join(ROOT, 'scripts/ci/docs-only.sh')], { input: files.join('\n'), encoding: 'utf8' }).trim();

describe('ci.yml: one job, every check, superseded runs cancel', () => {
  const wf = parseYaml('.github/workflows/ci.yml');
  const on = wf.on ?? wf.true;
  const steps = wf.jobs?.verify?.steps ?? [];
  const step = (name) => steps.find(s => s.name === name);
  const GATE = "steps.scope.outputs.docs_only != 'true'";
  const DRIFT_STEPS = ['Build output is committed (PR gate)', 'Build output is committed', 'Report build drift'];

  it('runs on every PR to main and every push to main, with no path filter', () => {
    expect(on.push).toEqual({ branches: ['main'] });
    expect(on.pull_request).toEqual({ branches: ['main'] });
  });

  it('is one job: the A/B tests ride in it instead of billing their own minute', () => {
    expect(Object.keys(wf.jobs)).toEqual(['verify']);
  });

  it('a newer push to the same PR or to main cancels the run it supersedes', () => {
    expect(wf.concurrency).toEqual({ group: 'ci-${{ github.ref }}', 'cancel-in-progress': true });
  });

  it('keeps every check: lint, tests, build, committed build output, validation, bundle budget, the Python A/B reader', () => {
    for (const [name, run] of [
      ['Lint', 'npm run lint'],
      ['Test', 'npm test -- --run'],
      ['Build', 'npm run build'],
      ['Build output is committed', 'bash scripts/ci/build-output-clean.sh'],
      ['Validate build artifacts', 'npm run build:validate'],
      ['Bundle size budget', 'npm run size'],
      ['Install gbstats', 'python -m pip install -r scripts/ab/requirements.txt'],
      ['Test the A/B reader', 'python -I scripts/ab/test_read.py'],
    ]) expect(step(name)?.run, name).toBe(run);
    expect(step('Setup Python')?.with?.['python-version']).toBe('3.11');
  });

  it('the vitest suite runs on every event, docs-only PRs included (22 test files read docs)', () => {
    expect(step('Test').if).toBeUndefined();
    expect(step('Install dependencies').if).toBeUndefined();
  });

  it('a docs-only PR skips exactly lint, the build, its checks and Python — on one gate, nothing else', () => {
    const gated = steps.filter(s => s.if && !DRIFT_STEPS.includes(s.name)).map(s => s.name);
    expect(gated).toEqual(['Lint', 'Build', 'Validate build artifacts', 'Bundle size budget', 'Setup Python', 'Install gbstats', 'Test the A/B reader']);
    for (const s of steps.filter(x => x.if && !DRIFT_STEPS.includes(x.name))) expect(s.if, s.name).toBe(GATE);
  });

  // Orchestrator 2026-12-17: the 12-16 reverse rule fired (drift #749 and #754
  // the same day), so the check is a failing PR gate. A direct push to main
  // skips that gate, so the post-merge check and its issue stay.
  it('the build-output check fails a PR that skipped the rebuild (not a docs-only PR)', () => {
    const gate = step('Build output is committed (PR gate)');
    expect(gate.if).toBe(`github.event_name == 'pull_request' && ${GATE}`);
    expect(gate['continue-on-error']).toBeUndefined();
    expect(gate.run).toBe('bash scripts/ci/build-output-clean.sh');
    const names = steps.map(s => s.name);
    expect(names.indexOf('Build output is committed (PR gate)')).toBe(names.indexOf('Build') + 1);
  });

  it('on push to main the check never fails the job and reports drift as an issue', () => {
    const check = step('Build output is committed');
    expect(check.if).toBe("github.event_name == 'push'");
    expect(check['continue-on-error']).toBe(true);
    const report = step('Report build drift');
    expect(report.if).toBe(`steps.${check.id}.outcome == 'failure'`);
    expect(report.run).toContain('scripts/ci/notify-build-drift.sh');
    expect(report.env.GH_TOKEN).toBe('${{ secrets.GITHUB_TOKEN }}');
    expect(wf.jobs.verify.permissions).toEqual({ contents: 'read', issues: 'write' });
    expect(fs.readFileSync(path.join(ROOT, 'scripts/ci/notify-build-drift.sh'), 'utf8')).toContain('--label build-drift');
  });

  it('only a pull_request can be docs-only; a push to main always runs everything', () => {
    const scope = step('Docs-only pull request?');
    expect(scope.id).toBe('scope');
    expect(scope.run).toMatch(/if \[ "\$EVENT" != "pull_request" \]; then\s*\n\s*echo "docs_only=false" >> "\$GITHUB_OUTPUT"; exit 0/);
    expect(scope.run).toContain('git diff --name-only HEAD^1 HEAD');
    expect(scope.run).toContain('bash scripts/ci/docs-only.sh');
    expect(steps[0].with?.['fetch-depth']).toBe(2);
  });
});

describe('scripts/ci/docs-only.sh', () => {
  it('true only when every changed file is under docs/ or a root Markdown file', () => {
    expect(docsOnly(['docs/agent/ledger.md'])).toBe('true');
    expect(docsOnly(['docs/reads/x.json', 'BACKLOG.md', 'CLAUDE.md'])).toBe('true');
  });
  it('false when anything else changed, including Markdown the build or the agents read', () => {
    expect(docsOnly(['docs/a.md', 'src/app.jsx'])).toBe('false');
    expect(docsOnly(['src/llms.template.md'])).toBe('false');
    expect(docsOnly(['scripts/agent/tasks/verify.md'])).toBe('false');
    expect(docsOnly(['.github/workflows/ci.yml'])).toBe('false');
    expect(docsOnly(['tests/x.test.js', 'docs/a.md'])).toBe('false');
    expect(docsOnly(['docsx/a.md'])).toBe('false');
  });
  it('an empty or unreadable diff is false: CI runs in full', () => {
    expect(docsOnly([])).toBe('false');
    expect(docsOnly([''])).toBe('false');
  });
});

describe('smoke.yml: superseded pushes cancel; the rollback guard only got wider', () => {
  const wf = parseYaml('.github/workflows/smoke.yml');
  const on = wf.on ?? wf.true;
  const raw = read('.github/workflows/smoke.yml');

  it('still runs once a day, by hand, and after a push to main', () => {
    expect(on.schedule).toEqual([{ cron: '0 7 * * *' }]);
    expect(on).toHaveProperty('workflow_dispatch');
    expect(on.push.branches).toEqual(['main']);
  });

  it('only a push cancels the run in progress; a schedule or manual run never does', () => {
    expect(wf.concurrency).toEqual({ group: 'smoke', 'cancel-in-progress': "${{ github.event_name == 'push' }}" });
  });

  it('commits from the last 90 minutes on main count for the supabase/ api/ guard', () => {
    const paths = wf.jobs.smoke.steps.find(s => s.id === 'paths').run;
    expect(paths).toContain("git log --first-parent -m --since='90 minutes ago' --pretty=format: --name-only \"$AFTER\"");
    expect(paths).toMatch(/changed=\$\(printf '%s\\n%s\\n' "\$changed" "\$recent"/);
    // The recent files are added before the grep that decides.
    expect(paths.indexOf('recent=')).toBeLessThan(paths.indexOf("grep -Eq '^(supabase/|api/)'"));
    expect(raw).toContain('checkout@v4\n        with:\n          fetch-depth: 0');
  });
});

// The predicate skips the build on a docs-only PR. That is only safe while no
// step of the build reads a file the predicate accepts (docs/** or a root .md).
// A0 held #520 on exactly this (2026-12-02): build-alternatives-pages.mjs names
// files in docs/reads/. It names them for tests/alternatives-pages.test.js and
// tests/competitor-facts.test.js (which run on docs PRs); the build itself
// reads none of them. This guard walks the whole build chain — every
// `node scripts/…` step of `npm run build` and its sub-scripts, the vite
// configs, and every local module they import — and fails on any string
// literal that points into docs/ or at a root Markdown file, unless it is in
// DOCS_NAMED_NOT_READ with the reason. If a build step ever needs a docs file,
// take that path out of scripts/ci/docs-only.sh in the same commit.
const DOCS_NAMED_NOT_READ = {
  // READS: a citation map exported for the tests; the build never opens it.
  'scripts/build-alternatives-pages.mjs': ['docs/reads/alternatives-facts-2026-09-13.md', 'docs/reads/monetization-competitors-2026-11-22.md', 'docs/reads/competitors-2026-12-07.md', 'docs/reads/practice-sites-facts-2026-12-12.md'],
  // The roadmap's one company fact names its dossier for tests/data-analyst-roadmap.test.js; the build never opens it.
  'src/data/data-analyst-roadmap.js': ['docs/reads/companies/capital-one.md'],
};

function buildChainFiles() {
  const pkg = JSON.parse(read('package.json')).scripts;
  const seen = new Set();
  const files = new Set(['vite.config.js', 'vite.pg-mode.config.js', 'vite.follow-ups.config.js', 'vite.trial-start.config.js', 'vite.concept-set.config.js', 'vite.phone-loop.config.js', 'tailwind.config.js']);
  const expand = (name) => {
    if (seen.has(name) || !pkg[name]) return;
    seen.add(name);
    for (const m of pkg[name].matchAll(/npm run ([\w:-]+)/g)) expand(m[1]);
    for (const m of pkg[name].matchAll(/node (scripts\/[\w./-]+\.(?:m?js))/g)) files.add(m[1]);
  };
  ['build', 'build:validate'].forEach(expand);
  // Follow relative imports (static and dynamic) out of every file found.
  const queue = [...files];
  while (queue.length) {
    const rel = queue.shift();
    const src = read(rel);
    for (const m of src.matchAll(/(?:from|import\(|require\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      let dep = path.join(path.dirname(rel), m[1]);
      if (!/\.(m?js|jsx|json)$/.test(dep)) dep = ['.js', '.mjs', '/index.js'].map(e => dep + e).find(p => fs.existsSync(path.join(ROOT, p))) || dep;
      if (!/\.(m?js)$/.test(dep) || files.has(dep) || !fs.existsSync(path.join(ROOT, dep))) continue;
      files.add(dep);
      queue.push(dep);
    }
  }
  return [...files];
}

const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

function docsPathsNamed(rel) {
  const out = [];
  for (const m of stripComments(read(rel)).matchAll(/(['"`])((?:\.\/)?(?:docs(?:\/[^'"`\s]*)?|[A-Za-z0-9_-]+\.md))\1/g)) {
    const p = m[2].replace(/^\.\//, '');
    if (docsOnly([p]) === 'true') out.push(p);
  }
  // path.join(ROOT, 'docs', …) and friends
  for (const m of stripComments(read(rel)).matchAll(/join\([^)]*['"]docs['"]/g)) out.push(m[0]);
  return out;
}

describe('a docs-only PR may skip the build only because the build reads no docs', () => {
  const chain = buildChainFiles();

  it('the walk finds the build chain (the generators, the data bundle, the vite configs)', () => {
    expect(chain).toContain('scripts/build-alternatives-pages.mjs');
    expect(chain).toContain('scripts/bundle-data.js');
    expect(chain).toContain('scripts/build-company-pages.mjs');
    expect(chain).toContain('vite.config.js');
    expect(chain.length).toBeGreaterThan(30);
  });

  it('no build step names a path the docs-only predicate accepts', () => {
    const hits = chain.flatMap(rel => docsPathsNamed(rel)
      .filter(p => !(DOCS_NAMED_NOT_READ[rel] || []).includes(p))
      .map(p => `${rel}: ${p}`));
    expect(hits).toEqual([]);
  });

  it('the allowed names are still only named, never opened by the build', () => {
    for (const [rel, paths] of Object.entries(DOCS_NAMED_NOT_READ)) {
      const src = stripComments(read(rel));
      expect(src).not.toMatch(/READS\[/);
      for (const p of paths) expect(src).toContain(p);
    }
  });

  it('Tailwind scans src/ only, never docs/ or the root', () => {
    const tw = read('tailwind.config.js');
    const content = tw.match(/content:\s*\[([^\]]*)\]/)[1];
    expect(content).not.toMatch(/docs|\*\*\/\*\.md|'\.\/\*/);
  });
});
