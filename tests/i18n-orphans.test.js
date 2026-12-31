// Every translation key ships in app.js to every visitor. A key nothing
// reads is weight with no reader (2026-12-24: over 50 were left behind by
// screens that had been removed). This fails on a new one.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from '@babel/parser';

const ROOT = path.resolve(import.meta.dirname, '..');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
  .flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

// Sections whose keys are built from an id (`${id}_name`, `lesson_${id}`, …).
const COMPUTED = ['archetypes', 'lessons', 'intake', 'goalGate'];
// Known and kept: another test names them.
const KNOWN = ['coach.radarEmpty', 'profile.btnProgressCard', 'profile.statAiLessons'];

// Parsed, not matched line by line: many lines hold two or three keys.
function orphanKeys(i18nSrc, readers) {
  const words = new Set(readers.match(/[A-Za-z_$][\w$]*/g));
  const decl = parse(i18nSrc, { sourceType: 'module' }).program.body
    .flatMap(n => (n.type === 'VariableDeclaration' ? n.declarations : []))
    .find(d => d.id.name === 'TRANSLATIONS');
  const nameOf = (p) => p.key.name ?? p.key.value;
  const out = new Set();
  let seen = 0;
  for (const lang of decl.init.properties) {
    for (const section of lang.value.properties) {
      if (section.value.type !== 'ObjectExpression' || COMPUTED.includes(nameOf(section))) continue;
      for (const p of section.value.properties) {
        const name = nameOf(p);
        seen++;
        // `fooOne` is read by t() itself, as the singular of `foo`.
        if (words.has(name) || (name.endsWith('One') && words.has(name.slice(0, -3)))) continue;
        out.add(`${nameOf(section)}.${name}`);
      }
    }
  }
  return { orphans: [...out].sort(), seen };
}

describe('i18n: no translation without a reader', () => {
  it('every key is named somewhere in src/ or scripts/', () => {
    const i18nPath = path.join(ROOT, 'src/utils/i18n.js');
    const readers = [...walk(path.join(ROOT, 'src')), ...walk(path.join(ROOT, 'scripts'))]
      .filter(f => /\.(jsx?|mjs)$/.test(f) && f !== i18nPath)
      .map(f => fs.readFileSync(f, 'utf8')).join('\n');
    const { orphans, seen } = orphanKeys(fs.readFileSync(i18nPath, 'utf8'), readers);
    expect(seen).toBeGreaterThan(1500); // the parse reached the table
    expect(orphans).toEqual(KNOWN);
  });
});
