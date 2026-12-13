// committedFlag (scripts/committed-archetypes.mjs) is how every page
// generator learns whether a signed member's flag is on: Node has no
// window.FF, so it reads src/data/feature-flags.js as text. Until 2026-12-04
// it matched only `name: true,` — the last key of a block (no comma), a
// reformatted `name : true` or a quoted key read as OFF, and the pages would
// have been built dark while the app ran the member live.
//
// Two checks: the edge cases by hand, and the whole committed file against
// its own evaluated value — every features flag, whatever it is today.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { committedFlag } from '../scripts/committed-archetypes.mjs';

const FLAGS_SRC = readFileSync(fileURLToPath(new URL('../src/data/feature-flags.js', import.meta.url)), 'utf8');

describe('committedFlag', () => {
  const N = 'stripeInterviewSet';

  it('reads a true value with or without the trailing comma, any spacing, quoted or not', () => {
    for (const src of [
      `\n    ${N}: true,\n`,
      `\n    ${N}: true\n  },\n`,                 // the last key of a block
      `\n  ${N}:true,`,
      `\n  ${N}  :  true ,`,
      `\n\t${N}:\ttrue`,
      `\n  '${N}': true,`,
      `\n  "${N}": true`,
      `\n    ${N}: true, // flipped 2026-12-04`,
      `${N}: true`,                               // first line of the text
    ]) expect(committedFlag(N, src), JSON.stringify(src)).toBe(true);
  });

  it('never reads false, a comment, another flag or a longer word as on', () => {
    for (const src of [
      `\n    ${N}: false,\n`,
      `\n    ${N}: false\n  },`,
      `\n    // ${N}: true,`,                      // a comment that names it
      `\n    /* ${N}: true */`,
      `\n    x${N}: true,`,                        // a longer flag ending in the name
      `\n    ${N}Holdout: true,`,                  // a longer flag starting with it
      `\n    ${N}: trueish,`,
      `\n    ${N}: !true,`,
      `\n    '${N}": true,`,                       // mismatched quotes
      `\n    other: true, ${N}: false,`,
      '',
    ]) expect(committedFlag(N, src), JSON.stringify(src)).toBe(false);
  });

  it('agrees with the evaluated feature-flags.js for every features flag', () => {
    const sb = { window: { location: { search: '' } }, URLSearchParams: globalThis.URLSearchParams, console: { log() {}, warn() {} } };
    vm.createContext(sb);
    vm.runInContext(FLAGS_SRC, sb);
    const features = sb.window.FEATURE_FLAGS.features;
    const names = Object.keys(features);
    expect(names.length).toBeGreaterThan(20);
    for (const name of names) {
      // A flag whose name is a prefix-free key in the block; the committed
      // file is the default source.
      expect(committedFlag(name), name).toBe(features[name] === true);
    }
  });
});
