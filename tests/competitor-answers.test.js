// The competitor questions are answered in the first sentence (C1, 2026-12-12).
//
// Search Console, 90 days to 2026-12-12: people already shopping for paid SQL
// interview prep found these pages at positions 4–10 and did not click —
// "is datalemur free" 5.2 (82 impressions, 0 clicks) → /vs-datalemur/;
// "is stratascratch free" 4.8 (73, 0) and "stratascratch pricing" 5.4 (47, 0)
// → /vs-stratascratch/; "stratascratch vs datalemur" 4.2 (39, 0) and
// "stratascratch vs leetcode" 9.5 (86, 0) → /sql-practice-comparison/;
// "stratascratch" 6.6 (296, 0) → /stratascratch-alternatives/; "interview
// query alternatives" 7.3 (95, 0) → /datalemur-alternatives/. A first-page
// result with no clicks is a result whose snippet does not answer the
// question, so each page now answers it in its first sentence, its meta
// description and an FAQ entry, with the date the facts were read.
//
// This pins, per page:
//   - the answer-first block is the first paragraph under the H1, and its
//     first sentence after the question is the answer, dated;
//   - every dollar figure in that sentence (and in the description) is in the
//     dated read the sentence names — never a price from memory;
//   - the 2026-09-07 DataLemur claims ("a free tier exists", "free and
//     Premium-locked items") are gone: the 2026-12-12 read sees no free plan
//     and no lock markers;
//   - an FAQ entry answers the question with the same sentence, in the JSON-LD
//     and in the visible list alike;
//   - one disclosed line for SQL Quest ("ours") with an /app/?src=<slug> link.
// Facts: docs/reads/practice-sites-facts-2026-12-12.md (with its addendum).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { freeSolvesLabel } from '../src/utils/display-count.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

// A date on the page names the read its facts come from.
const READ_FOR_DATE = {
  '2026-12-12': 'docs/reads/practice-sites-facts-2026-12-12.md',
  '2026-12-07': 'docs/reads/competitors-2026-12-07.md',
  '2026-09-13': 'docs/reads/alternatives-facts-2026-09-13.md',
};
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Whole-number match: "$14" is not in a read because "$149" is.
const inText = (text, v) => new RegExp(`${escapeRe(v)}(?![\\d]|[.,]\\d)`).test(text);
const dollars = t => [...t.matchAll(/\$\d[\d,]*(?:\.\d+)?/g)].map(m => m[0].replace(/,$/, ''));
const datesIn = t => [...new Set([...t.matchAll(/\b(2026-\d{2}-\d{2})\b/g)].map(m => m[1]))];

