// Marketing pages that scrolled sideways on a phone (A4 UI/UX audit,
// 2026-11-22, U1/U2 — the only critical findings outside the app).
// - Blog posts: a data table wider than the screen widened the page, and
//   the fixed nav's "Practice Free →" went with it (fraud analytics +37 px,
//   Capital One CodeSignal +76 px at 375).
// - /amazon-sql-interview/: the format table's `.tbl` wrapper had no CSS,
//   and the nav CTA ran 14 px past 375.
// - /sql-quiz/: the nav kept its text links on a phone; "Start Free →" sat
//   at x 324–401.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const SRC = new URL('../src/', import.meta.url);
const read = (rel) => fs.readFileSync(new URL(rel, SRC), 'utf8');
const css = (html) => [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\s+/g, '');

// Issue #461 (2026-12-10, critical U1 on the iPad Mini row): the rule above
// lived only under @media(max-width:600px), so between 601 px and the
// column's 692 px a wide table widened the page again —
// /blog/payments-sql-interview-questions/ ran 819 px in a 768 px viewport,
// and its corridor table (781 px) spilled out of the column on desktop too.
// Now every table sits in a .tbl-scroll box at any width; the table keeps
// width:100% inside it, so narrow tables still fill the column.
function unwrappedTables(html) {
  const out = [];
  const stack = [];
  const re = /<div\b([^>]*)>|<\/div>|<table\b[^>]*>/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<div')) stack.push(/class="[^"]*\btbl-scroll\b/.test(m[1] || ''));
    else if (m[0] === '</div>') stack.pop();
    else if (!stack.some(Boolean)) out.push(html.slice(m.index, m.index + 120).replace(/\s+/g, ' '));
  }
  return out;
}

describe('a blog post table scrolls inside itself at every width', () => {
  const posts = fs.readdirSync(new URL('blog/', SRC)).filter(f => f.endsWith('.html'));
  const withTables = posts.filter(f => read(path.join('blog', f)).includes('<table'));
  it('there are posts with tables to check', () => expect(withTables.length).toBeGreaterThan(5));
  for (const f of withTables) {
    it(f, () => {
      const html = read(path.join('blog', f));
      const c = css(html).replace(/\/\*[\s\S]*?\*\//g, "");
      // The scroller is unconditional: not inside a max-width media query.
      expect(c).toMatch(/(^|\})\.tbl-scroll\{overflow-x:auto/);
      expect(c).not.toMatch(/@media\([^)]*\)\{[^{}]*\.tbl-scroll\{overflow-x:auto/);
      expect(unwrappedTables(html)).toEqual([]);
    });
  }
});

describe('/amazon-sql-interview/ fits 375 px', () => {
  const c = css(read('amazon-sql-interview.html'));
  it('the format table scrolls inside .tbl', () => expect(c).toContain('.tbl{overflow-x:auto'));
  it('the nav CTA tightens on a phone', () => expect(c).toMatch(/@media\(max-width:480px\)\{\.ni\{padding:12px16px\}\.nl\.btn\.bp\{padding:10px16px!important\}\}/));
});

describe('/sql-quiz/ drops the nav text links on a phone', () => {
  it('keeps the CTA, hides the rest', () => {
    expect(css(read('sql-quiz.html'))).toMatch(/@media\(max-width:600px\)\{\.nla:not\(\.btn\)\{display:none\}/);
  });
});
