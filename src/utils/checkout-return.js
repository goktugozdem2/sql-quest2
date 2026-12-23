// Back from Stripe without paying (2026-12-24, flag `checkoutReturnCard`).
//
// A plan click leaves a breadcrumb (`sqlquest_checkout_pending`). When the
// person comes back unpaid, the app wrote `pro_checkout_returned` and showed
// them nothing: the plans were gone and nobody asked why. This card gives the
// two things that moment needs: one button back to the same plan's checkout,
// and one tap to say what stopped them.
//
// Rules:
//   - only a return within the hour (a later one is the abandon mail's job);
//   - never for a Pro account, never on ?payment=success (the webhook may
//     still be on its way), never in a timed mock, never over the Pro modal;
//   - the reasons are asked once per browser; the button stays;
//   - it names no price and promises nothing about the charge.
//
// Pure: no React, no storage. app.jsx renders CheckoutReturnCard.

export const CHECKOUT_RETURN_FLAG = 'checkoutReturnCard';
export const CHECKOUT_RETURN_KIND = 'checkout_return';
// Answered once: the reasons are never asked again in this browser.
export const CHECKOUT_RETURN_DONE_KEY = 'sqlquest_checkout_return_reason_at';
export const CHECKOUT_RETURN_PLANS = Object.freeze(['monthly', 'annual']);
const TEXT_MAX = 300;

// Ids are the data; labels are i18n keys under `checkoutReturn`.
export const CHECKOUT_RETURN_REASONS = Object.freeze([
  { id: 'too_expensive', label: 'tooExpensive', theme: 'price' },
  { id: 'card_problem', label: 'cardProblem', theme: 'bug' },
  { id: 'no_card_yet', label: 'noCardYet', theme: 'price' },
  { id: 'just_looking', label: 'justLooking', theme: 'other' },
  { id: 'other', label: 'other', theme: 'other', text: true },
]);

export const CHECKOUT_RETURN_I18N_KEYS = Object.freeze([
  'title', 'titleNotOpened', 'back', 'notNow', 'question', 'thanks', 'send', 'placeholder', 'error',
  ...CHECKOUT_RETURN_REASONS.map(r => r.label),
]);

/** The card for this return, or null. `outcome` / `stale` are the ones
 *  `pro_checkout_returned` carries. */
export function checkoutReturnCard({ flagOn, plan, outcome, stale, isPro, paymentSuccess, reasonDone } = {}) {
  if (flagOn !== true || isPro || paymentSuccess || stale) return null;
  if (!CHECKOUT_RETURN_PLANS.includes(plan)) return null;
  return {
    plan,
    outcome: outcome || null,
    // The browser never reached Stripe: "you left" would be untrue.
    titleKey: outcome === 'never_navigated' ? 'titleNotOpened' : 'title',
    // Nothing stopped them if our own page never opened.
    askReason: !reasonDone && outcome !== 'never_navigated',
  };
}

/** Whether a card already granted may be on screen right now. */
export function checkoutReturnVisible({ card, isPro, proModalOpen, inTimedMock } = {}) {
  return !!card && !isPro && !proModalOpen && !inTimedMock;
}

/** What goes to the `feedback` table, through the widget's own insert. */
export function buildCheckoutReturnFeedback({ card, answerId, text = '' } = {}) {
  const reason = CHECKOUT_RETURN_REASONS.find(r => r.id === answerId);
  if (!card || !reason) return null;
  const line = reason.text ? String(text || '').replace(/\s+/g, ' ').trim().slice(0, TEXT_MAX) : '';
  return {
    message: line ? `${reason.id}: ${line}` : reason.id,
    topic: CHECKOUT_RETURN_KIND,
    kind: CHECKOUT_RETURN_KIND,
    trigger: card.outcome,
    promptContext: { answer: reason.id, plan: card.plan, themeHint: reason.theme },
  };
}
