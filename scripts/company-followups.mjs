// A company page's payments-practice block: which bank challenges already
// cover the shapes a buyer asked for, and one follow-up ladder (C5, 2026-11-29).
//
// Why: a trial user preparing for a Stripe interview asked for questions on
// merchant, dispute and product-adoption data, and for progressive follow-ups,
// one question that gets harder in steps (docs/reads/customer-voice-2026-11-29.md,
// FB-2026-11-29-1 and -2). The bank already has the merchant and dispute
// shapes; nothing pointed a Stripe reader at them. Product adoption has no
// question, and the block says so.
//
// Rules this file keeps (tests/company-followups.test.js):
//   - Titles and difficulties come from the live bank by id, never typed here.
//     A Hard that is not a free preview says Pro.
//   - Every app link is `/app/?src=<door>&challenge=<id>`. A challenge in the
//     company's tagged set says so; the others are listed in OFF_SET_LINKS
//     (tests/company-pages.test.js) and the intro says they are outside it.
//   - Every ladder query runs on the dataset in the test, returns exactly the
//     columns and rows printed, and matches no bank challenge's reference result: the
//     page never shows the answer to an existing challenge.
//   - Every number in a step's answer is in that step's rows.
//   - No format, frequency or Stripe-fact claim: these are our questions on
//     our sample data, and the copy says so.
//
// Injected last (pageOutputs), right before the FAQ, between
// `company-followups:start/end` markers. Idempotent; no config → unchanged.

import { isFreePreview } from '../src/utils/challenge-order.js';
import { companySetFreeIds } from '../src/utils/free-tier-boundary.js';
import { freeSolvesLabel } from '../src/utils/display-count.js';
import { archetypeForCompany } from '../src/data/interview-archetypes.js';
import { COMMITTED_ARCHETYPES, committedFlag } from './committed-archetypes.mjs';

const RATE = 'ROUND(100.0 * COUNT(c.chargeback_id) / COUNT(t.txn_id), 2) AS dispute_rate_pct';

