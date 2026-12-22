// Emoji in data → one line icon (2026-12-18, design pass A2b; DESIGN.md
// "Icons, not emoji"). Pass A2 cleared emoji from JSX text and i18n; what was
// left were emoji held as VALUES (levels, badges, archetypes, sectors, goals,
// milestone icons, nav labels) and emoji inside data sentences (lesson
// headings, hints). Now:
//   - every value that can hold an emoji is drawn through <Glyph>, which maps
//     each emoji to a Lucide icon and never prints the emoji itself;
//   - no data or util string carries an emoji inside a sentence;
//   - every emoji the code holds has a mapping, and every mapped icon is on
//     the shim's list (a name not listed draws nothing).
// Not interface, left on purpose: the share-card canvas text and the social
// share messages (they leave the app), and comments.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from '@babel/parser';
import { EMOJI_ICON, splitGlyphs, stripEmoji, Glyph, emojiBase } from '../src/components/Icon.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const ls = d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`);
const TYPO = '✓✕✗✔✖★☆↔↗↘↙↖←→↑↓↺↻✎⇄⬆⬇▶◀▼▲';
const SEQ = /\p{Extended_Pictographic}️?(?:[\u{1F3FB}-\u{1F3FF}])?(?:‍\p{Extended_Pictographic}️?)*/gu;
const emojiOf = s => [...String(s).matchAll(SEQ)].map(m => emojiBase(m[0])).filter(b => b.codePointAt(0) > 0x2100 && !TYPO.includes(b));
const SKIP = new Set(['loc', 'start', 'end', 'extra', 'leadingComments', 'trailingComments', 'innerComments']);
const kids = n => Object.keys(n).filter(k => !SKIP.has(k)).flatMap(k => (Array.isArray(n[k]) ? n[k] : [n[k]])).filter(c => c && typeof c.type === 'string');
const astOf = f => parse(read(f), { sourceType: 'module', plugins: ['jsx'] });
const strValue = n => (n.type === 'StringLiteral' ? n.value : n.type === 'TemplateElement' ? n.value.cooked || '' : null);

// A tiny React stand-in: Glyph only calls createElement and Fragment.
const FRAG = Symbol('frag');
beforeAll(() => {
  globalThis.window = globalThis.window || {};
  window.React = { Fragment: FRAG, createElement: (type, props, ...children) => ({ type, props: props || {}, children }) };
});
const texts = node => (node == null || node === false ? [] : typeof node === 'string' ? [node]
  : Array.isArray(node) ? node.flatMap(texts) : node.children ? node.children.flatMap(texts) : []);
const icons = node => (node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(icons)
  : [...(node.props && node.props.name ? [node.props.name] : []), ...(node.children || []).flatMap(icons)]);

describe('Glyph: an emoji becomes its icon, never text', () => {
  it('maps each emoji in a value and keeps the words', () => {
    const out = Glyph({ value: '🏆 Gold 🔥' });
    expect(icons(out)).toEqual(['Trophy', 'Flame']);
    expect(texts(out).join('')).toBe(' Gold ');
  });
  it('draws a joined emoji (🏃‍♂️, 👨‍💼) as its first part, and an unmapped one as nothing', () => {
    expect(icons(Glyph({ value: '🏃‍♂️' }))).toEqual(['Footprints']);
    expect(icons(Glyph({ value: '👨‍💼' }))).toEqual(['User']);
    const unmapped = Glyph({ value: '🦕 dino' });
    expect(texts(unmapped).join('')).toBe(' dino');
    expect(icons(unmapped)).toEqual([]);
  });
  it('leaves typography alone and passes plain text and elements through', () => {
    expect(Glyph({ value: 'Try Medium ⬆ → ✓' })).toBe('Try Medium ⬆ → ✓');
    const el = { type: 'span', props: {}, children: [] };
    expect(Glyph({ value: el })).toBe(el);
    expect(Glyph({ value: '' })).toBe(null);
  });
  it('stripEmoji gives the words alone (attributes, <option>)', () => {
    expect(stripEmoji('🎯  Goal 🟢')).toBe('Goal');
    expect(splitGlyphs('⭐⭐').map(p => p.icon)).toEqual(['Star', 'Star']);
  });
});

