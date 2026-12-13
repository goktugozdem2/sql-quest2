// The phone practice loop's gate — the only part of the loop in app.js
// (flag `phoneQuickLoop`, dark, 2026-12-10). Everything else, the item
// generation (src/utils/phone-loop.js) and the screens
// (src/phone-loop/entry.jsx), is the lazy bundle public/phone-loop.js, which
// the app injects only when this gate says a surface is showing: a phone
// (viewport under 768 px wide — the `mobile:` band of the app's `viewport`
// stamp), the flag on, the Coach or the challenge list, no challenge open,
// and no built tournament challenger in charge (the rule every first-session
// test follows). With the flag off, no surface, no load, no byte.
//
// Import-free, so it costs app.js a few dozen bytes.

export const PHONE_LOOP_FLAG = 'phoneQuickLoop';
export const PHONE_LOOP_SRC = '/phone-loop.js';
export const PHONE_LOOP_GLOBAL = 'SQLQuestPhoneLoop';
// Tailwind's `md`, and the app's own `mobile:` viewport band (app.jsx
// trackActivationEvent): under 768 wide is a phone.
export const PHONE_LOOP_MAX_WIDTH = 768;

export function isPhoneWidth(width) {
  const w = Number(width);
  return Number.isFinite(w) && w > 0 && w < PHONE_LOOP_MAX_WIDTH;
}

/**
 * Where the loop's card shows: 'coach' | 'list' | null.
 * flagOn must be exactly true (ftbFlag) and already exclude a superseding
 * tournament arm.
 */
export function phoneLoopSurface({ flagOn = false, width = null, activeTab = null, practiceSubTab = null, inChallenge = false } = {}) {
  if (flagOn !== true || inChallenge || !isPhoneWidth(width)) return null;
  if (activeTab === 'guide') return 'coach';
  if (activeTab === 'quests' && practiceSubTab === 'challenges') return 'list';
  return null;
}
