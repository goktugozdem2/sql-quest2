// /sql-join-interview-questions/ (2026-12-09; the founder's request for a page
// built from the joins pack, 372-379; GSC: the anti-join and fan-out queries
// sat on page one with no clicks). What must never drift:
//
//   - the page cites every challenge of the pack and two to four older join
//     challenges, each with a card linking the app (src=join-questions,
//     tracked) and its /questions/ page, Free or Pro as the question pages say;
//   - it gives away no answer the product sells: no reference solution, no
//     hint of a cited challenge, no mock answer, no query block at all;
//   - no claim about how often anything is asked, and no company names;
//   - counts only through bankCountLabel / freeSolvesLabel;
//   - its intent is distinct from /challenges/joins/ and /blog/sql-anti-join/:
//     its own title and H1, and an intro that links both and says how it differs;
//   - FAQ JSON-LD equals the visible FAQ; one primary CTA, the only accent;
//   - the committed src page is what the generator writes, and the page is in
//     the build, the sitemap, and linked (in the same commit) from the joins
//     topic page, /sql-exercises/, the three join posts, the join trap pages
//     and every question page it cites (CLAUDE.md, "Search-engine indexing").
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  JQ_SLUG, JQ_TITLE, JQ_H1, JQ_FAQ, JQ_CHALLENGES, JQ_CTA_CHALLENGE, JQ_APP_SRC, JQ_TRAPS, JQ_GROUPS,
} from '../src/data/sql-join-questions.js';
import { renderJoinQuestionsPage, playableFree } from '../scripts/build-join-questions-page.mjs';
import { loadQuestionBank, questionSlugs } from '../scripts/question-slugs.mjs';
import { bankCountLabel, freeSolvesLabel } from '../src/utils/display-count.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = p => fs.existsSync(path.join(ROOT, p));
const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const textOf = html => decode(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const squash = s => String(s).replace(/[`*]/g, '').replace(/;\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
const HREF = `href="/${JQ_SLUG}/"`;

let bank; let slugs; let byId; let mocks; let html; let text;

beforeAll(() => {
  ({ bank } = loadQuestionBank());
  slugs = questionSlugs(bank);
  byId = new Map(bank.map(c => [c.id, c]));
  const sb = { window: {}, console: { log() {}, warn() {} } };
  vm.createContext(sb);
  vm.runInContext(read('src/data/mock-interviews.js'), sb);
  mocks = sb.window.mockInterviewsData;
  html = renderJoinQuestionsPage({ bank, slugs });
  text = textOf(html);
});

describe('the cards', () => {
  it('cites all of 372-379 and two to four older join challenges, each once', () => {
    expect(new Set(JQ_CHALLENGES).size).toBe(JQ_CHALLENGES.length);
    for (let id = 372; id <= 379; id++) expect(JQ_CHALLENGES, `challenge ${id}`).toContain(id);
    const older = JQ_CHALLENGES.filter(id => id < 372);
    expect(older.length).toBeGreaterThanOrEqual(2);
    expect(older.length).toBeLessThanOrEqual(4);
    for (const id of older) {
      const c = byId.get(id);
      expect(c, `challenge ${id}`).toBeTruthy();
      expect([...(c.skills || []), c.category].join(' '), `challenge ${id} is a join question`).toMatch(/join/i);
    }
  });

  it('every card says what it tests and its trap, and links the app and the question page', () => {
    const cards = [...html.matchAll(/<article class="card" id="q-(\d+)" data-join-question="\1">([\s\S]*?)<\/article>/g)];
    expect(cards.map(m => Number(m[1]))).toEqual(JQ_CHALLENGES);
    for (const [, id, body] of cards) {
      const c = byId.get(Number(id));
      expect(body, id).toContain('<dt>What it tests</dt>');
      expect(body, id).toContain('<dt>The trap</dt>');
      expect(body, id).toContain(`href="/questions/${slugs.get(c.id)}/"`);
      expect(body, id).toContain(`<a class="btn bo" href="/app/?challenge=${c.id}&amp;src=${JQ_APP_SRC}" data-track="cta_joinq_challenge" data-track-challenge="${c.id}">`);
      expect(body, id).toContain(`<span class="tag">${c.difficulty}</span><span class="tag">${playableFree(c) ? 'Free' : 'Pro'}</span>`);
    }
    // the Hard one in the pack is Pro, and its button says so
    expect(playableFree(byId.get(379))).toBe(false);
    expect(cards.find(m => m[1] === '379')[2]).toContain('Open it (Pro)');
  });
});

describe('the page gives away no answer the product sells', () => {
  it('no reference solution, no mock answer, no query block', () => {
    expect(html).not.toMatch(/<pre[\s>]/);
    const flat = squash(text);
    const leaked = bank.filter(c => c.solution && squash(c.solution).length > 40 && flat.includes(squash(c.solution)));
    expect(leaked.map(c => c.id)).toEqual([]);
    const answers = mocks.flatMap(m => m.questions.flatMap(q => [q.solution, q.verify?.sql, ...(q.codeSnippets || []).map(s => s.sql)]))
      .filter(Boolean).map(squash).filter(s => s.length > 40);
    expect(answers.filter(a => flat.includes(a))).toEqual([]);
  });

  it('no hint of a cited challenge, in either language, and no sentence of it', () => {
    const flat = squash(text);
    for (const id of JQ_CHALLENGES) {
      const c = byId.get(id);
      for (const hint of [c.hint, c.hint_tr].filter(Boolean)) {
        expect(flat.includes(squash(hint)), `challenge ${id}'s hint`).toBe(false);
        for (const sentence of hint.split(/(?<=[.!?])\s+/).filter(s => s.length > 50)) {
          expect(flat.includes(squash(sentence)), `challenge ${id}'s hint sentence "${sentence}"`).toBe(false);
        }
      }
    }
  });

  it('makes no claim about how often anything is asked, and names no company', () => {
    expect(text).not.toMatch(/\b(?:often|frequently|commonly|most[- ]asked|popular|every interview|always asked|top \d+|classic)\b/i);
    expect(text).not.toMatch(/\b(?:Google|Meta|Amazon|Apple|Netflix|Microsoft|Capital One|Revolut|Stripe|Wise|JPMorgan|Uber|Airbnb|FAANG)\b/);
  });

  it('states counts only through the helpers', () => {
    expect(text).toContain(`Free accounts get ${freeSolvesLabel()}; Pro opens all ${bankCountLabel(bank.length)}.`);
    expect(text).not.toMatch(new RegExp(`\\b${bank.length}\\b`));
  });
});

