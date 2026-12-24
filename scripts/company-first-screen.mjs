// The first screen of a company page: question 1, the readiness test, what Pro
// gives for this interview, and one "debug this query" item (C5, 2026-11-24).
//
// Why: 81% of company-page landers never open the app (C5 brief), and the
// Monzo SERP is held by a paginated question bank with no runnable SQL
// (docs/reads/competitors-2026-11-23.md, N5). The page answers with a query
// the reader can check, framed by the source the page already cites, and a
// link into the app's own Debug question on the same bug — no new grader.
//
// Rules this file keeps:
//   - Every app link carries `src=<door>` (here `company-monzo`). The hero
//     button keeps its own src so the series it feeds does not move.
//   - The debug query runs on the dataset the Monzo set runs on
//     (`finans_fraud`), and is not a Capital One mock question
//     (tests/company-first-screen.test.js runs it, the fix, every number, and
//     compares it against the mock's snippets).
//   - The frame cites only a source already on the page (`sources` in
//     src/data/company-interviews.js); no format claim of its own. A general
//     page with no `sources` (Wise) has no `sourceKey`; its one dated line is
//     pinned by its own test (`ownTest`) against the company dossier.
//   - This map is the ONLY home of a first screen. The generator strips the
//     block from every company page and puts back what this map says, so a
//     block hand-written into a page is deleted on the next run (Wise's was,
//     until 2026-11-27). tests/company-template.test.js fails on any page
//     the generator would change.
//   - The free tier through freeSolvesLabel, the bank through the page facts'
//     bankCountLabel. Never a price.
//
// Injected after renderPage (which rewrites the page whole), between
// `company-first-screen:start/end` markers right under the hero. Idempotent.

