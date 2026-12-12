// The Capital One guide's first screen (C5, 2026-11-23):
// /blog/capital-one-codesignal-data-analyst-assessment/.
//
// What this pins:
//  1. A visible "Updated" date that equals the BlogPosting dateModified.
//  2. The format lines are attributed (candidates, the vendor) and never put
//     in Capital One's mouth; the vendor source is listed with its read date.
//  3. The general coding assessment is told apart, with a quote that the
//     page's own Blind source carries.
//  4. The mock is offered by numbers read from src/data/mock-interviews.js,
//     and the page claims no multi-table rate question unless the mock has one.
//  5. Every first-screen link carries src=blog-capital-one; the readiness link
//     names a company page that exists; question 1 exists and is Easy.
//  6. The free tier comes from freeTierSentence(); no bank count, no query.
//
// Added 2026-12-12 (C5, the GSC query family "capital one codesignal",
// "… data analyst / data analytics / data science assessment", "code signal"):
//  7. Title, H1, description and intro lead with the query, never in Capital
//     One's mouth.
//  8. The three parts match R1's dossier; every source of the new sections is
//     a URL the dossier lists.
//  9. Which role gets which test: the data science and business analyst lines
//     say what the dossier says, and no more.
// 10. The one worked query runs and answers what the page says.
// 11. The FAQ JSON-LD is the visible FAQ, verbatim.
// 12. The practice section links the page's first screen, the set and the mock
//     (Pro), and the page shows no question or answer of the mock.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { freeTierSentence, COMPANY_SET_FREE_COUNT } from '../src/utils/display-count.js';

const here = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const read = (rel) => readFileSync(here(rel), 'utf8');
const SLUG = 'capital-one-codesignal-data-analyst-assessment';

const decode = (s) => s
  .replace(/<[^>]+>/g, '')
  .replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ');

let html, first, mock, challenges;
beforeAll(() => {
  html = read(`../src/blog/${SLUG}.html`);
  const a = html.indexOf('<!-- first-screen:start');
  const b = html.indexOf('<!-- first-screen:end -->');
  first = a >= 0 && b > a ? html.slice(html.indexOf('-->', a) + 3, b) : '';
  const sb = { window: { challengesData: [] }, console: { log() {} } };
  vm.createContext(sb);
  for (const f of ['../src/data/challenges.js', '../src/data/sector-challenges.js', '../src/data/mock-interviews.js']) {
    vm.runInContext(read(f), sb);
  }
  mock = sb.window.mockInterviewsData.find(m => m.id === 'capital-one-codesignal');
  challenges = [...(sb.window.challengesData || []), ...(sb.window.sectorChallengesData || [])];
});

describe('the first screen exists and sits above the long read', () => {
  it('has the block, before the intro and before the format section', () => {
    expect(first.length).toBeGreaterThan(200);
    const at = html.indexOf('data-testid="c1-first-screen"');
    expect(at).toBeGreaterThan(html.indexOf('</h1>'));
    expect(at).toBeLessThan(html.indexOf('<p class="intro">'));
    expect(at).toBeLessThan(html.indexOf('<h2 id="format">'));
  });

  it('shows the Updated date and the JSON-LD dateModified agrees (2026-12-12)', () => {
    const m = html.match(/<time datetime="(\d{4}-\d{2}-\d{2})" data-testid="updated-date">Updated (\d{4}-\d{2}-\d{2})<\/time>/);
    expect(m).toBeTruthy();
    expect(m[1]).toBe(m[2]);
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(x => JSON.parse(x[1]));
    const post = ld.find(x => x['@type'] === 'BlogPosting');
    expect(post.dateModified).toBe(m[1]);
    expect(post.datePublished).toBe('2026-09-07');
    expect(m[1]).toBe('2026-12-12');
  });
});

