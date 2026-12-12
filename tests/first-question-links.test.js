// Lever 3 (C8 traffic read 2026-12-02, docs/reads/c8-traffic-2026-12-02.md):
// two Google-gaining pages had no link to a named first question — the
// explainer had one generic app link two screens down, the Turkish page only
// generic `?lang=tr` links. Each now names one question, links straight to
// it with its own door (`src=<page>`), and tracks the click as
// `cta_first_question` (the company pages' event, split by `page`).
//
// The guard: the link exists on the source page AND on the built copy, it
// carries `challenge=` and `src=`, it names the question the bank holds under
// that id (Turkish title on the Turkish page), the question is Easy, and it
// sits where a reader meets it — under the explanation, inside the hero.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { URLSearchParams } from 'node:url';
import { loadQuestionBank } from '../scripts/question-slugs.mjs';
import { renderTool, firstQuestionFor } from '../scripts/build-sql-tools.mjs';
import { withoutNofollow } from '../scripts/app-links-nofollow.mjs'; // built pages carry rel="nofollow" on app links

const ROOT = path.resolve(import.meta.dirname, '..');
const bank = new Map(loadQuestionBank().bank.map(c => [c.id, c]));

const LINK_RE = /<a href="(\/app\/\?[^"]*)" data-track="cta_first_question"[^>]*>([^<]+)<\/a> \(([A-Za-z]+)\)/;
const param = (href, k) => new URLSearchParams(href.split('?')[1].replace(/&amp;/g, '&')).get(k);

// The beginner ladder's first question, read from the app so the Turkish
// page cannot drift from where a brand-new person starts in the app.
function brandNewStart() {
  const src = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');
  const block = src.slice(src.indexOf('const FIRST_RUN_LEVELS = ['));
  const m = block.match(/id: 'brand-new',[\s\S]*?challengeIds: \[(\d+)/);
  return Number(m[1]);
}

const PAGES = [
  { slug: 'sql-query-explainer', titleKey: 'title' },
  { slug: 'turkce-sql-ogren', titleKey: 'title_tr', lang: 'tr' },
];

describe('first-question links on the two pages C8 named (2026-12-02)', () => {
  for (const { slug, titleKey, lang } of PAGES) {
    const files = [path.join(ROOT, 'src', `${slug}.html`), path.join(ROOT, 'public', slug, 'index.html')];
    for (const file of files) {
      const rel = path.relative(ROOT, file);
      it(`${rel} links to a named Easy question with challenge= and src=${slug}`, () => {
        if (!fs.existsSync(file)) throw new Error(`${rel} missing — run npm run build`);
        const html = withoutNofollow(fs.readFileSync(file, 'utf8'));
        const m = html.match(LINK_RE);
        expect(m, `${rel}: no cta_first_question link`).not.toBeNull();
        const [, href, text, difficulty] = m;
        expect(href.startsWith('/app/?'), href).toBe(true);
        const id = Number(param(href, 'challenge'));
        expect(param(href, 'src')).toBe(slug);
        if (lang) expect(param(href, 'lang')).toBe(lang);
        const c = bank.get(id);
        expect(c, `challenge ${id} not in the bank`).toBeTruthy();
        expect(text).toBe(c[titleKey]);
        expect(difficulty).toBe(c.difficulty);
        expect(c.difficulty).toBe('Easy');
      });
    }
  }

  it('the explainer names it right under the explanation, before the rules', () => {
    const html = renderTool('sql-query-explainer');
    const out = html.indexOf('id="out"');
    const link = html.indexOf('data-track="cta_first_question"');
    const rules = html.indexOf('What it explains');
    expect(out).toBeGreaterThan(0);
    expect(link).toBeGreaterThan(out);
    expect(link).toBeLessThan(rules);
    expect(firstQuestionFor('sql-query-explainer').id).toBe(168);
  });

  it('only the explainer carries it (the checker and optimizer are unchanged)', () => {
    expect(renderTool('sql-query-checker')).not.toContain('cta_first_question');
    expect(renderTool('sql-query-optimizer')).not.toContain('cta_first_question');
  });

  it('the Turkish page names it inside the hero, at the start of the beginner ladder', () => {
    const html = fs.readFileSync(path.join(ROOT, 'src/turkce-sql-ogren.html'), 'utf8');
    const hero = html.slice(html.indexOf('<section class="hero"'), html.indexOf('</section>', html.indexOf('<section class="hero"')));
    const m = hero.match(LINK_RE);
    expect(m, 'no first-question link in the hero').not.toBeNull();
    expect(Number(param(m[1], 'challenge'))).toBe(brandNewStart());
  });
});