export const FOLLOWUPS = {
  stripe: {
    name: 'Stripe',
    src: 'company-stripe',
    dataset: 'finans_fraud',
    dataLabel: 'our sample data: a merchant payments ledger (charges, refunds, disputes, fees, payouts) for the Stripe set\'s own questions, and a card ledger (accounts, merchants, transactions, chargebacks) for the rest',
    groups: [
      // 2026-12-09 (C5): the twelve questions written for the Stripe set
      // (360-371, `stripeInterviewSet`, on finans_payments) lead the block.
      // Before this only 360 had an app link on the page; the other eleven sat
      // in the grey question-page list. Order = the set view's own order
      // (facts().ordered), so the first three are the set's free three
      // (tests/company-followups.test.js binds both).
      {
        label: 'Written for the Stripe set',
        ids: [360, 361, 362, 363, 364, 365, 370, 371, 366, 367, 368, 369],
        note: 'twelve questions on our merchant payments ledger: approvals and declines, disputes, refunds, fees and payouts. The first three are the ones free to try in the Stripe set view.',
      },
      { label: 'Merchants', ids: [286, 276, 292, 293, 279] },
      { label: 'Disputes and chargebacks', ids: [280, 287, 290, 291, 298, 274] },
      {
        label: 'Adoption',
        ids: [277, 303, 284],
        note: 'We have no product-adoption question yet (feature uptake, a new product\'s first use). The closest are activation by signup cohort:',
      },
    ],
    ladder: [
      {
        label: 'Question',
        ask: 'What share of card transactions were disputed, for each merchant risk tier?',
        adds: 'a rate across a LEFT JOIN: every transaction counts in the denominator, a dispute only where one exists.',
        sql: [
          'SELECT m.risk_tier,',
          '       COUNT(t.txn_id) AS txns,',
          '       COUNT(c.chargeback_id) AS disputes,',
          `       ${RATE}`,
          'FROM transactions t',
          'JOIN merchants m ON m.merchant_id = t.merchant_id',
          'LEFT JOIN chargebacks c ON c.txn_id = t.txn_id',
          'GROUP BY m.risk_tier',
          'ORDER BY dispute_rate_pct DESC;',
        ].join('\n'),
        cols: ['risk_tier', 'txns', 'disputes', 'dispute_rate_pct'],
        rows: [
          ['high', 262, 10, 3.82],
          ['medium', 621, 22, 3.54],
          ['low', 1282, 44, 3.43],
        ],
        answer: 'High-risk merchants lead at 3.82%, but the three tiers sit within half a point of each other (3.43% for low).',
        app: { id: 280, why: 'the same rate per merchant, with a minimum-volume rule' },
      },
      {
        label: 'Follow-up 1',
        ask: 'Count only the disputes that cost the merchant or are still open: the cardholder won, or no decision yet. Leave out merchant_won and split.',
        adds: 'a condition on the right table of a LEFT JOIN, which belongs in the ON clause.',
        sql: [
          'SELECT m.risk_tier,',
          '       COUNT(t.txn_id) AS txns,',
          '       COUNT(c.chargeback_id) AS disputes,',
          `       ${RATE}`,
          'FROM transactions t',
          'JOIN merchants m ON m.merchant_id = t.merchant_id',
          'LEFT JOIN chargebacks c',
          '       ON c.txn_id = t.txn_id',
          "      AND c.status IN ('cardholder_won', 'open')",
          'GROUP BY m.risk_tier',
          'ORDER BY dispute_rate_pct DESC;',
        ].join('\n'),
        cols: ['risk_tier', 'txns', 'disputes', 'dispute_rate_pct'],
        rows: [
          ['high', 262, 6, 2.29],
          ['low', 1282, 23, 1.79],
          ['medium', 621, 5, 0.81],
        ],
        answer: 'The order changes: medium falls from second to last at 0.81%. Most of its disputes were won by the merchant or split.',
        // The same rule in WHERE: the transactions with no dispute become NULL
        // and drop, so every tier's rate reads 100.
        trap: {
          sql: [
            'SELECT m.risk_tier,',
            `       ${RATE}`,
            'FROM transactions t',
            'JOIN merchants m ON m.merchant_id = t.merchant_id',
            'LEFT JOIN chargebacks c ON c.txn_id = t.txn_id',
            "WHERE c.status IN ('cardholder_won', 'open')",
            'GROUP BY m.risk_tier;',
          ].join('\n'),
          rate: 100,
          text: 'Put the rule in WHERE instead and every tier reads 100%: the WHERE drops each transaction with no dispute, so the denominator becomes the disputes themselves.',
          slug: 'sql-left-join-where-filter',
        },
        app: { id: 287, why: 'reason codes, resolved against still open' },
      },
      {
        label: 'Follow-up 2',
        ask: 'Is it the merchants or the cardholders? Keep the rule from follow-up 1 and split the rate by when the cardholder signed up: in 2026, or before.',
        adds: 'a cohort key from a third table, a CASE on the account\'s signup date.',
        sql: [
          'SELECT CASE WHEN a.signup_at >= \'2026-01-01\'',
          "            THEN 'new in 2026' ELSE 'before 2026' END AS cohort,",
          '       COUNT(t.txn_id) AS txns,',
          '       COUNT(c.chargeback_id) AS disputes,',
          `       ${RATE}`,
          'FROM transactions t',
          'JOIN accounts a ON a.account_id = t.account_id',
          'LEFT JOIN chargebacks c',
          '       ON c.txn_id = t.txn_id',
          "      AND c.status IN ('cardholder_won', 'open')",
          'GROUP BY cohort',
          'ORDER BY cohort;',
        ].join('\n'),
        cols: ['cohort', 'txns', 'disputes', 'dispute_rate_pct'],
        rows: [
          ['before 2026', 1630, 20, 1.23],
          ['new in 2026', 535, 14, 2.62],
        ],
        answer: 'Cardholders who signed up in 2026 dispute at 2.62%, more than twice the 1.23% of older accounts, on a third as many transactions.',
        app: { id: 277, why: 'spend by signup-month cohort' },
      },
      {
        label: 'Follow-up 3',
        ask: 'Same rule, week by week. Which week did the rate jump most from the week before?',
        adds: 'a weekly series and LAG over it. A dispute counts against the week of the charge, not the week it was opened.',
        sql: [
          'WITH weekly AS (',
          "  SELECT date(t.txn_at, '-6 days', 'weekday 1') AS week_start,",
          '         COUNT(t.txn_id) AS txns,',
          '         COUNT(c.chargeback_id) AS disputes',
          '  FROM transactions t',
          '  LEFT JOIN chargebacks c',
          '         ON c.txn_id = t.txn_id',
          "        AND c.status IN ('cardholder_won', 'open')",
          '  GROUP BY week_start',
          ')',
          'SELECT week_start, txns, disputes,',
          '       ROUND(100.0 * disputes / txns, 2) AS rate_pct,',
          '       ROUND(100.0 * disputes / txns',
          '             - LAG(100.0 * disputes / txns) OVER (ORDER BY week_start), 2) AS change_pts',
          'FROM weekly',
          'ORDER BY week_start;',
        ].join('\n'),
        cols: ['week_start', 'txns', 'disputes', 'rate_pct', 'change_pts'],
        rows: [
          ['2026-03-02', 164, 1, 0.61, null],
          ['2026-03-09', 244, 4, 1.64, 1.03],
          ['2026-03-16', 236, 2, 0.85, -0.79],
          ['2026-03-23', 228, 3, 1.32, 0.47],
          ['2026-03-30', 259, 7, 2.7, 1.39],
          ['2026-04-06', 278, 6, 2.16, -0.54],
          ['2026-04-13', 251, 3, 1.2, -0.96],
          ['2026-04-20', 272, 3, 1.1, -0.09],
          ['2026-04-27', 233, 5, 2.15, 1.04],
        ],
        answer: 'The week starting 2026-03-30: 7 disputes on 259 transactions, 2.7%, up 1.39 points. The first week is short (the data starts on 4 March), and its change is NULL because LAG has no week before it.',
        app: { id: 282, why: 'month-over-month change with LAG, on spend' },
      },
    ],
  },
};

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const codeBlock = sql => `<pre class="fm" style="margin:12px 0 0;padding:14px 16px;overflow-x:auto;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:rgba(10,10,25,.7);font-size:13px;line-height:1.7;color:#e2e8f0;">${esc(sql)}</pre>`;

