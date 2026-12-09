// /sql-join-interview-questions/ (2026-12-09, founder's request: a landing
// page built from the joins pack, challenges 372-379, #638).
//
// GSC, last 90 days to 2026-12-09 (read-only): "anti join sql" 29 impressions
// at 7.8, "sql anti join" 26 at 8.8, "anti join" 12, "left anti join" and
// "left anti join in sql" 10 + 10, "join fan out" 9 at 7.3, "inner join vs
// left join interview question" 4 at 7.8 — all 0 clicks. Ledger: "a page for
// SQL join interview questions".
//
// The page's intent is the interviewer's side: the join questions asked in a
// SQL screen, what each one checks and the trap that fails it. It is NOT the
// joins topic list (/challenges/joins/, every join challenge by type) and NOT
// the anti-join explainer (/blog/sql-anti-join/, the pattern step by step);
// the title, H1 and intro say so and link both.
//
// Rendered by scripts/build-join-questions-page.mjs to
// src/sql-join-interview-questions.html (build-static-pages.js copies it to
// public/ with the analytics tag). Do not hand-edit the page.
//
// Rules this content keeps (CLAUDE.md, SEO operating rules; question pages):
//   - no challenge's reference solution, no hint of a Pro challenge, no hint
//     that contains the query, and no full query at all (no <pre> on the
//     page) — tests/sql-join-questions.test.js checks every card's challenge;
//   - the "trap" lines restate what the challenge's own public description
//     says, or a general fact a trap page already explains;
//   - no claim about how often anything is asked, and no company names;
//   - counts only through bankCountLabel / freeSolvesLabel.

export const JQ_SLUG = 'sql-join-interview-questions';
export const JQ_PUBLISHED = '2026-12-09';
export const JQ_TITLE = 'SQL Join Interview Questions and the Traps They Test | SQLQuest.app';
export const JQ_H1 = 'SQL join interview questions: what the interviewer is testing, and the trap in each';
export const JQ_DESCRIPTION = 'The SQL join questions an interviewer asks, what each one tests and the trap that fails it: anti-joins, RIGHT and FULL OUTER JOIN, fan-out, self-joins, NOT IN.';
export const JQ_APP_SRC = 'join-questions';
/** The page's one primary button: an Easy that a free account can play. */
export const JQ_CTA_CHALLENGE = 372;

/**
 * The question cards, grouped. `ask` is the question as an interviewer puts
 * it, `tests` what it checks, `trap` the mistake that fails it, `more` an
 * optional page that explains the trap.
 */
