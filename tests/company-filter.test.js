// The Practice tab's company filter comes first (design review 2026-12-16, B1).
//
// It used to be twelve hard-coded buttons under "More filters", without
// Capital One or Revolut, the two signed interview sets. Now: one dropdown,
// first in the filters, every tagged company grouped by its company page's
// sector, with the count. The sector row is visible, not under More filters.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { COMPANY_FILTER_GROUPS, COMPANY_GROUP, companyFilterGroups } from '../src/utils/company-filter.js';

const ROOT = new URL('../', import.meta.url).pathname;
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const app = read('src/app.jsx');

// The live bank's company tags, the same map the app reads.
const bank = (() => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(read('src/data/challenge-companies.js'), ctx);
  return Object.entries(ctx.window.challengeCompanies)
    .filter(([, v]) => Array.isArray(v))
    .map(([id, companies]) => ({ id: Number(id), companies }));
})();

// The ?company= whitelist in app.jsx: every company the site can send.
const VALID = (() => {
  const m = app.match(/const VALID = \[([\s\S]*?)\];/);
  return [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
})();

describe('every company has the sector its company page has', () => {
  it('COMPANY_GROUP agrees with scripts/build-company-crosslinks.mjs', () => {
    const src = read('scripts/build-company-crosslinks.mjs');
    const rows = [...src.matchAll(/\{\s*name:\s*'([^']+)',\s*sector:\s*'([^']+)'/g)];
    expect(rows.length).toBeGreaterThan(30);
    for (const [, name, sector] of rows) expect(COMPANY_GROUP[name], name).toBe(sector);
  });

  it('every ?company= value the app accepts has a group', () => {
    expect(VALID.length).toBeGreaterThan(30);
    for (const co of VALID) expect(COMPANY_GROUP[co], co).toBeTruthy();
  });

  it('every group a company names is one of the listed groups', () => {
    const ids = new Set(COMPANY_FILTER_GROUPS.map(g => g.id));
    for (const [co, g] of Object.entries(COMPANY_GROUP)) expect(ids.has(g), co).toBe(true);
  });
});

describe('companyFilterGroups on the live bank', () => {
  const groups = companyFilterGroups(bank);
  const all = groups.flatMap(g => g.companies);

  it('lists Capital One and Revolut, the signed sets the old buttons left out', () => {
    expect(all.map(c => c.name)).toEqual(expect.arrayContaining(['Capital One', 'Revolut']));
    expect(groups[0].id).toBe('fintech');
  });

  it('each count is the number of challenges tagged with that company', () => {
    for (const { name, count } of all) {
      expect(count, name).toBe(bank.filter(c => c.companies.includes(name)).length);
    }
  });

  it('lists every tagged company that has a group, once', () => {
    const tagged = new Set(bank.flatMap(c => c.companies).filter(co => COMPANY_GROUP[co]));
    expect(new Set(all.map(c => c.name))).toEqual(tagged);
    expect(all.length).toBe(tagged.size);
  });

  it('keeps the group order, the bigger set first inside a group, and drops empty groups', () => {
    const order = COMPANY_FILTER_GROUPS.map(g => g.id);
    expect(groups.map(g => g.id)).toEqual(order.filter(id => groups.some(g => g.id === id)));
    for (const g of groups) {
      expect(g.companies.length).toBeGreaterThan(0);
      for (let i = 1; i < g.companies.length; i++) {
        expect(g.companies[i - 1].count).toBeGreaterThanOrEqual(g.companies[i].count);
      }
    }
  });

  it('labels the groups in Turkish when asked', () => {
    expect(companyFilterGroups(bank, 'tr')[0].label).toBe('Fintek ve bankacılık');
  });

  it('counts a challenge once even if a tag repeats, and skips a tag with no group', () => {
    const g = companyFilterGroups([{ companies: ['Stripe', 'Stripe', 'Nobody Inc'] }]);
    expect(g).toEqual([{ id: 'fintech', label: 'Fintech & banking', companies: [{ name: 'Stripe', count: 1 }] }]);
  });
});

describe('the Practice filters open on the company', () => {
  const select = app.indexOf('data-testid="practice-company-select"');
  const sector = app.indexOf('data-testid="practice-sector-filter"');
  const difficulty = app.indexOf('<div data-onboarding="challenge-filters"');
  const more = app.indexOf('onClick={() => setMoreFiltersOpen(!moreFiltersOpen)}');

  it('the company dropdown comes before the sector row, which comes before difficulty', () => {
    expect(select).toBeGreaterThan(0);
    expect(select).toBeLessThan(sector);
    expect(sector).toBeLessThan(difficulty);
  });

  it('neither sits under More filters any more', () => {
    expect(more).toBeGreaterThan(difficulty);
    const moreBlock = app.slice(more, app.indexOf('{/* Active filters chip bar', more));
    expect(moreBlock).not.toContain('setCompanyFilter(');
    expect(moreBlock).not.toContain('setSectorFilter(');
    expect(moreBlock).toContain('data-testid="skill-filter"');
  });

  it('the dropdown is built from the bank, not a typed list', () => {
    expect(app).not.toContain("const COMPANIES = ['Amazon','Meta','Google','Netflix','Apple','Uber','Airbnb','Databricks','Shopify','Spotify','JPMorgan','Stripe'];");
    expect(app.slice(select, sector)).toContain('companyFilterGroups(challenges, resolveLang())');
  });

  it('a pick is recorded as practice_company_filter', () => {
    expect(app.slice(select, sector)).toContain("trackActivationEvent('practice_company_filter', { company: next, from: 'practice_filter' })");
  });

  it('both languages carry the "All companies" option', () => {
    const i18n = read('src/utils/i18n.js');
    expect(i18n).toContain("companyAll: 'All companies'");
    expect(i18n).toContain("companyAll: 'Tüm şirketler'");
  });
});
