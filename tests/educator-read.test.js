// The per-teacher read (scripts/educator-read.sql, 2026-12-17). The repo is
// public and the script runs linked against production, so the guards here
// are on the text: the rule the verdict applies must be the one written in
// docs/agent/metrics.md before any data, the teacher's own account must
// never count as a student, and money must come from the webhook only.
// The SQL itself was run against a fixture (teacher + guest + payer +
// an uninvited src) in a read-only query on 2026-12-17.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const sql = fs.readFileSync(path.join(ROOT, 'scripts/educator-read.sql'), 'utf8');
const metrics = fs.readFileSync(path.join(ROOT, 'docs/agent/metrics.md'), 'utf8');
const code = sql.split('\n').filter(l => !/^\s*--/.test(l)).join('\n');

const section = metrics.slice(metrics.indexOf('## `educator_invite_funnel`'));
const rule = section.slice(section.indexOf('**Per-teacher verdict'), section.indexOf('**Funnel, for the'));

describe('scripts/educator-read.sql — one row per teacher', () => {
  it('starts from educator_invites, so a teacher who sent nobody still has a row', () => {
    expect(code).toMatch(/from public\.educator_invites/);
    expect(code).toMatch(/select src from teacher\s+union\s+select src from per_src/);
  });

  it("never counts the teacher's own account as a student", () => {
    expect(code).toMatch(/where t\.claimed_by is distinct from d\.username/);
    expect(code).toMatch(/from student s/);
  });

  it('reads money from stripe_webhook rows only', () => {
    const paid = code.slice(code.indexOf('paid as ('), code.indexOf('per_src as ('));
    expect(paid).toMatch(/where reason = 'stripe_webhook'/);
    expect(paid).toMatch(/amount_cents/);
  });

  it('applies the verdict rule written in metrics.md, with the same thresholds', () => {
    expect(rule, 'metrics.md carries the rule').toMatch(/\*\*invest\*\* at 1\+ paid/);
    const days = Number(rule.match(/(\d+)\+ days since the invite/)[1]);
    const people = Number(rule.match(/under (\d+) people/)[1]);
    expect(code).toMatch(/coalesce\(x\.paid, 0\) >= 1 then 'invest'/);
    expect(code).toMatch(new RegExp(`::date >= ${days}\\s+and coalesce\\(x\\.people, 0\\) < ${people} then 'low_touch'`));
    expect(code).toMatch(/else 'reading'/);
  });

  it('holds no email address and no teacher name (the repo is public)', () => {
    expect(sql).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    expect(code).not.toMatch(/'edu_[a-z]+'/);
  });
});
