// Real platform logos for the share buttons (2026-12-21, design review B,
// "Paylaşım / sosyal": the social icons were made up: an emoji 𝕏 on the old
// Twitter blue, a ↗ arrow for Reddit, a briefcase for LinkedIn, a chat
// bubble for WhatsApp).
//
// Paths: simple-icons 16.16.0 (CC0-1.0), one per mark, unchanged, in
// src/data/brand-marks.js. The marks
// are their owners' trademarks; each is used only on a button that shares
// to that platform, in the colour its brand guidelines give:
//   X         https://about.x.com/en/who-we-are/brand-toolkit (black, or white on dark)
//   Reddit    https://www.redditinc.com/brand (#FF4500)
//   WhatsApp  https://about.meta.com/brand/resources/whatsapp/whatsapp-brand (#25D366)
// LinkedIn has no mark here: simple-icons removed it at LinkedIn's request,
// so its button says "LinkedIn" in words (founder, 2026-12-21).
//
// No JSX on purpose, like Icon.js: the lazy bundles use their own pragma.
// The paths live in src/data/brand-marks.js (bundled into data.js, so the
// app bundle carries none of them).
export const brandPaths = () => (typeof window !== 'undefined' && window.brandMarks) || {};

// The mark in the current text colour, sized to the text (1em), aligned like
// the line icons (vertical-align -0.125em, design review A6).
export function BrandIcon({ name, size = '1em', className = '' }) {
  const d = brandPaths()[name];
  if (!d) return null;
  const R = window.React;
  return R.createElement('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'currentColor',
    'aria-hidden': 'true', focusable: 'false', 'data-brand': name,
    className: `sq-brand ${className}`.trim(), style: { verticalAlign: '-0.125em', flexShrink: 0 },
  }, R.createElement('path', { d }));
}
