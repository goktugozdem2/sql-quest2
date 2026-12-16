#!/usr/bin/env node
/**
 * /data-analyst-roadmap/ (2026-12-10, the founder's go): what to learn after
 * SQL, by role, ending at the interview. Why, and the rules the copy keeps:
 * the header of src/data/data-analyst-roadmap.js.
 *
 * Six stages (SQL foundations → analysis SQL → a spreadsheet and one BI tool
 * → Python, optional → dbt and the warehouse, the analytics engineer branch →
 * the interview), each with what it is for, a "you're ready when…" check,
 * where to practise and one line toward the interview stage; a role table
 * (data analyst, business or product analyst, analytics engineer); FAQ with
 * JSON-LD equal to it; one primary CTA into the app (src=roadmap) and a
 * tracked readiness-test link.
 *
 * The same shell as the guide pages (scripts/guide-page-shell.mjs). Writes the
 * SOURCE page src/data-analyst-roadmap.html, which build-static-pages.js
 * copies to public/ with the analytics tag, and the sitemap block
 * <!-- analyst-roadmap:start/end -->. Runs in `npm run build` before
 * build-related-links.mjs and build-static-pages.js. Do not hand-edit the page.
 * Guard: tests/data-analyst-roadmap.test.js.
 */

import fs from 'node:fs';
import path from 'node:path';
import { esc, inline, shell, breadcrumb, article, faqPage, faqSection, writeSitemapBlock, ROOT, SITE } from './guide-page-shell.mjs';
import { loadQuestionBank } from './question-slugs.mjs';
import { QUESTIONS as READINESS_QUESTIONS, READINESS_SKILLS } from '../src/data/readiness-questions.js';
import { bankCountLabel, freeSolvesLabel } from '../src/utils/display-count.js';
import {
  RM_SLUG, RM_PUBLISHED, RM_TITLE, RM_H1, RM_DESCRIPTION, RM_APP_SRC,
  RM_STAGES, RM_INTERVIEW_STEPS, RM_ROLES, RM_FAQ,
} from '../src/data/data-analyst-roadmap.js';

export const SRC_PAGE = path.join(ROOT, 'src', `${RM_SLUG}.html`);

