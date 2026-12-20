// The app's top menu stays on screen (design review B4, 2026-12-17: "a fixed
// top menu"). Two parts are sticky: the header (always) and the primary tab
// row (from the sm breakpoint). Each carries `data-sticky-nav`; this module
// measures what is actually stuck so that
//   - the CSS can offset the tab row by the header's height (--app-header-h),
//   - scrollIntoView / anchors stop below the menu (html scroll-padding-top
//     reads --app-nav-h), and
//   - the hand-rolled window.scrollTo sites can subtract stickyNavHeight().
// Without it, every "scroll to the editor / the verdict" lands under the menu.

const isSticky = (el, win) => {
  try { return win.getComputedStyle(el).position === 'sticky'; } catch { return false; }
};

// Height in px of the sticky menu parts currently in the page.
export function stickyNavHeight(doc = (typeof document !== 'undefined' ? document : null)) {
  if (!doc) return 0;
  const win = doc.defaultView;
  let h = 0;
  for (const el of doc.querySelectorAll('[data-sticky-nav]')) {
    if (win && !isSticky(el, win)) continue;
    h += el.getBoundingClientRect().height;
  }
  return Math.round(h);
}

export function syncStickyNavVars(doc = (typeof document !== 'undefined' ? document : null)) {
  if (!doc) return;
  const header = doc.querySelector('[data-sticky-nav="header"]');
  const root = doc.documentElement;
  root.style.setProperty('--app-header-h', `${header ? Math.round(header.getBoundingClientRect().height) : 0}px`);
  root.style.setProperty('--app-nav-h', `${stickyNavHeight(doc)}px`);
}

const observed = typeof WeakSet !== 'undefined' ? new WeakSet() : null;

// Use as a callback ref: ref={observeStickyNav}. Watches the element's size
// (the header wraps on narrow screens, the tab row changes with the shell);
// on unmount (el === null) it re-measures once the element is gone.
export function observeStickyNav(el) {
  if (!el) {
    if (typeof setTimeout !== 'undefined') setTimeout(() => syncStickyNavVars(), 0);
    return;
  }
  if (!observed || observed.has(el)) return;
  observed.add(el);
  const doc = el.ownerDocument;
  const RO = globalThis.ResizeObserver;
  if (typeof RO === 'function') new RO(() => syncStickyNavVars(doc)).observe(el);
  syncStickyNavVars(doc);
}
