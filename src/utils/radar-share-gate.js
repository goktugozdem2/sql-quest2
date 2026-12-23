// The shareable-radar bundle — the only part in app.js (2026-12-17, size
// room). The public profile page (/u/:handle, ?profile=) and the Skillmap
// PNG copy (radar_pop toast, Profile → Skill map) live in the lazy bundle
// public/radar-share.js (src/radar-share/entry.jsx), loaded only when one of
// them is needed. Import-free, so it costs app.js a few dozen bytes.

export const RADAR_SHARE_SRC = '/radar-share.js';
export const RADAR_SHARE_GLOBAL = 'SQLQuestRadarShare';

/**
 * Parses /u/:handle out of the current URL path. Returns handle string or null.
 * Handles /u/foo, /u/foo/, and decoded URI components. (Moved here from
 * src/components/PublicProfile.jsx so the router needs no component bytes.)
 */
export function parsePublicProfileHandle(pathname = '') {
  const match = /^\/u\/([^/?#]+)\/?$/.exec(pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]).toLowerCase().trim();
  } catch {
    return null;
  }
}