describe('format lines are sourced, never Capital One\'s own words', () => {
  it('attributes the format to candidates and the vendor, and says Capital One does not publish it', () => {
    const t = decode(first);
    expect(t).toMatch(/as candidates report it/);
    expect(t).toMatch(/Blind reports, December 2021 to June 2025/);
    expect(t).toMatch(/CodeSignal's own documents/);
    expect(t).toMatch(/they do not name Capital One/);
    // 2026-12-12: the three parts, from the vendor's paper (dossier V4/V5), and the one Capital One report (P3)
    expect(t).toMatch(/6 quiz questions on one table, 1 SQL task, then 8 quiz questions on 3 to 5 tables/);
    expect(t).toMatch(/sat it in October 2025 counted 15 items, the seventh a SQL coding task/);
    expect(t).toMatch(/Some items are statistics, not SQL/);
    expect(t).toMatch(/Capital One does not publish the format/);
    expect(t).not.toMatch(/Capital One (says|states|confirms|describes)/i);
  });

  it('the vendor page is in Sources with its URL and read date', () => {
    const src = html.slice(html.indexOf('<h2 id="sources">'));
    expect(src).toContain('https://support.codesignal.com/hc/en-us/articles/4407377178647');
    expect(decode(src)).toMatch(/read 22 November 2026/);
    // R1's dossier is where the vendor read is recorded.
    const dossier = read('../docs/reads/companies/capital-one.md');
    expect(dossier).toContain('https://support.codesignal.com/hc/en-us/articles/4407377178647');
    // Refreshed 2026-12-02 from CodeSignal's own DAA documents: 15 items in
    // 70 minutes, one of them the SQL task (1 coding + 14 quiz, as the page says).
    expect(dossier).toMatch(/The DAA has three parts, 15 items, 70 minutes:\*\*/);
    expect(dossier).toMatch(/\(1\) 6 quiz questions[^|]*\(2\) \*\*1 SQL coding task\*\*[^|]*\(3\) 8 quiz questions/);
  });

  it('the general-coding line quotes a source the page already cites', () => {
    const t = decode(first);
    expect(t).toMatch(/Not the general coding assessment/);
    const quotes = [...t.matchAll(/"([^"]{8,})"/g)].map(m => m[1]);
    expect(quotes).toEqual(['14 questions instead of just 4']);
    const table = decode(html.slice(html.indexOf('<h2 id="format">'), html.indexOf('<h2 id="schema">')));
    for (const q of quotes) expect(table, q).toContain(`"${q}"`);
  });
});

describe('the mock is offered by its real numbers', () => {
  // 2026-12-12: the mock follows the reported order, 6 quiz → 1 SQL → 8 quiz.
  it('70 minutes, 15 questions: 6 multiple choice in 18, 1 written SQL in 20, 8 multiple choice in 32', () => {
    expect(mock).toBeTruthy();
    const sqlAt = mock.questions.findIndex(q => q.type !== 'mcq');
    const part1 = mock.questions.slice(0, sqlAt);
    const part2 = mock.questions.filter(q => q.type !== 'mcq');
    const part3 = mock.questions.slice(sqlAt + 1);
    const mins = (qs) => qs.reduce((s, q) => s + q.timeLimit, 0) / 60;
    expect(mock.totalTime / 60).toBe(70);
    expect(mock.questionsCount).toBe(15);
    expect(mock.questions.length).toBe(15);
    expect([part1.length, part2.length, part3.length]).toEqual([6, 1, 8]);
    expect(part3.every(q => q.type === 'mcq')).toBe(true);
    expect([mins(part1), mins(part2), mins(part3)]).toEqual([18, 20, 32]);
    expect(new Set(part1.map(q => q.timeLimit))).toEqual(new Set([3 * 60]));
    expect(new Set(part3.map(q => q.timeLimit))).toEqual(new Set([4 * 60]));

    const t = decode(first);
    expect(t).toContain(`is ${mock.totalTime / 60} minutes and ${mock.questionsCount} questions, timed and scored, in the order CodeSignal describes and a Capital One candidate reports`);
    expect(t).toContain(`${part1.length} multiple choice on one table in ${mins(part1)} minutes, ${part2.length} written SQL task in ${mins(part2)}, then ${part3.length} multiple choice over four tables in ${mins(part3)}`);
    expect(t).toContain(`${part1[0].timeLimit / 60} minutes a multiple-choice question in the first part and ${part3[0].timeLimit / 60} in the last`);
    expect(t).not.toMatch(/close to the reported screen, not a copy/);
    expect(mock.isFree).toBe(false);
    expect(t).toMatch(/Take the timed mock · Pro/);
  });

  it('each topic it names is a real question in the mock', () => {
    const ids = mock.questions.map(q => q.id);
    // joins at the right grain, a join that double-counts, a share of transactions, timestamps as text
    for (const id of ['c1-m3', 'c1-m2', 'c1-m5', 'c1-m4']) expect(ids).toContain(id);
    expect(mock.questions.find(q => q.id === 'c1-m2').title).toMatch(/fan-out/i);
    expect(mock.questions.find(q => q.id === 'c1-m3').title).toMatch(/grain/i);
    expect(mock.questions.find(q => q.id === 'c1-m5').title).toMatch(/share/i);
    expect(mock.questions.find(q => q.id === 'c1-m4').description).toMatch(/full ISO timestamp/);
  });

  it('claims no multi-table rate question unless the mock has one (N2)', () => {
    const multiTableRate = mock.questions.some(q => {
      const sql = q.verify?.sql || q.solution || '';
      return /\bjoin\b/i.test(sql) && /\/|\bpct\b|rate|share/i.test(sql);
    });
    const claims = /(multi-table|several tables|across tables|joined tables)[^.]*\b(rate|share)|\b(rate|share)[^.]*(multi-table|several tables|across tables|joined tables)/i
      .test(decode(first));
    if (!multiTableRate) expect(claims).toBe(false);
  });
});

describe('links carry the blog door and point at real things', () => {
  it('every first-screen link carries src=blog-capital-one', () => {
    // in-page anchors (#roles) stay on the page and carry no door
    const hrefs = [...first.matchAll(/href="([^"#][^"]*)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
    expect(hrefs.length).toBe(3);
    for (const h of hrefs) expect(new URL(h, 'https://sqlquest.app').searchParams.get('src'), h).toBe('blog-capital-one');
  });

  it('mock, readiness (?company=) and question 1 resolve', () => {
    const hrefs = [...first.matchAll(/href="([^"#][^"]*)"/g)].map(m => new URL(m[1].replace(/&amp;/g, '&'), 'https://sqlquest.app'));
    const mockLink = hrefs.find(u => u.searchParams.get('interview'));
    expect(mockLink.pathname).toBe('/app/');
    expect(mockLink.searchParams.get('interview')).toBe(mock.id);

    const ready = hrefs.find(u => u.pathname === '/sql-interview-readiness-test/');
    const slug = ready.searchParams.get('company');
    expect(slug).toBe('capital-one');
    expect(existsSync(here(`../src/${slug}-sql-interview.html`))).toBe(true);

    const q1 = hrefs.find(u => u.searchParams.get('challenge'));
    const c = challenges.find(x => String(x.id) === q1.searchParams.get('challenge'));
    expect(c, 'question 1 exists').toBeTruthy();
    expect(c.difficulty).toBe('Easy');
    expect(decode(first)).toContain(c.title);
    // review of #683: "question 1" is the Capital One page's own question 1
    const page = read('../src/capital-one-sql-interview.html');
    const pageQ1 = (page.match(/href="\/app\/\?challenge=(\d+)&amp;src=company-capital-one" data-track="cta_first_question"/) || [])[1];
    expect(pageQ1).toBeTruthy();
    expect(q1.searchParams.get('challenge')).toBe(pageQ1);
    const end = html.match(/href="\/app\/\?challenge=(\d+)&amp;src=blog-capital-one" class="cta-main"/);
    expect(end[1]).toBe(pageQ1);
  });
});

describe('counts and the free tier come from the helpers', () => {
  it('states the free tier with freeTierSentence()', () => {
    expect(decode(first)).toContain(freeTierSentence());
  });

  it('states no bank size and shows no query', () => {
    const t = decode(first);
    expect(t).not.toMatch(/\b\d{3}\+/);
    expect(first).not.toMatch(/<pre|<code/);
  });
});

// Q1 2026-11-23: the Feb 2022 and Jun 2025 Blind entries had each other's
// link. Each thread id is pinned to the date and quote its page carries.
describe('each Blind source sits on the thread that says it', () => {
  const PAIRS = [
    ['07h0ouhn', 'February 2022', '14 questions instead of just 4'],
    ['c318r0cw', 'June 2025', 'around 14–15 questions in 70 minutes'],
  ];
  it('the Sources entry for each thread carries its own date and quote', () => {
    const items = html.slice(html.indexOf('<ul class="sources">')).split('<li>');
    for (const [id, date, quote] of PAIRS) {
      const li = items.find(x => x.includes(id));
      expect(li, id).toBeTruthy();
      expect(li, id).toContain(`(${date};`);
      expect(li, id).toContain(`"${quote}"`);
    }
  });
  it("R1's dossier lists both thread URLs", () => {
    const dossier = read('../docs/reads/companies/capital-one.md');
    for (const [id] of PAIRS) expect(dossier, id).toMatch(new RegExp(`teamblind\\.com/post/[^\\s|)]*${id}`));
  });
});

const head = () => html.slice(0, html.indexOf('</head>'));
const titleOf = () => decode((/<title>([^<]*)<\/title>/.exec(head()) || [])[1] || '');
const metaOf = (name) => decode((new RegExp(`<meta name="${name}" content="([^"]*)"`).exec(head()) || [])[1] || '');
const h1Of = () => decode((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html) || [])[1] || '').trim();
const section = (id, nextId) => html.slice(html.indexOf(`<h2 id="${id}">`), html.indexOf(`<h2 id="${nextId}">`));

describe('the snippet and the H1 answer the query family (2026-12-12)', () => {
  it('title and H1 lead with "Capital One CodeSignal Data Analyst Assessment"', () => {
    expect(titleOf()).toMatch(/^Capital One CodeSignal Data Analyst Assessment/);
    expect(h1Of()).toMatch(/^Capital One CodeSignal Data Analyst Assessment/);
  });

  it('the H1 says whose description it is, and never makes CodeSignal\'s test Capital One\'s questions', () => {
    expect(h1Of()).toMatch(/the Format as Candidates Report It, and What CodeSignal Says Its Own Test Asks$/);
    expect(h1Of()).not.toMatch(/Questions, as (?:Candidates and )?CodeSignal/i);
  });

  it('the description names the platform, the role, the three parts and the data science test', () => {
    const d = metaOf('description');
    // CodeSignal's documents do not name Capital One: the format is the
    // candidates', and it MATCHES the vendor's description (review of #683)
    expect(d).toMatch(/^Capital One CodeSignal data analyst assessment as candidates report it, matching CodeSignal's own DAA/);
    expect(d).not.toMatch(/candidates and CodeSignal report/);
    expect(d).toMatch(/6 quiz items, 1 SQL task, 8 more/);
    expect(d).toMatch(/data science/i);
  });

  it('the intro carries the "Code Signal" spelling and the Data Analytics Assessment name', () => {
    const intro = decode((/<p class="intro">([\s\S]*?)<\/p>/.exec(html) || [])[1] || '');
    expect(intro).toContain('"Code Signal"');
    expect(intro).toContain("matches CodeSignal's own description of its Data Analytics Assessment");
    expect(intro).toMatch(/do not name Capital One/);
    expect(intro).toMatch(/does not name the platform/);
    expect(intro).toMatch(/^Capital One does not publish the format/);
  });

  it('none of them puts the platform in Capital One\'s mouth', () => {
    for (const t of [titleOf(), h1Of(), metaOf('description')]) {
      expect(t).not.toMatch(/Capital One(?:'s)? (?:uses|says|requires|official)|official Capital One|Capital One's CodeSignal/i);
    }
  });

  it('the blog index card carries the same title', () => {
    const idx = read('../src/blog/index.html');
    const name = titleOf().replace(/ \| SQLQuest\.app$/, '');
    expect(titleOf()).toMatch(/ \| SQLQuest\.app$/);
    expect(idx).toContain(`"headline":"${name}"`);
    expect(idx).toContain(`<h2>${name}</h2>`);
    // the post's own BlogPosting headline and og:title say the same
    expect(head()).toContain(`"headline":"${name}"`);
    expect(head()).toContain(`<meta property="og:title" content="${name}">`);
  });
});

describe('the three parts and their sources (dossier 2026-12-02)', () => {
  const dossier = () => read('../docs/reads/companies/capital-one.md');

  it('the parts table states the dossier\'s 6, 1 and 8', () => {
    const m = dossier().match(/\(1\) (\d+) quiz questions[^|]*\(2\) \*\*(\d+) SQL coding task\*\*[^|]*\(3\) (\d+) quiz questions/);
    expect(m).toBeTruthy();
    const rows = [...section('format', 'roles').matchAll(/<tr><td>(\d)<\/td><td>([^<]*)<\/td>/g)].map(r => [r[1], r[2]]);
    expect(rows).toEqual([
      ['1', `${m[1]} quiz questions`],
      ['2', `${m[2]} SQL coding task, 10–20 lines of SQL`],
      ['3', `${m[3]} quiz questions`],
    ]);
  });

  it('every source of the new sections is one the dossier lists', () => {
    const src = html.slice(html.indexOf('<h2 id="sources">'));
    const urls = [...src.matchAll(/href="(https:\/\/(?:prachub\.com|www\.aced\.io|discover\.codesignal\.com|www\.capitalonecareers\.com)[^"]*)"/g)].map(m => m[1]);
    expect(urls.length).toBe(16);
    for (const u of urls) expect(dossier(), u).toContain(u);
  });

  it('the October 2025 report is cited with its interview date apart from its publish date', () => {
    const t = decode(section('format', 'roles'));
    expect(t).toMatch(/sat Capital One's online assessment in October 2025 \(written up on PracHub, published 25 August 2026/);
    expect(dossier()).toMatch(/\| P3 \| PracHub[^\n]*\| 2026-08-25 \| Oct 2025 \|/);
  });
});

describe('which role gets which test says what the dossier says', () => {
  const roles = () => decode(section('roles', 'question-shapes'));

  it('data science: four Python tasks in 90 minutes, three reports, no SQL task claimed', () => {
    const t = roles();
    expect(t).toMatch(/CodeSignal Data Science Assessment of four tasks in 90 minutes, in Python/);
    expect(t).toMatch(/None of the data scientist reports describes writing SQL itself/);
    expect(t).toContain('"Python implementation of SQL manipulation"');
    expect(read('../docs/reads/companies/capital-one.md')).toMatch(/\*\*Data scientist:\*\* CodeSignal Data Science Assessment, 4 Python tasks,\s+90 min/);
  });

  it('business analyst: one report of the graph-and-maths test, two of behavioural and maths, as the dossier counts them', () => {
    const dossier = read('../docs/reads/companies/capital-one.md');
    const ba = (dossier.match(/- \*\*Business analyst:\*\*[\s\S]*?(?=\n- \*\*)/) || [''])[0];
    const graph = (ba.match(/graph reading[^(]*\(([^)]*)\)/) || [])[1] || '';
    const behav = (ba.match(/two\s+more BA reports name behavioural[^(]*\(([^)]*)\)/) || [])[1] || '';
    const n = (s) => s.split(/,\s*/).filter(Boolean).length;
    expect(n(graph)).toBe(1);
    expect(n(behav)).toBe(2);
    expect(ba).toMatch(/\*\*3 reports, none names SQL/);
    const words = ['One', 'two', 'three'];
    const t = roles();
    expect(t).toContain(`${words[n(graph) - 1]} business analyst report (PracHub, reported July 2026) describes an online test of graph reading`);
    expect(t).toContain(`${words[n(behav) - 1]} more (aced.io, May and June 2026) describe behavioural and maths questions`);
    expect(t).toContain(`None of the ${words[n(graph) + n(behav) - 1]} names SQL`);
    const faq = decode(html.slice(html.indexOf('<div class="faq">')));
    expect(faq).toMatch(/One business analyst report \(July 2026\) describes an online test of graph reading/);
  });

  it('every line is reported, never stated as Capital One\'s format', () => {
    const t = roles();
    expect(t).toMatch(/as candidates report it/);
    expect(t).not.toMatch(/Capital One (?:uses|requires|gives|sends)/);
  });
});

describe('the worked part-2 query runs and answers what the page says', () => {
  const block = () => html.slice(html.indexOf('data-testid="best-fit-query"'));
  const sql = () => decode((/<pre><code>([\s\S]*?)<\/code><\/pre>/.exec(block()) || [])[1] || '');

  it('returns L 1, M 1, S 2', () => {
    const db = new Database(':memory:');
    const rows = db.prepare(sql()).all();
    expect(rows).toEqual([
      { box_type: 'L', boxes_used: 1 },
      { box_type: 'M', boxes_used: 1 },
      { box_type: 'S', boxes_used: 2 },
    ]);
    const after = decode(block().slice(block().indexOf('</pre>'), block().indexOf('</p>', block().indexOf('</pre>'))));
    expect(after).toContain(`It returns ${rows.map(r => `${r.box_type} ${r.boxes_used}`).join(', ')}`);
  });

  it('item 5 is the one the inner join drops, as the page says', () => {
    const q = sql();
    const ctes = q.slice(0, q.indexOf('fits AS'));
    const db = new Database(':memory:');
    const lost = db.prepare(`${ctes.replace(/,\s*$/, '')}
      SELECT i.item_id FROM items i LEFT JOIN boxes b ON i.l <= b.l AND i.w <= b.w AND i.h <= b.h
      WHERE b.box_type IS NULL`).all();
    expect(lost).toEqual([{ item_id: 5 }]);
    expect(decode(block())).toMatch(/Item 5 fits no box, and the inner join drops it/);
  });
});

describe('the FAQ JSON-LD is the visible FAQ, verbatim', () => {
  it('same questions, same answers, same order', () => {
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(x => JSON.parse(x[1]));
    const faq = ld.find(x => x['@type'] === 'FAQPage').mainEntity.map(e => [e.name, e.acceptedAnswer.text]);
    const faqHtml = html.slice(html.indexOf('<div class="faq">'), html.indexOf('<h2 id="sources">'));
    const visible = [...faqHtml.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)].map(m => [decode(m[1]).trim(), decode(m[2]).trim()]);
    expect(faq.length).toBe(8);
    expect(visible).toEqual(faq);
  });

  it('answers the data science, business analyst and dialect searches', () => {
    const qs = [...html.matchAll(/<summary>([\s\S]*?)<\/summary>/g)].map(m => m[1]);
    expect(qs).toContain('Is the Capital One data science assessment the same test?');
    expect(qs).toContain('Does the Capital One business analyst assessment include SQL?');
    expect(qs).toContain('Which SQL dialect does the Capital One CodeSignal assessment use?');
  });
});

describe('how to practise: the page, the set, the mock — and none of the mock shown', () => {
  const practice = () => section('practice', 'plan');

  it('links the Capital One page\'s first screen, which exists', () => {
    expect(practice()).toContain('href="/capital-one-sql-interview/#start"');
    expect(read('../src/capital-one-sql-interview.html')).toContain('<div id="start" data-section="first-screen"');
  });

  it('links the Capital One set and states its free part from the helper', () => {
    const p = practice();
    expect(p).toContain('href="/app/?company=Capital%20One&amp;goal=interview&amp;src=blog-capital-one"');
    expect(decode(p)).toContain(`The first ${COMPANY_SET_FREE_COUNT} of the set are free to try; the rest of it is Pro.`);
  });

  it('links the mock and says plainly that it is Pro', () => {
    const p = practice();
    expect(p).toContain(`href="/app/?interview=${mock.id}&amp;src=blog-capital-one"`);
    expect(decode(p)).toMatch(/The timed mock, which is Pro\./);
    expect(decode(p)).toMatch(/· Pro/);
  });

  // 2026-12-12: the mock's last question is one confidence interval (c1-m14);
  // the page says so and still sends significance tests elsewhere.
  it('says the practice is SQL, with one confidence interval in the mock and no significance test', () => {
    const p = decode(practice());
    expect(p).toMatch(/Our practice is SQL; the mock's last question is one confidence interval worked in SQL, and nothing in it tests significance\./);
    expect(p).not.toMatch(/SQL only/);
    const last = mock.questions[mock.questions.length - 1];
    expect(last.type).toBe('mcq');
    expect(last.concepts).toContain('Confidence Interval');
    expect(mock.questions.filter(q => (q.concepts || []).includes('Confidence Interval')).length).toBe(1);
  });

  it('the page shows no mock question title, correct answer, snippet or solution', () => {
    const norm = (x) => decode(x).toLowerCase().replace(/\s+/g, ' ').trim();
    const body = norm(html.slice(html.indexOf('<body')));
    // the sections written from the sources, where a mock number could leak
    const shapes = norm(html.slice(html.indexOf('<h2 id="format">'), html.indexOf('<h2 id="schema">')) +
      section('practice', 'plan'));
    const code = [...html.matchAll(/<pre>([\s\S]*?)<\/pre>/g)].map(m => norm(m[1]).replace(/\s*;\s*$/, ''));
    const asNumber = (t) => /^[\d.,%]+$/.test(t.trim());
    for (const q of mock.questions) {
      expect(body, q.id).not.toContain(norm(q.title));
      const right = (q.options || []).find(o => o.id === q.correctOptionId);
      if (right) {
        const t = norm(right.text);
        if (asNumber(t)) {
          // a bare number: a whole-token match inside the sourced sections only
          const re = new RegExp(`(?<![\\d.,])${t.replace(/[.%]/g, (c) => `\\${c}`)}(?![\\d]|[.,]\\d)`);
          expect(re.test(shapes), `${q.id} answer ${t}`).toBe(false);
        } else {
          expect(body, `${q.id} answer`).not.toContain(t);
        }
      }
      for (const snip of [...(q.codeSnippets || []).map(c => c.sql), q.solution].filter(Boolean)) {
        const sn = norm(snip).replace(/\s*;\s*$/, '');
        for (const c of code) expect(c.includes(sn), `${q.id} code shown`).toBe(false);
      }
    }
  });

  it('never sells the mock as the reported proportion', () => {
    expect(decode(html)).not.toMatch(/in the (?:screen's )?proportion/i);
  });
});
