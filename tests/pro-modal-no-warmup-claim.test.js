// The Pro modal must not sell Warm-Up. Warm-ups are free for everyone
// (10 a day, CLAUDE.md "what is free"), and the bank holds ~130 questions,
// so "200+ warm-up questions" as a Pro benefit was false twice over.
// Removed 2026-12-07 (founder: decide it yourself).
//
// The same claim ("the full Warm-Up bank" in Pro's list) outlived the modal
// on the homepage's Offer JSON-LD, /vs-datalemur/ (pricing card + table) and
// llms.txt — the homepage's own FAQ said warm-ups were free two lines lower.
// The site half below scans every static page, the llms.txt template and the
// page generators, so a Pro list cannot pick warm-ups up again.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), 'utf8');
const app = read('src/app.jsx');

describe('Pro modal copy: no warm-up claim', () => {
  it('no "N+ warm-up" count appears anywhere in the app', () => {
    expect(app).not.toMatch(/\d+\+\s*warm-?ups?\b/i);
  });
  it('the Pro feature list does not name warm-ups', () => {
    const start = app.indexOf('const renderProFeatureList');
    expect(start).toBeGreaterThan(0);
    const block = app.slice(start, app.indexOf('.map(feat =>', start));
    expect(block).not.toMatch(/warm-?up/i);
  });
});

// ---------------------------------------------------------------------------
// The site: pages, llms.txt template, generators, content data.

const listDir = (rel, re) => {
  const dir = new URL(rel, root);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => re.test(f)).map((f) => rel + f);
};

const PAGES = [
  ...listDir('src/', /\.html$/),
  ...listDir('src/blog/', /\.html$/),
  ...listDir('src/challenges/', /\.html$/),
];
const LLMS = 'src/llms.template.md';
const GENERATORS = listDir('scripts/', /^build-.*\.(mjs|js)$/);
const DATA = listDir('src/data/', /\.js$/).filter((f) => !f.endsWith('warm-up-questions.js'));
const ALL = [...PAGES, LLMS, ...GENERATORS, ...DATA, 'src/app.jsx'];

const bankSize = (() => {
  const sandbox = { window: {} };
  vm.runInNewContext(read('src/data/warm-up-questions.js'), sandbox);
  return sandbox.window.warmUpQuizBank.length;
})();

// "full Warm-Up bank", "the entire warm-up set", "warm-up library" — the
// shapes a Pro list uses. A page that says warm-ups are free never needs them.
const BANK_PHRASE = /\b(?:full|whole|entire|complete)\s+warm-?ups?\b|\bwarm-?ups?\s+(?:bank|library)\b/i;

// Warm-ups named next to SQL Quest's paid side, without the word "free".
const PRO_MARKER = /\bPro\s+(?:adds|opens|unlocks|includes|gives)\b|\bwith Pro\b|\bPro features?\b|\$29\s*(?:\/|a\s)\s*mo|\$99\s*(?:\/|a\s)\s*y/i;

const segments = (text) => text
  .split(/<\/?(?:p|li|div|td|th|tr|h\d)\b[^>]*>|\n|(?<=[.!?;])\s+(?=[A-Z"'])/)
  .map((s) => s.trim())
  .filter(Boolean);

function findWarmupProClaims(text) {
  const hits = [];
  const count = text.match(/\b\d[\d,]*\+\s*(?:daily\s+)?warm-?ups?\b/i);
  if (count) hits.push(`count: ${count[0]}`);
  for (const m of text.matchAll(/\b(\d[\d,]*)\s+(?:daily\s+)?warm-?up\s+(?:questions|exercises|quizzes)\b/gi)) {
    if (Number(m[1].replace(/,/g, '')) > bankSize) hits.push(`count over bank (${bankSize}): ${m[0]}`);
  }
  const phrase = text.match(BANK_PHRASE);
  if (phrase) hits.push(`bank phrase: ${phrase[0]}`);
  for (const seg of segments(text)) {
    if (/warm-?up/i.test(seg) && PRO_MARKER.test(seg) && !/\bfree\b|ücretsiz/i.test(seg)) {
      hits.push(`pro segment: ${seg.slice(0, 160)}`);
    }
  }
  return hits;
}

// Pro's own blocks: the paid Offer in JSON-LD, the llms.txt Pro line, and the
// HTML "Pro adds:" lists. Inside these, warm-ups may not appear at all.
function proBlocks(rel, text) {
  const blocks = [];
  if (rel.endsWith('.html')) {
    for (const m of text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let json;
      try { json = JSON.parse(m[1]); } catch { continue; }
      const walk = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) { node.forEach(walk); return; }
        const t = [].concat(node['@type'] || []);
        const price = node.price ?? node.priceSpecification?.price;
        if (t.includes('Offer') && price != null && Number(price) > 0) {
          blocks.push(`Offer ${price}: ${node.description || ''} ${node.name || ''}`);
        }
        Object.values(node).forEach(walk);
      };
      walk(json);
    }
    for (const m of text.matchAll(/>\s*(?:Pro adds|Pro includes|What you get with Pro)[^<]*<\/p>([\s\S]*?)<\/div>/gi)) {
      blocks.push(m[1]);
    }
  }
  if (rel === LLMS) {
    for (const line of text.split('\n')) if (/^\s*-\s*\*\*Pro\*\*/.test(line)) blocks.push(line);
  }
  return blocks;
}

describe('Site copy: warm-ups are never sold as Pro', () => {
  it('scans the pages, the llms.txt template and the generators', () => {
    expect(PAGES.length).toBeGreaterThan(80);
    expect(PAGES).toContain('src/index.html');
    expect(PAGES).toContain('src/vs-datalemur.html');
    expect(GENERATORS).toContain('scripts/build-llms-txt.js');
    expect(bankSize).toBeGreaterThan(100);
  });

  for (const rel of ALL) {
    it(`${rel}: no warm-up count above the bank, no warm-up in a Pro claim`, () => {
      expect(findWarmupProClaims(read(rel))).toEqual([]);
    });
  }

  for (const rel of [...PAGES, LLMS]) {
    it(`${rel}: Pro's own lists do not name warm-ups`, () => {
      const bad = proBlocks(rel, read(rel)).filter((b) => /warm-?up/i.test(b));
      expect(bad).toEqual([]);
    });
  }

  it('the Pro blocks are actually found (homepage Offer, vs-datalemur card, llms Pro line)', () => {
    expect(proBlocks('src/index.html', read('src/index.html')).some((b) => b.startsWith('Offer'))).toBe(true);
    expect(proBlocks('src/vs-datalemur.html', read('src/vs-datalemur.html')).length).toBeGreaterThan(0);
    expect(proBlocks(LLMS, read(LLMS)).length).toBe(1);
  });

  it('the detector fires on the shapes that shipped and stays quiet on the free sentences', () => {
    expect(findWarmupProClaims('All Daily difficulties, full Warm-Up bank, 30-Day Challenge')).not.toEqual([]);
    expect(findWarmupProClaims('Pro adds 200+ warm-up questions')).not.toEqual([]);
    expect(findWarmupProClaims('$29/month — all challenges and the warm-ups')).not.toEqual([]);
    expect(findWarmupProClaims(`${bankSize + 70} warm-up questions`)).not.toEqual([]);
    expect(findWarmupProClaims('10 free challenge solves, plus the lessons, warm-ups and the daily challenge — Pro opens all 300+.')).toEqual([]);
    expect(findWarmupProClaims('İlk 10 challenge çözümü ücretsiz; dersler, ısınmalar ve günlük soru da ücretsiz.')).toEqual([]);
  });
});