describe('every emoji the code holds has an icon on the shim list', () => {
  const files = ['src/app.jsx', 'src/components/SkillRadar.jsx', 'src/components/PublicProfile.jsx', ...ls('src/data'), ...ls('src/utils')];
  const held = new Set();
  for (const f of files) {
    const walk = n => { const v = strValue(n); if (v) emojiOf(v).forEach(e => held.add(e)); kids(n).forEach(walk); };
    walk(astOf(f).program);
  }
  it('mapped', () => {
    expect(held.size).toBeGreaterThan(40);
    expect([...held].filter(e => !EMOJI_ICON[e])).toEqual([]);
  });
  it('the shim draws every mapped name', () => {
    const shim = read('src/app.html').match(/var names = \[([^\]]*)\]/)[1].split(',').map(x => x.trim().replace(/'/g, ''));
    expect([...new Set(Object.values(EMOJI_ICON))].filter(n => !shim.includes(n))).toEqual([]);
  });
});

describe('nothing prints an emoji value as text', () => {
  const STRINGY = new Set(['ConditionalExpression', 'LogicalExpression', 'BinaryExpression', 'TemplateLiteral', 'StringLiteral', 'MemberExpression', 'Identifier']);
  const emoLeaf = n => {
    const v = strValue(n);
    if (v != null) return emojiOf(v).length > 0;
    if (/JSX|Function/.test(n.type) || n.type === 'CallExpression') return false;
    return kids(n).some(emoLeaf);
  };
  const iconValue = e => (e.type === 'MemberExpression' && !e.computed && /^(emoji|icon|archetype_emoji)$/.test(e.property.name))
    || (e.type === 'Identifier' && /^(lvlIcon|levelIcon|emoji|icon|sectorEmoji)$/.test(e.name));
  for (const f of ['src/app.jsx', 'src/components/PublicProfile.jsx']) {
    it(`${f}: every emoji-bearing JSX child goes through <Glyph>`, () => {
      const found = [];
      const walk = (n, parent) => {
        if (n.type === 'JSXExpressionContainer' && parent && /JSXElement|JSXFragment/.test(parent.type)) {
          const e = n.expression;
          if (STRINGY.has(e.type) && (emoLeaf(e) || iconValue(e))) found.push(n.loc.start.line);
        }
        if (n.type === 'JSXAttribute' && n.value && n.value.type === 'StringLiteral' && emojiOf(n.value.value).length) found.push(n.loc.start.line);
        kids(n).forEach(c => walk(c, n));
      };
      walk(astOf(f).program, null);
      expect(found).toEqual([]);
    });
  }
  it('the nav labels and the star rating draw through <Glyph>', () => {
    const app = read('src/app.jsx');
    expect(app.match(/<Glyph value=\{t\.label\} \/>/g)?.length).toBe(3);
    expect(app).toContain("<Glyph value={'⭐'.repeat(stars)} />");
    expect(app).toContain('<Glyph value={milestonePopup.emoji} />');
  });
});

describe('no emoji inside a sentence in data or utils', () => {
  for (const f of [...ls('src/data'), ...ls('src/utils')]) {
    it(f, () => {
      const found = [];
      const walk = n => {
        const v = strValue(n);
        if (v && emojiOf(v).length) {
          const rest = v.replace(SEQ, m => (emojiOf(m).length ? '' : m)).trim();
          if (rest.length) found.push(`${n.loc.start.line} ${v.trim().slice(0, 40)}`);
        }
        kids(n).forEach(walk);
      };
      walk(astOf(f).program);
      expect(found).toEqual([]);
    });
  }
});