import { freeSolvesLabel } from '../src/utils/display-count.js';
import { COMPANY_INTERVIEWS, SOURCED_FORMATS } from '../src/data/company-interviews.js';
import { archetypeForCompany } from '../src/data/interview-archetypes.js';
import { companySetFreeIds } from '../src/utils/free-tier-boundary.js';
import { companyFirstQuestion } from '../src/utils/company-first-question.js';
import { isFreePreview } from '../src/utils/challenge-order.js';
import { SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { COMMITTED_ARCHETYPES, committedFlag } from './committed-archetypes.mjs';

/** The page data for a key: a generated page's entry, an older page's sourced
 *  format, or (an older general page, Wise) just the name its config carries. */
export const pageData = key => COMPANY_INTERVIEWS[key] || SOURCED_FORMATS[key]
  || (FIRST_SCREENS[key] && FIRST_SCREENS[key].name ? { name: FIRST_SCREENS[key].name } : undefined);

export const FIRST_SCREENS = {
  monzo: {
    src: 'company-monzo',
    dataset: 'finans_fraud',
    // The source the frame cites; must be a key of the page's own `sources`.
    sourceKey: 'monzo-ds-2026',
    // The app's Debug question with the same bug (src/data/debug-challenges.js).
    debugId: 336,
    trapSlug: 'sql-left-join-where-filter',
    ask: 'How many card accounts made no transaction in March 2026?',
    broken: [
      'SELECT COUNT(*) AS accounts_with_no_march_spend',
      'FROM (',
      '  SELECT a.account_id, COUNT(t.txn_id) AS march_txns',
      '  FROM accounts a',
      '  LEFT JOIN transactions t ON t.account_id = a.account_id',
      "  WHERE t.txn_at >= '2026-03-01' AND t.txn_at < '2026-04-01'",
      '  GROUP BY a.account_id',
      ')',
      'WHERE march_txns = 0;',
    ].join('\n'),
    bugLine: 6,
    fix: [
      'SELECT COUNT(*) AS accounts_with_no_march_spend',
      'FROM (',
      '  SELECT a.account_id, COUNT(t.txn_id) AS march_txns',
      '  FROM accounts a',
      '  LEFT JOIN transactions t',
      '         ON t.account_id = a.account_id',
      "        AND t.txn_at >= '2026-03-01' AND t.txn_at < '2026-04-01'",
      '  GROUP BY a.account_id',
      ')',
      'WHERE march_txns = 0;',
    ].join('\n'),
    // What each query returns, and the facts the copy states. The test runs them.
    brokenAnswer: 0,
    fixAnswer: 4,
    facts: [
      { text: '200 accounts', sql: 'SELECT COUNT(*) || \' accounts\' FROM accounts', expect: '200 accounts' },
      { text: '196 of them', sql: "SELECT COUNT(DISTINCT account_id) || ' of them' FROM transactions WHERE txn_at >= '2026-03-01' AND txn_at < '2026-04-01'", expect: '196 of them' },
    ],
    // What question 1 measures (founder rule 2026-10-05: what, never how).
    firstMeasures: 'a count per row across a join, the base every per-account metric is built on.',
    frame: (src, name) => `${name}'s own Data Science hiring post says the technical interview goes through your submission: its logic, trade-offs and testing (<a href="${esc(src[1])}" rel="nofollow noopener" target="_blank" style="color:#94a3b8;">${esc(src[0])}, ${esc(src[2])}</a>). Testing your own SQL starts with reading a query that runs, returns a plausible number, and is wrong.`,
    bugText: cfg => `Line ${cfg.bugLine}: a WHERE on the right table of a LEFT JOIN. An account with no March transaction joins as NULL, the WHERE drops that row, and the account can never be counted as 0. The ledger has 200 accounts and 196 of them spent in March, so the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}. Move the date condition into the ON clause:`,
  },

  // Amazon (C5, 2026-11-26). An older, hand-written page: the block goes in
  // through the same marker pair, after olderPage. One first question
  // (2026-12-12): #19, the hero's and the banner's, picked on cold-visitor
  // evidence (#688 review: it solves through far more often than #131 for a
  // first-time opener). #131, the first shape in the BIE round reported to us
  // (docs/reads/amazon-bie-candidate-report-2026-10-21.md), stays on the
  // screen as the next step: the round row below, headed "Then". The frame
  // cites that report's follow-up, COUNT(*) against COUNT(column).
  amazon: {
    src: 'company-amazon',
    dataset: 'ecommerce',
    sourceKey: 'reported-amzn',
    firstId: 19,
    firstLabel: 'Start with',
    firstMeasures: 'the customers who never placed an order, the people a list of buyers leaves out. Every dormant-customer count starts there, and so does the debug query below.',
    // The app's Debug item on the same COUNT(*) against COUNT(column)
    // difference, on another dataset (titanic). No trap page covers it.
    // 2026-12-05 (C5): the whole reported round, in its order, one tap each.
    // R0 (the same report) names three problems in one 60-minute round and a
    // rolling seven-day rewrite among the third problem's follow-ups; 131, 317, 318 and 319
    // are those shapes on our own tables (the report's "What we did with it").
    round: {
      heading: 'Then, the reported round, in order',
      ids: [131, 317, 318],
      followUp: 319,
      lead: 'the three SQL problems of the 60-minute round reported to us, in the order the candidate met them, each a challenge on our own data:',
      followUpLead: 'One of its follow-ups changed the streak to at least three distinct login days in any rolling seven-day window:',
    },
    debugId: 334,
    debugSameBug: 'the same COUNT(*) against COUNT(column) difference, on another dataset',
    debugButton: 'Fix the same mistake in the app',
    dataLabel: 'our e-commerce sample data',
    trapSlug: null,
    ask: 'What is the average number of orders per customer, counting a customer who never ordered as 0?',
    broken: [
      'SELECT ROUND(AVG(order_count), 2) AS avg_orders_per_customer',
      'FROM (',
      '  SELECT c.customer_id, COUNT(*) AS order_count',
      '  FROM customers c',
      '  LEFT JOIN orders o ON o.customer_id = c.customer_id',
      '  GROUP BY c.customer_id',
      ');',
    ].join('\n'),
    bugLine: 3,
    fix: [
      'SELECT ROUND(AVG(order_count), 2) AS avg_orders_per_customer',
      'FROM (',
      '  SELECT c.customer_id, COUNT(o.order_id) AS order_count',
      '  FROM customers c',
      '  LEFT JOIN orders o ON o.customer_id = c.customer_id',
      '  GROUP BY c.customer_id',
      ');',
    ].join('\n'),
    brokenAnswer: 2.88,
    fixAnswer: 2.5,
    facts: [
      { text: '16 customers', sql: "SELECT COUNT(*) || ' customers' FROM customers", expect: '16 customers' },
      { text: '40 orders', sql: "SELECT COUNT(*) || ' orders' FROM orders", expect: '40 orders' },
      { text: '6 of them', sql: "SELECT COUNT(*) || ' of them' FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)", expect: '6 of them' },
    ],
    frame: (src, name) => `In the Business Intelligence Engineer round reported to us (<a href="#src-reported-amzn" style="color:#94a3b8;">${esc(src[0])}, ${esc(src[2])}</a>), each SQL problem was followed by questions about the query, and one was COUNT(*) against COUNT(column). After a LEFT JOIN that difference is not a style point. It changes the number.`,
    bugText: cfg => `Line ${cfg.bugLine}: COUNT(*) counts rows, and a LEFT JOIN gives a customer with no orders one row, padded with NULLs. The 6 of them who never ordered each count as 1. The data has 16 customers and 40 orders, so the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}. Count a column from the right table, which is NULL on that padded row:`,
    // The Amazon-tagged set in the app, and the closest Pro mock, named honestly.
    setLink: true,
    mock: {
      id: 'faang-sql-interview',
      label: 'the Hard SQL Interview mock',
      note: '50 minutes, five written questions, including the second-highest salary, consecutive orders and the longest-tenured employee per department. It is a general mock, not modelled on Amazon; it is the closest we have to the ranking and streak shapes the Amazon reports describe.',
    },
  },

  // Wise (C5, 2026-11-25, #361). An older, general page (no sourced format, so
  // no `sources` and no sourceKey): the frame's one dated line is Dataford's
  // guide in docs/reads/companies/wise.md (W11). The debug query returns one
  // row per home currency, so its numbers are checked by its own test, not by
  // the scalar brokenAnswer/fixAnswer loop in tests/company-first-screen.test.js.
  // Moved here verbatim from the hand-written block on 2026-11-27.
  wise: {
    name: 'Wise',
    ownTest: 'tests/wise-first-screen.test.js',
    src: 'company-wise',
    dataset: 'finans_neobank',
    // One first question (2026-12-12): #136, the hero's and the banner's,
    // picked on cold-visitor evidence (#688 review: first-time openers solve
    // it; almost none ran #285). #285 stays as the next step ("Then").
    firstId: 136,
    firstLabel: 'Start with',
    firstMeasures: 'a text column brought to one consistent form, the clean-up a country or currency code needs before any per-country number can be trusted.',
    then: {
      id: 285,
      measures: 'joins and aggregation on a card ledger. Every per-country number on a money-movement ledger starts there.',
    },
    // A Hard, so Pro: the button says so (the Wise test pins it).
    debugId: 341,
    debugNote: '(Hard, Pro)',
    trapSlug: 'sql-average-of-averages',
    broken: [
      'SELECT home_currency,',
      '       ROUND(AVG(avg_fee), 2) AS avg_fee_gbp',
      'FROM (',
      '  SELECT u.home_currency, t.user_id, AVG(t.fee_gbp) AS avg_fee',
      '  FROM transactions t',
      '  JOIN users u ON u.user_id = t.user_id',
      "  WHERE t.type = 'fx_exchange' AND t.status = 'completed'",
      '  GROUP BY u.home_currency, t.user_id',
      ')',
      'GROUP BY home_currency',
      'ORDER BY home_currency;',
    ].join('\n'),
    bugLine: 4,
    fix: [
      'SELECT u.home_currency,',
      '       ROUND(AVG(t.fee_gbp), 2) AS avg_fee_gbp',
      'FROM transactions t',
      'JOIN users u ON u.user_id = t.user_id',
      "WHERE t.type = 'fx_exchange' AND t.status = 'completed'",
      'GROUP BY u.home_currency',
      'ORDER BY u.home_currency;',
    ].join('\n'),
    proText: (f, name) => `the ${f.hard - f.previews} Hard challenges in the ${name} set, the Hard Debug challenges like the one below, all ${esc(f.bank)} challenges without the stop at ${esc(freeSolvesLabel())}, and the full mock interview bank, timed and scored.`,
    // 2026-11-30 (C5): the closest mock. Wise's own analytics case (W3) is a
    // take-home that ends in recommendations for a mixed audience; the
    // Metrics & Case Round is the mock built for that half of a data
    // interview, on the same neobank ledger as #285. Its free count is the
    // mock's own freeQuestionCount (tests/wise-sourced.test.js binds it).
    mock: {
      id: 'metrics-case-round',
      label: 'the Metrics & Case Round mock',
      note: 'with the first 3 of its questions free. You define a metric, catch a wrong denominator, compare retention counted from signup with retention counted from the first transaction, say a result plainly to a non-technical reader, then write the SQL for the metric, on our neobank ledger and card-fraud data. It is a general mock, not modelled on Wise; it is the closest we have to a case that ends in recommendations for a mixed audience.',
    },
    frame: () => 'Wise does not publish its SQL questions. One prep guide quotes a candidate for a Wise data-analyst role who was handed a SQL query and asked what was wrong with it (Dataford\'s Wise Data Analyst guide, updated 8 Oct 2026, read 22 Nov 2026). One report is not a format, but reading a query someone else wrote is a skill you can practise.',
    askText: () => 'the average fee, in GBP, on a completed currency exchange, for each customer\'s home currency. The query below runs on our synthetic multi-currency ledger (240 users, 12 currencies) and returns a plausible number for every currency. Four of the five are wrong. Find the lines.',
    bugText: () => 'Lines 4 and 8: the inner query averages per user, and line 2 then averages those averages. A user with one exchange weighs as much as a user with ten, so the answer is an average per customer, not per exchange. PLN users made 30 completed exchanges: the query says 0.65, the real average fee is 1.07. Average the exchanges directly:',
  },

  // Snowflake (C5, 2026-11-28; mock note corrected 2026-12-04: the 12-02
  // dossier found consecutive-day activity is DataDriven's own practice item,
  // not one of its candidate-reported questions, so the note no longer ties
  // that shape to the reports). An older, general page: no sourced format, so
  // no sourceKey; the frame cites the two dated reports in
  // docs/reads/companies/snowflake.md (S3, S4), pinned by its own test. The
  // dossier read no analyst-round source, so the page still states no format.
  // "Start with" is #23, a free Hard preview: a rank inside each department,
  // the step before the nth-highest-salary shape both reports name. From
  // 2026-12-12 the hero names and opens it too (it named the banner's #117).
  snowflake: {
    name: 'Snowflake',
    ownTest: 'tests/snowflake-first-screen.test.js',
    src: 'company-snowflake',
    dataset: 'employees',
    firstId: 23,
    firstLabel: 'Start with',
    firstMeasures: 'a rank inside each department. The nth-highest salary is the one shape both readable Snowflake reports name (cited below), and this is the step before it. A Hard preview, so it opens inside the free tier.',
    // The app's Debug item on the same join duplication, on another dataset
    // (ecommerce). A Hard, so Pro: the button says so.
    debugId: 340,
    debugNote: '(Hard, Pro)',
    proText: (f, name) => `the ${f.hard - f.previews} Hard challenges in the ${name} set past its Hard previews, the Hard Debug challenges like the one below, all ${esc(f.bank)} challenges without the stop at ${esc(freeSolvesLabel())}, and the full mock interview bank, timed and scored.`,
    debugSameBug: 'the same join that repeats rows, on orders and reviews',
    trapSlug: 'sql-join-fan-out',
    dataLabel: 'our employees sample data',
    ask: 'How many employees manage at least one person?',
    broken: [
      'SELECT COUNT(*) AS managers',
      'FROM employees m',
      'JOIN employees e ON e.manager_id = m.emp_id;',
    ].join('\n'),
    bugLine: 3,
    fix: [
      'SELECT COUNT(*) AS managers',
      'FROM employees m',
      'WHERE EXISTS (',
      '  SELECT 1 FROM employees e',
      '  WHERE e.manager_id = m.emp_id',
      ');',
    ].join('\n'),
    brokenAnswer: 43,
    fixAnswer: 6,
    facts: [
      { text: '50 employees', sql: "SELECT COUNT(*) || ' employees' FROM employees", expect: '50 employees' },
      { text: '7 with no manager', sql: "SELECT COUNT(*) || ' with no manager' FROM employees WHERE manager_id IS NULL", expect: '7 with no manager' },
    ],
    mock: {
      id: 'faang-sql-interview',
      label: 'the Hard SQL Interview mock',
      note: '50 minutes, five written questions, including the second-highest salary and customers who ordered on consecutive days. It is a general mock, not modelled on Snowflake. Its second-highest salary question is the ranking shape both readable reports name; the consecutive-day question is general practice, not a reported Snowflake question.',
    },
    frame: () => 'Snowflake does not publish its SQL questions, and we could not read any report of its analyst round. Two dated reports from its data-engineering interviews name the shapes: an employee who earns more than their manager, a self-join on the manager id (<a href="https://datadriven.io/companies/snowflake/interview" rel="nofollow noopener" target="_blank" style="color:#94a3b8;">DataDriven\'s Snowflake data engineer guide</a>, updated 23 Sep 2026, read 22 Nov 2026), and the employees on at least one project, without listing anyone twice (<a href="https://www.geeksforgeeks.org/?p=1054489" rel="nofollow noopener" target="_blank" style="color:#94a3b8;">a 2023 campus report on GeeksforGeeks</a>, updated 31 Aug 2023, read 22 Nov 2026). Two reports are not a format. Both shapes meet at one trap: a join that repeats a row, and a count that believes it.',
    bugText: cfg => `Line ${cfg.bugLine}: the join makes one row per report, not one per manager. The data has 50 employees and 7 with no manager, so the other 43 are reports, and COUNT(*) counts every one of them. ${cfg.brokenAnswer} is the number of people who have a manager. The answer is ${cfg.fixAnswer}. Ask whether a person has at least one report, which never repeats a row:`,
  },
  // Stripe (C5, 2026-12-03, B6 routing S6). An older page made sourced by
  // SOURCED_FORMATS.stripe; the frame cites the Q4 2026 data-analyst report
  // on Interview Query (iq-da-st), whose examples include merchants ranked by
  // chargeback rate over the last 30 days, payments joined to disputes.
  // "Start with" was #280, that shape on our card ledger, a free Medium;
  // since the signed-set flip it is `signed.firstId` below, the same question
  // the hero names (firstScreenQuestion). The debug
  // query is the date window that example needs, and the trap it hides.
  stripe: {
    src: 'company-stripe',
    dataset: 'finans_fraud',
    sourceKey: 'iq-da-st',
    firstId: 280,
    firstLabel: 'Start with',
    firstMeasures: 'payments joined to disputes, one chargeback rate per merchant. A Q4 2026 data-analyst report names that shape in a Stripe SQL round (sourced below).',
    // 2026-12-05 (C8): with `stripeInterviewSet` on, Stripe is a signed set
    // and the app's Stripe view frees only 360, 361, 362; #280 is walled
    // there. A signed page's "Start with" is the app's first free question
    // (the hero's), and `firstId` here pins the id this line was written for,
    // so a change to the free three fails the build instead of going stale.
    signed: {
      firstId: 360,
      firstMeasures: free => `failed payment attempts, counted per decline reason on the payments ledger the Stripe set was written on. It is question 1 of that set in the app, where ${free === 1 ? 'the first one is' : `the first ${free} are`} free to try.`,
    },
    setLink: true,
    // The app's Debug item on the same BETWEEN-on-a-timestamp bug, on logins.
    debugId: 331,
    debugSameBug: 'the same BETWEEN on a timestamp, on a week of logins',
    trapSlug: 'sql-between-timestamp',
    dataLabel: 'our synthetic card ledger',
    ask: 'What share of April 2026\'s card transactions were later disputed, in percent?',
    broken: [
      'SELECT ROUND(100.0 * COUNT(c.chargeback_id) / COUNT(t.txn_id), 2) AS disputed_pct',
      'FROM transactions t',
      'LEFT JOIN chargebacks c ON c.txn_id = t.txn_id',
      "WHERE t.txn_at BETWEEN '2026-04-01' AND '2026-04-30';",
    ].join('\n'),
    bugLine: 4,
    fix: [
      'SELECT ROUND(100.0 * COUNT(c.chargeback_id) / COUNT(t.txn_id), 2) AS disputed_pct',
      'FROM transactions t',
      'LEFT JOIN chargebacks c ON c.txn_id = t.txn_id',
      "WHERE t.txn_at >= '2026-04-01' AND t.txn_at < '2026-05-01';",
    ].join('\n'),
    brokenAnswer: 3.51,
    fixAnswer: 3.49,
    facts: [
      { text: '1,119 transactions', sql: "SELECT printf('%,d', COUNT(*)) || ' transactions' FROM transactions WHERE txn_at >= '2026-04-01' AND txn_at < '2026-05-01'", expect: '1,119 transactions' },
      { text: '39 of them were disputed', sql: "SELECT COUNT(*) || ' of them were disputed' FROM chargebacks c JOIN transactions t ON t.txn_id = c.txn_id WHERE t.txn_at >= '2026-04-01' AND t.txn_at < '2026-05-01'", expect: '39 of them were disputed' },
      { text: 'the 35 transactions made later that day', sql: "SELECT 'the ' || COUNT(*) || ' transactions made later that day' FROM transactions WHERE txn_at >= '2026-04-30' AND txn_at < '2026-05-01'", expect: 'the 35 transactions made later that day' },
    ],
    // 2026-12-04: the Stripe mock (signed archetype, dark behind
    // `stripeInterviewSet`; the mock is in the bank either way). Its question
    // shapes are sourced; its length and count are ours, and the note says so.
    mock: {
      id: 'stripe-payments-screen',
      label: 'the Stripe practice screen',
      note: 'four written SQL and metrics questions in 30 minutes on our synthetic payments ledger: approval rate, dispute rate by value, refund rate and repeat customers, each with a denominator to get right. The question shapes come from the reports cited below; the length and the count are our choice, not Stripe\'s format.',
    },
    frame: (src, name) => `One data-analyst candidate who interviewed at ${name} in Q4 2026 was asked for the merchants with the highest chargeback rates over the last 30 days, payments joined to disputes (<a href="#src-iq-da-st" style="color:#94a3b8;">${esc(src[0])}, ${esc(src[2])}</a>). One report is not a format. But every rate over a date window has the same weak spot: the window.`,
    bugText: cfg => `Line ${cfg.bugLine}: BETWEEN with a bare end date. txn_at holds a full timestamp, so '2026-04-30' means midnight at the start of 30 April, and the 35 transactions made later that day drop out, one of them disputed. April has 1,119 transactions and 39 of them were disputed, so the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}. Close the window with a half-open range:`,
  },

  // Capital One (C5, 2026-12-06). The sharpest buyer page (2 of the first 3
  // payers prepared for this screen) and the one money page with no first
  // screen. An older, hand-written page whose sources live in its own
  // "How the interview runs (sourced)" section (#codesignal), not in a
  // `sources` map, so the frame points there and its one claim is pinned by
  // its own test (tests/capital-one-first-screen.test.js). Signed set under
  // the gate: "Start with" is the app's first free question, the hero's #275.
  // The hero's button is `cta_practice_card_data`, not `cta_hero_primary`
  // (Capital One is outside M-02's series), so `heroCta` names it: the block
  // goes in the hero right under it, and the button itself does not move.
  // The debug item is integer division in a share, on the chargebacks table:
  // none of the 18 Capital One mock questions computes that share (the test
  // checks the queries and the option values), and every bug the five trap
  // pages explain IS a Capital One mock question, so none of those is used.
  'capital-one': {
    name: 'Capital One',
    ownTest: 'tests/capital-one-first-screen.test.js',
    heroCta: 'cta_practice_card_data',
    src: 'company-capital-one',
    dataset: 'finans_fraud',
    firstLabel: 'Start with',
    signed: {
      firstId: 275,
      firstMeasures: free => `spend summed per account per month, the grain the rest of the screen is built on. It is question 1 of the Capital One set in the app, where ${free === 1 ? 'the first one is' : `the first ${free} are`} free to try.`,
    },
    setLink: true,
    debugId: 333,
    debugSameBug: 'the same whole-number division, on a survival rate',
    debugButton: 'Fix the same mistake in the app',
    trapSlug: null,
    dataLabel: 'our synthetic card ledger',
    ask: 'What share of chargebacks were filed as fraud (card present or card not present), in percent?',
    broken: [
      'SELECT ROUND(100 * SUM(CASE WHEN reason_code LIKE \'fraud%\' THEN 1 ELSE 0 END)',
      '             / COUNT(*), 2) AS fraud_share_pct',
      'FROM chargebacks;',
    ].join('\n'),
    bugLine: 1,
    fix: [
      'SELECT ROUND(100.0 * SUM(CASE WHEN reason_code LIKE \'fraud%\' THEN 1 ELSE 0 END)',
      '             / COUNT(*), 2) AS fraud_share_pct',
      'FROM chargebacks;',
    ].join('\n'),
    brokenAnswer: 53,
    fixAnswer: 53.95,
    facts: [
      { text: '76 chargebacks', sql: "SELECT COUNT(*) || ' chargebacks' FROM chargebacks", expect: '76 chargebacks' },
      { text: '41 of them', sql: "SELECT COUNT(*) || ' of them' FROM chargebacks WHERE reason_code LIKE 'fraud%'", expect: '41 of them' },
    ],
    mock: {
      id: 'capital-one-codesignal',
      label: 'the 70-minute CodeSignal-style screen mock',
      note: 'timed, in the order CodeSignal describes and a Capital One candidate reports: 6 multiple-choice questions on one table of the card ledger, 1 written SQL task, then 8 multiple-choice questions over all four tables. It is our practice screen, not Capital One\'s test.',
    },
    frame: () => 'Candidates describe most of this screen as multiple-choice questions over provided data (<a href="#codesignal" style="color:#94a3b8;">sourced below</a>). The answer is a number, so a query that runs and returns a plausible number earns nothing when the number is wrong. A share of a total is where that happens without an error message.',
    bugText: cfg => `Line ${cfg.bugLine}: 100 and both counts are whole numbers, and in SQLite, as in PostgreSQL and SQL Server, a whole number divided by a whole number is a whole number. 4,100 / 76 is cut to 53 before ROUND sees it. The ledger has 76 chargebacks and 41 of them were filed as fraud, so the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}. Make one side a decimal:`,
  },

  // Revolut (C5, 2026-12-13; SEO roadmap of 2026-12-13, queue row 1). A signed
  // set (neobank-analyst, 300-311 + the Pro mock) and the fourth company page
  // by Google clicks, with no first screen. An older, hand-written page whose
  // sources live in its own "How the interview runs (sourced)" section
  // (#screen), not in a `sources` map, so the frame points there and its one
  // claim is pinned by its own test (tests/revolut-first-screen.test.js).
  // Under the gate "Question 1" is the app's first free question, the hero's
  // #300. The debug item is the window the page's sourced card reports from
  // one candidate's live round, "a spend total inside each user's first
  // week", closed with BETWEEN on a timestamp. It is on `signup_date`, which
  // no Revolut mock question reads, and none of the mock's eight questions
  // has that bug (the test checks the queries and the option values). It is
  // not a Revolut-set challenge either: 303 and 311 use a 30-day window.
  revolut: {
    name: 'Revolut',
    ownTest: 'tests/revolut-first-screen.test.js',
    src: 'company-revolut',
    dataset: 'finans_neobank',
    // The gate off: the same question, without the free-three sentence.
    firstId: 300,
    firstMeasures: 'completed card payments in one month, totalled per merchant category, on the neobank ledger the Revolut set was written on.',
    signed: {
      firstId: 300,
      firstMeasures: free => `completed card payments in one month, totalled per merchant category, on the neobank ledger the Revolut set was written on. It is question 1 of that set in the app, where ${free === 1 ? 'the first one is' : `the first ${free} are`} free to try.`,
    },
    setLink: true,
    // The app's Debug item on the same BETWEEN-on-a-timestamp bug, on logins.
    debugId: 331,
    debugSameBug: 'the same BETWEEN on a timestamp, on a week of logins',
    trapSlug: 'sql-between-timestamp',
    dataLabel: 'our synthetic neobank ledger',
    ask: 'How much did users spend by card in their first week (completed card payments from the signup date through the six days after it), in GBP?',
    broken: [
      'SELECT ROUND(SUM(t.amount_gbp), 2) AS first_week_spend_gbp',
      'FROM users u',
      'JOIN transactions t ON t.user_id = u.user_id',
      "WHERE t.type = 'card_payment'",
      "  AND t.status = 'completed'",
      "  AND t.ts BETWEEN u.signup_date AND date(u.signup_date, '+6 days');",
    ].join('\n'),
    bugLine: 6,
    fix: [
      'SELECT ROUND(SUM(t.amount_gbp), 2) AS first_week_spend_gbp',
      'FROM users u',
      'JOIN transactions t ON t.user_id = u.user_id',
      "WHERE t.type = 'card_payment'",
      "  AND t.status = 'completed'",
      '  AND t.ts >= u.signup_date',
      "  AND t.ts < date(u.signup_date, '+7 days');",
    ].join('\n'),
    brokenAnswer: 1146.62,
    fixAnswer: 1843.53,
    facts: [
      { text: '29 completed card payments', sql: "SELECT COUNT(*) || ' completed card payments' FROM users u JOIN transactions t ON t.user_id = u.user_id WHERE t.type = 'card_payment' AND t.status = 'completed' AND t.ts >= u.signup_date AND t.ts < date(u.signup_date, '+7 days')", expect: '29 completed card payments' },
      { text: '10 of them were made on its seventh day', sql: "SELECT COUNT(*) || ' of them were made on its seventh day' FROM users u JOIN transactions t ON t.user_id = u.user_id WHERE t.type = 'card_payment' AND t.status = 'completed' AND t.ts >= date(u.signup_date, '+6 days') AND t.ts < date(u.signup_date, '+7 days')", expect: '10 of them were made on its seventh day' },
    ],
    // The mock line says what the page's own mock box says, no more: the
    // length and the shape follow the reports, the questions are ours.
    mock: {
      id: 'revolut-analytics-screen',
      label: 'the 60-minute HackerRank-style SQL mock',
      note: 'timed, on a synthetic multi-currency neobank ledger: six multiple-choice questions read off real query output, then two written SQL tasks. The length and the mix follow the candidate reports cited below; the questions are ours, not Revolut\'s.',
    },
    frame: () => 'One candidate\'s account of the four-question live round (interview February 2026) names a spend total inside each user\'s first week as one of the two questions with a single answer (<a href="#screen" style="color:#94a3b8;">sourced below</a>). One account is not a format. But a window that starts on each user\'s own date has a weak spot a calendar month hides: the day it ends on.',
    bugText: cfg => `Line ${cfg.bugLine}: BETWEEN with a bare end date. ts holds a full timestamp, so the window closes at midnight at the start of the seventh day, and every payment made later that day drops out. 29 completed card payments fall inside a first week and 10 of them were made on its seventh day, so the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}. Close the window with a half-open range:`,
  },

  // Shopify (C5/C1, 2026-12-12). An older page made sourced by
  // SOURCED_FORMATS.shopify (docs/reads/companies/shopify.md). Page 2 edge in
  // Google (avg position 11.4, 28 days to 2026-12-11). The frame cites S6, the
  // one report of an online-assessment item that hands over a merchant-order
  // report query and asks for its output and its one error; it says it is one
  // report. Debug 338 is tagged Shopify on that same report and carries the
  // same DISTINCT-inside-SUM bug. "Start with" is #75, revenue per month: the
  // grain a "running total over time" question (S4, in the sourced rows)
  // is built on. One first question (2026-12-12): #34, the hero's and the
  // banner's, picked on cold-visitor evidence (#688 review: first-time
  // openers solve it more often than #75); #75 stays as the next step
  // ("Then"), with its sourced line.
  shopify: {
    src: 'company-shopify',
    dataset: 'ecommerce',
    sourceKey: 'prachub-shop-oct26',
    firstId: 34,
    firstLabel: 'Start with',
    firstMeasures: 'a customer report that keeps the customers with no orders and shows them as zero, not as missing: the inactive-customer list every retention question starts from.',
    then: {
      id: 75,
      measures: 'orders and revenue per month, the grain every "over time" question is built on. In one 2026 Shopify screen, "over time" turned out to mean a running total, and the candidate learned it late (sourced below).',
    },
    setLink: true,
    debugId: 338,
    debugSameBug: 'the same DISTINCT inside SUM, on units sold per category',
    trapSlug: null,
    dataLabel: 'our e-commerce sample data',
    ask: 'What revenue did completed orders from the USA bring in, and from how many buyers?',
    broken: [
      'SELECT ROUND(SUM(DISTINCT total), 2) AS revenue,',
      '       COUNT(DISTINCT customer_id) AS buyers',
      'FROM orders',
      "WHERE status = 'completed'",
      "  AND country = 'USA';",
    ].join('\n'),
    bugLine: 1,
    fix: [
      'SELECT ROUND(SUM(total), 2) AS revenue,',
      '       COUNT(DISTINCT customer_id) AS buyers',
      'FROM orders',
      "WHERE status = 'completed'",
      "  AND country = 'USA';",
    ].join('\n'),
    brokenAnswer: 3499.84,
    fixAnswer: 3589.83,
    facts: [
      { text: '14 completed orders', sql: "SELECT COUNT(*) || ' completed orders' FROM orders WHERE status = 'completed' AND country = 'USA'", expect: '14 completed orders' },
      { text: '3 buyers', sql: "SELECT COUNT(DISTINCT customer_id) || ' buyers' FROM orders WHERE status = 'completed' AND country = 'USA'", expect: '3 buyers' },
      { text: 'two of them were 89.99', sql: "SELECT 'two of them were ' || total FROM orders WHERE status = 'completed' AND country = 'USA' GROUP BY total HAVING COUNT(*) > 1", expect: 'two of them were 89.99' },
    ],
    // Shopify's sourced rows report explaining the result to a product manager
    // (S4, S6, S7, high); the Metrics & Case Round is the mock built for that
    // half of a data interview. Its free count is bound by the test.
    mock: {
      id: 'metrics-case-round',
      label: 'the Metrics & Case Round mock',
      note: 'with the first 3 of its questions free. You define a metric, catch a wrong denominator and say a result plainly to a non-technical reader, then write the SQL for the metric, on our neobank ledger and card-fraud data. It is a general mock, not modelled on Shopify; it is the closest we have to the reported step of explaining your result to a product manager.',
    },
    frame: (src, name) => `One Senior Data Scientist candidate who interviewed at ${name} in October 2026 describes an online-assessment item that handed over a merchant-order report query and asked what it returns and where its one error is (<a href="#src-prachub-shop-oct26" style="color:#94a3b8;">${esc(src[0])}, ${esc(src[2])}</a>). One report is not a format. But a report query that runs and returns a plausible number can still be wrong, and reading one is a skill you can practise.`,
    bugText: cfg => `Line ${cfg.bugLine}: DISTINCT inside SUM adds each distinct total once. The USA has 14 completed orders from 3 buyers, and two of them were 89.99, so one 89.99 drops out of the sum. DISTINCT belongs in the buyers count, where a customer with five orders is one buyer, not in the revenue, so the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}. Add up every order:`,
  },

  // Databricks (C5/C1, 2026-12-12). An older, GENERAL page: the dossier
  // (docs/reads/companies/databricks.md, 2026-11-22) found no source for a
  // SQL round in any data loop and says keep it general, so no sourceKey and
  // no format claim. The frame's dated lines are first-party (D2, D3: the
  // April 2025 prep guides, already cited on the page) plus Spark's own NULL
  // semantics reference, pinned by its own test. Its search demand is Spark
  // SQL / dialect intent, so the debug item is a NULL rule that Spark SQL and
  // SQLite share. "Question 1" is the hero's #14. Debug 335 is the same
  // NOT IN bug on the employees table (Medium, free).
  databricks: {
    name: 'Databricks',
    ownTest: 'tests/shopify-databricks-first-screen.test.js',
    src: 'company-databricks',
    dataset: 'hr_projects',
    firstMeasures: 'one row per country and one column per order status, counted from the order rows: the reshape behind a status report.',
    debugId: 335,
    proText: (f, name) => `the ${f.hard - f.previews} Hard challenges in the ${name} set past its ${f.previews} Hard previews, all ${esc(f.bank)} challenges without the stop at ${esc(freeSolvesLabel())}, and the full mock interview bank, timed and scored.`,
    debugSameBug: 'the same NOT IN over a list that holds a NULL, on the employees table',
    trapSlug: 'sql-not-in-null',
    dataLabel: 'our HR projects sample data',
    ask: 'How many staff work on no project?',
    broken: [
      'SELECT COUNT(*) AS staff_on_no_project',
      'FROM staff',
      'WHERE staff_id NOT IN (SELECT staff_id FROM assignments);',
    ].join('\n'),
    bugLine: 3,
    fix: [
      'SELECT COUNT(*) AS staff_on_no_project',
      'FROM staff s',
      'WHERE NOT EXISTS (',
      '  SELECT 1 FROM assignments a',
      '  WHERE a.staff_id = s.staff_id',
      ');',
    ].join('\n'),
    brokenAnswer: 0,
    fixAnswer: 3,
    facts: [
      { text: '16 staff', sql: "SELECT COUNT(*) || ' staff' FROM staff", expect: '16 staff' },
      { text: '13 of them hold an assignment', sql: "SELECT COUNT(DISTINCT staff_id) || ' of them hold an assignment' FROM assignments", expect: '13 of them hold an assignment' },
      { text: 'one assignment row', sql: "SELECT CASE COUNT(*) WHEN 1 THEN 'one assignment row' END FROM assignments WHERE staff_id IS NULL", expect: 'one assignment row' },
    ],
    mock: {
      id: 'senior-data-engineer',
      label: 'the Senior Data Engineer mock',
      note: '55 minutes, five written questions: a 7-day rolling average, a customer cohort, the top 10% of orders, gap detection and a cumulative distinct count. It is a general mock, not modelled on Databricks: no first-party source or candidate report we could read describes a Databricks SQL round for data scientists or analysts.',
    },
    frame: () => 'Databricks publishes its interview steps for software engineers and Solutions Architects (its <a href="https://www.databricks.com/sites/default/files/2025-04/engineering-careers-site-interview-prep-april-2025-002.pdf" rel="nofollow noopener" target="_blank" style="color:#94a3b8;">engineering</a> and <a href="https://www.databricks.com/sites/default/files/2025-04/field-engineering-careers-site-interview-prep-april-2025-002.pdf" rel="nofollow noopener" target="_blank" style="color:#94a3b8;">field engineering</a> prep guides, April 2025, read 22 Nov 2026). Neither names a SQL round, and we could read no candidate report of one for its data-scientist or analyst roles, so this page states no format. What does carry from SQLite to Spark SQL is how NULL behaves: Spark\'s own reference says NOT IN always returns unknown when the list holds a NULL (<a href="https://spark.apache.org/docs/latest/sql-ref-null-semantics.html" rel="nofollow noopener" target="_blank" style="color:#94a3b8;">Spark SQL, NULL semantics</a>, read 12 Dec 2026).',
    bugText: cfg => `Line ${cfg.bugLine}: one assignment row is an open role with no staff_id. x NOT IN (list) is true only when x differs from every value in the list, and nobody can be shown to differ from NULL, so no row passes. The data has 16 staff and 13 of them hold an assignment, so the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}. Spark SQL returns the same ${cfg.brokenAnswer}. Ask whether a matching row exists instead:`,
  },

  // Apple (C5/C1, 2026-12-12). An older page made sourced by
  // SOURCED_FORMATS.apple (docs/reads/companies/apple.md, 2026-11-23). Google
  // position 8.8 on "apple sql interview questions", 0 clicks in 90 days. The
  // frame cites A1, the one report that describes the screen starting with
  // exploring the data (duplicates, NULLs, the timestamp range) and a count
  // threshold per group; it says it is one report. The debug item is the
  // timestamp range that exploring would have shown, on an audit-log-shaped
  // table (logins). "Start with" is #75, a count per month: the grain of A1's
  // month-by-month rate. From 2026-12-12 the hero names and opens it too (it
  // named the banner's #46).
  apple: {
    src: 'company-apple',
    dataset: 'ecommerce',
    sourceKey: 'prachub-apple-ds-sep26',
    firstId: 75,
    firstLabel: 'Start with',
    firstMeasures: 'orders and revenue per month, the grain a month-by-month rate is built on. A September 2026 Apple data-scientist report asked for a rate per month (sourced below).',
    setLink: true,
    debugId: 331,
    debugSameBug: 'the same BETWEEN on a timestamp, on a week of logins',
    trapSlug: 'sql-between-timestamp',
    dataLabel: 'our e-commerce sample data',
    ask: 'How many customers logged in at least 4 times in March 2024?',
    broken: [
      'SELECT COUNT(*) AS frequent_customers',
      'FROM (',
      '  SELECT customer_id',
      '  FROM logins',
      "  WHERE login_at BETWEEN '2024-03-01' AND '2024-03-31'",
      '  GROUP BY customer_id',
      '  HAVING COUNT(*) >= 4',
      ');',
    ].join('\n'),
    bugLine: 5,
    fix: [
      'SELECT COUNT(*) AS frequent_customers',
      'FROM (',
      '  SELECT customer_id',
      '  FROM logins',
      "  WHERE login_at >= '2024-03-01' AND login_at < '2024-04-01'",
      '  GROUP BY customer_id',
      '  HAVING COUNT(*) >= 4',
      ');',
    ].join('\n'),
    brokenAnswer: 5,
    fixAnswer: 6,
    facts: [
      { text: '36 logins', sql: "SELECT COUNT(*) || ' logins' FROM logins WHERE login_at >= '2024-03-01' AND login_at < '2024-04-01'", expect: '36 logins' },
      { text: '9 customers', sql: "SELECT COUNT(DISTINCT customer_id) || ' customers' FROM logins WHERE login_at >= '2024-03-01' AND login_at < '2024-04-01'", expect: '9 customers' },
      { text: 'the one login made later that day, at 23:05', sql: "SELECT 'the one login made later that day, at ' || strftime('%H:%M', MAX(login_at)) FROM logins WHERE login_at > '2024-03-31' AND login_at < '2024-04-01' HAVING COUNT(*) = 1", expect: 'the one login made later that day, at 23:05' },
      { text: 'fourth login of the month', sql: "SELECT CASE COUNT(*) WHEN 4 THEN 'fourth login of the month' END FROM logins WHERE customer_id = (SELECT customer_id FROM logins WHERE login_at > '2024-03-31' AND login_at < '2024-04-01') AND login_at >= '2024-03-01' AND login_at < '2024-04-01'", expect: 'fourth login of the month' },
    ],
    // Two Apple reports describe hiring-manager rounds that were product and
    // metrics with no SQL (A4, medium; the sourced row "Rounds without SQL").
    // The Metrics & Case Round is the mock built for that half. Its free count
    // is bound by tests/tesla-apple-first-screen.test.js.
    mock: {
      id: 'metrics-case-round',
      label: 'the Metrics & Case Round mock',
      note: 'with the first 3 of its questions free. You define a metric, catch a wrong denominator and say a result plainly to a non-technical reader, then write the SQL for the metric, on our neobank ledger and card-fraud data. It is a general mock, not modelled on Apple; it is the closest we have to the product and metrics rounds two candidates describe (sourced below).',
    },
    frame: (src, name) => `One data-scientist candidate who interviewed at ${name} in September 2026 describes a live SQL screen that began with exploring the data, its duplicates, its NULLs and the range of its timestamps, before any metric, and then asked for an average per group, keeping only groups at or above a count threshold (<a href="#src-prachub-apple-ds-sep26" style="color:#94a3b8;">${esc(src[0])}, ${esc(src[2])}</a>). One report is not a format. But the timestamp range is the check that shows a column holds a time of day, and that changes which rows a date filter keeps.`,
    bugText: cfg => `Line ${cfg.bugLine}: BETWEEN with a bare end date. login_at holds a time of day, so '2024-03-31' means midnight at the start of 31 March, and the one login made later that day, at 23:05, drops out. It was that customer's fourth login of the month, so they fall under the threshold. March has 36 logins from 9 customers, and the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}. Close the window with a half-open range:`,
  },

  // Tesla (C5/C1, 2026-12-12). An older, GENERAL page: the dossier
  // (docs/reads/companies/tesla.md, 2026-11-23) found one readable candidate
  // report for a Tesla data role (T1, low) and says keep the page general and
  // add neither its SQL question nor its stages. So no sourceKey and no format
  // claim; the frame's one dated line is T1's "one tiny coding mistake" line (re-read 2026-12-12),
  // said as one report and pinned by its own test against the dossier.
  // "Start with" is #250, on the manufacturing data the page is about; from
  // 2026-12-12 the hero names and opens it too (it named the banner's #168,
  // "Your First Window Function"). The debug query is a defect rate
  // on the same data, and Debug 333 carries the same whole-number division.
  tesla: {
    name: 'Tesla',
    ownTest: 'tests/tesla-apple-first-screen.test.js',
    src: 'company-tesla',
    dataset: 'uretim_industrial',
    firstId: 250,
    firstLabel: 'Start with',
    firstMeasures: 'the sensor readings (temperatures, speed, torque) of only the units that failed, on our manufacturing data: reading one table through what another records about the same unit.',
    setLink: true,
    setNote: name => `picked for manufacturing and telemetry SQL, not questions ${name} has asked.`,
    proText: (f, name) => `the ${f.hard - f.previews} Hard challenges in the ${name} set past its ${f.previews} Hard previews, all ${esc(f.bank)} challenges without the stop at ${esc(freeSolvesLabel())}, and the full mock interview bank, timed and scored.`,
    debugId: 333,
    debugSameBug: 'the same whole-number division, on a survival rate',
    debugButton: 'Fix the same mistake in the app',
    trapSlug: null,
    dataLabel: 'our manufacturing sample data',
    ask: 'What share of the units had a machine failure, in percent?',
    broken: [
      'SELECT ROUND(100 * SUM(machine_failure) / COUNT(*), 2) AS failure_rate_pct',
      'FROM failure_events;',
    ].join('\n'),
    bugLine: 1,
    fix: [
      'SELECT ROUND(100.0 * SUM(machine_failure) / COUNT(*), 2) AS failure_rate_pct',
      'FROM failure_events;',
    ].join('\n'),
    brokenAnswer: 2,
    fixAnswer: 2.9,
    facts: [
      { text: '1,000 units', sql: "SELECT printf('%,d', COUNT(*)) || ' units' FROM failure_events", expect: '1,000 units' },
      { text: '29 of them failed', sql: "SELECT SUM(machine_failure) || ' of them failed' FROM failure_events", expect: '29 of them failed' },
      { text: '2,900 / 1,000', sql: "SELECT printf('%,d', 100 * SUM(machine_failure)) || ' / ' || printf('%,d', COUNT(*)) FROM failure_events", expect: '2,900 / 1,000' },
    ],
    mock: {
      id: 'senior-data-engineer',
      label: 'the Senior Data Engineer mock',
      note: '55 minutes, five written questions, including a 7-day rolling average and gap detection, the moving-average and gap shapes this set practises. It is a general mock, not modelled on Tesla: we could not read enough about Tesla\'s SQL round to model one.',
    },
    frame: () => 'We found no SQL questions published by Tesla, and the one dated candidate report for a Tesla data role we could read is too thin to describe a round, so this page states no format. In that report, for an entry-level data-analyst role in the US (<a href="https://www.aced.io/experiences/tesla-data-analyst-interview-1aa171" rel="nofollow noopener" target="_blank" style="color:#94a3b8;">aced.io candidate report</a>, read 23 Nov and 12 Dec 2026), the candidate writes that answering the behavioural questions well did not make up for “so much as one tiny coding mistake”. One report is not a format. But accuracy can be practised: a defect rate that runs and returns a plausible number can still be wrong.',
    bugText: cfg => `Line ${cfg.bugLine}: 100, the SUM and the COUNT are all whole numbers, and in SQLite, as in PostgreSQL and SQL Server, a whole number divided by a whole number is a whole number. The data has 1,000 units and 29 of them failed, so 2,900 / 1,000 is cut to ${cfg.brokenAnswer} before ROUND sees it, and the answer is ${cfg.fixAnswer}, not ${cfg.brokenAnswer}. Make one side a decimal:`,
  },
};

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const codeBlock = (sql, markLine = 0) => `<pre class="fm" style="margin:14px 0 0;padding:14px 16px;overflow-x:auto;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:rgba(10,10,25,.7);font-size:13px;line-height:1.7;color:#e2e8f0;">${
  sql.split('\n').map((l, i) => `<span style="display:inline-block;width:2.2em;color:${i + 1 === markLine ? '#c084fc' : '#5b6577'};user-select:none;">${i + 1}</span>${esc(l)}`).join('\n')
}</pre>`;

/**
 * THE first question of a company page: the one the first screen's "Start
 * with" names AND the one the hero button names and opens (founder,
 * 2026-12-12: one first question per page; a hero saying "question 1: Your
 * First Window Function" over a "Start with: Sensor Readings of Failed Units"
 * was two firsts on one screen). One function, so the two cannot drift:
 * firstScreenBlock renders it, and build-company-pages.mjs's hero
 * (`pageFirstQuestion`) names it. tests/one-first-question.test.js pins it.
 *
 * A signed set under the gate: the app's first free question in the company
 * view (companyFirstQuestion over the authored free three), checked against
 * `signed.firstId`. Otherwise the config's `firstId` (chosen per dossier), or
 * the banner's pick `f.first` when the config names none. Returns
 * `{ first, signedFree, signed }`, or null when the page has no first screen.
 */
export function firstScreenQuestion(key, f, d = pageData(key), archetypes = COMMITTED_ARCHETYPES, gateOn = committedFlag('companySetGate')) {
  const cfg = FIRST_SCREENS[key];
  if (!cfg || !d || !f || !f.first) return null;
  // A signed set (the committed registry) under the company-set gate (the
  // committed `companySetGate`): the company view frees its first few and Pro
  // opens the rest, Easy and Medium included — not only the Hard past the
  // previews (2026-12-04, the Stripe flip). Gate off: nothing is walled there.
  const signedFree = gateOn && archetypeForCompany(d.name, archetypes) ? companySetFreeIds(f.ordered || [], d.name, archetypes).size : 0;
  // A signed set under the gate (2026-12-05, C8): the first step is the app's
  // first free question in the company view, picked the same way the banner
  // picks (companyFirstQuestion over the authored free three). A hand-picked
  // `firstId` would be walled there. Off: the config's own pick.
  const signedFirst = signedFree
    ? companyFirstQuestion({ order: SQL_ROADMAP_CHALLENGE_ORDER, scoped: f.ordered || [], setGateOn: true, company: d.name, archetypes })
    : null;
  if (signedFree && (!cfg.signed || !signedFirst || signedFirst.id !== cfg.signed.firstId)) {
    throw new Error(`[first-screen] ${key}: ${d.name} is a signed set; its first free question is #${signedFirst && signedFirst.id}, and FIRST_SCREENS.${key}.signed must name it (firstId + firstMeasures)`);
  }
  const first = signedFirst || (cfg.firstId ? (f.ordered || []).find(c => c.id === cfg.firstId) : f.first);
  if (!first) throw new Error(`[first-screen] ${key}: first question ${cfg.firstId} is not in the ${d.name} set`);
  // The hero names it and says "free, no sign-up": never a locked Hard.
  if (first.difficulty === 'Hard' && !isFreePreview(first)) throw new Error(`[first-screen] ${key}: first question #${first.id} is a locked Hard; the hero would promise it free`);
  return { first, signedFree, signed: !!signedFirst };
}

/** The question a company page's hero names: its first screen's, else the banner's pick. */
export function pageFirstQuestion(key, f, d = pageData(key)) {
  const q = firstScreenQuestion(key, f, d);
  return q ? q.first : (f && f.first) || null;
}

/** The block for one company, or '' when it has none. `f` is the page's facts(). */
export function firstScreenBlock(key, f, d = pageData(key), archetypes = COMMITTED_ARCHETYPES, gateOn = committedFlag('companySetGate')) {
  const cfg = FIRST_SCREENS[key];
  if (!cfg || !d || !f || !f.first) return '';
  const src = cfg.sourceKey ? d.sources && d.sources[cfg.sourceKey] : null;
  if (cfg.sourceKey && !src) throw new Error(`[first-screen] ${key}: source ${cfg.sourceKey} is not on the page`);
  if (!cfg.sourceKey && !cfg.ownTest) throw new Error(`[first-screen] ${key}: a frame with no sourceKey needs an ownTest that pins its source`);
  const door = encodeURIComponent(cfg.src);
  const name = esc(d.name);
  const lockedHard = f.hard - f.previews;
  const { first, signedFree, signed } = firstScreenQuestion(key, f, d, archetypes, gateOn);
  const firstMeasures = signed ? cfg.signed.firstMeasures(signedFree) : cfg.firstMeasures;
  // The next step after question 1 (2026-12-12): a dossier-sourced question
  // kept on the screen when question 1 was picked on cold-visitor evidence.
  // Never question 1 itself, never a locked Hard, always in the set.
  const then = cfg.then ? (f.ordered || []).find(c => c.id === cfg.then.id) : null;
  if (cfg.then && !then) throw new Error(`[first-screen] ${key}: "Then" question ${cfg.then.id} is not in the ${d.name} set`);
  if (then && (then.id === first.id || (then.difficulty === 'Hard' && !isFreePreview(then)))) throw new Error(`[first-screen] ${key}: "Then" #${then.id} must be a free question other than question 1`);
  const q1 = `/app/?challenge=${first.id}&amp;src=${door}`;
  const set = `/app/?company=${encodeURIComponent(d.name)}&amp;goal=interview&amp;src=${door}`;
  const mock = cfg.mock ? `/app/?interview=${encodeURIComponent(cfg.mock.id)}&amp;src=${door}` : null;
  const debug = `/app/?challenge=${cfg.debugId}&amp;src=${door}`;
  // A reported round, in order (Amazon): each id must be in the company's set.
  const roundItem = id => {
    const c = (f.ordered || []).find(x => x.id === id);
    if (!c) throw new Error(`[first-screen] ${key}: round question ${id} is not in the ${d.name} set`);
    const pro = c.difficulty === 'Hard' && !isFreePreview(c) ? ', Pro' : '';
    return `<a href="/app/?challenge=${c.id}&amp;src=${door}" data-track="cta_round_question" style="color:#c084fc;">${esc(c.title)}</a> (${esc(c.difficulty)}${pro})`;
  };
  const readiness = `/sql-interview-readiness-test/?company=${key}&amp;src=${door}`;
  const row = 'margin:0;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:15px;line-height:1.7;color:#94a3b8;';
  return `<!-- company-first-screen:start -->
<section id="start" data-section="first-screen" style="border-top:1px solid rgba(255,255,255,.04);"><div class="sec" style="padding-top:28px;padding-bottom:40px;">
  <span class="sl">Start here</span>
  <div style="margin-top:12px;max-width:820px;">
    <p style="${row}"><strong style="color:#e2e8f0;">${esc(cfg.firstLabel || 'Question 1')}:</strong> <a href="${q1}" data-track="cta_first_question" style="color:#c084fc;">${esc(first.title)}</a> (${esc(first.difficulty)}): ${esc(firstMeasures)}</p>${then ? `
    <p style="${row}"><strong style="color:#e2e8f0;">Then:</strong> <a href="/app/?challenge=${then.id}&amp;src=${door}" data-track="cta_first_then" style="color:#c084fc;">${esc(then.title)}</a> (${esc(then.difficulty)}): ${esc(cfg.then.measures)}</p>` : ''}${cfg.round ? `
    <p style="${row}"><strong style="color:#e2e8f0;">${esc(cfg.round.heading || 'The reported round, in order')}:</strong> ${esc(cfg.round.lead)} ${cfg.round.ids.map(roundItem).join(', then ')}.${cfg.round.followUp ? ` ${esc(cfg.round.followUpLead)} ${roundItem(cfg.round.followUp)}.` : ''}</p>` : ''}${cfg.setLink ? `
    <p style="${row}"><strong style="color:#e2e8f0;">The set:</strong> <a href="${set}" data-track="cta_first_set" style="color:#c084fc;">all ${f.n} ${name}-tagged challenges in the app</a> (${f.easy ? `${f.easy} Easy, ` : ''}${f.medium} Medium, ${f.hard} Hard), ${cfg.setNote ? esc(cfg.setNote(d.name)) : `picked because their SQL matches the shapes the sources report, not questions ${name} has asked.`}</p>` : ''}
    <p style="${row}"><strong style="color:#e2e8f0;">Readiness:</strong> <a href="${readiness}" data-track="cta_first_readiness" style="color:#c084fc;">the ${name} readiness test</a>, ten questions, no sign-up, scored against this set's skill mix.</p>
    <p style="${row}border-bottom:none;"><strong style="color:#e2e8f0;">Pro, for this interview:</strong> ${cfg.proText ? cfg.proText(f, name) : `${signedFree ? `the other ${f.n - signedFree} questions of the ${f.n} in the ${name} set (its first ${signedFree} are free)` : `the ${lockedHard} Hard questions in this set past the free preview`}, all ${esc(f.bank)} questions without the stop at ${esc(freeSolvesLabel())}, and the full mock interview bank.`}${mock ? ` Closest to this interview: <a href="${mock}" data-track="cta_first_mock" style="color:#c084fc;">${esc(cfg.mock.label)} (Pro)</a>, ${esc(cfg.mock.note)}` : ''}</p>
  </div>

  <div data-first-screen-debug="true" style="margin-top:28px;max-width:820px;padding:20px 22px;border:1px solid rgba(124,58,237,.22);border-radius:14px;background:rgba(124,58,237,.05);">
    <h2 class="fd" style="font-size:22px;font-weight:800;color:#e2e8f0;">Debug this query</h2>
    <p style="font-size:15px;line-height:1.75;color:#94a3b8;margin-top:10px;">${cfg.frame(src, name)}</p>
    <p style="font-size:15px;line-height:1.75;color:#e2e8f0;margin-top:12px;"><strong>The ask:</strong> ${cfg.askText ? cfg.askText(cfg) : `${esc(cfg.ask)} The query below runs on ${esc(cfg.dataLabel || 'our card ledger')} and answers ${cfg.brokenAnswer}. Find the line.`}</p>
    ${codeBlock(cfg.broken)}
    <details style="margin-top:14px;font-size:15px;line-height:1.75;color:#94a3b8;"><summary style="cursor:pointer;color:#e2e8f0;font-weight:700;">Show the bug</summary>
      <p style="margin-top:10px;">${cfg.bugText(cfg)}</p>
      ${codeBlock(cfg.fix)}
    </details>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-top:18px;">
      <a href="${debug}" class="btn bo" data-track="cta_first_debug">${esc(cfg.debugButton || 'Fix the same bug in the app')}: question ${cfg.debugId}${cfg.debugNote ? ` ${esc(cfg.debugNote)}` : ''}</a>
      <span style="font-size:13px;color:#8b98ab;">from our Debug set, not the ${name} set${cfg.debugSameBug ? `: ${esc(cfg.debugSameBug)}` : ''}</span>
      <a href="/sql-debugging-practice/" style="font-size:14px;color:#94a3b8;">All Debug questions</a>${cfg.trapSlug ? `
      <a href="/${cfg.trapSlug}/" style="font-size:14px;color:#94a3b8;">The trap, explained</a>` : ''}
    </div>
  </div>
</div></section>
<!-- company-first-screen:end -->`;
}

export const BLOCK_RE = /<!-- company-first-screen:start -->[\s\S]*?<!-- company-first-screen:end -->\n*/;

// Where the block sits (live QA 2026-11-27, docs/reads/live-qa-2026-11-27.md
// note B): after the hero section it started at y 807 (Wise) / 780 (Amazon)
// on a 1366×800 desktop and ~1,000 px down on a phone, below the fold, so it
// was not a first screen. It now sits INSIDE the hero, right after the
// primary CTA row: the yellow button keeps its place (M-02 reads it on
// 12-20) and the block starts above the fold at 1366×800 and 375×812
// (measured in the PR). Without a hero CTA it falls back to after the hero.
const OPEN = '<section id="start" data-section="first-screen" style="border-top:1px solid rgba(255,255,255,.04);"><div class="sec" style="padding-top:28px;padding-bottom:40px;">';
const CLOSE = '</div></section>\n<!-- company-first-screen:end -->';

/** The block re-wrapped to sit inside the hero's own container. */
function inHero(block, centered) {
  if (!block.startsWith(`<!-- company-first-screen:start -->\n${OPEN}`) || !block.endsWith(CLOSE)) throw new Error('[first-screen] block wrapper changed; update OPEN/CLOSE');
  return block
    // contain:inline-size: the hero is a flex row with overflow:hidden, and
    // without it the <pre> would widen the hero to its longest line (640 px on
    // a 375 px phone) and the clipped overflow would hide the right edge.
    .replace(OPEN, `<div id="start" data-section="first-screen" style="text-align:left;width:100%;max-width:820px;contain:inline-size;margin:${centered ? '36px auto 0' : '28px 0 0'};">`)
    .replace(CLOSE, '</div>\n<!-- company-first-screen:end -->');
}

/** Insert (or replace) the block in the hero, right after the primary CTA row. No config → unchanged. */
export function withFirstScreen(html, key, f) {
  const clean = html.replace(BLOCK_RE, '');
  const block = firstScreenBlock(key, f);
  if (!block) return clean;
  const at = clean.indexOf('<section class="hero"');
  if (at < 0) return clean;
  const end = clean.indexOf('</section>', at);
  if (end < 0) return clean;
  // The hero's primary button: `cta_hero_primary` on every page M-02 reads;
  // a page outside that series names its own (`heroCta`, Capital One).
  const ctaTrack = (FIRST_SCREENS[key] && FIRST_SCREENS[key].heroCta) || 'cta_hero_primary';
  const cta = clean.indexOf(`data-track="${ctaTrack}"`, at);
  if (cta > at && cta < end) {
    const rowEnd = clean.indexOf('</div>', cta) + '</div>'.length;
    const sec = clean.indexOf('<div class="sec"', at);
    const centered = sec > at && sec < cta && /text-align:center/.test(clean.slice(sec, clean.indexOf('>', sec)));
    return `${clean.slice(0, rowEnd)}\n${inHero(block, centered)}${clean.slice(rowEnd)}`;
  }
  const cut = end + '</section>'.length;
  return `${clean.slice(0, cut)}\n${block}${clean.slice(cut)}`;
}