const NUM_WORD = { 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 10: 'ten', 12: 'twelve' };
const word = n => NUM_WORD[n] || String(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * `{readiness}` / `{Readiness}` → the readiness test's question count, in words;
 * `{readinessSkills}` → how many skills it scores (READINESS_SKILLS, seven of
 * the nine Skillmap skills — 2026-12-12: the page said "across the nine").
 */
export function fill(s) {
  const n = word(READINESS_QUESTIONS.length);
  return s.replace(/\{readiness\}/g, n).replace(/\{Readiness\}/g, cap(n))
    .replace(/\{readinessSkills\}/g, word(READINESS_SKILLS.length));
}

/** The FAQ as rendered (placeholders filled), for the visible section and the JSON-LD alike. */
export const roadmapFaq = () => RM_FAQ.map(([q, a]) => [fill(q), fill(a)]);

/** An app href always carries the page's door. */
export const appHref = (href = '/app/') => (href.startsWith('/app/') ? `/app/?src=${RM_APP_SRC}` : href);

const EXTRA_CSS = `.stage{border:1px solid #2A2E38;border-radius:12px;padding:16px 18px;margin-top:16px;background:rgba(10,10,25,.45)}
.stage h3{font-size:18px;margin:0 0 6px}.stage .num{color:#8b98ab;margin-right:8px;font-family:'JetBrains Mono',monospace;font-size:14px}
.stage p{font-size:15px;color:#cbd5e1}.stage p+p{margin-top:8px}.stage dt{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#8b98ab;margin-top:12px}
.stage dd{margin:4px 0 0;font-size:15px;color:#cbd5e1}.stage dd ul,.stage dd ol{margin:4px 0 0 20px}.stage dd li{margin:4px 0}
.stage .toward{border-left:3px solid #7c3aed;padding:2px 0 2px 12px;margin-top:12px;color:#e2e8f0}`;

const linkHtml = ([href, text, track], stageId) => {
  const h = appHref(href);
  const t = track || (h.startsWith('/app/') ? 'cta_roadmap_stage_app' : null);
  return `<a href="${h.replace(/&/g, '&amp;')}"${t ? ` data-track="${t}"${stageId ? ` data-track-stage="${stageId}"` : ''}` : ''}>${esc(text)}</a>`;
};

export function renderRoadmapPage({ bank } = loadQuestionBank()) {
  const url = `${SITE}/${RM_SLUG}/`;
  const faq = roadmapFaq();
  const bankLabel = bankCountLabel(bank.length);
  const n = RM_STAGES.length;
  const interviewNo = RM_STAGES.findIndex(s => s.id === 'interview') + 1;
  const ldObjects = [
    breadcrumb('Data analyst roadmap', url),
    article({ headline: RM_H1, description: RM_DESCRIPTION, url, published: RM_PUBLISHED }),
    faqPage(faq),
  ];
  const stageName = id => RM_STAGES.find(s => s.id === id).h;
  const stageNo = id => RM_STAGES.findIndex(s => s.id === id) + 1;

  const interviewSteps = `
        <dt>The steps</dt>
        <dd><ol>${RM_INTERVIEW_STEPS.map(st => `
          <li data-roadmap-step="${esc(st.h)}"><strong>${esc(st.h)}.</strong> ${inline(fill(st.p))} ${st.links.map(l => linkHtml(l, 'interview')).join(' · ')}</li>`).join('')}
        </ol></dd>`;

  const stage = (s, i) => {
    const practise = s.practise.length || s.practiseNote ? `
        <dt>Where to practise</dt>
        <dd>${s.practise.length ? `<ul>${s.practise.map(l => `<li>${linkHtml(l, s.id)}</li>`).join('')}</ul>` : ''}${s.practiseNote ? `${s.practise.length ? '\n        ' : ''}<p>${inline(s.practiseNote)}</p>` : ''}</dd>` : '';
    const company = s.companyNote ? `
        <dt>If Capital One is your target</dt>
        <dd><p data-roadmap-company="capital-one">${inline(s.companyNote.text)}</p><p>${s.companyNote.links.map(l => linkHtml(l)).join(' · ')}</p></dd>` : '';
    const toward = s.toward ? `
      <p class="toward" data-roadmap-toward="${s.id}">${inline(s.toward)} <a href="#interview">Go to stage ${interviewNo}, the interview</a>.</p>` : '';
    return `
    <section class="stage" id="${s.id}" data-roadmap-stage="${i + 1}">
      <h3 class="fd"><span class="num">Stage ${i + 1}</span>${esc(s.h)}${s.optional ? '<span class="tag">Optional</span>' : ''}</h3>
      <p>${inline(fill(s.forWhat))}</p>
      <dl>
        <dt>You're ready when</dt>
        <dd><ul>${s.ready.map(r => `<li>${inline(fill(r))}</li>`).join('')}</ul></dd>${practise}${company}${s.id === 'interview' ? interviewSteps : ''}
      </dl>${toward}
    </section>`;
  };

  const roleRow = r => `<tr data-roadmap-role="${r.id}"><td>${esc(r.name)}</td><td>${r.stages.map(id => `<a href="#${id}">${stageNo(id)}. ${esc(stageName(id).replace(/ \(.*\)$/, '').replace(/:.*$/, ''))}</a>`).join('<br>')}</td><td>${esc(r.path)}</td><td>${r.links.map(l => linkHtml(l)).join('<br>')}</td></tr>`;

  const body = `  <h1 class="fd">${esc(RM_H1)}</h1>
  <p class="answer" data-answer-first="true">After SQL foundations, learn SQL to the analysis level (joins, aggregation, window functions), then one spreadsheet and one BI tool, then Python if the roles you want name it; dbt belongs to the analytics engineer branch. Stop a stage when its "you're ready when" check passes. The roadmap ends at the interview: a company, a date, the readiness test, the company's questions and a timed mock.</p>
  <p class="lead">This is not a course. Courses teach each stage; this page says when a stage is done, what comes after it, and where it meets the interview. Every stage ends with a line toward stage ${interviewNo}: if you already have a date, start there. The tool advice is our recommendation for the role, not a survey of the market; read the postings you are applying to and let them overrule it.</p>

  <h2 class="fd">The roadmap, by role</h2>
  <div class="tbl prose"><table>
    <thead><tr><th>Role</th><th>Stages, in order</th><th>The path</th><th>Interview practice</th></tr></thead>
    <tbody>
      ${RM_ROLES.map(roleRow).join('\n      ')}
    </tbody>
  </table></div>

  <h2 class="fd">The ${word(n)} stages</h2>${RM_STAGES.map(stage).join('\n')}

  <div class="box" style="margin-top:36px;text-align:center;">
    <p class="fd" style="font-size:19px;font-weight:800;margin-bottom:6px;">Start the SQL stages in the browser</p>
    <p style="font-size:14px;color:#94a3b8;margin-bottom:16px;">SQLite runs in your browser, no signup. Your rows are checked against the expected rows, a wrong answer gets a diagnosis, and the Skillmap shows which of the nine skills holds you back. Free accounts get ${esc(freeSolvesLabel())}; Pro opens all ${esc(bankLabel)}.</p>
    <a class="btn bp" href="${appHref()}" data-track="cta_roadmap_practice">Start practising SQL →</a>
    <p style="font-size:14px;color:#94a3b8;margin-top:14px;">Already have an interview? <a href="/sql-interview-readiness-test/" data-track="cta_roadmap_readiness_box">Take the ${word(READINESS_QUESTIONS.length)}-question readiness test</a> first.</p>
  </div>

${faqSection(faq)}

  <h2 class="fd">Related</h2>
  <div class="rel">
    <a href="/sql-interview-prep-plan/">2-week SQL interview prep plan<span>One skill a day, then a timed mock</span></a>
    <a href="/sql-interview-questions-data-analyst/">Data analyst SQL interview questions<span>By experience level</span></a>
    <a href="/after-the-sql-course/">After the SQL course<span>What to practise once the videos end</span></a>
    <a href="/after-bootcamp/">After a data bootcamp<span>Interview-ready SQL</span></a>
    <a href="/sql-exercises/">SQL practice questions<span>By topic and difficulty</span></a>
    <a href="/sql-interview-prep/">Company interview guides<span>Every company page, grouped by sector</span></a>
  </div>`;
  return shell({
    generator: 'scripts/build-data-analyst-roadmap.mjs', dataFile: 'src/data/data-analyst-roadmap.js',
    title: RM_TITLE, description: RM_DESCRIPTION, url, ldObjects, crumb: 'Data analyst roadmap', body, extraCss: EXTRA_CSS,
  });
}

export const writeSitemap = () => writeSitemapBlock('analyst-roadmap', RM_SLUG, RM_PUBLISHED);

if (import.meta.url === `file://${process.argv[1]}`) {
  fs.writeFileSync(SRC_PAGE, renderRoadmapPage());
  writeSitemap();
  console.log(`[analyst-roadmap] src/${RM_SLUG}.html · ${RM_STAGES.length} stages · ${RM_ROLES.length} roles · sitemap block 1 URL`);
}
