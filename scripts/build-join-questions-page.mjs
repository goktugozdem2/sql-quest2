#!/usr/bin/env node
/**
 * /sql-join-interview-questions/ (2026-12-09). The founder asked for a landing
 * page built from the joins pack (challenges 372-379, #638); GSC showed the
 * anti-join and join-fan-out queries on page one with no clicks (the numbers
 * are in src/data/sql-join-questions.js).
 *
 * Copy: src/data/sql-join-questions.js. Every challenge fact on a card — its
 * title, difficulty, Free or Pro, its /questions/ URL — is read here from the
 * bank (scripts/question-slugs.mjs), so the page cannot drift from the app.
 * No query, solution or hint of any challenge is rendered;
 * tests/sql-join-questions.test.js checks the page against all of them.
 *
 * The same shell as the guide pages (scripts/guide-page-shell.mjs). Writes the
 * SOURCE page src/sql-join-interview-questions.html, which build-static-pages.js
 * copies to public/ with the analytics tag, and the sitemap block
 * <!-- join-questions:start/end -->. Runs in `npm run build` before
 * build-static-pages.js. Do not hand-edit the page.
 */

import fs from 'node:fs';
import path from 'node:path';
import { esc, inline, shell, breadcrumb, article, faqPage, faqSection, writeSitemapBlock, ROOT, SITE } from './guide-page-shell.mjs';
import { loadQuestionBank, questionSlugs } from './question-slugs.mjs';
import { isFreePreview } from '../src/utils/challenge-order.js';
import { bankCountLabel, freeSolvesLabel } from '../src/utils/display-count.js';
import {
  JQ_SLUG, JQ_PUBLISHED, JQ_TITLE, JQ_H1, JQ_DESCRIPTION, JQ_APP_SRC, JQ_CTA_CHALLENGE,
  JQ_GROUPS, JQ_CHALLENGES, JQ_CONCEPTS, JQ_FAQ,
} from '../src/data/sql-join-questions.js';

export const SRC_PAGE = path.join(ROOT, 'src', `${JQ_SLUG}.html`);

/** The same rule the question pages use: Easy and Medium, and a Hard preview, are playable on a free account. */
export const playableFree = c => c.difficulty !== 'Hard' || isFreePreview(c);

/** The app link for one challenge, with the page's own src (the deep-link resolver handles guest mode and the quota). */
export const appHref = id => `/app/?challenge=${id}&amp;src=${JQ_APP_SRC}`;

const EXTRA_CSS = `.grp{margin-top:34px}.card{border:1px solid #2A2E38;border-radius:12px;padding:16px 18px;margin-top:14px;background:rgba(10,10,25,.45)}
.card h3{font-size:17px;margin:0 0 4px}.card .ask{font-size:16px;color:#e2e8f0;margin:6px 0 10px}.card dl{font-size:15px;color:#cbd5e1}
.card dt{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#8b98ab;margin-top:10px}.card dd{margin:2px 0 0}
.card .go{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-top:14px;font-size:14px}.card .bo{padding:8px 16px}
.concept h3{font-size:17px;margin-top:26px}.concept p{font-size:15px;color:#cbd5e1}.concept p+p{margin-top:8px}`;