describe('its own intent, the head, the FAQ and the CTA', () => {
  it('title and H1 say "SQL join interview questions" and differ from the topic page and the anti-join post', () => {
    expect(JQ_TITLE).toMatch(/^SQL Join Interview Questions\b/);
    expect(JQ_H1).toMatch(/^SQL join interview questions\b/);
    expect(html).toContain(`<title>${JQ_TITLE}</title>`);
    expect(html).toContain(`<link rel="canonical" href="https://sqlquest.app/${JQ_SLUG}/">`);
    for (const f of ['src/challenges/joins.html', 'src/blog/sql-anti-join.html']) {
      const other = /<title>([^<]*)<\/title>/.exec(read(f))[1];
      expect(other, f).not.toMatch(/interview questions/i);
      const h1 = textOf(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(read(f))[1]);
      expect(h1.toLowerCase(), f).not.toContain('interview questions');
    }
  });

  it('the intro says what the page is not, and links the topic page and the anti-join post', () => {
    const intro = html.slice(html.indexOf('<p class="answer"'), html.indexOf('<section class="grp"'));
    expect(intro).toContain("from the interviewer's side");
    expect(intro).toContain('href="/challenges/joins/"');
    expect(intro).toContain('href="/blog/sql-anti-join/"');
    expect(textOf(intro)).toContain('This page is not a list of every join exercise');
  });

  it('FAQ JSON-LD equals the visible FAQ, verbatim', () => {
    const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    const faq = ld.find(o => o['@type'] === 'FAQPage');
    const section = html.slice(html.indexOf('<section class="faq">'), html.indexOf('</section>', html.indexOf('<section class="faq">')));
    const visible = [...section.matchAll(/<h3>(.*?)<\/h3>\s*<p>(.*?)<\/p>/g)].map(m => [decode(m[1]), decode(m[2])]);
    expect(visible).toEqual(JQ_FAQ);
    expect(faq.mainEntity.map(q => [q.name, q.acceptedAnswer.text])).toEqual(visible);
  });

  it('one primary CTA, tracked, into an Easy a free account can play; the accent is on it only', () => {
    const bp = [...html.matchAll(/<a class="btn bp" href="([^"]+)" data-track="([^"]+)">/g)];
    expect(bp).toHaveLength(1);
    expect(decode(bp[0][1])).toBe(`/app/?challenge=${JQ_CTA_CHALLENGE}&src=${JQ_APP_SRC}`);
    expect(bp[0][2]).toBe('cta_joinq_practice');
    const c = byId.get(JQ_CTA_CHALLENGE);
    expect(c.difficulty).toBe('Easy');
    expect(playableFree(c)).toBe(true);
    expect((html.match(/FFE34D/gi) || []).length).toBe(1);
    // every app link on the page carries the page's src, so the funnel reads it
    for (const m of html.matchAll(/href="(\/app\/[^"]*)"/g)) expect(decode(m[1]), m[1]).toContain(`src=${JQ_APP_SRC}`);
  });

  it('links the joins topic page, the three join posts and the join trap pages', () => {
    for (const p of ['/challenges/joins/', '/blog/sql-anti-join/', '/blog/left-join-vs-inner-join/', '/blog/sql-joins-explained/', '/sql-join-fan-out/', '/sql-not-in-null/']) {
      expect(html, p).toContain(`href="${p}"`);
    }
  });
});