const resultTable = (cols, rows) => `<div style="overflow-x:auto;margin-top:12px;"><table style="border-collapse:collapse;font-size:13px;color:#cbd5e1;"><thead><tr>${
  cols.map(c => `<th style="text-align:left;padding:6px 14px 6px 0;color:#94a3b8;font-weight:600;border-bottom:1px solid rgba(255,255,255,.08);">${esc(c)}</th>`).join('')
}</tr></thead><tbody>${
  rows.map(r => `<tr>${r.map(v => `<td class="fm" style="padding:6px 14px 6px 0;border-bottom:1px solid rgba(255,255,255,.04);">${v === null ? 'NULL' : esc(v)}</td>`).join('')}</tr>`).join('')
}</tbody></table></div>`;

/** "(Medium)", "(Hard, Pro)" or "(Hard, free preview)" from the live bank row. */
export const levelLabel = c => (c.difficulty === 'Hard' ? (isFreePreview(c) ? '(Hard, free preview)' : '(Hard, Pro)') : `(${c.difficulty})`);

/** The level label, plus "<Name> set" when the challenge is tagged to the company. */
export const setLabel = (c, inSet, name) => (inSet.has(c.id) ? levelLabel(c).replace(/\)$/, `, ${name} set)`) : levelLabel(c));

/**
 * What a link in this block opens, said on a SIGNED company's page (2026-12-05,
 * C8): every link here is `/app/?src=…&challenge=<id>`, with no `company=`, so
 * it opens that one challenge in the app's general practice list — never in
 * the company view, where the set past its free three is Pro. The "<Name> set"
 * label on a challenge past those three would otherwise read as a promise the
 * company view does not keep. '' for a company that is not signed under the
 * committed gate (then the block is byte-identical to before).
 */
export function signedLinkSentence(name, scoped, { archetypes = COMMITTED_ARCHETYPES, gateOn = committedFlag('companySetGate') } = {}) {
  if (!gateOn || !archetypeForCompany(name, archetypes)) return '';
  const free = companySetFreeIds(scoped, name, archetypes).size;
  if (!free) return ''; // no set handed in: nothing is marked "<Name> set"
  return ` Each link opens that one challenge in the app's practice list, where it counts toward your ${freeSolvesLabel()}; a Hard marked Pro needs Pro. In the app's ${name} set view ${free === 1 ? 'the first one is' : `the first ${free} are`} free to try and Pro opens the rest.`;
}

/** The block for one company, or '' when it has none. `byId` is the bank's id → challenge map,
 *  `inSet` the ids tagged to the company (those are marked; the rest are said to be outside the set). */