const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const plain = h => decode(h.replace(/<a [\s\S]*?<\/a>/g, '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

// Every dollar figure must sit in a read the text itself dates, so a price
// carried from September cannot pass by being written next to "2026-12-12".
export function undatedPrices(text) {
  const reads = datesIn(text).map(d => READ_FOR_DATE[d]).filter(Boolean).map(read);
  if (!reads.length) return dollars(text).length ? ['(no dated read named)'] : [];
  return dollars(text).filter(v => !reads.some(r => inText(r, v)));
}

const answerBlock = html => {
  const m = html.match(/<p class="answer(?:-first)?" data-testid="answer-first"[^>]*>([\s\S]*?)<\/p>/);
  return m ? m[1] : null;
};
// "Is X free? Partly: …" → the sentence after the question. The comparison
// page opens "StrataScratch vs DataLemur: …" — that whole sentence.
const firstAnswerSentence = (text, question) => {
  const rest = question.endsWith('?') && text.startsWith(question) ? text.slice(question.length).trim() : text;
  const m = rest.match(/^[\s\S]*?\.(?=\s+[A-Z]|$)/);
  return m ? m[0] : rest;
};
const faqLd = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(m => JSON.parse(m[1])).find(o => o['@type'] === 'FAQPage');
const faqVisible = html => {
  const m = html.match(/const FAQS\s*=\s*(\[[\s\S]*?\n\]);/);
  return m ? JSON.parse(m[1]) : null;
};
const meta = (html, name) => decode((html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`)) || [])[1] || '');
const title = html => decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '');

const PAGES = [
  { slug: 'vs-datalemur', question: 'Is DataLemur free?', faq: 'Is DataLemur free?', titleHas: ['Is DataLemur Free?', 'Pricing'] },
  { slug: 'vs-stratascratch', question: 'Is StrataScratch free?', faq: 'Is StrataScratch free?', titleHas: ['Is StrataScratch Free?', 'Pricing'] },
  { slug: 'sql-practice-comparison', question: 'StrataScratch vs DataLemur', faq: 'DataLemur vs StrataScratch: which should I pick in December 2026?', titleHas: ['StrataScratch vs DataLemur', 'LeetCode'] },
];

describe('the dated-price check, on fixtures whose verdict is known', () => {
  it('passes a price in the read the text dates, fails one only in an older read or undated', () => {
    expect(undatedPrices('Premium is $24/month (read 2026-12-12).')).toEqual([]);
    expect(undatedPrices('Premium is $19/month (read 2026-12-12).')).toEqual(['$19']);
    expect(undatedPrices('Premium is $35/month.')).toEqual(['(no dated read named)']);
    expect(undatedPrices('Premium is $35/month (as listed 2026-09-13).')).toEqual([]);
  });
});

describe('each competitor question is answered in the first sentence, dated', () => {
  for (const pg of PAGES) {
    const html = read(`src/${pg.slug}.html`);
    it(`${pg.slug}: the answer-first block is the first paragraph under the H1`, () => {
      const at = html.indexOf('data-testid="answer-first"');
      expect(at, 'answer-first block').toBeGreaterThan(0);
      const afterH1 = html.slice(html.indexOf('</h1>'), html.lastIndexOf('<p', at));
      expect(afterH1, 'nothing but the H1 close before the answer').not.toMatch(/<p[\s>]/);
      expect(at).toBeLessThan(html.indexOf('<h2'));
    });

    it(`${pg.slug}: the first sentence answers "${pg.question}", dated, with every price in that date's read`, () => {
      const text = plain(answerBlock(html));
      expect(text.startsWith(pg.question), text.slice(0, 80)).toBe(true);
      const first = firstAnswerSentence(text, pg.question);
      if (pg.question.startsWith('Is ')) expect(first).toMatch(/^(Partly|Yes|No)\b/);
      expect(datesIn(first), first).toContain('2026-12-12');
      expect(dollars(first).length, 'the answer quotes the price').toBeGreaterThan(0);
      expect(undatedPrices(first)).toEqual([]);
      expect(undatedPrices(text)).toEqual([]);
    });

    it(`${pg.slug}: the title and meta description ask and answer it, dated`, () => {
      for (const t of pg.titleHas) expect(title(html)).toContain(t);
      const d = meta(html, 'description');
      expect(d.toLowerCase().startsWith(pg.question.toLowerCase()), d).toBe(true);
      expect(dollars(d).length).toBeGreaterThan(0);
      expect(datesIn(d), d).toContain('2026-12-12');
      expect(undatedPrices(d)).toEqual([]);
    });

    it(`${pg.slug}: an FAQ entry answers it with the same sentence, JSON-LD and visible alike`, () => {
      const ld = faqLd(html);
      const vis = faqVisible(html);
      const entry = ld.mainEntity.find(q => q.name === pg.faq);
      expect(entry, pg.faq).toBeTruthy();
      const first = firstAnswerSentence(plain(answerBlock(html)), pg.question);
      expect(entry.acceptedAnswer.text.startsWith(first), entry.acceptedAnswer.text.slice(0, 120)).toBe(true);
      expect(vis.map(([q, a]) => [q, a])).toEqual(ld.mainEntity.map(q => [q.name, q.acceptedAnswer.text]));
    });

    it(`${pg.slug}: one disclosed SQL Quest line with an app link carrying src=${pg.slug}`, () => {
      const block = answerBlock(html);
      expect(block).toMatch(new RegExp(`href="/app/\\?src=${pg.slug}"`));
      expect(plain(block)).toContain(freeSolvesLabel());
      expect(plain(block)).toMatch(/SQL Quest,? \(?ours\)?/);
      expect(block).not.toMatch(/\bunlimited\b|only platform|most[- ]asked/i);
    });
  }

  it('vs-datalemur no longer says DataLemur has a free tier or locked questions (gone from its pages on 2026-12-12)', () => {
    const body = read('src/vs-datalemur.html').replace(/<!--[\s\S]*?-->/g, '');
    expect(body).not.toMatch(/DataLemur has a free tier|free tier exists|a free sample of its list|Premium-locked|has free questions/i);
  });
});

