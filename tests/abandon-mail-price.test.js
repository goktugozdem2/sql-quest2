// The abandon mails quote the price the person was shown, and their button
// opens the plans (2026-12-24).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { PRICE_TABLE } from '../src/utils/regional-price.js';
import { MAIL_PRICE_TABLE, mailPriceLine } from '../supabase/functions/_shared/price-line.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'supabase/functions/checkout-abandon/index.ts'), 'utf8');
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');

describe('the price in the abandon mail', () => {
  it('is the same table the Pro modal prices from', () => {
    expect(MAIL_PRICE_TABLE).toEqual(PRICE_TABLE);
  });

  it('follows the region the modal showed; anything unknown is the default', () => {
    expect(mailPriceLine('IN')).toBe('$9/mo or $39/yr');
    for (const r of ['default', null, undefined, '', 'XX', 'constructor', 7]) {
      expect(mailPriceLine(r)).toBe('$29/mo or $99/yr');
    }
  });

  it('the modal stamps priceRegion, and the mail reads that same field', () => {
    expect(app).toMatch(/trackActivationEvent\('pro_modal_shown', \{[\s\S]{0,2500}?priceRegion/);
    expect(src).toContain("typeof md.priceRegion === 'string'");
    expect(src).toContain('${mailPriceLine(show.region)}');
  });

  it('no mail in this function writes a dollar price by hand', () => {
    const code = src.replace(/^\s*\/\/.*$/gm, '');
    expect(code.match(/\$\d+/g) || []).toEqual([]);
  });
});

describe('the button of the checkout-abandon mail', () => {
  it('opens the plans when there is no live Stripe link', () => {
    expect(src).toContain("const PLANS_PATH = '/app/?src=checkout_abandon&pro=1'");
    expect(src.match(/rec\.use && rec\.url \? rec\.url : utm\(PLANS_PATH, 'checkout_abandon'\)/g)).toHaveLength(2);
    expect(app).toMatch(/get\('pro'\) === '1'/);
  });

  it('never links the app as /app.html (a redirect)', () => {
    expect(src).not.toContain("'/app.html'");
  });
});
