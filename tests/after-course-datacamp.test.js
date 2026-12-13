// /after-the-sql-course/ — "Finished a DataCamp SQL track?" (2026-12-10,
// founder's go; idea 5 of the read named in READ below).
//
// What must never drift:
//   - every sentence on the page (source and both built copies, JSON-LD and
//     meta included) that names DataCamp is one of DATACAMP_SENTENCES;
//   - a sourced sentence cites a row of the dated read that the read marks
//     usable on pages, and every number in it is in that row;
//   - no DataCamp price anywhere: row P1 of the read says no figure is safe;
//   - no claim that DataCamp lacks something (no "no", "never", "without" …
//     in a DataCamp sentence) — the tone is complementary;
//   - the first week's challenges are the first Medium of each PLAN_STAGES
//     stage in curriculum order (SQL_ROADMAP_CHALLENGE_ORDER), never raw bank
//     order, never Hard, never sector or the Revolut set;
//   - one data-track CTA in the section, the readiness test, on a page that
//     still declares its landing variant;
//   - the free amount is freeSolvesLabel(); the committed page is what the
//     generator produces today.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  DATACAMP_SENTENCES, PLAN_STAGES, READ_DATE, PRACTICE_POST_URL, CTA_TRACK, REVOLUT_SET,
  loadContext, renderPage,
} from '../scripts/build-after-course-plan.mjs';
import { SQL_ROADMAP_STAGES, SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { freeSolvesLabel } from '../src/utils/display-count.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = 'src/after-the-sql-course.html';
const READ = 'docs/reads/datacamp-2026-12-09.md';
const BUILT = ['public/after-the-sql-course/index.html', 'public/after-the-sql-course.html'];
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&mdash;/g, '—').replace(/&amp;/g, '&');
/** Everything a reader or a crawler sees, as separate chunks: each block
 *  element's text, each meta content, each JSON-LD string value. */
