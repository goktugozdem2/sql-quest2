// scripts/ci/build-output-clean.sh: CI's "Build output is committed" step.
// It runs after `npm run build` and fails when the build changed committed
// output (main's bundles lagged source 12-13 → 12-16, #740). Each case runs the
// real script in a throwaway git repo.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';

const SCRIPT = path.resolve(import.meta.dirname, '..', 'scripts/ci/build-output-clean.sh');
let dir;

const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'pipe' });
const write = (rel, text) => {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), text);
};
const guard = () => spawnSync('bash', [SCRIPT], { cwd: dir, encoding: 'utf8' });

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'build-output-'));
  git('init', '-q');
  git('config', 'user.email', 'ci@example.com');
  git('config', 'user.name', 'ci');
  write('public/app.js', 'old');
  write('public/weekly/index.html', 'week 50');
  write('src/data/sitemap-lastmod.json', '{}');
  write('src/app.jsx', 'source');
  git('add', '.');
  git('commit', '-q', '-m', 'init');
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

describe('build-output-clean.sh', () => {
  it('passes when the build left the output as committed', () => {
    const r = guard();
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('Build output matches the commit.');
  });

  it('fails when the build changed a committed bundle, and names the file', () => {
    write('public/app.js', 'rebuilt');
    const r = guard();
    expect(r.status).toBe(1);
    expect(r.stdout).toContain('Build output is stale');
    expect(r.stdout).toContain('public/app.js');
  });

  it('fails on a new page the build wrote but nobody committed', () => {
    write('public/questions/new-one/index.html', 'new');
    const r = guard();
    expect(r.status).toBe(1);
    expect(r.stdout).toContain('public/questions/new-one/index.html');
  });

  it('fails when the lastmod manifest moved', () => {
    write('src/data/sitemap-lastmod.json', '{"x":1}');
    expect(guard().status).toBe(1);
  });

  it('ignores public/weekly/ (rendered per ISO week by the deploy build) and source files', () => {
    write('public/weekly/index.html', 'week 51');
    write('public/weekly/extra.html', 'new');
    write('src/app.jsx', 'edited');
    expect(guard().status).toBe(0);
  });
});
