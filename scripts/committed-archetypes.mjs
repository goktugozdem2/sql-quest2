// The interview-prep registry as the COMMITTED feature flags decide it
// (2026-12-04, the Stripe membership). In the browser a flagged member is
// live when window.FF says so (src/data/interview-archetypes.js,
// `INTERVIEW_ARCHETYPES`); in Node there is no window, so every page
// generator that says something about a signed set reads the committed
// value of the flag from src/data/feature-flags.js instead. A flag flip is
// then a one-line change plus `npm run build`, and the page and the app agree.
import fs from 'node:fs';
import path from 'node:path';
import { liveArchetypes } from '../src/data/interview-archetypes.js';

const FLAGS = fs.readFileSync(path.join(path.resolve(import.meta.dirname, '..'), 'src/data/feature-flags.js'), 'utf8');

/** true when `name: true,` is the committed value in feature-flags.js. */
export function committedFlag(name, src = FLAGS) {
  return new RegExp(`\\n\\s*${name}:\\s*true,`).test(src);
}

export const COMMITTED_ARCHETYPES = liveArchetypes(name => committedFlag(name));