const BLOCK = /^(p|h[1-6]|li|div|section|title|footer|blockquote|ol|ul|br|main|nav|aside|article|header)$/i;
const chunksOf = html => {
  const out = [];
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    const walk = v => (typeof v === 'string' ? out.push(v) : v && typeof v === 'object' && Object.values(v).forEach(walk));
    walk(JSON.parse(m[1]));
  }
  for (const m of html.matchAll(/<meta[^>]*content="([^"]*)"[^>]*>/g)) out.push(decode(m[1]));
  const body = html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<meta[^>]*>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/?([a-z0-9]+)[^>]*>/gi, (_, tag) => (BLOCK.test(tag) ? '\n' : ' '));
  for (const line of decode(body).split('\n')) out.push(line);
  return out.map(c => c.replace(/\s+/g, ' ').trim()).filter(Boolean);
};
/** A sentence ends at a full stop followed by a space and a capital or a quote. */
const sentencesOf = html => chunksOf(html).flatMap(c => c.split(/(?<=\.)\s+(?=[A-Z"“(])/)).map(s => s.trim()).filter(Boolean);
const textOf = html => chunksOf(html).join(' ');
const section = html => {
  const a = html.indexOf('<!-- course-next:start -->');
  const b = html.indexOf('<!-- course-next:end -->');
  expect(a, 'course-next:start').toBeGreaterThan(-1);
  expect(b, 'course-next:end').toBeGreaterThan(a);
  return html.slice(a, b);
};
const numbersIn = s => (s.replace(READ_DATE, '').match(/\d+(?:\.\d+)?/g) || []);

const PRICE = /\$|€|£|₹|\bUSD\b|\bINR\b|\bprices?\b|\bpriced\b|\bcosts?\b|per month|a month|\/mo\b|\bbilled\b|\bdiscount|% off|\bcheaper\b|\bexpensive\b/i;
const ABSENCE = /\b(no|not|never|none|nothing|lacks?|lacking|without|doesn'?t|does not|isn'?t|only|missing|fails?)\b/i;

let page; let built; let readText; let cx;
beforeAll(() => {
  page = read(SRC);
  built = BUILT.map(f => [f, read(f)]);
  readText = read(READ);
  cx = loadContext();
});

/** The read's table row for an id, e.g. "| T1 | …". */
const rowOf = id => readText.split('\n').find(l => l.startsWith(`| ${id} |`));

describe('the DataCamp facts stand on the dated read', () => {
  it('the read is the one dated in the generator', () => {
    expect(READ).toContain(READ_DATE);
    expect(readText).toContain(`read ${READ_DATE}`);
  });

  it('the read still says no DataCamp price is safe to quote (row P1)', () => {
    const p1 = rowOf('P1');
    expect(p1, 'row P1').toBeTruthy();
    expect(p1).toMatch(/\*\*No\.\*\*/);
  });

  for (const s of DATACAMP_SENTENCES) {
    it(`"${s.key}" names no price and claims nothing DataCamp lacks`, () => {
      expect(s.text, 'a DataCamp sentence names DataCamp').toMatch(/DataCamp|^Its /);
      expect(s.text).not.toMatch(PRICE);
      expect(s.text, 'an absence claim about DataCamp').not.toMatch(ABSENCE);
    });

    if (s.row) {
      it(`"${s.key}" cites row ${s.row}, usable on pages, and every number in it is in that row`, () => {
        const row = rowOf(s.row);
        expect(row, `row ${s.row} in ${READ}`).toBeTruthy();
        const usable = row.split('|').map(c => c.trim()).filter(Boolean).pop();
        expect(usable, `row ${s.row} usable on pages`).toMatch(/^yes/);
        for (const n of numbersIn(s.text)) expect(row, `${n} in row ${s.row}`).toMatch(new RegExp(`(?<![\\d.])${n.replace('.', '\\.')}(?![\\d])`));
      });
    } else {
      it(`"${s.key}" only names DataCamp: it carries no number but the read's date`, () => {
        expect(numbersIn(s.text)).toEqual([]);
      });
    }
  }
});

describe('every DataCamp sentence on the page is an allowed one', () => {
  const allowed = new Set(DATACAMP_SENTENCES.map(s => s.text));
  const check = (label, html) => {
    const named = sentencesOf(html).filter(s => /datacamp/i.test(s));
    expect(named.length, `${label}: DataCamp is named`).toBeGreaterThan(0);
    const stray = named.filter(s => !allowed.has(s));
    expect(stray, `${label}: DataCamp sentences outside DATACAMP_SENTENCES`).toEqual([]);
    // "Its …" sentences inherit DataCamp from the one before; they live only in the section.
    for (const s of DATACAMP_SENTENCES.filter(x => /^Its /.test(x.text))) {
      expect(section(html), `${label}: "${s.key}"`).toContain(s.text);
    }
  };
  it('the source page', () => check(SRC, page));
  for (const f of BUILT) it(f, () => check(f, built.find(([n]) => n === f)[1]));

  it('no price beside DataCamp anywhere on the page, and none in the section at all', () => {
    for (const [label, html] of [[SRC, page], ...built]) {
      for (const s of sentencesOf(html).filter(x => /datacamp/i.test(x))) expect(s, label).not.toMatch(PRICE);
      expect(textOf(section(html)), `${label}: section`).not.toMatch(PRICE);
    }
  });

  it('the link to DataCamp\'s practice post is the URL the read cites (row I3)', () => {
    expect(rowOf('I3')).toContain(PRACTICE_POST_URL);
    const external = [...section(page).matchAll(/href="(https?:[^"]+)"/g)].map(m => m[1]);
    expect(external).toEqual([PRACTICE_POST_URL]);
  });
});

describe('the first week follows the curriculum, not raw bank order', () => {
  const planIds = html => [...section(html).matchAll(/href="\/questions\/([^/]+)\/"/g)].map(m => {
    const id = [...cx.slugs.entries()].find(([, slug]) => slug === m[1])?.[0];
    expect(id, `/questions/${m[1]}/ is a real question page`).toBeTruthy();
    return id;
  });

  it('one challenge per PLAN_STAGES stage, each the first free Medium of its stage', () => {
    const ids = planIds(page);
    expect(ids.length).toBe(PLAN_STAGES.length);
    ids.forEach((id, i) => {
      const stage = SQL_ROADMAP_STAGES.find(s => s.id === PLAN_STAGES[i]);
      expect(stage.challengeIds, `day ${i + 2} #${id} in stage ${stage.id}`).toContain(id);
      const c = cx.byId.get(id);
      expect(c.difficulty, `#${id}`).toBe('Medium');
      expect(cx.sectorIds.has(id), `#${id} sector`).toBe(false);
      expect(id >= REVOLUT_SET[0] && id <= REVOLUT_SET[1], `#${id} Revolut set`).toBe(false);
      const earlierMedium = stage.challengeIds.filter(o =>
        SQL_ROADMAP_CHALLENGE_ORDER.get(o) < SQL_ROADMAP_CHALLENGE_ORDER.get(id)
        && cx.byId.get(o)?.difficulty === 'Medium' && !cx.sectorIds.has(o));
      expect(earlierMedium, `a Medium before #${id} in ${stage.id}'s curriculum order`).toEqual([]);
    });
  });

  it('the days run in curriculum order', () => {
    const pos = planIds(page).map(id => SQL_ROADMAP_CHALLENGE_ORDER.get(id));
    expect(pos).toEqual(pos.slice().sort((a, b) => a - b));
  });

  it('the generator never picks over the raw bank (source guard)', () => {
    const src = read('scripts/build-after-course-plan.mjs');
    expect(src).not.toMatch(/\b(bank|challenges)\s*\.\s*(find|filter)\s*\(/);
    expect(src).toContain('SQL_ROADMAP_CHALLENGE_ORDER');
  });
});

describe('the section on the page', () => {
  it('the committed page is what the generator produces today', () => {
    expect(renderPage(page, cx)).toBe(page);
  });

  it('both built copies carry the same section', () => {
    for (const [f, html] of built) expect(section(html), f).toBe(section(page));
  });

  it('one data-track CTA, to the readiness test, on a page that declares its landing variant', () => {
    const s = section(page);
    const tracks = [...s.matchAll(/<a [^>]*data-track="([^"]+)"[^>]*>/g)];
    expect(tracks.map(m => m[1])).toEqual([CTA_TRACK]);
    expect(tracks[0][0]).toContain('href="/sql-interview-readiness-test/"');
    expect(page).toMatch(/const LANDING_VARIANT = 'after_course_v1';/);
    for (const [f, html] of built) expect(html, `${f} loads /track.js`).toContain('src="/track.js"');
  });

  it('says the free amount through freeSolvesLabel()', () => {
    expect(textOf(section(page))).toContain(freeSolvesLabel());
  });
});
