// The price a mail may quote (2026-12-24).
//
// The Pro modal prices by region (src/utils/regional-price.js) and stamps the
// region on `pro_modal_shown.priceRegion`. The modal-abandon note quoted the
// default price to everyone, so a person who had just been shown the India
// price read a different, higher one from the founder a day later.
//
// The edge functions cannot import from src/, so the table is repeated here;
// tests/abandon-mail-price.test.js fails when the two differ.
export const MAIL_PRICE_TABLE: Record<string, { monthly: number; annual: number }> = {
  default: { monthly: 29, annual: 99 },
  IN: { monthly: 9, annual: 39 },
};

/** "$29/mo or $99/yr" for the region the person was shown. No region on the
 *  row (or one we do not price) = the default region, which is what the modal
 *  itself falls back to. */
export function mailPriceLine(region: unknown): string {
  const known = typeof region === "string" && Object.hasOwn(MAIL_PRICE_TABLE, region);
  const p = MAIL_PRICE_TABLE[known ? region as string : "default"];
  return `$${p.monthly}/mo or $${p.annual}/yr`;
}