export function followupsBlock(key, byId, inSet = new Set(), opts = {}) {
  const cfg = FOLLOWUPS[key];
  if (!cfg) return '';
  const get = id => {
    const c = byId instanceof Map ? byId.get(id) : byId[id];
    if (!c) throw new Error(`[followups] ${key}: challenge ${id} is not in the bank`);
    return c;
  };
  const scoped = [...inSet].map(id => (byId instanceof Map ? byId.get(id) : byId[id])).filter(Boolean);
  const signedNote = signedLinkSentence(cfg.name, scoped, opts);
  const link = id => `/app/?src=${encodeURIComponent(cfg.src)}&amp;challenge=${id}`;
  const item = id => {
    const c = get(id);
    return `<a href="${link(id)}" data-track="cta_followup_challenge" style="color:#c084fc;">${esc(c.title)}</a> <span style="color:#8b98ab;">${esc(setLabel(c, inSet, cfg.name))}</span>`;
  };
  const row = 'margin:0;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:15px;line-height:1.7;color:#94a3b8;';
  const groups = cfg.groups.map((g, i) => `
    <p style="${row}${i === cfg.groups.length - 1 ? 'border-bottom:none;' : ''}"><strong style="color:#e2e8f0;">${esc(g.label)}:</strong> ${g.note ? `${esc(g.note)} ` : ''}${g.ids.map(item).join(' · ')}</p>`).join('');
  const steps = cfg.ladder.map((s, i) => {
    const app = get(s.app.id);
    return `
    <div style="padding:16px 0;border-bottom:1px solid rgba(255,255,255,.06);">
      <p style="font-size:15px;line-height:1.75;color:#e2e8f0;margin:0;"><strong>${esc(s.label)}:</strong> ${esc(s.ask)}</p>
      <p style="font-size:14px;line-height:1.7;color:#94a3b8;margin-top:6px;">${i === 0 ? 'Tests' : 'Adds'}: ${esc(s.adds)}</p>
      <details style="margin-top:10px;font-size:15px;line-height:1.75;color:#94a3b8;"><summary style="cursor:pointer;color:#e2e8f0;font-weight:700;">Show a query and its result</summary>
        ${codeBlock(s.sql)}
        ${resultTable(s.cols, s.rows)}
        <p style="margin-top:10px;">${esc(s.answer)}${s.trap ? ` ${esc(s.trap.text)} <a href="/${s.trap.slug}/" style="color:#94a3b8;">The trap, explained</a>.` : ''}</p>
      </details>
      <p style="font-size:14px;line-height:1.7;color:#94a3b8;margin-top:8px;">In the app: <a href="${link(s.app.id)}" data-track="cta_followup_ladder" style="color:#c084fc;">${esc(app.title)}</a> <span style="color:#8b98ab;">${esc(setLabel(app, inSet, cfg.name))}</span>, ${esc(s.app.why)}.</p>
    </div>`;
  }).join('');
  return `<!-- company-followups:start -->
<section id="followups" data-section="followups" style="border-top:1px solid rgba(255,255,255,.04);"><div class="sec">
  <span class="sl">Payments practice</span>
  <h2 class="st fd">Merchants, disputes and adoption in the bank</h2>
  <p style="font-size:15px;line-height:1.75;color:#94a3b8;max-width:820px;margin-top:12px;">These run on ${esc(cfg.dataLabel)}. They are our questions, not ${esc(cfg.name)}'s. "${esc(cfg.name)} set" marks a challenge in the ${esc(cfg.name)}-tagged set; the rest are outside the ${esc(cfg.name)} set, picked from the bank by topic.${esc(signedNote)}</p>
  <div style="margin-top:12px;max-width:820px;">${groups}
  </div>

  <div data-followup-ladder="true" style="margin-top:28px;max-width:820px;padding:20px 22px;border:1px solid rgba(124,58,237,.22);border-radius:14px;background:rgba(124,58,237,.05);">
    <h2 class="fd" style="font-size:22px;font-weight:800;color:#e2e8f0;">A follow-up ladder: one question, four steps</h2>
    <p style="font-size:15px;line-height:1.75;color:#94a3b8;margin-top:10px;">Each step adds one idea to the query before it, the way a follow-up pushes a correct first answer further. Write each one before you open it.</p>${steps}
  </div>
</div></section>
<!-- company-followups:end -->`;
}

export const FOLLOWUPS_RE = /<!-- company-followups:start -->[\s\S]*?<!-- company-followups:end -->\n*/;

/** Insert (or replace) the block right before the FAQ section. No config or no FAQ → the block is only removed. */
export function withFollowups(html, key, byId, inSet, opts) {
  const clean = html.replace(FOLLOWUPS_RE, '');
  const block = followupsBlock(key, byId, inSet, opts);
  if (!block) return clean;
  const at = clean.indexOf('<section id="faq"');
  if (at < 0) return clean;
  return `${clean.slice(0, at)}${block}\n\n${clean.slice(at)}`;
}
