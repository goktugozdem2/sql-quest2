// The shareable-radar bundle (2026-12-17, bundle room). The /u/:handle page
// and the Skillmap PNG share left app.js for public/radar-share.js, loaded
// only when one of them is needed. These guards keep them out of app.js and
// keep the bundle doing the two jobs it is there for.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { RADAR_SHARE_SRC, RADAR_SHARE_GLOBAL, parsePublicProfileHandle } from '../src/utils/radar-share-gate.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const APP = read('src/app.jsx');
const GATE = read('src/utils/radar-share-gate.js');
const ENTRY = read('src/radar-share/entry.jsx');

// Literals that exist only in the two moved modules.
const PROFILE_TEXT = 'Claim your own SQL shape';     // PublicProfile.jsx
const PNG_TEXT = 'image/svg+xml;charset=utf-8';      // radar-export.js

describe('radar-share: out of app.js', () => {
  it('app.jsx imports neither the profile component nor the PNG module', () => {
    expect(APP).not.toMatch(/from '\.\/components\/PublicProfile\.jsx'/);
    expect(APP).not.toMatch(/from '\.\/utils\/radar-export\.js'/);
    expect(APP).toMatch(/from '\.\/utils\/radar-share-gate\.js'/);
  });

  it('the gate stays import-free (it is the only part app.js pays for)', () => {
    expect(GATE).not.toMatch(/^\s*import\s/m);
  });

  it('the built bundle carries both; a built app.js (from this source) carries neither', () => {
    // CI runs the tests before the build, on the committed app.js, which is
    // rebuilt after a merge (build-drift). So app.js is checked only when it
    // was built from this source: its loading screen's test id is in it.
    const appJs = read('public/app.js');
    if (appJs.includes('public-profile-loading')) {
      expect(appJs.includes(PROFILE_TEXT), 'profile page text in app.js').toBe(false);
      expect(appJs.includes(PNG_TEXT), 'PNG export code in app.js').toBe(false);
    }
    const lazy = read('public/radar-share.js');
    expect(lazy.includes(PROFILE_TEXT)).toBe(true);
    expect(lazy.includes(PNG_TEXT)).toBe(true);
    expect(lazy).toContain(`window.${RADAR_SHARE_GLOBAL}`);
  });
});

describe('radar-share: the bundle and how the app reaches it', () => {
  it('the entry publishes both jobs on one global', () => {
    expect(RADAR_SHARE_SRC).toBe('/radar-share.js');
    expect(RADAR_SHARE_GLOBAL).toBe('SQLQuestRadarShare');
    expect(ENTRY).toMatch(/window\.SQLQuestRadarShare = \{ PublicProfile, copyOrDownloadRadarPng \}/);
  });

  it('the build runs the bundle config', () => {
    expect(read('package.json')).toMatch(/vite build --config vite\.radar-share\.config\.js/);
    expect(fs.existsSync(path.join(ROOT, 'vite.radar-share.config.js'))).toBe(true);
  });

  it('the router waits for the bundle and gives a way into the app if it fails', () => {
    const lazy = APP.slice(APP.indexOf('function LazyPublicProfile('), APP.indexOf('function SQLQuestRouter('));
    expect(lazy).toMatch(/loadRadarShare\(\)\.then/);
    expect(lazy).toMatch(/setFailed\(true\)/);
    expect(lazy).toMatch(/href="\/"/);
    const router = APP.slice(APP.indexOf('function SQLQuestRouter('));
    expect(router).toMatch(/<LazyPublicProfile/);
  });

  it('both share buttons go through the loader, and it is fetched before the click', () => {
    expect(APP).toMatch(/async function copyOrDownloadRadarPng\(skills, opts\) \{\s+const api = await loadRadarShare\(\);/);
    expect(APP.match(/await copyOrDownloadRadarPng\(/g)?.length).toBe(2);
    expect(APP).toMatch(/if \(radarPop \|\| \(activeTab === 'hero' && progressSubTab === 'skills'\)\) preloadRadarShare\(\);/);
  });

  it('the URL helper still parses /u/:handle', () => {
    expect(parsePublicProfileHandle('/u/Foo/')).toBe('foo');
    expect(parsePublicProfileHandle('/app/')).toBeNull();
  });
});