export const JQ_GROUPS = [
  {
    id: 'unmatched',
    h: 'Keep the rows that have no match',
    cards: [
      {
        id: 372,
        ask: 'Show every department with its headcount, including the one nobody works in yet. Keep the staff table first and write it with a RIGHT JOIN.',
        tests: 'Which side of a `RIGHT JOIN` survives, and that an outer join brings an unmatched row back with NULLs instead of dropping it.',
        trap: 'The empty department still produces one joined row, with every staff column NULL. Count rows and it reports a headcount of 1, not 0.',
      },
      {
        id: 377,
        ask: 'HR has one list of people and the payroll vendor another. Find everyone who is on one list but not the other, in a single query.',
        tests: '`FULL OUTER JOIN`: the unmatched rows of both sides in one pass, with the key and the name taken from whichever side has them.',
        trap: 'A person the vendor sent twice is on both lists, so they are not a mismatch and must not appear. Only a missing side is an issue.',
      },
      {
        id: 154,
        ask: 'Which country and category combinations have no orders at all?',
        tests: 'Building the full grid first with a `CROSS JOIN`, then counting orders against it, so the empty cells exist to be found.',
        trap: 'Grouping the orders on their own only shows combinations that already happened: the zeros the report is for never appear.',
      },
    ],
  },
  {
    id: 'anti-join',
    h: 'Rows with no match: the anti-join',
    cards: [
      {
        id: 374,
        ask: 'Who is not on any active project, counting people whose projects have all ended and people with no assignment at all?',
        tests: 'An anti-join written with `NOT EXISTS` or `LEFT JOIN … IS NULL`, with the "active" condition placed where it does not undo the outer join.',
        trap: 'One active project has an open role with a NULL person on it. Write the check as `NOT IN` over that list and the query returns nobody.',
        more: ['/sql-not-in-null/', 'Why NOT IN returns no rows'],
      },
      {
        id: 19,
        ask: 'Which customers have never placed an order?',
        tests: 'The anti-join in its plainest form: keep the rows of the left table whose match on the right is missing.',
        trap: 'A plain inner join can only return customers who did order. The question is about the rows a join throws away, so the join has to keep them.',
        more: ['/blog/sql-anti-join/', 'The anti-join, step by step'],
      },
    ],
  },
  {
    id: 'row-count',
    h: 'How many rows comes back',
    cards: [
      {
        id: 376,
        ask: 'Before anyone sums a salary: how many rows will this join return, and how many should it?',
        tests: 'That an inner join returns one row for every matching pair, so a key repeated on both sides multiplies.',
        trap: 'A person with 2 assignment rows and 2 payroll rows comes back 4 times. A sum taken after the join counts their pay twice.',
        more: ['/sql-join-fan-out/', 'The join fan-out, with the row counts'],
      },
      {
        id: 373,
        ask: 'Who works on more than one project?',
        tests: 'Joining through a bridge table in a many-to-many relationship, then filtering the groups with `HAVING`.',
        trap: 'One person holds two roles on the same project. Count rows instead of projects and they look like they are on two.',
      },
    ],
  },
  {
    id: 'self-join',
    h: 'The same table twice',
    cards: [
      {
        id: 149,
        ask: 'Which employees earn more than their own manager?',
        tests: 'A self-join: one table under two aliases, one for the employee and one for the manager, and keeping track of which alias is which.',
        trap: 'Swap the aliases in the join condition and the query still runs, on the wrong pairs: it compares managers with their reports the other way round.',
      },
      {
        id: 375,
        ask: 'Who is paid more than the average of their own department?',
        tests: 'Putting a group\'s aggregate next to each row, with a window `AVG` or a grouped CTE joined back on the department key.',
        trap: 'One company-wide average gives a different list. The comparison has to happen after the department average exists, not inside the same filter.',
      },
    ],
  },
  {
    id: 'history',
    h: 'Records that change over time',
    cards: [
      {
        id: 378,
        ask: 'A table keeps every version of a person\'s title and salary. Return each person\'s latest row, people who have left included.',
        tests: 'Picking one row per group by its order, with `ROW_NUMBER()` over a partition: the pattern `QUALIFY` shortens on the engines that have it.',
        trap: 'Filtering on `valid_to IS NULL` looks like "the current row" and drops everyone who has left: their last row carries an end date.',
      },
      {
        id: 379,
        ask: 'On a past date, who was employed, on what title and salary, and what does each of them earn now?',
        tests: 'An as-of lookup on a history table with start and end dates, and the current salary beside it, NULL for anyone who has since left.',
        trap: 'The end date is the first day a row no longer applies. Three people decide the answer: one whose change took effect on the date itself, one hired after it, one who left after it.',
      },
    ],
  },
];

/** Every challenge id the page cites, in page order. */
export const JQ_CHALLENGES = JQ_GROUPS.flatMap(g => g.cards.map(c => c.id));

/** The SQL trap pages (scripts/build-pattern-pages.mjs) that are join traps; each links here. */
export const JQ_TRAPS = ['sql-not-in-null', 'sql-join-fan-out', 'sql-left-join-where-filter'];