describe('wiring', () => {
  it('the committed src page is what the generator writes', () => {
    expect(read(`src/${JQ_SLUG}.html`)).toBe(html);
  });

  it('runs in the build before build-related-links and build-static-pages, and the built page is in the sitemap', () => {
    const build = JSON.parse(read('package.json')).scripts.build;
    expect(build).toContain('node scripts/build-join-questions-page.mjs');
    expect(build.indexOf('build-join-questions-page')).toBeLessThan(build.indexOf('build-related-links'));
    expect(build.indexOf('build-join-questions-page')).toBeLessThan(build.indexOf('build-static-pages'));
    const xml = read('public/sitemap.xml');
    const block = xml.slice(xml.indexOf('<!-- join-questions:start -->'), xml.indexOf('<!-- join-questions:end -->'));
    expect(block).toContain(`<loc>https://sqlquest.app/${JQ_SLUG}/</loc>`);
    expect(xml.match(new RegExp(`<loc>https://sqlquest.app/${JQ_SLUG}/</loc>`, 'g'))).toHaveLength(1);
    expect(read(`public/${JQ_SLUG}/index.html`)).toContain('/track.js');
    expect(read('src/data/sitemap-lastmod.json')).toContain(`"/${JQ_SLUG}/"`);
    expect(read('public/llms.txt')).toContain(`https://sqlquest.app/${JQ_SLUG}/`);
  });

  it('is linked from the joins topic page in its own content, and from /sql-exercises/ outside its generated blocks', () => {
    const joins = read('src/challenges/joins.html').replace(/<!-- related-links:start -->[\s\S]*?<!-- related-links:end -->/, '');
    expect(joins).toContain(HREF);
    const ex = read('src/sql-exercises.html').replace(/<!-- (solutions|topic-traps):start -->[\s\S]*?<!-- \1:end -->/g, '');
    expect(ex).toContain(HREF);
    for (const f of ['public/challenges/joins/index.html', 'public/sql-exercises/index.html']) expect(read(f), f).toContain(HREF);
  });

  it('is linked from the three join posts and from every join trap page', () => {
    for (const p of ['sql-anti-join', 'left-join-vs-inner-join', 'sql-joins-explained']) {
      expect(read(`src/blog/${p}.html`), p).toContain(HREF);
      expect(read(`public/blog/${p}/index.html`), p).toContain(HREF);
    }
    expect(JQ_TRAPS).toEqual(expect.arrayContaining(['sql-not-in-null', 'sql-join-fan-out']));
    for (const t of JQ_TRAPS) expect(read(`public/${t}/index.html`), t).toContain(HREF);
    // a trap page that is not about joins does not link it
    expect(read('public/sql-average-of-averages/index.html')).not.toContain(HREF);
  });

  it('every cited question page links back, and one it does not cite does not', () => {
    for (const id of JQ_CHALLENGES) expect(read(`public/questions/${slugs.get(id)}/index.html`), `question ${id}`).toContain(HREF);
    const other = bank.find(c => !JQ_CHALLENGES.includes(c.id) && exists(`public/questions/${slugs.get(c.id)}/index.html`));
    expect(read(`public/questions/${slugs.get(other.id)}/index.html`)).not.toContain(HREF);
  });

  it('every card group has at least one card and a heading', () => {
    for (const g of JQ_GROUPS) {
      expect(g.cards.length, g.id).toBeGreaterThan(0);
      expect(html).toContain(`<section class="grp" id="${g.id}">`);
    }
  });
});
