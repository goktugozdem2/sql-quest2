// The company-set wall's copy (the Pro modal for `company_set` / the Hard
// company ask, and the "Free set complete" banner) must not say a set is
// "ranked the way {Company} asks it". No source says how any company orders
// its questions, and the Stripe set is our practice screen, not Stripe's
// format (CLAUDE.md: no claim about a company's interview without a dated
// source). A2 found the line live on 2026-12-04 after the Stripe flip.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(join(root, 'src/app.jsx'), 'utf8');

describe('company-set copy claims no company ordering', () => {
  it('app.jsx never says a set is ranked or ordered the way a company asks', () => {
    expect(app).not.toMatch(/(ranked|ordered|sorted) the way [^`'"]{0,60}asks/i);
  });
});
