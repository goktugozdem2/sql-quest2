// The sixth-solve ask as one line under the result (2026-12-29, flag
// `milestoneLine`).
//
// At the sixth solve the app opened the Pro modal by itself, 1.8 s after
// "Accepted". Read over 60 days, crawlers out: 164 people met it, 6 clicked a
// plan; median time to close 4.4 s. The same modal opened by the person's own
// click is read for 14 s and clicks at about 30%. And 76% solve again within
// a week after the sixth, against 84% after the fifth and 86% after the
// seventh.
//
// With the flag on, nothing opens by itself at that tier. While the person is
// between six solves and the end of the free quota, the solved screen carries
// one plain line: how much is used, and a link that opens the same modal.
//
// Not touched: the 10 / 25 / 50 tiers, the quota wall, and a person whose
// interview date is inside the deadline window (they keep the modal, which
// speaks to the date). Prices, plans and gates are none of this module's
// business.
//
// Pure: no React, no storage, no clock.

export const MILESTONE_LINE_FLAG = 'milestoneLine';
export const MILESTONE_LINE_TIER = 6;
export const MILESTONE_LINE_UNTIL = 10; // exclusive: the wall, or the tenth-solve ask, speaks from there
export const MILESTONE_LINE_VIA = 'line';

/** Does the sixth-solve modal stay shut because the line does its work? */
export function milestoneLineReplacesModal({ flagOn = false, tier = 0, deadline = null } = {}) {
  return flagOn === true && tier === MILESTONE_LINE_TIER && !deadline;
}

/** What the line says after this solve, or null. `key` is an i18n key under `practice`. */
export function milestoneLine({ flagOn = false, isPro = false, solvedCount = 0, quotaOn = false, quota = 0, deadline = null, companyCopy = null } = {}) {
  const n = Number(solvedCount) || 0;
  if (flagOn !== true || isPro || deadline) return null;
  if (n < MILESTONE_LINE_TIER || n >= MILESTONE_LINE_UNTIL) return null;
  const q = Number(quota) || 0;
  if (quotaOn && n >= q) return null;
  if (companyCopy) return { solvedCount: n, text: `${companyCopy.headline} ${companyCopy.line}`, companyCopy };
  return quotaOn
    ? { solvedCount: n, key: 'proLineQuota', vars: { used: n, quota: q } }
    : { solvedCount: n, key: 'proLineOpen', vars: { used: n } };
}

/** The modal reason when the person opens the plans from the line. */
export function milestoneLineReason(line) {
  if (!line) return null;
  return {
    type: 'milestone_solves',
    solvedCount: line.solvedCount,
    via: MILESTONE_LINE_VIA,
    ...(line.companyCopy ? { companyCopy: line.companyCopy } : {}),
  };
}