describe('/sql-practice-comparison/ answers both X-vs-Y questions up front', () => {
  const html = read('src/sql-practice-comparison.html');
  it('the answer-first block answers StrataScratch vs LeetCode in its own sentence, dated to the LeetCode read', () => {
    const text = plain(answerBlock(html));
    const m = text.match(/StrataScratch vs LeetCode: [\s\S]*?\.(?=\s+[A-Z]|$)/);
    expect(m, 'StrataScratch vs LeetCode sentence').toBeTruthy();
    expect(datesIn(m[0])).toContain('2026-09-13');
    expect(undatedPrices(m[0])).toEqual([]);
    const faq = faqLd(html).mainEntity.find(q => q.name.startsWith('StrataScratch vs LeetCode'));
    expect(faq.acceptedAnswer.text.startsWith(m[0])).toBe(true);
  });

  it('a dated table sits under the answer, each column priced only from the read of its own date', () => {
    const at = html.indexOf('data-testid="answer-table"');
    expect(at).toBeGreaterThan(html.indexOf('data-testid="answer-first"'));
    expect(at).toBeLessThan(html.indexOf('<h2'));
    const table = html.slice(at, html.indexOf('</table>', at));
    const heads = [...table.match(/<thead>([\s\S]*?)<\/thead>/)[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(m => plain(m[1]));
    expect(heads.slice(1)).toEqual(['StrataScratch', 'DataLemur', 'LeetCode SQL 50', 'SQL Quest (ours)']);
    const rows = [...table.matchAll(/<tr><th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)]
      .map(m => [plain(m[1]), [...m[2].matchAll(/<td>([\s\S]*?)<\/td>/g)].map(c => plain(c[1]))]);
    const readOn = rows.find(([h]) => h === 'Read on');
    expect(readOn, 'Read on row').toBeTruthy();
    for (let col = 0; col < 3; col++) {
      const date = datesIn(readOn[1][col])[0];
      expect(READ_FOR_DATE[date], `${heads[col + 1]} read date`).toBeTruthy();
      const facts = read(READ_FOR_DATE[date]);
      for (const [h, cells] of rows) {
        for (const v of dollars(cells[col])) expect(inText(facts, v), `${heads[col + 1]} / ${h}: ${v} not in ${READ_FOR_DATE[date]}`).toBe(true);
      }
    }
  });
});

describe('the alternatives pages', () => {
  it('/stratascratch-alternatives/ opens by saying what StrataScratch is, what is free and what it costs, dated', () => {
    const html = read('src/stratascratch-alternatives.html');
    const text = plain(answerBlock(html));
    expect(text).toMatch(/^StrataScratch is /);
    const first = firstAnswerSentence(text, '');
    expect(first).toMatch(/free plan/);
    expect(datesIn(first)).toContain('2026-12-12');
    expect(undatedPrices(first)).toEqual([]);
    expect(answerBlock(html)).toMatch(/href="\/app\/\?src=stratascratch-alternatives"/);
  });

  it('/datalemur-alternatives/ answers "Interview Query alternatives" without quoting a price it could not read', () => {
    const html = read('src/datalemur-alternatives.html');
    const sec = html.slice(html.indexOf('id="interview-query-alternatives"'), html.indexOf('</section>', html.indexOf('id="interview-query-alternatives"')));
    expect(sec).toContain('<h2 class="fd">Interview Query alternatives</h2>');
    const text = plain(sec);
    expect(text).toMatch(/no Interview Query price is quoted/);
    expect(datesIn(text)).toEqual(expect.arrayContaining(['2026-12-07', '2026-12-12']));
    // Its only price is DataLemur's, from the read of the date beside it.
    expect(dollars(text)).toEqual(['$15']);
    expect(inText(read(READ_FOR_DATE['2026-12-12']), '$15')).toBe(true);
    expect(sec).toMatch(/href="\/app\/\?src=datalemur-alternatives"/);
    // The 429 is recorded in the read; no Interview Query page is built on it.
    expect(read(READ_FOR_DATE['2026-12-12'])).toMatch(/interviewquery\.com\/pricing[\s\S]{0,40}HTTP 429/);
    expect(fs.existsSync(path.join(ROOT, 'src/interview-query-alternatives.html')), 'a page needs a dated read of its prices first').toBe(false);
  });
});

// 2026-12-12 (coordinator, on this PR): /vs-datalemur/ carried
// "aggregateRating": 4.8 from 180 ratings in its SoftwareApplication JSON-LD,
// with no source anywhere. Self-serving review markup also breaks Google's
// review-snippet rules. No page — hand-written in src/ or generated into
// public/ — may emit rating or review counts in its structured data.
const RATING_KEYS = /"(?:aggregateRating|ratingCount|reviewCount|ratingValue)"\s*:/;
const htmlFiles = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return e.name === 'node_modules' ? [] : htmlFiles(p);
  return e.name.endsWith('.html') ? [p] : [];
});
export const ratingMarkup = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .filter(m => RATING_KEYS.test(m[1])).length;

describe('no page emits rating or review markup', () => {
  it('the check finds a rating in a fixture and passes one without', () => {
    expect(ratingMarkup('<script type="application/ld+json">{"@type":"SoftwareApplication","aggregateRating":{"ratingValue":"4.8","ratingCount":"180"}}</script>')).toBe(1);
    expect(ratingMarkup('<script type="application/ld+json">{"@type":"SoftwareApplication","offers":[]}</script>')).toBe(0);
    // A JS identifier like freePreviewCount is not structured data.
    expect(ratingMarkup('<script>const freePreviewCount = 6;</script>')).toBe(0);
  });

  it('no src or public page carries aggregateRating / ratingCount / reviewCount in its JSON-LD', () => {
    const hits = ['src', 'public'].flatMap(d => htmlFiles(path.join(ROOT, d)))
      .filter(f => ratingMarkup(fs.readFileSync(f, 'utf8')))
      .map(f => path.relative(ROOT, f));
    expect(hits).toEqual([]);
  });
});
