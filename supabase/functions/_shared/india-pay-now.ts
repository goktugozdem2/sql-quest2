// India pays now, with no 7-day trial — the server half (2026-11-30, dark
// until the founder's written go).
//
// create-checkout-session drops a trial for an India-priced session ONLY when
// the function secret INDIA_PAY_NOW is exactly the string "true". Unset (or
// any other value) keeps today's behaviour, so deploying the function alone
// never changes what an India-priced person is charged or when; the flip PR
// sets the client flag `indiaPayNow` and this secret together. A1 REVISE on
// #499 (docs/agent/fleet/decisions.md, 2026-12-01): the deploy and the flip
// are separate decisions.
//
// Pure, import-free: run by tests/india-pay-now.test.js under vitest.

export const PAY_NOW_REGIONS: readonly string[] = Object.freeze(["IN"]);

/** Is the server half switched on? Only the exact string "true" is. */
export function indiaPayNowOn(envValue: string | null | undefined): boolean {
  return envValue === "true";
}

/**
 * Does this session lose its trial? Only when a trial was asked for, the
 * secret is on, and the session is India-priced (asked for or applied).
 */
export function dropsIndiaTrial(
  { trial, envValue, regionAsked, chosenRegion }: {
    trial: boolean;
    envValue: string | null | undefined;
    regionAsked?: string | null;
    chosenRegion?: string | null;
  },
): boolean {
  if (trial !== true) return false;
  if (!indiaPayNowOn(envValue)) return false;
  return PAY_NOW_REGIONS.includes(regionAsked ?? "") || PAY_NOW_REGIONS.includes(chosenRegion ?? "");
}
