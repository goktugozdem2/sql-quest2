// The admin panel carries no client-side password (2026-12-09).
//
// Until this date `ADMIN_PASSWORD` was a string constant in src/app.jsx, so
// it shipped in public/app.js for anyone to read. Measured the same day, it
// guarded nothing: every tool the panel opens reads and writes the browser's
// own localStorage (the users list is this browser's `sqlquest_user_*`
// copies; the daily-challenge editor writes `sqlquest_custom_challenges`),
// anon holds no grant on `users`, and the one password reset that wrote to
// the cloud already refused whenever Supabase is configured. The Referrals tab
// keeps its own secret, checked server-side by `referrals-summary`.
//
// This pins:
//   1. the old value is nowhere in src/, supabase/functions/ or the two
//      committed bundles (checked by hash — the test never holds the value);
//   2. no bare ADMIN_PASSWORD identifier and no client-side admin sign-in
//      (authenticateAdmin / isAdminAuthenticated) in the client or bundles;
//   3. the admin handlers in app.jsx make no cloud write and no cloud read but
//      the referrals-summary call;
//   4. the panel renders no password box except the Referrals one.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { join, extname } from 'node:path';
import { adminPanelApi, ADMIN_PANEL_NAMES } from '../src/admin-panel/entry.jsx';

const ROOT = join(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(join(ROOT, p), 'utf8');

// sha256 of the value that shipped until 2026-12-09. Only the hash lives here.
const OLD_VALUE_SHA256 = 'd82494f05d6917ba02f7aaa29689ccb444bb73f20380876cb05d1f37537b7892';
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

const walk = (dir, exts) => {
  const out = [];
  for (const e of fs.readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(rel, exts));
    else if (exts.includes(extname(e.name))) out.push(rel);
  }
  return out;
};

const CLIENT_FILES = walk('src', ['.js', '.jsx', '.mjs', '.html']);
const BUNDLES = ['public/app.js', 'public/admin-panel.js'];
const SCANNED = [...CLIENT_FILES, ...walk('supabase/functions', ['.ts', '.js']), ...BUNDLES];

describe('the old admin password is gone', () => {
  it('scans a real file set (src, the functions, both bundles)', () => {
    expect(CLIENT_FILES).toContain('src/app.jsx');
    expect(CLIENT_FILES).toContain('src/admin-panel/entry.jsx');
    expect(SCANNED).toContain('supabase/functions/referrals-summary/index.ts');
    for (const b of BUNDLES) expect(fs.existsSync(join(ROOT, b)), b).toBe(true);
  });

  it('no word in any scanned file hashes to the old value', () => {
    const hits = [];
    for (const f of SCANNED) {
      const words = new Set(read(f).match(/[A-Za-z0-9_]{6,32}/g) || []);
      for (const w of words) if (sha(w) === OLD_VALUE_SHA256) hits.push(f);
    }
    expect(hits).toEqual([]);
  });

  it('no bare ADMIN_PASSWORD identifier in the client or the bundles (the server-side REFERRALS_/GOALS_ secrets are not it)', () => {
    const bare = /(?<![A-Z_])ADMIN_PASSWORD\b/;
    const hits = [...CLIENT_FILES, ...BUNDLES].filter(f => bare.test(read(f)));
    expect(hits).toEqual([]);
  });

  it('no client-side admin sign-in: authenticateAdmin / isAdminAuthenticated / adminPassword are gone', () => {
    for (const f of [...CLIENT_FILES, ...BUNDLES]) {
      expect(read(f), f).not.toMatch(/\b(authenticateAdmin|isAdminAuthenticated|setAdminPassword|adminPassword)\b/);
    }
  });
});

describe('the panel touches this browser only (bar Referrals)', () => {
  const app = read('src/app.jsx');
  const start = app.indexOf('// ============ ADMIN FUNCTIONS ============');
  const end = app.indexOf('const addToHistory = (sql, success, context) => {');
  const block = app.slice(start, end);

  it('the admin block is where the test looks', () => {
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    for (const name of ['loadAllUsers', 'deleteUser', 'unlockUser', 'saveChallengeForm', 'loadReferrals', 'closeAdminPanel']) {
      expect(block, name).toContain(`const ${name} =`);
    }
  });

  it('no cloud write or account read in the admin handlers; the one fetch is referrals-summary', () => {
    expect(block).not.toMatch(/\b(saveUserData|loadUserData|supabaseFetch|_flushCloudSave|hashPassword|generateSalt)\b/);
    expect(block).not.toMatch(/resetUserPassword/);
    const fetches = block.match(/\bfetch\(/g) || [];
    expect(fetches).toHaveLength(1);
    expect(block).toContain('/functions/v1/referrals-summary');
  });

  it('the users list opens on the panel itself, with no sign-in step', () => {
    expect(app).toContain('if (showAdminPanel) loadAllUsers();');
  });
});

describe('the rendered panel asks for no password but the Referrals secret', () => {
  const R = {
    Fragment: 'Fragment',
    createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(c => c !== false && c != null && c !== true) }),
  };
  const inputs = (node, out = []) => {
    if (!node || typeof node !== 'object') return out;
    if (node.type === 'input' && node.props.type === 'password') out.push(node.props.placeholder);
    for (const c of node.children || []) inputs(c, out);
    return out;
  };
  const bag = (o) => {
    const a = {};
    for (const n of ADMIN_PANEL_NAMES.main) a[n] = () => {};
    return Object.assign(a, {
      adminChallenges: [], adminError: '', adminTab: 'users', allUsers: [], currentUser: 'x', editingChallenge: null,
      challengeForm: { core: {}, warmup: { options: [] }, insight: { options: [] } }, showChallengeForm: false,
      referralsAuthed: false, referralsError: '', referralsLoading: false, referralsPassword: '', referralsRows: [],
      referralsSinceDays: 90, referralsTotals: { clicks: 0, signups: 0, conversions: 0, mrr_cents: 0 },
    }, o);
  };

  it('auth and the users / challenges tabs: no password box', () => {
    expect(inputs(adminPanelApi.auth(R, bag({})))).toEqual([]);
    expect(inputs(adminPanelApi.main(R, bag({})))).toEqual([]);
    expect(inputs(adminPanelApi.main(R, bag({ adminTab: 'challenges' })))).toEqual([]);
  });

  it('the referrals tab: exactly its own server-checked secret', () => {
    expect(inputs(adminPanelApi.main(R, bag({ adminTab: 'referrals' })))).toEqual(['Referrals admin password']);
  });
});
