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

  it('keeps every check: lint, tests, build, validation, bundle budget, the Python A/B reader', () => {
    for (const [name, run] of [
      ['Lint', 'npm run lint'],
      ['Test', 'npm test -- --run'],
      ['Build', 'npm run build'],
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
    const gated = steps.filter(s => s.if).map(s => s.name);
    expect(gated).toEqual(['Lint', 'Build', 'Validate build artifacts', 'Bundle size budget', 'Setup Python', 'Install gbstats', 'Test the A/B reader']);
    for (const s of steps.filter(x => x.if)) expect(s.if, s.name).toBe(GATE);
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
