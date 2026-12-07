// SQL Quest — the questions a company's plan leads with (2026-11-29)
//
// WHAT THIS FILE IS
//
// A per-company list of challenge ids that go FIRST in that company's plan:
// the Coach's interview-prep plan (`planToDate` in src/utils/interview-prep.js,
// via `planLeadIds` — the card on the Interview tab and the Coach), and the
// personal roadmap (`buildRoadmap` in src/utils/personal-roadmap.js — first
// inside each difficulty, the ramp stays; tournament arms B and D build with
// it), and the Learning Path's "Your <Company> plan" card (`buildPracticePlan`
// in src/utils/practice-plan.js — its Today list opens on the unsolved
// leads, Easy before Medium; a locked Hard lead is never planned there, the
// card is free-only). Inside the list the order is the curriculum
// comparator's, never this array's.
//
// NOT read by the Practice company banner (`companyBannerNext`): its first
// pick is bound to the company page's hero button ("Solve Stripe question 1
// now: …", tests/company-hero-cta.test.js), so moving it is a public-page
// change and a separate decision.
//
// WHY (BACKLOG FB-2026-11-29-1, part a)
//
// A trial user preparing for a Stripe interview asked for more payments /
// merchants / fraud / disputes questions. Six already existed — the Stripe
// subset of the card ledger (finans_fraud), chosen 2026-09-07 against the
// Stripe page's own topics (see the STRIPE block in challenge-companies.js) —
// but Stripe's tagged set is 36 questions, 30 of them generic ecommerce
// revenue patterns, and the curriculum comparator sorted the card six to
// day 6 of a ten-day plan (280 on day 6, 298 never inside the window).
//
// THE RULES
//
// 1. A lead id must be TAGGED for that company in challenge-companies.js.
//    `planLeadIds` intersects with the target's own set, so an untagged id
//    here is ignored at runtime, and tests/company-plan-leads.test.js fails
//    the build on it.
// 2. This changes ORDER only. It never adds a question to a set, never
//    touches the free quota, and never walls anything: Stripe is a TAGGED
//    target (no authored set), so the company-set gate does not apply to it,
//    and nothing here makes it apply.
// 3. A company with no entry is unchanged, byte for byte. A test pins a
//    non-lead company's plan.
//
// Keys are the company name exactly as challenge-companies.js spells it;
// lookup is case-insensitive.

export const COMPANY_PLAN_LEADS = Object.freeze({
  // 280 dispute rate per merchant · 286 merchant risk tier before the join ·
  // 292 merchant volume league table · 293 share of its own vertical ·
  // 294 cumulative processed volume · 298 disputed value by tier × category
  Stripe: Object.freeze([280, 286, 292, 293, 294, 298]),
});
