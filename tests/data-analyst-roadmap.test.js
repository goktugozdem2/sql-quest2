// /data-analyst-roadmap/ (2026-12-10, the founder's go: a data-analyst roadmap
// that ENDS AT THE INTERVIEW). What must never drift:
//
//   - six stages in order, each with what it is for and a "you're ready
//     when…" check; every stage before the interview ends with a line toward
//     the interview stage (the second opinion's worry: a roadmap draws
//     learners with no date, so every stage points at the dated plan);
//   - the interview stage: pick a company, set a date (the 2-week plan), the
//     readiness test (tracked), the company set, a timed mock;
//   - three role branches, each ending at the interview; the analyst row
//     links the Capital One page (G1 read of 2026-12-09);
//   - no claim about how often anything is asked or what employers require,
//     no course vendor or competitor named, no price of anyone's, no "best";
//   - the one company fact is candidate-reported, dated and sourced, and says
//     Capital One does not publish the format;
//   - counts only through bankCountLabel / freeSolvesLabel and the readiness
//     module; every app link carries src=roadmap; one primary CTA;
//   - FAQ JSON-LD equals the visible FAQ;
//   - the committed src page is what the generator writes; the page is in the
//     build, the sitemap, the lastmod manifest and llms.txt, and is linked in
//     the same commit from the homepage footer, /sql-interview-prep/,
//     /sql-exercises/, /after-the-sql-course/, /after-bootcamp/, the
//     beginners' page, the data analyst questions page and Capital One.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  RM_SLUG, RM_TITLE, RM_H1, RM_DESCRIPTION, RM_APP_SRC, RM_STAGES, RM_ROLES, RM_INTERVIEW_STEPS,
  RM_CAPITAL_ONE_SOURCE,
} from '../src/data/data-analyst-roadmap.js';
import { renderRoadmapPage, roadmapFaq } from '../scripts/build-data-analyst-roadmap.mjs';
import { loadQuestionBank } from '../scripts/question-slugs.mjs';
import { bankCountLabel, freeSolvesLabel } from '../src/utils/display-count.js';
import { QUESTIONS as READINESS_QUESTIONS } from '../src/data/readiness-questions.js';
import { RELATED, START, END, RM } from '../scripts/build-related-links.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const textOf = html => decode(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const HREF = `href="/${RM_SLUG}/"`;
const noRelated = s => s.replace(/<!-- related-links:start -->[\s\S]*?<!-- related-links:end -->/, '');

let bank; let html; let text; let main;

beforeAll(() => {
  ({ bank } = loadQuestionBank());
  html = renderRoadmapPage({ bank });
  text = textOf(html);
  main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
});

