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

// Emoji in data and strings → one line icon (2026-12-18, design pass A2b).
// Data files, levels, archetypes, goals and milestone calls still carry an
// emoji as a value; nothing renders it as text any more. <Glyph value> draws
// the mapped Lucide icon for each emoji in the value and keeps the rest of
// the text; an emoji with no mapping draws nothing (never the emoji).
// stripEmoji() is for places that cannot hold an element (attributes,
// <option>, the tab title).
export const EMOJI_ICON = {
  '🎯': 'Target', '🏆': 'Trophy', '✅': 'CircleCheck', '📊': 'ChartColumn', '⚡': 'Zap',
  '💪': 'Dumbbell', '🔥': 'Flame', '🎉': 'PartyPopper', '💼': 'Briefcase', '📈': 'TrendingUp',
  '✨': 'Sparkles', '🔗': 'Link', '📅': 'Calendar', '🎓': 'GraduationCap', '👑': 'Crown',
  '⬆': 'ArrowUp', '🔍': 'Search', '💎': 'Gem', '📋': 'ClipboardList', '❌': 'CircleX',
  '📚': 'BookOpen', '💡': 'Lightbulb', '🚀': 'Rocket', '🤖': 'Bot', '🧭': 'Compass',
  '🔀': 'Shuffle', '⚠': 'TriangleAlert', '⭐': 'Star', '🔒': 'Lock', '👤': 'User',
  '🪟': 'AppWindow', '✂': 'Scissors', '🏢': 'Building2', '🛒': 'ShoppingCart', '🏦': 'Landmark',
  '🏠': 'House', '🏭': 'Factory', '🌱': 'Sprout', '🔎': 'Search', '🧠': 'Brain',
  '🏁': 'Flag', '⬇': 'ArrowDown', '⏳': 'Hourglass', '📝': 'Pencil', '🟢': 'Circle',
  '🟡': 'Circle', '🔴': 'Circle', '🟠': 'Circle', '🙈': 'EyeOff', '⚙': 'Settings',
  '🎖': 'Medal', '🌟': 'Star', '🏃': 'Footprints', '🚶': 'Footprints', '💯': 'BadgeCheck',
  '📉': 'TrendingDown', '🎤': 'Mic', '💬': 'MessageCircle', '👁': 'Eye', '⏱': 'Timer',
  '☀': 'Sun', '📖': 'BookOpen', '🧱': 'Blocks', '🔢': 'Hash', '🎲': 'Dices',
  '📭': 'Inbox', '🧩': 'Puzzle', '🔄': 'RefreshCw', '🔬': 'Microscope', '🥉': 'Medal',
  '🥈': 'Medal', '🥇': 'Medal', '🏅': 'Medal', '💠': 'Diamond', '💥': 'Zap',
  '🧙': 'WandSparkles', '📣': 'Megaphone', '🥁': 'Drum', '🏎': 'Gauge', '🐲': 'Flame',
  '🌅': 'Sunrise', '🦉': 'Moon', '🗡': 'Sword', '📆': 'CalendarDays', '🗓': 'CalendarDays',
  '🦄': 'Sparkles', '🏛': 'Landmark', '📰': 'Newspaper', '🔁': 'Repeat', '🩹': 'Bandage',
  '🔙': 'ArrowLeft', '🫡': 'Award', '🧹': 'Brush', '⚖': 'Scale', '🦸': 'Shield',
  '💰': 'Coins', '🏹': 'Crosshair', '👨': 'User', '👩': 'User', '🏷': 'Tag',
  '🧮': 'Calculator', '📄': 'FileText', '❓': 'CircleHelp', '🎭': 'Drama', '⚔': 'Swords',
  '✦': 'Sparkle', '🏗': 'Blocks', '🤝': 'Users', '🎁': 'Gift', '💻': 'Laptop',
  '🆕': 'Sparkle', '🆓': 'Gift', '⬜': 'Square', '▪': 'Square',
};
// The colour dots keep their meaning (difficulty / status) as a colour.
const DOT_CLASS = { '🟢': 'text-green-400', '🟡': 'text-yellow-400', '🔴': 'text-red-400', '🟠': 'text-yellow-400' };
// Typography, not emoji: ticks, crosses, stars as text, arrows.
const TYPO = '✓✕✗✔✖★☆↔↗↘↙↖←→↑↓↺↻✎⇄⬆⬇▶◀▼▲';
// One emoji: a pictograph with its variation selector, skin tone and any
// zero-width-joined parts (🏃‍♂️, 👨‍💻) — drawn as the first part's icon.
const EMOJI_SEQ = /\p{Extended_Pictographic}️?(?:[\u{1F3FB}-\u{1F3FF}])?(?:‍\p{Extended_Pictographic}️?(?:[\u{1F3FB}-\u{1F3FF}])?)*/gu;

export function emojiBase(seq) {
  return [...String(seq)][0] || '';
}

// [ {text} | {emoji, icon} ] for a string; typography stays text.
export function splitGlyphs(value) {
  const s = String(value);
  const out = [];
  let last = 0;
  for (const m of s.matchAll(EMOJI_SEQ)) {
    const base = emojiBase(m[0]);
    if (TYPO.includes(base)) continue;
    if (m.index > last) out.push({ text: s.slice(last, m.index) });
    out.push({ emoji: base, icon: EMOJI_ICON[base] || null });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last) });
  return out;
}

export function stripEmoji(value) {
  if (value == null) return value;
  return splitGlyphs(value).filter(p => p.text != null).map(p => p.text).join('').replace(/\s{2,}/g, ' ').trim();
}

export function Glyph({ value, className = '' }) {
  if (value == null || value === false || value === '') return null;
  const R = window.React;
  if (typeof value === 'function') return R.createElement(value, { size: '1em', className: `sq-icon ${className}`.trim() });
  if (typeof value !== 'string' && typeof value !== 'number') return value;
  const parts = splitGlyphs(value);
  if (parts.length === 1 && parts[0].text != null) return parts[0].text;
  return R.createElement(R.Fragment, null, ...parts.map((p, i) => (p.text != null
    ? p.text
    : p.icon ? R.createElement(Icon, { key: i, name: p.icon, className: `${DOT_CLASS[p.emoji] || ''} ${className}`.trim() }) : null)));
}
