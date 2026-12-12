// SQLite here, another engine on the day (founder review, 2026-10-05: "Senior
// bir aday bunu ilk sorguda fark eder ve 'bu benim mülakatım değil' der. En
// azından dialect'i açıkça belirt").
//
// Every query in SQL Quest runs on SQLite in the browser. Joins, GROUP BY,
// HAVING, CTEs and window functions are written the same way in PostgreSQL,
// MySQL and Snowflake; what differs is a handful of functions. These rows are
// the ones the bank actually uses (strftime, julianday, date modifiers, ROUND
// on a float, integer division, ||). ONE source: the app's challenge page and
// the company pages' topic block both render from it
// (tests/dialect-notes.test.js).
//
// Facts are the engines' own documented syntax, not product claims; keep each
// cell runnable as written.

export const DIALECTS = ['SQLite (here)', 'PostgreSQL', 'MySQL', 'Snowflake'];

export const DIALECT_ROWS = [
  {
    what: 'Month bucket',
    cells: ["strftime('%Y-%m', ts)", "to_char(ts, 'YYYY-MM')", "DATE_FORMAT(ts, '%Y-%m')", "TO_CHAR(ts, 'YYYY-MM')"],
  },
  {
    what: 'Days between two dates',
    cells: ['julianday(b) - julianday(a)', 'b::date - a::date', 'DATEDIFF(b, a)', "DATEDIFF('day', a, b)"],
  },
  {
    what: '14 days before a date',
    cells: ["date(ts, '-14 days')", "ts - INTERVAL '14 days'", 'ts - INTERVAL 14 DAY', "DATEADD('day', -14, ts)"],
  },
  {
    what: 'Round a computed average',
    cells: ['ROUND(AVG(x), 2)', 'ROUND(AVG(x)::numeric, 2)', 'ROUND(AVG(x), 2)', 'ROUND(AVG(x), 2)'],
  },
  {
    what: 'Integer ÷ integer',
    cells: ['7 / 2 = 3', '7 / 2 = 3', '7 / 2 = 3.5000', '7 / 2 = 3.500000'],
    note: 'Write 100.0 * a / b and the answer is the same on all four.',
  },
  {
    what: 'Join two strings',
    cells: ["a || ' ' || b", "a || ' ' || b", "CONCAT(a, ' ', b)", "a || ' ' || b"],
  },
  {
    // Snowflake's QUALIFY (2026-12-09, challenges 372-379): the one window
    // spelling that differs. SQLite 3.39, PostgreSQL and MySQL 8 have no
    // QUALIFY; the subquery form runs on all four.
    what: 'Keep the top row per group',
    cells: [
      'SELECT * FROM (SELECT *, ROW_NUMBER() OVER (…) AS rn FROM t) WHERE rn = 1',
      'SELECT * FROM (SELECT *, ROW_NUMBER() OVER (…) AS rn FROM t) AS x WHERE rn = 1',
      'SELECT * FROM (SELECT *, ROW_NUMBER() OVER (…) AS rn FROM t) AS x WHERE rn = 1',
      'SELECT * FROM t QUALIFY ROW_NUMBER() OVER (…) = 1',
    ],
    note: 'QUALIFY filters on a window function the way HAVING filters on an aggregate. Only Snowflake of these four has it; elsewhere compute ROW_NUMBER() one level down and filter outside (PostgreSQL and MySQL need the AS x alias).',
  },
];

// One sentence for a page that cannot carry the table.
export const DIALECT_SENTENCE = "Every query here runs on SQLite in your browser. Joins, GROUP BY, CTEs and window functions are written the same way in PostgreSQL, MySQL and Snowflake; dates are where they differ (SQLite's strftime('%Y-%m', ts) is to_char(ts, 'YYYY-MM') in PostgreSQL), and the app lists each difference beside every challenge.";

// Databricks SQL spellings of the same rows (C5, 2026-12-12), for the one page
// whose search demand is the dialect ("spark sql interview questions",
// /databricks-sql-interview/). Quoted only in that page's FAQ, never in the
// app's table above, so DIALECTS and every challenge page stay as they are.
// Each cell is Databricks' own SQL language reference, read 12 Dec 2026:
// date_format(expr, fmt) with the Spark datetime pattern 'yyyy-MM';
// datediff(endDate, startDate); date_sub(startDate, numDays); the / operator,
// which returns a DOUBLE for two integers ("SELECT 3 / 2; 1.5"); QUALIFY
// (Databricks SQL, Databricks Runtime 10.4 LTS and above). Keys are row `what`s.
export const DATABRICKS_SQL = {
  'Month bucket': "date_format(ts, 'yyyy-MM')",
  'Days between two dates': 'datediff(b, a)',
  '14 days before a date': 'date_sub(ts, 14)',
  'Integer ÷ integer': '7 / 2 = 3.5',
  'Keep the top row per group': 'SELECT * FROM t QUALIFY ROW_NUMBER() OVER (…) = 1',
};
export const DATABRICKS_SQL_READ = '12 Dec 2026';
