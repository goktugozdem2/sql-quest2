// Icons, not emoji (2026-12-16, design pass A2; DESIGN.md "Icons, not emoji").
//
// Pins:
//   - the lucide shim in src/app.html looks icons up by their PascalCase name
//     (lucide 1.x keys them so) — the kebab-only lookup drew an empty span for
//     every icon in the app until this pass;
//   - every <Icon name="…"> the app and its bundles use is on the shim's list
//     (a name not listed renders nothing);
//   - no emoji in JSX text, nor in any i18n string;
//   - what is left (an emoji that is the whole value of a string: data icons,
//     level badges, a few ternaries) can only go down from here.
// The rewrite itself walked the Babel AST, so a string never received JSX.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from '@babel/parser';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const EMO = /(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2B50}\u{23F0}-\u{23FF}\u{231A}\u{231B}])\u{FE0F}?/u;
const TYPO = new Set([...'✓✕✗✔✖★☆']);
const isEmoji = ch => EMO.test(ch) && !TYPO.has(ch);
const emojiIn = s => [...s].filter(isEmoji);
const shim = read('src/app.html');
const shimNames = shim.match(/var names = \[([^\]]*)\]/)[1].split(',').map(x => x.trim().replace(/'/g, ''));

function walk(node, fn) {
  if (!node || typeof node.type !== 'string') return;
  fn(node);
  for (const k of Object.keys(node)) {
    if (['loc', 'start', 'end', 'extra', 'leadingComments', 'trailingComments', 'innerComments'].includes(k)) continue;
    const v = node[k];
    if (Array.isArray(v)) v.forEach(c => c && typeof c.type === 'string' && walk(c, fn));
    else if (v && typeof v.type === 'string') walk(v, fn);
  }
}
const JSX_FILES = ['src/app.jsx', 'src/admin-panel/entry.jsx', 'src/components/PublicProfile.jsx'];
const astOf = f => parse(read(f), { sourceType: 'module', plugins: ['jsx'] });

describe('the lucide shim', () => {
  it('looks icons up by PascalCase name first', () => {
    expect(shim).toContain('window.lucide.icons[name] || window.lucide.icons[kebab]');
  });
  it('lists every icon the app asks for', () => {
    const asked = new Set(JSX_FILES.flatMap(f => [...read(f).matchAll(/<Icon name="([A-Za-z0-9]+)"/g)].map(m => m[1])));
    expect(asked.size).toBeGreaterThan(20);
    expect([...asked].filter(n => !shimNames.includes(n))).toEqual([]);
  });
});

describe('no emoji where people read the interface', () => {
  it('no emoji in JSX text', () => {
    const found = JSX_FILES.flatMap(f => {
      const out = [];
      walk(astOf(f).program, n => { if (n.type === 'JSXText' && emojiIn(n.value).length) out.push(`${f}:${n.loc.start.line} ${n.value.trim().slice(0, 40)}`); });
      return out;
    });
    expect(found).toEqual([]);
  });
  it('no emoji in any i18n string', () => {
    const ast = parse(read('src/utils/i18n.js'), { sourceType: 'module' });
    const found = [];
    walk(ast.program, n => {
      const v = n.type === 'StringLiteral' ? n.value : n.type === 'TemplateElement' ? n.value.cooked || '' : '';
      if (v && emojiIn(v).length) found.push(`${n.loc.start.line} ${v.slice(0, 40)}`);
    });
    expect(found).toEqual([]);
  });
  it('emoji inside a sentence in app.jsx strings: none', () => {
    const found = [];
    walk(astOf('src/app.jsx').program, n => {
      if (n.type !== 'StringLiteral' && n.type !== 'TemplateElement') return;
      const v = n.type === 'StringLiteral' ? n.value : n.value.cooked || '';
      if (!emojiIn(v).length || /data:image/.test(v)) return;
      const rest = [...v].filter(ch => !isEmoji(ch) && ch !== '️').join('').trim();
      if (rest.length) found.push(`${n.loc.start.line} ${v.slice(0, 50)}`);
    });
    // The printed certificate / share-card HTML templates are documents, not the interface.
    expect(found.filter(f => !/<|DOCTYPE|html/.test(f))).toEqual([]);
  });
  it('what is left (a whole-string emoji) only goes down', () => {
    let left = 0;
    walk(astOf('src/app.jsx').program, n => {
      const v = n.type === 'StringLiteral' ? n.value : n.type === 'TemplateElement' ? n.value.cooked || '' : '';
      if (v && emojiIn(v).length && !/data:image|<!DOCTYPE|<html/i.test(v)) left++;
    });
    expect(left).toBeLessThanOrEqual(131);
  });
});

// 2026-12-16: the first landing of this pass was reverted (#738). The smoke
// battery found a locked Hard row by the text "🔒 Pro"; the sweep changed the
// text and four steps failed on production.
describe('the smoke battery finds things by attribute, not by emoji', () => {
  const smoke = read('scripts/smoke-test.js');
  it('no emoji inside a selector or a comparison', () => {
    const lines = smoke.split('\n').filter(l => !/^\s*(\/\/|\*)/.test(l) && emojiIn(l).length);
    expect(lines).toEqual([]);
  });
  it('every attribute it keys on is in app.jsx', () => {
    const app = read('src/app.jsx');
    expect(smoke).toContain('[data-testid="pro-locked-badge"]');
    expect(app).toMatch(/data-testid="pro-locked-badge"[\s\S]{0,260}<Icon name="Lock" \/> \{i18n_t\('practice', 'proLockedBadge'\)\}/);
    expect(smoke).toContain('button[data-nav-tab]');
    expect(app).toContain('data-nav-tab={t.id}');
  });
});
