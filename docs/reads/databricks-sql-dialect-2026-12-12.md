# Databricks SQL and Spark SQL spellings — dated read (2026-12-12)

**Read by:** C5/C1, 2026-12-12, with WebFetch. **For:** the dialect FAQ and
the "Debug this query" frame on `/databricks-sql-interview/`
(`DATABRICKS_SQL` in `src/utils/dialect-notes.js`,
`FIRST_SCREENS.databricks` in `scripts/company-first-screen.mjs`).
These are language-reference facts, not facts about Databricks' interview.
The interview dossier stays `docs/reads/companies/databricks.md` (2026-11-22):
no source for a SQL round, page stays general.

| fact | source | read |
|---|---|---|
| "NOT IN always returns UNKNOWN when the list contains `NULL`, regardless of the input value." | Apache Spark SQL reference, NULL semantics — https://spark.apache.org/docs/latest/sql-ref-null-semantics.html | 2026-12-12 |
| QUALIFY filters the results of window functions; applies to Databricks SQL and Databricks Runtime 10.4 LTS and above. | https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-qry-select-qualify | 2026-12-12 |
| `/` on two integers returns a DOUBLE (example: `SELECT 3 / 2; 1.5`). | https://docs.databricks.com/aws/en/sql/language-manual/functions/slashsign | 2026-12-12 |
| `datediff(endDate, startDate)`, e.g. `datediff('2009-07-31', '2009-07-30')` = 1. | https://docs.databricks.com/aws/en/sql/language-manual/functions/datediff | 2026-12-12 |
| `date_format(expr, fmt)`; the format is a Spark datetime pattern (`yyyy-MM` for year-month). | https://docs.databricks.com/aws/en/sql/language-manual/functions/date_format | 2026-12-12 |
| `date_sub(startDate, numDays)`, e.g. `date_sub('2016-07-30', 1)` = 2016-07-29. | https://docs.databricks.com/aws/en/sql/language-manual/functions/date_sub | 2026-12-12 |

Not used: anything about which dialect a Databricks interview is written in.
One prep guide (D6 in the dossier) says Spark SQL or Databricks SQL with
standard SQL accepted; it is rated low and no candidate report confirms it,
so the page says "No source we read says which SQL dialect a Databricks
interview uses".
