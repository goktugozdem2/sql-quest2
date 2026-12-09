// The Snowflake page's AI FAQ (C5, 2026-12-08). It states a first-party
// Snowflake fact, so it must carry the source's date, the dossier must hold
// that source, and it must never turn the rule into an SQL-round claim.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const page = fs.readFileSync(path.join(root, 'src/snowflake-sql-interview.html'), 'utf8');
const dossier = fs.readFileSync(path.join(root, 'docs/reads/companies/snowflake.md'), 'utf8');

const Q = 'Can I use AI in a Snowflake interview?';

function jsonLdAnswer() {
  const blocks = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const b of blocks) {
    const data = JSON.parse(b[1]);
    if (data['@type'] !== 'FAQPage') continue;
    const q = data.mainEntity.find(e => e.name === Q);
    if (q) return q.acceptedAnswer.text;
  }
  return null;
}

describe('Snowflake AI FAQ', () => {
  const answer = jsonLdAnswer();

  it('is in the FAQPage JSON-LD', () => {
    expect(answer).toBeTruthy();
  });

  it('cites the post by its publish and read dates', () => {
    expect(answer).toContain('published 20 Jan 2026');
    expect(answer).toContain('read 2 Dec 2026');
  });

  it('is backed by the dossier row for that post', () => {
    const row = dossier.split('\n').find(l => l.includes('ai-cheat-sheet-how-and-when-to-use-ai-in-your-snowflake-interview'));
    expect(row).toBeTruthy();
    expect(row).toContain('2026-01-20');
    expect(dossier).toMatch(/coding interviews run \*\*without any coding or AI assistant\*\*/);
  });

  it('does not claim the in-person coding interview includes SQL', () => {
    expect(answer).toContain('does not say whether a coding interview includes SQL');
    expect(answer).not.toMatch(/SQL (round|interview) (is|runs|is held) in person/i);
  });

  it('names the mock it points to as Pro', () => {
    expect(answer).toMatch(/Hard SQL Interview mock[^.]*Pro\./);
  });
});
