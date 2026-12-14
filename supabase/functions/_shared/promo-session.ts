// A checkout session that carries a discount code (2026-12-13).
//
// Founder's decision after the 12-13 office hours: people who reached Stripe
// and left get a personal note with a code for the annual plan. Two rules the
// function needs for that to be safe:
//
//   1. A discounted session has no free trial. The 7-day trial is the leak
//      the same session found (15 trials, 8 people cancelled, 13 / 48 / 97
//      solves inside the week); a half-price year on top of a free week is
//      two offers at once, and the note promises one.
//   2. A code never costs a person their checkout. A coupon limited to the
//      annual product makes Stripe refuse a MONTHLY session that carries it;
//      the function then opens the same session without the discount (the
//      promo field stays open on Stripe's page) instead of answering 502.
//
// Pure, import-free: run by tests/promo-session.test.js under vitest.

/** Does a resolved promotion code remove the trial from this session? */
export function promoDropsTrial(
  { trial, promotionCode }: { trial: boolean; promotionCode: string | null | undefined },
): boolean {
  return trial === true && typeof promotionCode === "string" && promotionCode.length > 0;
}

/**
 * The same session without its discount: `discounts` gone,
 * `allow_promotion_codes` on (Stripe refuses the two together), and the
 * expiry-recovery copy allowed to take a code again. Never mutates its input.
 */
export function withoutDiscount(params: Record<string, unknown>): Record<string, unknown> {
  const { discounts: _dropped, ...rest } = params;
  const next: Record<string, unknown> = { ...rest, allow_promotion_codes: true };
  const after = (params.after_expiration || {}) as { recovery?: Record<string, unknown> };
  if (after.recovery) {
    next.after_expiration = { ...after, recovery: { ...after.recovery, allow_promotion_codes: true } };
  }
  return next;
}
