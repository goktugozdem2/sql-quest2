// The admin panel's lazy bundle (2026-12-09, app.js slim).
//
// The panel (`?admin=true`, Ctrl+Shift+A) renders from public/admin-panel.js
// (src/admin-panel/entry.jsx, vite.admin-panel.config.js); every state,
// setter and handler stays in src/app.jsx and reaches the bundle in one bag.
// Its two renders were ~7.7 kB of app.js gzipped while no learner ever opens
// it. This pins: the bundle renders what the app's JSX rendered and calls the
// app's handlers; the app passes every name the bundle reads; the bundle is
// loaded only when the panel opens, through the retrying loader, with an
// overlay while it loads or after it failed; and the JSX stays out of app.js.
import { describe, it, expect, vi, afterEach } from 'vitest';
import fs from 'node:fs';
import { join } from 'node:path';
import { adminPanelApi, ADMIN_PANEL_NAMES } from '../src/admin-panel/entry.jsx';
import { followUpsLoader, FOLLOW_UPS_RETRY_MS, FOLLOW_UPS_TIMEOUT_MS } from '../src/utils/challenge-follow-ups.js';

const ROOT = join(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(join(ROOT, p), 'utf8');

// A tiny React stand-in that keeps the tree, so the test can find and press things.
const R = {
  Fragment: 'Fragment',
  createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(c => c !== false && c != null && c !== true) }),
};
const walk = (node, fn) => {
  if (!node || typeof node !== 'object') return;
  fn(node);
  for (const c of node.children || []) walk(c, fn);
};
const text = (node) => (node == null ? '' : typeof node !== 'object' ? String(node) : (node.children || []).map(text).join(''));
const findAll = (tree, pred) => { const out = []; walk(tree, n => { if (pred(n)) out.push(n); }); return out; };
const button = (tree, label) => findAll(tree, n => n.type === 'button' && text(n).includes(label))[0];

// The bag the app passes, with every handler recorded.
const bag = (o = {}) => {
  const calls = [];
  const fn = (name) => (...args) => { calls.push([name, ...args]); };
  const base = {};
  for (const name of ADMIN_PANEL_NAMES.main) base[name] = fn(name);
  Object.assign(base, {
    adminChallenges: [], adminError: '', adminPassword: '', adminTab: 'users', allUsers: [],
    challengeForm: FORM, currentUser: 'admin', editingChallenge: null, isAdminAuthenticated: false,
    newPasswordForReset: '', referralsAuthed: false, referralsError: '', referralsLoading: false, referralsPassword: '',
    referralsRows: [], referralsSinceDays: 90, referralsTotals: { clicks: 0, signups: 0, conversions: 0, mrr_cents: 0 },
    selectedUserForReset: null, showChallengeForm: false,
  }, o);
  return { a: base, calls };
};
const FORM = {
  day: 'Monday', difficulty: 'Easy', topic: 'JOIN',
  core: { title: 'T', description: 'D', dataset: 'titanic', solution: 'SELECT 1', hint: 'H', concept: 'C' },
  warmup: { type: 'mcq', question: 'Q', options: ['a', 'b'], correct: 0, explanation: 'E' },
  insight: { question: 'Q', options: ['a', 'b'], correct: 1, explanation: 'E' },
};
const USERS = [
  { username: 'ana', xp: 1200, challengesSolved: 12, dailyStreak: 3, lastActive: 'today', hasPassword: true, isLocked: true, isPermanentLock: false },
  { username: 'ben', xp: 40, challengesSolved: 1, dailyStreak: 0, lastActive: 'Never', hasPassword: false, isLocked: false, isPermanentLock: false },
];