describe('the stages end at the interview', () => {
  it('six stages, in order, the interview last', () => {
    expect(RM_STAGES.map(s => s.id)).toEqual(['sql-foundations', 'analysis-sql', 'spreadsheet-bi', 'python', 'dbt-warehouse', 'interview']);
    const rendered = [...html.matchAll(/<section class="stage" id="([^"]+)" data-roadmap-stage="(\d+)">/g)];
    expect(rendered.map(m => m[1])).toEqual(RM_STAGES.map(s => s.id));
    expect(rendered.map(m => Number(m[2]))).toEqual(RM_STAGES.map((_, i) => i + 1));
  });

  it("every stage says what it is for and when you're ready", () => {
    for (const m of html.matchAll(/<section class="stage" id="([^"]+)"[\s\S]*?<\/section>/g)) {
      expect(m[0], m[1]).toContain("<dt>You're ready when</dt>");
      const forWhat = /<\/h3>\s*<p>([\s\S]*?)<\/p>/.exec(m[0]);
      expect(forWhat && textOf(forWhat[1]).length, `${m[1]} says what it is for`).toBeGreaterThan(80);
      const s = RM_STAGES.find(x => x.id === m[1]);
      expect(s.ready.length, m[1]).toBeGreaterThanOrEqual(2);
    }
  });

  it('every stage before the interview points toward it', () => {
    for (const s of RM_STAGES.filter(x => x.id !== 'interview')) {
      const sec = new RegExp(`<section class="stage" id="${s.id}"[\\s\\S]*?</section>`).exec(html)[0];
      const toward = /<p class="toward" data-roadmap-toward="([^"]+)">([\s\S]*?)<\/p>/.exec(sec);
      expect(toward, `${s.id} has no line toward the interview`).toBeTruthy();
      expect(toward[2], s.id).toContain('href="#interview"');
      expect(textOf(toward[2]).length, s.id).toBeGreaterThan(60);
    }
  });

  it('the interview stage: company, date, readiness test, company set, timed mock', () => {
    expect(RM_INTERVIEW_STEPS.map(s => s.h)).toEqual(['Pick a company', 'Set a date', 'Take the readiness test', 'Work the company set', 'Sit a timed mock']);
    const sec = /<section class="stage" id="interview"[\s\S]*?<\/section>/.exec(html)[0];
    for (const p of ['/sql-interview-prep/', '/capital-one-sql-interview/', '/sql-interview-prep-plan/', '/sql-mock-interview/']) expect(sec, p).toContain(`href="${p}"`);
    expect(sec).toContain('<a href="/sql-interview-readiness-test/" data-track="cta_roadmap_readiness"');
    expect(sec).toContain(`<a href="/app/?src=${RM_APP_SRC}" data-track="cta_roadmap_app"`);
  });

  it('three role branches, each ending at the interview; the analyst row links Capital One', () => {
    expect(RM_ROLES.map(r => r.id)).toEqual(['analyst', 'product', 'engineer']);
    for (const r of RM_ROLES) {
      expect(r.stages.at(-1), r.id).toBe('interview');
      for (const id of r.stages) expect(RM_STAGES.some(s => s.id === id), `${r.id} → ${id}`).toBe(true);
      expect(html, r.id).toContain(`<tr data-roadmap-role="${r.id}">`);
    }
    expect(RM_ROLES.find(r => r.id === 'engineer').stages).toContain('dbt-warehouse');
    expect(RM_ROLES.find(r => r.id === 'analyst').stages).not.toContain('dbt-warehouse');
    const analyst = /<tr data-roadmap-role="analyst">[\s\S]*?<\/tr>/.exec(html)[0];
    expect(analyst).toContain('href="/capital-one-sql-interview/"');
  });

  it('the SQL stages link the topic pages and the app; the tool stages endorse no vendor', () => {
    for (const p of ['/challenges/joins/', '/challenges/window-functions/', '/challenges/aggregation/', '/challenges/subqueries/', '/sql-join-interview-questions/']) {
      expect(main, p).toContain(`href="${p}"`);
    }
    for (const id of ['spreadsheet-bi', 'python']) {
      const sec = new RegExp(`<section class="stage" id="${id}"[\\s\\S]*?</section>`).exec(html)[0];
      expect(sec, id).toContain('SQL Quest does not teach');
      // no external link out of a tool stage: neutral wording, not a referral
      expect([...sec.matchAll(/href="(https?:[^"]+)"/g)].map(m => m[1]), id).toEqual([]);
    }
  });
});

