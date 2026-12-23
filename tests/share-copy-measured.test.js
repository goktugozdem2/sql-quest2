// Copy stays, and the Hard-solve card is measured (2026-12-21). The design
// review said "remove the copy button, nobody uses it". The data said the
// opposite: on the share bar Copy was the most used option (10 clicks by 8
// people since 2026-09, against LinkedIn 9, Reddit 4, X 2), and the
// Hard-solve card's buttons wrote no event at all. The founder chose: keep
// every Copy, measure the card (shareKind 'hard_solve'), read in 30 days.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const app = fs.readFileSync(path.join(path.resolve(import.meta.dirname, '..'), 'src/app.jsx'), 'utf8');

describe('Copy stays on the share surfaces', () => {
  it('the milestone share bar keeps Copy', () => {
    expect(app).toContain("onClick={() => onShare('copy')}");
  });
  it('the share modal keeps Copy', () => {
    expect(app).toMatch(/shareToplatform\('copy', shareType, shareData\)/);
  });
});

describe('the Hard-solve share card writes share_clicked for each button', () => {
  for (const platform of ['linkedin', 'twitter', 'copy']) {
    it(platform, () => {
      const i = app.indexOf(`data-testid="hard-share-${platform}"`);
      expect(i, `hard-share-${platform} button missing`).toBeGreaterThan(-1);
      const handler = app.slice(i, app.indexOf('className=', i));
      expect(handler).toContain(`trackActivationEvent('share_clicked', { platform: '${platform}', shareKind: 'hard_solve'`);
    });
  }
});
