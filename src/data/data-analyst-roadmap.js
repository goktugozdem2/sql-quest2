// /data-analyst-roadmap/ (2026-12-10, the founder's go: a data-analyst
// roadmap that ENDS AT THE INTERVIEW, not a course roadmap).
//
// Why this page (read before editing it):
//   - docs/reads/geo-weekly-2026-12-09.md (G1): first-party demand for "what
//     to learn after SQL" is thin (no such query in gsc_daily over 90 days);
//     the search proxy's answer to it cites only course vendors and career
//     blogs, no practice product. Bing shows assistant-shaped Capital One
//     "SQL and Excel" questions, so the analyst row links the Capital One page.
//   - docs/reads/datacamp-2026-12-09.md: course tracks run to tens of hours
//     and stop before the interview. This page complements courses: it says
//     when a stage is done and ends where they do not, at the interview.
//   - The design doc of 2026-12-09 (premise 3, kept by the founder): content
//     first; success is search and AI-assistant traffic. The second opinion
//     warned it may draw learners with no date, so EVERY stage ends with a
//     line toward the interview stage and its dated plan, and the ledger
//     claim reads payers per 1,000 landers against the company pages.
//
// Rendered by scripts/build-data-analyst-roadmap.mjs to
// src/data-analyst-roadmap.html (build-static-pages.js copies it to public/
// with the analytics tag). Do not hand-edit the page.
//
// Rules this copy keeps (CLAUDE.md, SEO operating rules):
//   - no claim about how often anything is asked, and no claim about what
//     employers or companies require. Tool advice is "what the stage is for"
//     and "our recommendation", never a market fact;
//   - the one company fact on the page (Capital One's analyst assessment) is
//     candidate-reported, dated, sourced in docs/reads/companies/capital-one.md
//     (rows P3, V4, B2; read 2026-12-02), and says Capital One does not publish
//     the format;
//   - no course vendor or competitor named, no price of anyone's;
//   - counts only through bankCountLabel / freeSolvesLabel;
//   - every app link carries src=roadmap.
// Guard: tests/data-analyst-roadmap.test.js.

export const RM_SLUG = 'data-analyst-roadmap';
export const RM_PUBLISHED = '2026-12-10';
export const RM_TITLE = 'Data Analyst Roadmap: What to Learn After SQL, by Role | SQLQuest.app';
export const RM_H1 = 'The data analyst roadmap that ends at the interview';
export const RM_DESCRIPTION = 'What to learn after SQL, by role: analysis SQL, a spreadsheet and BI tool, Python, dbt. Each stage has a ready-when check, and it ends at a dated interview plan.';
export const RM_APP_SRC = 'roadmap';

/** The source of the one company fact on the page (see the header). */
export const RM_CAPITAL_ONE_SOURCE = { file: 'docs/reads/companies/capital-one.md', read: '2026-12-02' };

/**
 * The stages, in order. `forWhat` says what the stage is for; `ready` is the
 * "you're ready when…" check; `practise` the places to practise, [href, text]
 * (an /app/ href gets src=roadmap and a data-track from the generator);
 * `practiseNote` the neutral line for tools we do not teach; `toward` the
 * line that points the stage at the interview. `roles` are the branches the
 * stage belongs to (ROLES ids).
 */