describe('the bundle renders the panel the app rendered', () => {
  for (const variant of ['auth', 'main']) {
    it(`${variant}: signed out, the password box — typing, Enter and the button reach the app's handlers; ✕ and a click outside close it`, () => {
      const { a, calls } = bag();
      const tree = adminPanelApi[variant](R, a);
      expect(text(tree)).toContain('Admin Panel');
      expect(text(tree)).toContain('Enter admin password to access user management.');
      const input = findAll(tree, n => n.type === 'input' && n.props.type === 'password')[0];
      input.props.onChange({ target: { value: 'pw' } });
      input.props.onKeyDown({ key: 'a' });
      input.props.onKeyDown({ key: 'Enter' });
      button(tree, 'Access Admin Panel').props.onClick();
      button(tree, '✕').props.onClick();
      tree.props.onClick();
      expect(calls).toEqual([['setAdminPassword', 'pw'], ['authenticateAdmin'], ['authenticateAdmin'], ['closeAdminPanel'], ['closeAdminPanel']]);
    });

    it(`${variant}: signed in, one row per user with unlock (locked only), reset, export, delete`, () => {
      const { a, calls } = bag({ isAdminAuthenticated: true, allUsers: USERS, adminError: 'Error loading users' });
      const tree = adminPanelApi[variant](R, a);
      expect(text(tree)).toContain('2 registered users');
      expect(text(tree)).toContain('Error loading users');
      expect(findAll(tree, n => n.type === 'tbody')[0].children.map(tr => tr.props.key)).toEqual(['ana', 'ben']);
      expect(findAll(tree, n => n.type === 'button' && /^Unlock/.test(n.props.title || ''))).toHaveLength(1);
      for (const [title, name] of [['Unlock', 'unlockUser'], ['Reset password', 'setSelectedUserForReset'], ['Export', 'exportUserData'], ['Delete', 'deleteUser']]) {
        findAll(tree, n => n.type === 'button' && (n.props.title || '').startsWith(title))[0].props.onClick();
        expect(calls.at(-1)).toEqual([name, 'ana']);
      }
      button(tree, 'Export All').props.onClick();
      expect(calls.at(-1)[0]).toBe('exportAllUsers');
    });

    it(`${variant}: the reset box for a chosen user calls resetUserPassword with that user`, () => {
      const { a, calls } = bag({ isAdminAuthenticated: true, allUsers: USERS, selectedUserForReset: 'ben' });
      const tree = adminPanelApi[variant](R, a);
      expect(text(tree)).toContain('Reset Password for "ben"');
      button(tree, 'Reset').props.onClick();
      expect(calls.at(-1)).toEqual(['resetUserPassword', 'ben']);
    });
  }

  it('main: the three tabs switch through setAdminTab and load their data', () => {
    const { a, calls } = bag({ isAdminAuthenticated: true });
    const tree = adminPanelApi.main(R, a);
    button(tree, 'Users').props.onClick();
    button(tree, 'Daily Challenges').props.onClick();
    button(tree, 'Referrals').props.onClick();
    expect(calls).toEqual([['setAdminTab', 'users'], ['loadAllUsers'], ['setAdminTab', 'challenges'], ['loadAdminChallenges'], ['setAdminTab', 'referrals']]);
  });

  it('main: the challenges tab counts custom ones and opens the form', () => {
    const { a, calls } = bag({ isAdminAuthenticated: true, adminTab: 'challenges', adminChallenges: [{ id: 1, isCustom: true }, { id: 2 }] });
    const tree = adminPanelApi.main(R, a);
    expect(text(tree)).toContain('2 daily challenges');
    expect(text(tree)).toContain('(1 custom)');
    button(tree, 'Add New').props.onClick();
    expect(calls.at(-1)[0]).toBe('openNewChallengeForm');
  });

  it('main: the challenge form saves through saveChallengeForm; Cancel closes, clears and resets it', () => {
    const { a, calls } = bag({ isAdminAuthenticated: true, adminTab: 'challenges', showChallengeForm: true });
    const tree = adminPanelApi.main(R, a);
    expect(text(tree)).toContain('New Challenge');
    button(tree, 'Save Challenge').props.onClick();
    expect(calls.at(-1)[0]).toBe('saveChallengeForm');
    calls.length = 0;
    findAll(tree, n => n.type === 'button' && text(n) === 'Cancel').at(-1).props.onClick();
    expect(calls).toEqual([['setShowChallengeForm', false], ['setEditingChallenge', null], ['resetChallengeForm'], ['setAdminError', '']]);
  });

  it('main: the referrals tab asks for its own password and loads through loadReferrals', () => {
    const { a, calls } = bag({ isAdminAuthenticated: true, adminTab: 'referrals' });
    const tree = adminPanelApi.main(R, a);
    expect(text(tree)).toContain('REFERRALS_ADMIN_PASSWORD');
    button(tree, 'Load Referrals').props.onClick();
    expect(calls.at(-1)).toEqual(['loadReferrals']);
  });

  it('the panel reads exactly the names ADMIN_PANEL_NAMES lists, and auth reads a subset of main', () => {
    for (const variant of ['auth', 'main']) {
      for (const state of [{}, { isAdminAuthenticated: true }, { isAdminAuthenticated: true, adminTab: 'challenges', showChallengeForm: true }, { isAdminAuthenticated: true, adminTab: 'referrals' }]) {
        const read = new Set();
        const { a } = bag(state);
        const proxy = new Proxy(a, { get: (t, k) => { read.add(k); return t[k]; } });
        adminPanelApi[variant](R, proxy);
        expect([...read].sort(), `${variant} ${JSON.stringify(state)}`).toEqual([...ADMIN_PANEL_NAMES[variant]].sort());
      }
    }
    expect(ADMIN_PANEL_NAMES.auth.every(n => ADMIN_PANEL_NAMES.main.includes(n))).toBe(true);
  });
});

