// One-click cancel — the app's half (2026-12-10).
//
// The cancel / manage buttons opened Stripe's no-code portal LOGIN link
// (email, then an emailed code). A trial customer pressed Cancel a minute in,
// never got through, and was charged $99 on day 7. Now a signed-in account
// asks supabase/functions/billing-portal for a portal SESSION (for a cancel,
// Stripe's own cancel flow on the subscription) and the tab goes straight
// there. Any failure — no token, a refusal, a URL that is not Stripe's, 6 s
// without an answer — sends the same tab to the login link instead, so the
// door is never worse than it was. Import-free; tests/billing-portal.test.js.

export const BILLING_PORTAL_TIMEOUT_MS = 6000;
// A second click inside this window is dropped before window.open (app.jsx
// reads it through checkoutInFlight); longer than the timeout above.
export const PORTAL_REENTRY_MS = 7000;

// Only the headers on billing-portal's Access-Control-Allow-Headers (a header
// outside it drops every browser call at the preflight; the test binds them).
export const BILLING_PORTAL_HEADERS = ['Content-Type', 'apikey', 'Authorization'];
export function billingPortalHeaders(anonKey) {
  return { 'Content-Type': 'application/json', apikey: anonKey, Authorization: `Bearer ${anonKey}` };
}

// The server's isBillingPortalUrl, mirrored (supabase/functions/billing-portal/portal.ts).
export function isBillingPortalUrl(url) {
  if (typeof url !== 'string' || url.length === 0 || url.length > 2048) return false;
  let u;
  try { u = new URL(url); } catch { return false; }
  return u.protocol === 'https:' && u.hostname === 'billing.stripe.com' && !u.username && !u.password && !u.port;
}

// 'reactivate' has no flow of its own: the plain portal is where it is done.
export const portalIntent = (intent) => (intent === 'cancel' ? 'cancel' : 'manage');

// → { ok: true, url } | { ok: false, error }. Never throws.
export async function requestPortalUrl({ fetchImpl, endpoint, anonKey, username, token, intent, timeoutMs = BILLING_PORTAL_TIMEOUT_MS }) {
  if (!username || /^guest_/.test(username)) return { ok: false, error: 'guest' };
  if (!token) return { ok: false, error: 'no_session' };
  if (typeof fetchImpl !== 'function' || !endpoint || !anonKey) return { ok: false, error: 'not_configured' };
  const ctrl = typeof globalThis.AbortController === 'function' ? new globalThis.AbortController() : null;
  let timer = null;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => { try { ctrl && ctrl.abort(); } catch { /* ignore */ } resolve({ ok: false, error: 'timeout' }); }, timeoutMs);
  });
  const call = (async () => {
    try {
      const r = await fetchImpl(endpoint, {
        method: 'POST',
        headers: billingPortalHeaders(anonKey),
        body: JSON.stringify({ username, token, intent: portalIntent(intent) }),
        ...(ctrl ? { signal: ctrl.signal } : {}),
      });
      let j = null;
      try { j = await r.json(); } catch { /* no body */ }
      if (j && j.ok === true && isBillingPortalUrl(j.url)) return { ok: true, url: j.url };
      if (j && j.ok === true) return { ok: false, error: 'bad_url' };
      return { ok: false, error: (j && typeof j.error === 'string' && j.error.slice(0, 40)) || `http_${r && r.status}` };
    } catch {
      return { ok: false, error: 'network' };
    }
  })();
  const out = await Promise.race([call, timeout]);
  globalThis.clearTimeout(timer);
  return out;
}

// The tab handling. `openTab()` must run inside the click (popup blockers);
// it returns the blank tab or null. Resolves to { via, error } once the tab
// (or, with no tab, this page) is on its way:
//   via 'session'    — a portal session URL from the function;
//   via 'login_link' — the fallback.
// If the person closed the blank tab while waiting, nothing navigates — not
// the tab, not this page (error 'tab_closed').
export async function launchPortal({ openTab, navigateSelf, request, fallbackUrl }) {
  let tab = null;
  try { tab = openTab() || null; } catch { tab = null; }
  if (tab) {
    try { tab.opener = null; } catch { /* ignore */ }
    try { tab.document.title = 'Opening Stripe…'; tab.document.body.textContent = 'Opening Stripe…'; } catch { /* ignore */ }
  }
  let res;
  try { res = await request(); } catch { res = { ok: false, error: 'network' }; }
  const ok = !!(res && res.ok && isBillingPortalUrl(res.url));
  if (tab && tab.closed) return { via: ok ? 'session' : 'login_link', error: 'tab_closed', tab: true };
  const target = ok ? res.url : fallbackUrl;
  const go = (url) => {
    if (tab) { try { tab.location.href = url; return; } catch { /* fall through */ } }
    navigateSelf(url);
  };
  go(target);
  return ok
    ? { via: 'session', error: null, tab: !!tab }
    : { via: 'login_link', error: (res && res.ok ? 'bad_url' : (res && res.error)) || 'unknown', tab: !!tab };
}

// ?billing=cancelled | returned, the portal's two return URLs.
export function readBillingReturn(search) {
  try {
    const v = new globalThis.URLSearchParams(search || '').get('billing');
    return v === 'cancelled' || v === 'returned' ? v : null;
  } catch { return null; }
}
export function stripBillingParam(search) {
  try {
    const p = new globalThis.URLSearchParams(search || '');
    p.delete('billing');
    const qs = p.toString();
    return qs ? `?${qs}` : '';
  } catch { return ''; }
}