export const RM_STAGES = [
  {
    id: 'sql-foundations',
    h: 'SQL foundations',
    roles: ['analyst', 'product', 'engineer'],
    forWhat: 'Reading one table: `SELECT`, `WHERE`, `ORDER BY`, `GROUP BY` with `COUNT` and `SUM`, `CASE`, and what `NULL` does to each of them. Every later stage pulls its data with this, so it comes first whatever the role.',
    ready: [
      'You can filter, group and sort one table without looking up the syntax.',
      'You can say why `WHERE x = NULL` returns no rows, and what `COUNT(column)` skips.',
      'Easy questions on Querying Basics, Aggregation & Grouping, Conditional Logic and NULL Handling pass on the first or second run.',
    ],
    practise: [
      ['/app/', 'The beginner path in the browser editor'],
      ['/learn-sql-for-beginners/', 'SQL for complete beginners'],
      ['/challenges/aggregation/', 'Aggregation practice'],
      ['/challenges/case-when/', 'CASE WHEN practice'],
      ['/challenges/null-handling/', 'NULL handling practice'],
    ],
    toward: 'Interview already booked? Do not finish this stage first: take the readiness test in stage 6 and let it say which of these you can skip.',
  },
  {
    id: 'analysis-sql',
    h: 'Analysis SQL: joins, aggregation, window functions',
    roles: ['analyst', 'product', 'engineer'],
    forWhat: 'Questions that cross tables and compare rows: retention, month over month, running totals, the top N in each group. This is the level SQL Quest\'s interview questions are written at, and the SQL a later spreadsheet or dashboard is built on.',
    ready: [
      'You can choose between `INNER JOIN` and `LEFT JOIN` and say which rows each keeps.',
      'You check the row count after a join before you `SUM`, so a repeated key does not count a value twice.',
      'You can write a top N per group with `ROW_NUMBER()` and a running total with `SUM() OVER`.',
      'You break a long question into steps with a CTE, and Medium questions on Joins, Subqueries & CTEs and Window Functions pass without the answer.',
    ],
    practise: [
      ['/challenges/joins/', 'SQL joins practice'],
      ['/sql-join-interview-questions/', 'SQL join interview questions and their traps'],
      ['/challenges/window-functions/', 'Window function practice'],
      ['/challenges/subqueries/', 'Subqueries and CTEs practice'],
      ['/challenges/date-functions/', 'Date function practice'],
      ['/sql-join-fan-out/', 'The join fan-out, explained'],
    ],
    toward: 'This is the stage SQL Quest\'s readiness test and timed mocks measure. When it passes, the interview stage is open to you even if the later stages are not done.',
  },
  {
    id: 'spreadsheet-bi',
    h: 'A spreadsheet and one BI tool',
    roles: ['analyst', 'product'],
    forWhat: 'Where the analysis goes after SQL: a spreadsheet someone else opens (Excel or Google Sheets) and a dashboard someone reads every week (Tableau, Power BI or Looker Studio). Our recommendation: one spreadsheet and one BI tool, the ones named in the postings you are applying to; if a posting names none, start with the spreadsheet.',
    ready: [
      'From a CSV you can build a pivot table and a lookup (`XLOOKUP` or `VLOOKUP`), and the totals match your SQL.',
      'You can build one dashboard with a filter and explain every number on it.',
      'You can say which question belongs in SQL and which in the spreadsheet.',
    ],
    practise: [],
    practiseNote: 'SQL Quest does not teach these tools. Each one has its own free documentation and tutorials; a public dataset is enough to practise on. One exercise that ties them to the SQL stages: rebuild one of your SQL answers as a pivot table and check the totals agree.',
    companyNote: {
      text: 'Candidate reports we read on 2026-12-02 describe its data analyst online assessment as quiz questions over CSV data, which candidates say they answered in Excel or in another tool, plus a written SQL task. Capital One does not publish the format, so treat this as reported, not official.',
      links: [
        ['/capital-one-sql-interview/', 'Capital One SQL interview prep, with the sources'],
        ['/blog/capital-one-codesignal-data-analyst-assessment/', 'What the Capital One CodeSignal assessment asks, from candidate reports'],
      ],
    },
    toward: 'A screen that mixes spreadsheet questions with SQL still has the SQL part. Keep the stage 2 questions warm while you learn the tool.',
  },
  {
    id: 'python',
    h: 'Python basics (optional, by role)',
    roles: ['analyst', 'product', 'engineer'],
    optional: true,
    forWhat: 'What SQL and a spreadsheet do badly: cleaning messy files, combining CSVs from different places, a statistic or a chart in a few lines with pandas. Optional: learn it when the postings you are applying to name Python, after stage 2 passes, not before.',
    ready: [
      'You can read a CSV into pandas, filter, group and merge two frames, and get the same totals as your SQL.',
      'You can write a small function and plot one chart from a frame.',
    ],
    practise: [],
    practiseNote: 'SQL Quest does not teach Python. Any interactive Python tutorial covers this stage; one exercise that ties it to the SQL stages: answer three of your solved SQL questions again in pandas and compare the rows.',
    toward: 'A Python round, if your target has one, is separate from the SQL round. SQL Quest prepares the SQL round only.',
  },
  {
    id: 'dbt-warehouse',
    h: 'dbt and the warehouse (analytics engineer branch)',
    roles: ['engineer'],
    forWhat: 'Building the tables analysts query: models written as SQL, tests on them, sources, a cloud warehouse, and version control with git. For an analytics engineer this is the job; for an analyst, awareness is enough: know what a model is and where the table you query came from.',
    ready: [
      'You can explain a chain from raw source to staging model to the table a dashboard reads.',
      'You can write a model as a chain of CTEs, with a uniqueness test and a not-null test on its key.',
      'You can say what an incremental model is and when a full rebuild is the simpler choice.',
    ],
    practise: [
      ['/challenges/cte/', 'CTE practice (the shape every model is written in)'],
      ['/challenges/advanced/', 'Advanced SQL questions'],
    ],
    practiseNote: 'dbt\'s own documentation has a tutorial project; follow it on any warehouse with a free tier.',
    toward: 'An analytics engineering loop still has an SQL round. The Hard questions on Subqueries & CTEs and Window Functions are the closest practice we have for it.',
  },
  {
    id: 'interview',
    h: 'The interview',
    roles: ['analyst', 'product', 'engineer'],
    forWhat: 'Where the roadmap ends. A course stops at the last lesson; an offer comes after a screen. From here the work is for one interview, at one company, on one date.',
    ready: [
      'Your weakest skill on the readiness test has had a week of practice, and the retake shows it higher.',
      'You have sat one timed mock and reviewed every miss.',
    ],
    practise: [],
    toward: '',
  },
];