/** Concept questions, answered in prose (concepts are fine to answer; challenge solutions are not). */
export const JQ_CONCEPTS = [
  {
    id: 'inner-vs-left',
    q: 'INNER JOIN or LEFT JOIN: what is the question really asking?',
    a: [
      'An `INNER JOIN` keeps only the pairs that match. A `LEFT JOIN` keeps every row of the left table and fills the right side with NULLs where nothing matched. The interviewer is usually checking whether you know which rows the question needs: "every customer, with their orders" needs the left join; "orders with their customer" does not.',
      'The follow-up is the filter. A condition on the right table in `WHERE` removes the NULL rows the left join kept, and the result is an inner join again. Put that condition in the `ON` clause instead.',
    ],
    more: ['/sql-left-join-where-filter/', 'The LEFT JOIN that turns into an INNER JOIN'],
  },
  {
    id: 'index',
    q: 'Does an index make a join faster? What does it cost?',
    a: [
      'An index on the join or filter column lets the database jump to the matching rows instead of reading the whole table, so lookups and joins on that column get faster. It is not free: every `INSERT`, `UPDATE` and `DELETE` on the table must update the index too, and it takes space. An index on a column most rows share, such as a status with two values, saves little.',
    ],
  },
  {
    id: 'plan',
    q: 'In a query plan, what is the difference between SCAN and SEARCH?',
    a: [
      'In SQLite\'s `EXPLAIN QUERY PLAN`, `SCAN orders` means every row of the table is read; `SEARCH orders USING INDEX …` means an index is used to find only the rows that match. PostgreSQL says the same thing as Seq Scan and Index Scan. A join whose inner table shows a SCAN reads that table again and again, which is the first place to look when a join is slow.',
    ],
  },
  {
    id: 'not-in',
    q: 'Why does NOT IN return no rows when the list holds a NULL?',
    a: [
      '`x NOT IN (a, b, NULL)` means `x <> a AND x <> b AND x <> NULL`. A comparison with NULL is unknown, never true, so the whole condition is never true and no row passes. `NOT EXISTS` asks whether a matching row exists and does not have this problem, which is why it is the safer way to write an anti-join.',
    ],
    more: ['/sql-not-in-null/', 'NOT IN and NULL, worked on real data'],
  },
  {
    id: 'qualify',
    q: 'What is QUALIFY, and how do you write it without QUALIFY?',
    a: [
      '`QUALIFY` filters on the result of a window function in the same `SELECT`, the way `HAVING` filters on an aggregate. Snowflake, BigQuery and DuckDB have it; SQLite, PostgreSQL and MySQL do not. There, compute the window value with an alias in a subquery or CTE and filter on that alias in the outer query: a window function cannot sit in `WHERE`.',
    ],
  },
];

/** FAQ: the visible section and the FAQPage JSON-LD are both rendered from this. Plain text only. */
export const JQ_FAQ = [
  ['What do SQL join interview questions test?', 'Three things, in the questions on this page: which rows a join keeps (inner, left, right, full outer), how many rows it returns when a key repeats, and how to find the rows that have no match. The traps sit in the edges: an empty group, a NULL in a list, a duplicate on one side.'],
  ['What is an anti-join in SQL?', 'A query for the rows of one table that have no match in another, such as customers who never ordered. Write it with NOT EXISTS, or with a LEFT JOIN and a filter on the right table\'s key being NULL. NOT IN gives the same answer only when the list it checks holds no NULL.'],
  ['What is a left anti join?', 'The name Spark SQL and some data tools give the anti-join: keep the left rows with no match on the right. Spark SQL accepts LEFT ANTI JOIN as syntax; in SQLite, PostgreSQL, MySQL and SQL Server write it as NOT EXISTS or as a LEFT JOIN with an IS NULL filter.'],
  ['What is a join fan-out?', 'When the join key repeats on both sides, every match pairs up: 2 rows on one side and 2 on the other come back as 4. A SUM or COUNT taken after that join counts some values twice. Count the rows before you aggregate, or aggregate each table to one row per key before joining.'],
  ['Are the answers on this page?', 'No. Each question runs in the browser editor on SQLite and your rows are checked against the expected result, with a diagnosis when they differ. The reference solutions stay in the app, so the first time you see one is after you have tried the question.'],
];
