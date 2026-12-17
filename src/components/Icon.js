// One line icon, by Lucide name (2026-12-16, design pass A2: icons, not emoji).
//
// The icons are Lucide (ISC licence), loaded once by src/app.html from the
// pinned lucide UMD and wrapped into window.LucideIcons by the shim there, so
// no icon adds a byte to app.js. `size` defaults to 1em: the icon takes the
// font size of the text it sits in. A name the shim does not list renders
// nothing (never an emoji, never a bullet).
//
// No JSX on purpose: the lazy bundles use their own JSX pragma; this file is
// shared by app.jsx, the admin panel and PublicProfile.
export const ICON_NAMES_KEY = 'LucideIcons';

export function Icon({ name, size = '1em', className = '' }) {
  const lib = typeof window !== 'undefined' ? window[ICON_NAMES_KEY] : null;
  const C = lib && lib[name];
  if (!C) return null;
  return window.React.createElement(C, { size, className: `sq-icon ${className}`.trim() });
}
