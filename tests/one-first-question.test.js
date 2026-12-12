// One first question per company page (founder, 2026-12-12).
//
// On the pages with a first screen, the hero button said "Solve Tesla
// question 1 now: Your First Window Function" (#168, the company banner's
// pick) while the block right under it said "Start with: Sensor Readings of
// Failed Units" (#250, chosen per dossier). Two "first" questions on one
// screen. Now both come from one function, firstScreenQuestion in
// scripts/company-first-screen.mjs (the hero reads it through
// pageFirstQuestion), and the hero's link opens what it names: the plain
// `?company=` link where the question is the banner's pick, `challenge=<id>`
// added where it is not.
//
// What this test holds, on every page whose first screen sits under a hero
// button, in the committed and the built copy:
//   - the question the hero button OPENS is the "Start with" question;
//   - on an M-02 page (`cta_hero_primary`) the question it NAMES is too;
//   - the tracking names do not move (`cta_hero_primary`, Capital One's
//     `cta_practice_card_data`, `cta_first_question`), so the series go on;
//   - the generator's two readers agree for every FIRST_SCREENS entry.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { URLSearchParams } from 'node:url';
import { FIRST_SCREENS, firstScreenQuestion, pageFirstQuestion, pageData } from '../scripts/company-first-screen.mjs';
import { loadBank, facts, COMPANY_SET_GATE_ON } from '../scripts/build-company-pages.mjs';
import { companyFirstQuestion } from '../src/utils/company-first-question.js';
import { SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { COMMITTED_ARCHETYPES } from '../scripts/committed-archetypes.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const unesc = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

let bank;
beforeAll(() => { bank = loadBank(); });

const keys = Object.keys(FIRST_SCREENS);
const copies = key => [`src/${key}-sql-interview.html`, `public/${key}-sql-interview/index.html`];

/** The hero's primary button and the first screen's "Start with" link, as the page has them. */
function readPage(html, key) {
  const track = FIRST_SCREENS[key].heroCta || 'cta_hero_primary';
  const at = html.indexOf('<section class="hero"');
  const end = html.indexOf('</section>', at);
  const hero = html.slice(at, end);
  const btn = hero.match(new RegExp(`<a href="([^"]*)" class="btn bp" data-track="${track}">([^<]*)</a>`));
  const start = html.match(/<!-- company-first-screen:start -->[\s\S]*?<!-- company-first-screen:end -->/);
  const sw = start && start[0].match(/<a href="\/app\/\?challenge=(\d+)&amp;src=[^"]*" data-track="cta_first_question"[^>]*>([^<]*)<\/a>/);
  return { track, btn, sw, startInHero: !!start && hero.includes('<!-- company-first-screen:start -->') };
}

describe('one first question: the hero button and "Start with" agree', () => {
  it('every first-screen page has both, in both copies', () => {
    expect(keys.length).toBeGreaterThanOrEqual(10);
    for (const key of keys) for (const rel of copies(key)) {
      const { btn, sw, startInHero } = readPage(read(rel), key);
      expect(btn, `${rel}: hero button`).not.toBeNull();
      expect(sw, `${rel}: "Start with" link`).not.toBeNull();
      expect(startInHero, `${rel}: the first screen sits in the hero`).toBe(true);
    }
  });

  it('the question the hero opens is the "Start with" question', () => {
    for (const key of keys) {
      const d = pageData(key);
      const f = facts(bank, d.name);
      // What a plain ?company= link opens: the app's company banner pick.
      const banner = companyFirstQuestion({ order: SQL_ROADMAP_CHALLENGE_ORDER, scoped: f.ordered, setGateOn: COMPANY_SET_GATE_ON, company: d.name, archetypes: COMMITTED_ARCHETYPES });
      for (const rel of copies(key)) {
        const { btn, sw } = readPage(read(rel), key);
        const href = unesc(btn[1]);
        const params = new URLSearchParams(href.slice(href.indexOf('?')));
        expect(params.get('company'), `${rel}: the hero link keeps its company`).toBe(d.name);
        const opens = params.get('challenge') ? Number(params.get('challenge')) : banner.id;
        expect(opens, `${rel}: the hero opens #${opens}, "Start with" is #${sw[1]} "${unesc(sw[2])}"`).toBe(Number(sw[1]));
      }
    }
  });

  it('on an M-02 page the hero names the "Start with" question, word for word', () => {
    for (const key of keys) {
      if (FIRST_SCREENS[key].heroCta) continue; // Capital One's button names no question
      for (const rel of copies(key)) {
        const { btn, sw } = readPage(read(rel), key);
        const named = unesc(btn[2]).match(/^Solve (.+?) question 1 now: (.+) — free, no sign-up$/);
        expect(named, `${rel}: "${unesc(btn[2])}"`).not.toBeNull();
        expect(named[2], rel).toBe(unesc(sw[2]));
      }
    }
  });

  it('the generator reads one source for both', () => {
    for (const key of keys) {
      const d = pageData(key);
      const f = facts(bank, d.name);
      const q = firstScreenQuestion(key, f, d);
      expect(q, key).not.toBeNull();
      expect(pageFirstQuestion(key, f, d).id, key).toBe(q.first.id);
      expect(q.first.difficulty === 'Hard' && !q.first.freePreview, `${key}: a locked Hard as question 1`).toBe(false);
    }
  });

  it('Capital One: question 1 is #275 on the hero, the first screen and the CodeSignal guide', () => {
    for (const rel of copies('capital-one')) {
      const { btn, sw } = readPage(read(rel), 'capital-one');
      expect(new URLSearchParams(unesc(btn[1]).split('?')[1]).get('challenge'), rel).toBe('275');
      expect(sw[1], rel).toBe('275');
    }
    const blog = fs.readdirSync(path.join(ROOT, 'src/blog')).find(f => /capital-one/.test(f) && /codesignal/.test(f));
    expect(blog, 'the Capital One CodeSignal blog guide').toBeTruthy();
    expect(read(`src/blog/${blog}`)).toMatch(/challenge=275\b/);
  });
});