/**
 * The interview stage's steps, in order. `cta` marks a tracked link
 * (data-track), `app` an app link (src=roadmap added by the generator).
 */
export const RM_INTERVIEW_STEPS = [
  { h: 'Pick a company', p: 'Its page says how the interview runs (only where a dated source does) and has the questions tagged to it.',
    links: [['/sql-interview-prep/', 'Every company interview page, by sector'], ['/capital-one-sql-interview/', 'Capital One'], ['/revolut-sql-interview/', 'Revolut'], ['/meta-sql-interview/', 'Meta']] },
  { h: 'Set a date', p: 'Write down the day of the screen and count back from it. Two weeks or less: follow the 2-week plan, day by day. More than that: finish stage 2 first, then start the plan two weeks out.',
    links: [['/sql-interview-prep-plan/', 'The 2-week SQL interview prep plan']] },
  { h: 'Take the readiness test', p: '{Readiness} questions, no signup: a score on each of the {readinessSkills} SQL skills it covers and the one to fix first. Retake it a few days before the date.',
    links: [['/sql-interview-readiness-test/', 'Take the readiness test', 'cta_roadmap_readiness']] },
  { h: 'Work the company set', p: 'From the company page, open the questions tagged to that company in the browser editor, weakest skill first.',
    links: [['/app/', 'Or open the practice app', 'cta_roadmap_app']] },
  { h: 'Sit a timed mock', p: 'One clock, a guide time per question, your rows checked and a score at the end. Review every miss before the real one.',
    links: [['/sql-mock-interview/', 'Timed SQL mock interviews']] },
];

/** The three role branches; `stages` are RM_STAGES ids in the order we recommend them. */
export const RM_ROLES = [
  {
    id: 'analyst', name: 'Data analyst',
    stages: ['sql-foundations', 'analysis-sql', 'spreadsheet-bi', 'python', 'interview'],
    path: 'SQL to the analysis level, then a spreadsheet and one BI tool. Python when the postings name it; dbt as awareness only.',
    links: [['/sql-interview-questions-data-analyst/', 'Data analyst SQL interview questions'], ['/capital-one-sql-interview/', 'Capital One'], ['/revolut-sql-interview/', 'Revolut']],
  },
  {
    id: 'product', name: 'Business or product analyst',
    stages: ['sql-foundations', 'analysis-sql', 'spreadsheet-bi', 'python', 'interview'],
    path: 'The same SQL, with more weight on the BI tool and on defining a metric before querying it. Python for reading an experiment, if the role runs them.',
    links: [['/sql-interview-questions-data-analyst/', 'Analyst SQL interview questions'], ['/meta-sql-interview/', 'Meta (product-analytics tables)']],
  },
  {
    id: 'engineer', name: 'Analytics engineer',
    stages: ['sql-foundations', 'analysis-sql', 'python', 'dbt-warehouse', 'interview'],
    path: 'SQL past the analysis level (CTE chains, window functions, Hard questions), then dbt and a warehouse. A spreadsheet is light; Python for scripting.',
    links: [['/challenges/advanced/', 'Advanced SQL questions'], ['/challenges/cte/', 'CTE practice']],
  },
];

export const RM_FAQ = [
  ['What should I learn after SQL to become a data analyst?', 'Our recommendation, in order: SQL to the analysis level (joins, aggregation, window functions), then one spreadsheet and one BI tool, then Python if the roles you are applying to name it. dbt belongs to the analytics engineering branch. Then stop adding tools and prepare for one interview at one company.'],
  ['Do data analysts need Python?', 'It depends on the role, so read the postings you are applying to. Where a posting names Python, learn pandas after your SQL passes the analysis stage. Where none does, a spreadsheet and a BI tool come first.'],
  ['Should I learn Excel, Tableau or Power BI first?', 'A spreadsheet first: it is where you check a total and share a quick answer. Then one BI tool, the one named in the postings you want. Our recommendation is to learn that one well rather than start a second before the interview, and to keep the SQL warm: the SQL round is the one this roadmap ends at.'],
  ['Do I need dbt as a data analyst?', 'Not to start. An analyst should know what a dbt model is and where the table they query came from. Writing and testing models is the analytics engineer\'s job, and that branch of the roadmap covers it.'],
  ['How do I know I am ready for the SQL interview?', 'Take the readiness test: {readiness} questions, no signup, a score on each of the {readinessSkills} SQL skills it covers and the one to fix first. Then sit a timed mock. Ready means your weakest skill has moved on the retake and you have reviewed a mock.'],
];
