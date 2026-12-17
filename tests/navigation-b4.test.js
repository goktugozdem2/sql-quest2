// Design review 2026-12-16, B4: navigation.
// "A fixed top menu; a back path on every screen; drop sentences like
// 'Click the button or anywhere outside to continue'."
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { stickyNavHeight, syncStickyNavVars } from '../src/utils/sticky-nav.js';

const ROOT = new URL('../', import.meta.url).pathname;
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'src/input.css'), 'utf8');
const i18n = fs.readFileSync(path.join(ROOT, 'src/utils/i18n.js'), 'utf8');

// A minimal document: the module only needs querySelector(All),
// getBoundingClientRect, getComputedStyle and documentElement.style.
const fakeDoc = (parts) => {
  const vars = {};
  const els = parts.map(([kind, height, position = 'sticky']) => ({
    kind, position, getBoundingClientRect: () => ({ height }),
  }));
  const doc = {
    defaultView: { getComputedStyle: el => ({ position: el.position }) },
    querySelectorAll: () => els,
    querySelector: sel => els.find(e => sel === `[data-sticky-nav="${e.kind}"]`) || null,
    documentElement: { style: { setProperty: (k, v) => { vars[k] = v; } } },
  };
  return { doc, vars };
};

describe('stickyNavHeight / syncStickyNavVars', () => {
  it('sums only the menu parts that are stuck', () => {
    const { doc } = fakeDoc([['header', 51], ['tabs', 77]]);
    expect(stickyNavHeight(doc)).toBe(128);
  });

  it('a tab row that is not sticky (a phone) does not count', () => {
    const { doc } = fakeDoc([['header', 51], ['tabs', 77, 'static']]);
    expect(stickyNavHeight(doc)).toBe(51);
  });

  it('writes the header height and the whole menu height as CSS variables', () => {
    const { doc, vars } = fakeDoc([['header', 51.4], ['tabs', 76.6]]);
    syncStickyNavVars(doc);
    expect(vars['--app-header-h']).toBe('51px');
    expect(vars['--app-nav-h']).toBe('128px');
  });

  it('no menu in the page: zero, not a stale number', () => {
    const { doc, vars } = fakeDoc([]);
    expect(stickyNavHeight(doc)).toBe(0);
    syncStickyNavVars(doc);
    expect(vars['--app-header-h']).toBe('0px');
    expect(vars['--app-nav-h']).toBe('0px');
  });
});

describe('the top menu stays on screen', () => {
  it('the header is sticky, opaque and measured', () => {
    expect(app).toContain('<header ref={observeStickyNav} data-sticky-nav="header" className="sticky top-0 z-40 bg-[#0A0B0E] border-b border-purple-500/30">');
  });

  it('the tab row sticks under the header from sm up, on an opaque band', () => {
    const at = app.indexOf('data-testid="primary-nav-sticky"');
    const wrap = app.slice(at - 120, at + 260);
    expect(wrap).toContain('ref={observeStickyNav}');
    expect(wrap).toContain('data-sticky-nav="tabs"');
    expect(wrap).toContain('className="-mx-4 bg-[#0E0F13] px-4 pt-1 sm:sticky sm:z-30"');
    expect(wrap).toContain("style={{ top: 'var(--app-header-h, 52px)' }}");
    expect(app.indexOf('data-primary-learning-tabs="true"')).toBeGreaterThan(at);
  });

  it('scrollIntoView and anchors stop below the menu', () => {
    expect(css).toContain('html { scroll-padding-top: calc(var(--app-nav-h, 0px) + 8px); }');
  });

  it('the hand-rolled scrolls subtract the menu, none keep a bare 80 px or 16 px offset', () => {
    expect(app).not.toMatch(/window\.scrollY \+ (?:r|el\.getBoundingClientRect\(\))\.top - 80\)/);
    expect(app).not.toContain('el.getBoundingClientRect().top + window.scrollY - 16)))');
    expect((app.match(/stickyNavHeight\(\)/g) || []).length).toBeGreaterThanOrEqual(4);
    expect(app).toContain('Math.round(rect.top + window.scrollY - nav - Math.max(0, (window.innerHeight - nav - rect.height) / 2))');
  });
});

describe('a back path on every screen', () => {
  it('inside a challenge on a phone, the header carries the way back', () => {
    const at = app.indexOf('data-testid="header-back"');
    expect(at).toBeGreaterThan(app.indexOf('<header ref={observeStickyNav}'));
    expect(at).toBeLessThan(app.indexOf('</header>'));
    const btn = app.slice(at - 200, at + 700);
    expect(btn).toContain("{currentChallenge && activeTab === 'quests' && !showFirstRunSimpleShell && (");
    expect(btn).toContain("onClick={() => { trackActivationEvent('header_back_clicked', { challengeId: currentChallenge?.id ?? null, drill: !!drillSkill }); if (drillSkill) exitDrill(); setCurrentChallenge(null); }}");
    expect(btn).toContain('sm:hidden');
  });
});

describe('sentences the screen does not need', () => {
  it('no "click the button or anywhere outside to continue"', () => {
    expect(app).not.toContain("i18n_t('mockFeedback', 'continueHint')");
    expect(i18n).not.toMatch(/continueHint:/);
  });
});