export function renderJoinQuestionsPage({ bank, slugs } = (() => { const { bank } = loadQuestionBank(); return { bank, slugs: questionSlugs(bank) }; })()) {
  const url = `${SITE}/${JQ_SLUG}/`;
  const byId = new Map(bank.map(c => [c.id, c]));
  for (const id of [...JQ_CHALLENGES, JQ_CTA_CHALLENGE]) {
    if (!byId.has(id) || !slugs.get(id)) throw new Error(`build-join-questions-page: challenge ${id} is not in the bank`);
  }
  const bankLabel = bankCountLabel(bank.length);
  const ldObjects = [
    breadcrumb('SQL join interview questions', url),
    article({ headline: JQ_H1, description: JQ_DESCRIPTION, url, published: JQ_PUBLISHED }),
    faqPage(JQ_FAQ),
  ];
  const card = q => {
    const c = byId.get(q.id);
    const free = playableFree(c);
    return `
    <article class="card" id="q-${c.id}" data-join-question="${c.id}">
      <h3 class="fd"><a href="/questions/${slugs.get(c.id)}/" style="color:inherit;">${esc(c.title)}</a><span class="tag">${esc(c.difficulty)}</span><span class="tag">${free ? 'Free' : 'Pro'}</span></h3>
      <p class="ask">${inline(q.ask)}</p>
      <dl><dt>What it tests</dt><dd>${inline(q.tests)}</dd><dt>The trap</dt><dd>${inline(q.trap)}</dd></dl>
      <p class="go"><a class="btn bo" href="${appHref(c.id)}" data-track="cta_joinq_challenge" data-track-challenge="${c.id}">${free ? 'Try it in the editor' : 'Open it (Pro)'} →</a><a href="/questions/${slugs.get(c.id)}/">The question page</a>${q.more ? `<a href="${q.more[0]}">${esc(q.more[1])}</a>` : ''}</p>
    </article>`;
  };
  const group = g => `
  <section class="grp" id="${g.id}">
    <h2 class="fd">${esc(g.h)}</h2>${g.cards.map(card).join('')}
  </section>`;
  const concept = k => `
    <div id="${k.id}">
      <h3 class="fd">${esc(k.q)}</h3>
      ${k.a.map(p => `<p>${inline(p)}</p>`).join('\n      ')}${k.more ? `
      <p><a href="${k.more[0]}">${esc(k.more[1])} →</a></p>` : ''}
    </div>`;
  const cta = byId.get(JQ_CTA_CHALLENGE);
  const body = `  <h1 class="fd">${esc(JQ_H1)}</h1>
  <p class="answer" data-answer-first="true">These are join questions of the kind an interviewer puts in a SQL screen, seen from the interviewer's side: what each one is checking, and the mistake that fails it. Each is a real question from SQL Quest's bank that you can run in the browser; the answers stay in the app.</p>
  <p class="lead">This page is not a list of every join exercise: <a href="/challenges/joins/">the SQL joins practice page</a> has all of them by join type. Nor is it a walkthrough of one pattern: <a href="/blog/sql-anti-join/">the anti-join explained</a> builds that one step by step, and <a href="/blog/left-join-vs-inner-join/">LEFT JOIN vs INNER JOIN</a> compares the two joins row by row. Here, each card is one question, what it tests, and its trap.</p>
${JQ_GROUPS.map(group).join('\n')}

  <h2 class="fd">Concept questions, answered</h2>
  <p class="lead">Some join questions are asked out loud, with no editor. Short answers:</p>
  <section class="concept">${JQ_CONCEPTS.map(concept).join('')}
  </section>

  <div class="box" style="margin-top:36px;text-align:center;">
    <p class="fd" style="font-size:19px;font-weight:800;margin-bottom:6px;">Start with the empty department</p>
    <p style="font-size:14px;color:#94a3b8;margin-bottom:16px;">${esc(cta.title)}: an Easy RIGHT JOIN, run on SQLite in your browser, no signup. Your rows are checked against the expected rows, and a wrong answer gets a diagnosis. Free accounts get ${esc(freeSolvesLabel())}; Pro opens all ${esc(bankLabel)}.</p>
    <a class="btn bp" href="${appHref(JQ_CTA_CHALLENGE)}" data-track="cta_joinq_practice">Solve it in the browser editor →</a>
    <p style="font-size:14px;color:#94a3b8;margin-top:14px;">Not sure joins are your weak spot? <a href="/sql-interview-readiness-test/" data-track="cta_joinq_readiness">Take the ten-question readiness test</a>.</p>
  </div>

${faqSection(JQ_FAQ)}

  <h2 class="fd">Related</h2>
  <div class="rel">
    <a href="/challenges/joins/">SQL joins practice<span>Every join challenge, by join type</span></a>
    <a href="/blog/sql-anti-join/">The anti-join explained<span>NOT EXISTS, LEFT JOIN … IS NULL, NOT IN</span></a>
    <a href="/blog/left-join-vs-inner-join/">LEFT JOIN vs INNER JOIN<span>Which rows each one keeps</span></a>
    <a href="/blog/sql-joins-explained/">SQL joins explained<span>Every join type, with examples</span></a>
    <a href="/sql-join-fan-out/">The join fan-out<span>Why a SUM after a join comes out too high</span></a>
    <a href="/sql-not-in-null/">NOT IN and NULL<span>Why the query returns no rows</span></a>
    <a href="/sql-interview-questions-data-analyst/">Data analyst SQL interview questions<span>By experience level</span></a>
  </div>`;
  return shell({
    generator: 'scripts/build-join-questions-page.mjs', dataFile: 'src/data/sql-join-questions.js',
    title: JQ_TITLE, description: JQ_DESCRIPTION, url, ldObjects, crumb: 'SQL join interview questions', body, extraCss: EXTRA_CSS,
  });
}

export const writeSitemap = () => writeSitemapBlock('join-questions', JQ_SLUG, JQ_PUBLISHED);

if (import.meta.url === `file://${process.argv[1]}`) {
  fs.writeFileSync(SRC_PAGE, renderJoinQuestionsPage());
  writeSitemap();
  console.log(`[join-questions-page] src/${JQ_SLUG}.html · ${JQ_CHALLENGES.length} questions · ${JQ_CONCEPTS.length} concepts · sitemap block 1 URL`);
}