describe('app.jsx wiring', () => {
  const app = read('src/app.jsx');

  it('the bag renderAdminPanel passes carries every name the bundle reads', () => {
    const at = app.indexOf('if (api) return api[variant](React, {');
    expect(at).toBeGreaterThan(0);
    const body = app.slice(at, app.indexOf('});', at));
    const passed = new Set(body.slice(body.indexOf('{') + 1).split(/[\s,]+/).filter(Boolean));
    for (const name of ADMIN_PANEL_NAMES.main) expect(passed.has(name), name).toBe(true);
  });

  it('both panels render through renderAdminPanel, behind showAdminPanel, and their JSX is gone from app.jsx', () => {
    expect(app).toContain("{showAdminPanel && renderAdminPanel('auth')}");
    expect(app).toContain("{showAdminPanel && renderAdminPanel('main')}");
    expect(app).not.toContain('Access Admin Panel');
    expect(app).not.toContain('🔐 Admin Panel');
    expect(app).not.toMatch(/from ['"][^'"]*admin-panel\/entry/);
  });

  it('loads /admin-panel.js through the retrying loader, only when the panel opens', () => {
    expect(app.match(/['"`]\/admin-panel\.js/g)).toHaveLength(1);
    expect(app).toContain("const loadAdminPanel = followUpsLoader({ src: '/admin-panel.js', name: 'SQLQuestAdminPanel' });");
    expect(app).toContain("if (showAdminPanel) loadAdminPanel().then(() => setAdminPanelLoad('ready'), () => setAdminPanelLoad('failed'));");
    expect(app.match(/loadAdminPanel\(\)/g)).toHaveLength(1);
  });

  it('until the bundle is there the overlay says so (loading, or failed after the retry) and still closes', () => {
    const at = app.indexOf('const renderAdminPanel = (variant) => {');
    const fn = app.slice(at, app.indexOf('\n  };\n', at));
    expect(fn).toContain('const api = window.SQLQuestAdminPanel;');
    expect(fn).toContain('data-testid="admin-panel-loading"');
    expect(fn).toContain('onClick={closeAdminPanel}');
    expect(fn).toContain("adminPanelLoad === 'failed' ? 'The admin panel did not load. Reload the page to try again.' : 'Loading the admin panel…'");
  });

  it('every hook sits above the `if (showAuth)` / `if (!dbReady) return` early returns', () => {
    const early = Math.min(app.indexOf('\n  if (showAuth) {'), app.indexOf('\n  if (!dbReady) return'));
    expect(early).toBeGreaterThan(0);
    for (const marker of ["const [adminPanelLoad, setAdminPanelLoad] = useState('idle');", 'if (showAdminPanel) loadAdminPanel()', 'const renderAdminPanel = (variant) => {']) {
      const i = app.indexOf(marker);
      expect(i, marker).toBeGreaterThan(0);
      expect(i, marker).toBeLessThan(early);
    }
  });
});

describe('the build', () => {
  it('rides in public/admin-panel.js, without a copy of React', () => {
    expect(read('package.json')).toContain('vite build --config vite.admin-panel.config.js');
    const cfg = read('vite.admin-panel.config.js');
    expect(cfg).toContain("fileName: () => 'admin-panel.js'");
    expect(cfg).toContain("jsx: 'transform'");
    expect(fs.existsSync(join(ROOT, 'public/admin-panel.js'))).toBe(true);
    const bundle = read('public/admin-panel.js');
    expect(bundle).toContain('SQLQuestAdminPanel');
    expect(bundle).toContain('Access Admin Panel');
    // React is the app's, passed in: the bundle carries no copy of it.
    expect(bundle).not.toContain('react.element');
    // public/app.js itself is not read here: CI runs the tests before it
    // rebuilds, against the committed copy. app.jsx losing the panel's JSX
    // (above) and the app.js size budget after the build cover it.
  });
});

describe('the loader: one in flight, a retry after 2 s, a 10 s timeout (followUpsLoader, name SQLQuestAdminPanel)', () => {
  afterEach(() => { vi.useRealTimers(); });
  const page = (outcomes) => {
    vi.useFakeTimers();
    const tags = [];
    const win = { setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms), clearTimeout: (t) => globalThis.clearTimeout(t) };
    const doc = { createElement: () => ({ removed: false, remove() { this.removed = true; } }), head: { appendChild: (el) => tags.push(el) } };
    const settle = () => {
      const el = tags[tags.length - 1];
      const how = outcomes[tags.length - 1];
      if (how === 'ok') { win.SQLQuestAdminPanel = { api: true }; el.onload(); } else if (how === 'err') el.onerror();
    };
    return { tags, win, settle, load: followUpsLoader({ doc, win, src: '/admin-panel.js', name: 'SQLQuestAdminPanel' }) };
  };
  const tick = (ms) => vi.advanceTimersByTimeAsync(ms);

  it('one tag for two opens; the API is the admin-panel global', async () => {
    const p = page(['ok']);
    const a = p.load();
    expect(p.load()).toBe(a);
    p.settle();
    expect(await a).toEqual({ api: true });
    expect(p.tags.map(t => t.src)).toEqual(['/admin-panel.js']);
  });
  it('a failed tag is removed and retried once 2 s later', async () => {
    const p = page(['err', 'ok']);
    const pr = p.load();
    p.settle();
    await tick(0);
    expect(p.tags[0].removed).toBe(true);
    await tick(FOLLOW_UPS_RETRY_MS);
    expect(p.tags).toHaveLength(2);
    p.settle();
    expect(await pr).toEqual({ api: true });
  });
  it('a hung load times out at 10 s, retries once, then rejects (the overlay says it did not load)', async () => {
    const p = page(['hang', 'hang']);
    const caught = p.load().catch(e => e);
    await tick(FOLLOW_UPS_TIMEOUT_MS + FOLLOW_UPS_RETRY_MS + FOLLOW_UPS_TIMEOUT_MS);
    expect(await caught).toBeInstanceOf(Error);
    expect(p.tags).toHaveLength(2);
    expect(p.load()).toBe(p.load());
  });
});
