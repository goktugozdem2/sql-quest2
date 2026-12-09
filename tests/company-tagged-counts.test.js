// SQL Quest — every company page states its own tagged set at the bank's size
//
// THE INCIDENT (found 2026-11-28, fixed 2026-11-30 by C1)
//
// #236 tagged a 36th challenge Stripe. The generated parts of
// /stripe-sql-interview/ followed (the TOPICS cards read "36 of the 36"), but
// the hand-written sentences around them did not: the FAQ, its JSON-LD twin,
// the stat card, the composition lede, the "Open all" button and the meta
// description all kept "35 challenges tagged Stripe (4 Easy, 14 Medium,
// 17 Hard)" for days. Nothing failed. tests/site-counts.test.js binds the
// bank's size and the topic pages; tests/company-pages.test.js binds the
// sourced claims and the generated blocks; neither read a company page's own
// tagged-set count, so a page could disagree with itself.
//
// The rule: on every src/*-sql-interview.html, each phrase that states the
// size of that company's tagged set, its Easy/Medium/Hard split, or a
// canonical skill's count inside it equals what facts() computes from
// src/data/challenge-companies.js over the full bank — the same function the
// page generator uses. Phrases are matched by shape, not by page, so a new
// page and a new sentence are covered with no edit here.
//
// Proven by a deliberate break (2026-11-30): with the Stripe page restored to
// its HEAD copy ("35 … 4 Easy, 14 Medium, 17 Hard"), "every company page
// states the bank's tagged count" failed with 17 findings on
// stripe-sql-interview; and with 36 → 37 in the "Open all" button alone it
// failed on that one phrase.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBank, facts } from '../scripts/build-company-pages.mjs';
import { readCompanyPages } from '../scripts/build-llms-txt.js';
import { CANONICAL_SKILLS } from '../src/utils/skill-calc.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Every count phrase on a company page that disagrees with the bank.
 * f = facts(bank, name): { n, easy, medium, hard, dist: [{ skill, count }] }.
 */
function findStaleCompanyCounts(html, name, f) {
  const s = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/&amp;/g, '&').replace(/\\'/g, "'");
  const N = rx(name);
  const out = [];
  const setSize = [
    new RegExp(`\\b(\\d+) (?:hands-on )?(?:SQL )?(?:challenges|questions) tagged (?:to )?${N}\\b`, 'gi'),
    new RegExp(`\\b(\\d+) ${N}[- ]tagged\\b`, 'gi'),
    new RegExp(`\\ball (\\d+) ${N}\\b`, 'gi'),
    /\bthe (\d+) tagged challenges\b/gi,
    /\badd up to more than (\d+)\b/gi,
    /\bopens all (\d+)(?![\d+])/gi,
    /\b(\d+) challenges<\/p>/g,
    /\b\d+ of the (\d+)(?![\d+]) ·/g,
  ];
  for (const re of setSize) {
    for (const m of s.matchAll(re)) if (Number(m[1]) !== f.n) out.push(`"${m[0]}" — the bank tags ${f.n}`);
  }
  for (const m of s.matchAll(/\b(\d+) Easy, (\d+) Medium,? (?:and )?(\d+) Hard\b/g)) {
    const [e, md, h] = m.slice(1).map(Number);
    if (e !== f.easy || md !== f.medium || h !== f.hard) out.push(`"${m[0]}" — the bank gives ${f.easy}/${f.medium}/${f.hard}`);
  }
  for (const skill of CANONICAL_SKILLS) {
    const want = (f.dist.find(d => d.skill === skill) || { count: 0 }).count;
    for (const m of s.matchAll(new RegExp(`${rx(skill)} \\((\\d+)\\)`, 'g'))) {
      if (Number(m[1]) !== want) out.push(`"${m[0]}" — the bank gives ${want}`);
    }
  }
  return out;
}

describe('company tagged-set counts', () => {
  const F = { n: 36, easy: 4, medium: 14, hard: 18, dist: [{ skill: 'Querying Basics', count: 36 }, { skill: 'Joins', count: 18 }] };

  it('fixture: every stale shape is caught', () => {
    for (const bad of [
      '<p>the 35 challenges tagged Stripe in the SQL Quest bank</p>',
      '<meta content="35 hands-on SQL challenges tagged to Stripe-style payments">',
      '<a>Open all 35 Stripe-tagged challenges →</a>',
      '<p>Pro opens all 35, and the rest of the 300+ bank.</p>',
      '<p>the 35 tagged challenges lean on</p>',
      '<p>the counts add up to more than 35.</p>',
      '<p style="x">35 challenges</p>',
      "['100%','Querying Basics','35 of the 35 · SELECT']",
      '<p>(4 Easy, 14 Medium, 17 Hard)</p>',
      '<p>Querying Basics (35), Joins (18)</p>',
      '<p>Joins (17)</p>',
    ]) expect(findStaleCompanyCounts(bad, 'Stripe', F).length, bad).toBeGreaterThan(0);
  });

  it('fixture: current counts and unrelated numbers pass', () => {
    for (const good of [
      '<p>the 36 challenges tagged Stripe (4 Easy, 14 Medium, 18 Hard)</p>',
      '<a>Open all 36 Stripe-tagged challenges →</a>',
      '<p>Pro opens all 300+ challenges.</p>',
      '<p>Pro opens all 36, and the rest of the 300+ bank.</p>',
      "['100%','Querying Basics','36 of the 36 · SELECT']",
      '<p>Querying Basics (36), Joins (18)</p>',
      '<p>The first 3 of the 25 are free to try.</p>',
      '<p>Wise has 16 challenges tagged Wise.</p>',
      '<!-- was 35 challenges tagged Stripe -->',
    ]) expect(findStaleCompanyCounts(good, 'Stripe', F), good).toEqual([]);
  });

  it('every company page states the bank\'s tagged count', () => {
    const bank = loadBank();
    const pages = readCompanyPages(ROOT, {});
    expect(pages.length).toBeGreaterThanOrEqual(34);
    const bad = {};
    for (const p of pages) {
      const found = findStaleCompanyCounts(fs.readFileSync(path.join(ROOT, 'src', `${p.slug}.html`), 'utf8'), p.name, facts(bank, p.name));
      if (found.length) bad[p.slug] = found;
    }
    expect(bad).toEqual({});
  });

  it('the guard reads real sentences: the Stripe page states its set size at least five times', () => {
    const bank = loadBank();
    const f = facts(bank, 'Stripe');
    const html = fs.readFileSync(path.join(ROOT, 'src', 'stripe-sql-interview.html'), 'utf8');
    // Flip the page's own number and count how many phrases the guard sees.
    const flipped = html.replace(new RegExp(`\\b${f.n}\\b`, 'g'), String(f.n + 1));
    expect(findStaleCompanyCounts(flipped, 'Stripe', f).length).toBeGreaterThanOrEqual(5);
  });
});