describe('claims the page may not make', () => {
  it('no frequency claim and no claim about what employers require', () => {
    expect(text).not.toMatch(/\b(?:often|frequently|commonly|usually|typically|rarely|most[- ]asked|most[- ]tested|popular|in[- ]demand|always asked|every interview|top \d+)\b/i);
    expect(text).not.toMatch(/\b(?:employers?|hiring managers?|recruiters?|companies|the market)\s+(?:want|wants|require|requires|expect|expects|look for|looks for|demand|demands|prefer|prefers)\b/i);
    expect(text).not.toMatch(/\d+(?:\.\d+)?\s*%/);
  });

  it('names no course vendor or competitor, quotes no price, ranks no tool', () => {
    expect(text).not.toMatch(/\b(?:DataCamp|Coursera|Udemy|Dataquest|Maven|Noble Desktop|Simplilearn|365 Data Science|edX|Codecademy|DataLemur|StrataScratch|LeetCode|HackerRank|Interview ?Query|roadmap\.sh)\b/i);
    expect(text).not.toMatch(/[$€£]\s?\d/);
    expect(text).not.toMatch(/\bbest\b/i);
  });

  it('the one company fact is candidate-reported, dated, sourced, and says the format is not published', () => {
    const fact = /<p data-roadmap-company="capital-one">([\s\S]*?)<\/p>/.exec(html);
    expect(fact).toBeTruthy();
    const t = textOf(fact[1]);
    expect(t).toMatch(/^Candidate reports we read on \d{4}-\d{2}-\d{2}/);
    expect(t).toContain(RM_CAPITAL_ONE_SOURCE.read);
    expect(t).toContain('Capital One does not publish the format');
    const dossier = read(RM_CAPITAL_ONE_SOURCE.file);
    expect(dossier).toContain(`**Dossier date:** ${RM_CAPITAL_ONE_SOURCE.read}`);
    expect(dossier).toMatch(/candidates report Excel/);
    // nowhere else does the page describe a company's interview
    const rest = textOf(html.replace(fact[0], ''));
    expect(rest).not.toMatch(/\b(?:Capital One|Revolut|Meta)(?:'s)?\s+(?:interview|screen|assessment|online assessment)\s+(?:is|has|includes|asks|uses)\b/i);
  });
});

describe('counts, CTAs and the FAQ', () => {
  it('states counts only through the helpers and the readiness module', () => {
    expect(text).toContain(`Free accounts get ${freeSolvesLabel()}; Pro opens all ${bankCountLabel(bank.length)}.`);
    expect(text).not.toMatch(new RegExp(`\\b${bank.length}\\b`));
    const n = READINESS_QUESTIONS.length;
    const words = { 10: 'ten', 12: 'twelve' };
    expect(text).toContain(`Take the ${words[n] || n}-question readiness test`);
  });

  it('one primary CTA into the app with src=roadmap; every app link carries the door; the accent is on it only', () => {
    const bp = [...html.matchAll(/<a class="btn bp" href="([^"]+)" data-track="([^"]+)">/g)];
    expect(bp).toHaveLength(1);
    expect(decode(bp[0][1])).toBe(`/app/?src=${RM_APP_SRC}`);
    expect(bp[0][2]).toBe('cta_roadmap_practice');
    expect((html.match(/FFE34D/gi) || []).length).toBe(1);
    const appLinks = [...main.matchAll(/<a href="(\/app\/[^"]*)"([^>]*)>/g)];
    expect(appLinks.length).toBeGreaterThanOrEqual(2);
    for (const [, href, attrs] of appLinks) {
      expect(decode(href), href).toContain(`src=${RM_APP_SRC}`);
      expect(attrs, href).toMatch(/data-track="cta_roadmap_/);
    }
    for (const m of main.matchAll(/<a [^>]*href="\/sql-interview-readiness-test\/"[^>]*>/g)) {
      expect(m[0]).toMatch(/data-track="cta_roadmap_readiness/);
    }
  });

  it('every internal link is a sitemap page, an anchor on the page, or the app', () => {
    const sitemap = read('public/sitemap.xml');
    const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
    for (const [, href] of main.matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith('#')) { expect(ids.has(href.slice(1)), href).toBe(true); continue; }
      if (href.startsWith('/app/')) continue;
      expect(href, href).toMatch(/^\//);
      expect(sitemap, href).toContain(`<loc>https://sqlquest.app${href}</loc>`);
    }
  });

  it('title, H1 and description', () => {
    expect(RM_TITLE).toMatch(/^Data Analyst Roadmap\b/);
    expect(RM_H1).toMatch(/ends at the interview$/);
    expect(html).toContain(`<title>${RM_TITLE}</title>`);
    expect(html).toContain(`<meta name="description" content="${RM_DESCRIPTION}">`);
    expect(html).toContain(`<link rel="canonical" href="https://sqlquest.app/${RM_SLUG}/">`);
  });

  it('FAQ JSON-LD equals the visible FAQ, verbatim', () => {
    const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    const faq = ld.find(o => o['@type'] === 'FAQPage');
    const section = html.slice(html.indexOf('<section class="faq">'), html.indexOf('</section>', html.indexOf('<section class="faq">')));
    const visible = [...section.matchAll(/<h3>(.*?)<\/h3>\s*<p>(.*?)<\/p>/g)].map(m => [decode(m[1]), decode(m[2])]);
    expect(visible).toEqual(roadmapFaq());
    expect(faq.mainEntity.map(q => [q.name, q.acceptedAnswer.text])).toEqual(visible);
  });
});

describe('wiring and internal links', () => {
  it('the committed src page is what the generator writes', () => {
    expect(read(`src/${RM_SLUG}.html`)).toBe(html);
  });

  it('runs in the build before build-related-links and build-static-pages; sitemap, lastmod, llms.txt', () => {
    const build = JSON.parse(read('package.json')).scripts.build;
    expect(build).toContain('node scripts/build-data-analyst-roadmap.mjs');
    expect(build.indexOf('build-data-analyst-roadmap')).toBeLessThan(build.indexOf('build-related-links'));
    expect(build.indexOf('build-data-analyst-roadmap')).toBeLessThan(build.indexOf('build-static-pages'));
    const xml = read('public/sitemap.xml');
    const block = xml.slice(xml.indexOf('<!-- analyst-roadmap:start -->'), xml.indexOf('<!-- analyst-roadmap:end -->'));
    expect(block).toContain(`<loc>https://sqlquest.app/${RM_SLUG}/</loc>`);
    expect(xml.match(new RegExp(`<loc>https://sqlquest.app/${RM_SLUG}/</loc>`, 'g'))).toHaveLength(1);
    expect(read(`public/${RM_SLUG}/index.html`)).toContain('/track.js');
    expect(read('src/data/sitemap-lastmod.json')).toContain(`"/${RM_SLUG}/"`);
    expect(read('public/llms.txt')).toContain(`https://sqlquest.app/${RM_SLUG}/`);
  });

  it('is in the homepage footer, source and served', () => {
    for (const f of ['src/index.html', 'public/index.html']) {
      const footer = /<footer[\s\S]*?<\/footer>/.exec(read(f))[0];
      expect(footer, f).toContain(HREF);
    }
  });

  it('is linked by hand from /sql-interview-prep/ and /sql-exercises/, outside their generated blocks', () => {
    const hub = read('src/sql-interview-prep.html').replace(/<!-- company-grid:start -->[\s\S]*?<!-- company-grid:end -->/, '');
    expect(noRelated(hub)).toContain(HREF);
    const ex = read('src/sql-exercises.html').replace(/<!-- (solutions|topic-traps):start -->[\s\S]*?<!-- \1:end -->/g, '');
    expect(noRelated(ex)).toContain(HREF);
    for (const f of ['public/sql-interview-prep/index.html', 'public/sql-exercises/index.html']) expect(read(f), f).toContain(HREF);
  });

  it('the related-links registry links it from the after-course pages, the beginners\' page, the analyst questions page and Capital One', () => {
    expect(RM).toBe(`/${RM_SLUG}/`);
    const sources = {
      'after-the-sql-course.html': 'after-the-sql-course',
      'after-bootcamp.html': 'after-bootcamp',
      'learn-sql-for-beginners.html': 'learn-sql-for-beginners',
      'sql-interview-questions-data-analyst.html': 'sql-interview-questions-data-analyst',
      'capital-one-sql-interview.html': 'capital-one-sql-interview',
    };
    for (const [rel, slug] of Object.entries(sources)) {
      expect(RELATED[rel]?.links.map(([h]) => h), rel).toContain(RM);
      const built = read(`public/${slug}/index.html`);
      const block = built.slice(built.indexOf(START), built.indexOf(END));
      expect(block, slug).toContain(HREF);
    }
  });
});
