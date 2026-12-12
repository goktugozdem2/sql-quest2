# SQL practice sites — dated facts for /best-sql-practice-sites/ (read 2026-12-12)

Agent C1/C2, laptop session, on the founder's ask of 2026-12-12 ("best sql
practice sites sayfamızı da güncelle"). Every competitor fact the page states
comes from this file. A fact carried from an older read is marked with that
read's date and the reason it was not re-read today.

## How this was read

- Each site's own pages, **2026-12-12**, public, no sign-in, no forms, no
  account, cookie banners left untouched. Fetched with WebFetch; three pages
  whose text WebFetch could not see (sql-practice.com is client-rendered,
  pgexercises' check is in its page script) were read with a plain `curl` of
  the same public URL, which answered 200.
- **Refused today, not routed around** (no Apify, no proxy, no browser):
  `leetcode.com/subscribe/` and `leetcode.com/studyplan/top-sql-50/` (HTTP
  403), `mystery.knightlab.com` (HTTP 403). LeetCode facts below are carried
  from `alternatives-facts-2026-09-13.md` with that date; SQL Murder Mystery
  is left off the page.
- No fact here comes from a search snippet or from another site's roundup.
  Boot.dev's own price is taken from boot.dev's own page (row B1), which is a
  first-party statement about its own product. What boot.dev's list says
  about *other* sites is not used.
- Currency: only LeetCode's page names one ("Prices are marked in USD",
  2026-09-13). The others show `$` without naming a currency, so the page
  says "as shown, in $".
- Prices are as shown to this session. boot.dev's pricing page rendered in
  Turkish lira (geo-localised), so its USD price comes from its own list page
  (B1). Other vendors showed `$` with no currency named unless noted.
- Promotions are recorded as shown on the day; they will go stale.

## Summary — the page's three criteria

"Checks your query" = the site compares what your query returns with an
expected result and tells you whether it is right. "Start" = what you need
before your first query runs. "Engine" = the SQL dialect(s) the site runs.

| Site | Checks your query? | Start (account / card / install) | Engine | Free | Paid | Count (vendor wording or counted) |
|---|---|---|---|---|---|---|
| **SQL Quest** (ours) | Yes — result compared with the expected rows, and a wrong submit gets a diagnosis of which rows or values are off | No account, no card, no install; queries run in the browser | SQLite (sql.js, in the browser) | 10 free challenge solves (any Easy or Medium, or a Hard preview), plus lessons, warm-ups, the daily challenge, the Coach and the Skillmap | $29/month · $99/year (default region) | 300+ challenges (bankCountLabel; 343 on 2026-12-12); 34 company pages |
| **DataLemur** | Run Code + Submit on a question page; "Gimme a Hint" | No sign-in prompt on the question page read; whether a logged-out visitor can submit was **not tested** | PostgreSQL 14, MySQL | Pricing page describes no free tier; a free SQL tutorial and crash course are linked; free-question count **not stated** | $15 Monthly · $60 Yearly · $300 one-time "1:1 Coaching + Signed Book + Lifetime Access" | "100+ SQL Interview questions" (monthly/yearly); "250+ interview questions" (lifetime); public list shows 106 questions, 54 SQL (counted) |
| **StrataScratch** | "Check Solution" button | "You must be logged in to be able to execute code"; Free plan "no card required" | PostgreSQL on the question page read (2026-09-13 /coding filter: Postgres, MySQL, MSSQL, Oracle) | Free plan: "75+" coding questions, "20 AI credits/mo + 100 one-time" | $24/mo · $139/yr ("$11.58/mo") · $289 lifetime; "30% off Yearly and Lifetime plans" with a code on the day; 5-day money-back | "1000+" coding questions on Premium; homepage "1000+ real coding and concept questions" |
| **LeetCode SQL 50** — *carried from 2026-09-13, 403 today* | Run / Submit | "You need to log in / sign up to run or submit" | MySQL, MS SQL Server, PostgreSQL, Oracle | SQL 50: all 50 free (counted); Database set 105 of 323 free (counted) | Premium $35/mo · $159/yr ("Prices are marked in USD") | "50 essential SQL questions"; Database set 323 (counted) |
| **HackerRank SQL** | Scored ("Max Score: 10", leaderboard) | Challenge page readable logged out today; "Log In" / "Sign Up" links; homepage "Create a free account". Whether submitting needs an account was **not tested** | 2026-09-13 (counted from its track data): DB2, MySQL, Oracle, T-SQL. Not named on today's pages | No candidate price on any page read | No candidate price shown | Six subdomains (today); 58 SQL challenges (counted 2026-09-13) |
| **SQLBolt** | Yes — "Solve all tasks to continue to the next lesson" | No account, price or signup mentioned | Not stated | No price shown | — | 20 entries in the "All Lessons" menu (Lessons 1–18 incl. insert/update/delete and create/alter/drop table, plus intro, review, Lesson X); subqueries and unions under "Additional Topics"; each lesson ends with "an interactive exercise" |
| **SQLZoo** | Not stated on the tutorial page; answer pages are linked | Login "is not mandatory" | Not stated | No price shown | — | Tutorials 0–12; assessments of "15 questions graded easy, medium and hard"; multiple-choice quizzes |
| **PostgreSQL Exercises** | Yes — each question shows "Expected Results" beside "Your Answer", and the page script (`checkQueryResult`) marks the page solved when they match | No login or price mentioned | PostgreSQL (About page) | No price shown; "CC BY-SA 3.0" | — | Seven categories: Basic, Joins and Subqueries, Modifying data, Aggregates, Date, String, Recursive |
| **sql-practice.com** | Not verified (client-rendered; description: "Solve SQL query questions using a practice database") | No login, signup or price in the page source | SQLite in the browser (the page loads `sql-wasm.js`, i.e. sql.js) | No price shown; ad slots in the page source | — | Not stated |
| **Mode SQL Tutorial** (now on ThoughtSpot) | Not stated ("complete the practice exercises") | No account stated; "completed in your browser window using the SQL editor" | Not stated | No price for the tutorial | — | Basic SQL 15, Intermediate SQL 20, SQL Analytics Training 8, Advanced SQL 9 lessons |

Courses, not practice sites (noted on the page as a category, no ranking):

| Site | Fact | Source |
|---|---|---|
| **Boot.dev** (B1) | Its own list, "11 Best Sites to Practice SQL Online in 2026 (Free and Paid)", last published September 8, 2026, discloses "Learn SQL by Boot.dev is *our* course"; its table gives Boot.dev as "Free to start, then $59/mo or $399/yr". Criteria in order: "Does it check your query?", "How fast can you start?", "Who is it for?" | https://www.boot.dev/blog/backend/best-sql-practice-sites |
| **Boot.dev** (B2) | Pricing page: free tier is "the first few chapters of each course with full interactivity", then read-only; 30-day refund ("email us within 30 days"). Prices rendered in TRY from this session — not used | https://www.boot.dev/pricing |
| **DataCamp** (D1) | Plans Basic (free), Premium, Teams; Basic: "Every first chapter free". **Prices not used**: this fetch showed "$ 7/month billed annually" labelled "Special Price", the 2026-12-09 read had two fetchers disagree ($7 vs $14) — re-read in a US browser before quoting | https://www.datacamp.com/pricing |
| **Codecademy** (K1) | "Learn SQL" course listed "Free"; "4 lessons • 5 projects • 4 quizzes", about 5 hours; "Certificate of completion available with Plus or Pro"; "Auto-graded quizzes and immediate feedback" listed as a paid-plan feature. No price on the page | https://www.codecademy.com/learn/learn-sql |

---

## Per site, with URLs (all read 2026-12-12 unless marked)

### SQL Quest (our product — disclosed on the page)
Sources: this repo on 2026-12-12 — `src/utils/regional-price.js`
(`PRICE_TABLE`, default region), `src/utils/free-tier-boundary.js`
(`FREE_SOLVE_QUOTA` 10), `sqlQuestFacts()` in
`scripts/build-alternatives-pages.mjs` (343 challenges → "300+", 34 company
pages), CLAUDE.md (sql.js in the browser; Capital One mock 70 minutes, 14
questions; Revolut mock 60 minutes; Pro lifts the free tier's daily AI cap,
never "unlimited").
- Where others are better, stated on the page: bigger banks (StrataScratch
  "1000+", LeetCode's Database set); real PostgreSQL / MySQL / SQL Server
  engines (SQL Quest runs SQLite); completely free sites (SQLBolt, SQLZoo,
  PostgreSQL Exercises, sql-practice.com, LeetCode SQL 50); Python and data
  science alongside SQL (StrataScratch, DataLemur).

### DataLemur
- https://datalemur.com/pricing — "Monthly" "$15"; "Yearly" "$60" (an
  unlabeled "$5 per month" and "$180" beside it, "BEST VALUE!"); "1:1
  Coaching + Signed Book + Lifetime Access" "$300", which includes "1-hour
  video call with Nick Singh (Ex-Facebook & Author of Ace the Data Science
  Interview)", "Signed paperback copy of Ace the Data Science Interview" and
  "Lifetime access to DataLemur's 250+ interview questions". Monthly and
  yearly: "100+ SQL Interview questions, from companies like Facebook,
  Google, and Amazon, with multiple hints and full solutions!" and "70+ Data
  Science interview questions". No AI feature, no refund, no free tier on
  the pricing page. **Unchanged since 2026-11-22.**
- https://datalemur.com/questions — 106 questions listed (40 Easy, 47
  Medium, 19 Hard): 54 SQL, 39 Python, 7 Statistics, 5 Machine Learning, 1
  Probability (counted). No free/premium marker on the list.
- https://datalemur.com/questions/sql-histogram-tweets — editor options
  "PostgreSQL 14" and "MySQL"; "Run Code", "Submit", "Gimme a Hint"; no
  sign-in text.

### StrataScratch
- https://platform.stratascratch.com/pricing (WebFetch answered 200 today;
  it refused with 429 on 2026-09-13) — Free "$0", "Try it, no card
  required", "20 AI credits/mo + 100 one-time"; Monthly "$24/mo"; Yearly
  "$11.58/mo", "Billed annually as $139"; Lifetime "$289", "25,000 credits —
  never expire". Banner: "30% off Yearly and Lifetime plans" with a code at
  checkout. "All paid plans include a 5-day money-back guarantee." Free vs
  Premium: Coding Questions "75+" vs "1000+"; Mock Interviews for the Coding
  Rounds "—" vs "✓"; Project Solutions "—" vs "30+". The free plan's own
  list includes "Project Access: 50+" (projects are on both plans; their
  solutions are Premium).
- https://platform.stratascratch.com/coding/10353-workers-with-the-highest-salaries
  — "You must be logged in to be able to execute code"; buttons "Practice
  with AI", "Run Code", "Check Solution"; PostgreSQL heading.
- https://www.stratascratch.com/ — "750,000+ members"; "No credit card
  required"; "160+ questions" in each free learning path.
- **Changed since 2026-11-22:** the free plan's AI credits (was "50 AI
  credits/mo", now "20 AI credits/mo + 100 one-time"); the promotion (was a
  30%-off lifetime code, now 30% off yearly and lifetime with a code). The
  "75+" free coding questions is re-read today (was carried from 09-07).
  Prices unchanged.

### LeetCode — carried from 2026-09-13
- 2026-12-12: https://leetcode.com/subscribe/ and
  https://leetcode.com/studyplan/top-sql-50/ answered **HTTP 403** to
  WebFetch. Not routed around.
- Carried, with the date, from `alternatives-facts-2026-09-13.md` §3:
  Premium "$35 /mo" monthly, "billed yearly ($159)", "Prices are marked in
  USD"; SQL 50 "50 essential SQL questions", "Basic to intermediate SQL
  topics", 0 premium questions of 50 (counted); Database set 323 problems,
  105 free (counted); "You need to log in / sign up to run or submit";
  dialects MySQL, MS SQL Server, PostgreSQL, Oracle. These are 90 days old;
  the page dates every one of them "as listed 2026-09-13".

### HackerRank
- https://www.hackerrank.com/domains/sql — subdomains "Basic Select",
  "Advanced Select", "Aggregation", "Basic Join", "Advanced Join",
  "Alternative Queries"; skills "SQL (Basic)", "SQL (Intermediate)", "SQL
  (Advanced)"; no price.
- https://www.hackerrank.com/challenges/revising-the-select-query/problem —
  readable logged out today (on 2026-09-13 it asked to sign up or log in to
  view); "Max Score: 10", "Leaderboard".
- https://www.hackerrank.com/skills-verification — "SQL (Advanced)", "SQL
  (Intermediate)", "SQL (Basic)" certifications; the page does **not** say
  whether they are free.
- https://www.hackerrank.com/ — "Create a free account"; "more than 30
  million developers"; the homepage is now mostly about the hiring products
  it sells to employers (an agentic interviewer, Interview, Screen).
- **Changed since 2026-09-13:** the challenge page is readable logged out;
  community figure "more than 30 million" (was "Over 26 million"). The
  58-challenge count and the DB2/MySQL/Oracle/T-SQL list are not re-counted.
- The old page called the certification free. No page read today says so;
  the page no longer does.

### SQLBolt
- https://sqlbolt.com/ — "Learn SQL with simple, interactive exercises.";
  "All Lessons" menu of 20 entries, verbatim titles: Introduction to SQL;
  Lessons 1–4 (SELECT queries 101, Queries with constraints Pt. 1 and 2,
  Filtering and sorting Query results); SQL Review: Simple SELECT Queries;
  Lessons 6–12 (Multi-table queries with JOINs, OUTER JOINs, A short note on
  NULLs, Queries with expressions, Queries with aggregates Pt. 1 and 2, Order
  of execution of a Query); Lessons 13–18 (Inserting rows, Updating rows,
  Deleting rows, Creating tables, Altering tables, Dropping tables); SQL
  Lesson X: To infinity and beyond!. "Additional Topics": Intermediate SQL
  Topics, SQL Topic: Subqueries, SQL Topic: Unions, Intersections &
  Exceptions. Footer "2026 ©"; no price, login or signup.
- https://sqlbolt.com/lesson/select_queries_introduction — "Exercise 1 —
  Tasks"; "Solve all tasks to continue to the next lesson."; "Stuck? Read
  this task's Solution". No account mentioned.

### SQLZoo
- https://sqlzoo.net/wiki/SQL_Tutorial — tutorials "0 SELECT basics" to "12
  Tutorial DDL", including "9- Window function", "9 Self join" and "8 Using
  Null";
  "Each assessment includes 15 questions graded easy, medium and hard.";
  "Test your knowledge with multiple choice quizzes."; "You are encouraged
  to log in; however, it is not mandatory."; no price. Automatic checking
  not described on this page; answer pages are linked.

### PostgreSQL Exercises
- https://pgexercises.com/ — "PGExercises provides a series of questions and
  explanations built on a single, simple dataset."; categories Basic, Joins
  and Subqueries, Modifying data, Aggregates, Date, String, Recursive; "Site
  content licensed under CC BY-SA 3.0"; no price or login.
- https://pgexercises.com/about.html — PostgreSQL in its technologies list.
- https://pgexercises.com/questions/basic/selectall.html (curl) — "Expected
  Results" table, "Your Answer", "Hint", "Run Query"; `js/site.js` calls
  `checkQueryResult` and marks the page solved on a match.

### sql-practice.com
- https://www.sql-practice.com/ (curl; WebFetch saw only the title) — meta
  description "Practice SQL querys with an online terminal. Solve SQL query
  questions using a practice database. Learn and improve your SQL skills.";
  loads `/js/sql-wasm.js` (sql.js, SQLite in the browser); ad slots in the
  source. No price, login or signup. Question count and checking **not
  verified** (rendered client-side).

### Mode SQL Tutorial (ThoughtSpot)
- https://www.thoughtspot.com/sql-tutorial — "beginner-friendly SQL
  tutorial"; no price for the tutorial.
- https://www.thoughtspot.com/sql-tutorial/introduction-to-sql — "meant to
  be completed in your browser window using the SQL editor within the
  lesson pages"; Basic SQL 15, Intermediate SQL 20, SQL Analytics Training
  8, Advanced SQL 9. Grading not stated. (mode.com/sql-tutorial 301'd here
  on 2026-09-13.)

## Boot.dev's criteria (credited on the page)

The page's three questions — does it check your query, how fast can you
start, who is it for — are the ones Boot.dev's list ranks by, in that order
(row B1, https://www.boot.dev/blog/backend/best-sql-practice-sites, read
2026-12-12). The page says so and links the list.

## Not fetched / not used

- LeetCode (403), SQL Murder Mystery (403).
- DB Fiddle — the fetch returned only the title; dropped from the page.
- DataCamp prices (fetchers disagree, see D1) and boot.dev's pricing page
  (TRY). Codecademy has no price on its course page.
- Whether DataLemur or HackerRank let a logged-out visitor submit.

## Every dollar figure /best-sql-practice-sites/ quotes for a competitor

`tests/practice-sites-facts.test.js` fails a competitor dollar figure on the
page that is not in this list. Ours ($29, $99) are bound to `PRICE_TABLE`.

- DataLemur: $15, $60, $300 (read 2026-12-12)
- StrataScratch: $24, $139, $11.58, $289 (read 2026-12-12)
- LeetCode Premium: $35, $159 (as listed 2026-09-13; 403 on 2026-12-12)
- Boot.dev: $59, $399 (its own list page, read 2026-12-12)

---

## Addendum — the competitor-answer pages (agent C1, 2026-12-12, later the same day)

For /vs-datalemur/, /vs-stratascratch/, /sql-practice-comparison/ and the
two alternatives pages (branch `agent/competitor-answers-lift`). Same rules
as above: the vendor's own public page, WebFetch, no sign-in, no forms, no
cookie banner touched; a refusal is not routed around.

### DataLemur — re-read for "is datalemur free"
- https://datalemur.com/pricing (WebFetch, 200) — plans as above: "Monthly"
  "$15"; "Yearly" "$60" (with "$5 per month" and "$180" beside it);
  "1:1 Coaching + Signed Book + Lifetime Access" "$300". The page describes
  **no free plan, free tier, free questions, trial or refund policy**. The
  FAQ gives "free access to the video course" with the yearly or lifetime
  packages (the course is described as normally "$25"). Footer links: "Free
  9-Day Data Interview Crash Course" and "Free SQL Tutorial for Data
  Analytics".
- https://datalemur.com/questions (WebFetch, 200) — **no question carries a
  premium, locked, paid or free marker** (0 of the list); a "Status" column
  header with no values; no sign-up or log-in text. The only "Premium" text
  is the nav link to `/premium`.
- What the pricing page and the list do **not** settle (WebFetch sees
  neither lock icons nor login gates, which render client-side) is settled
  by the browser read below.

### DataLemur — orchestrator browser read, logged out (2026-12-12, ~18:05 UTC+3)
Read by the orchestrator in a real browser, signed out, no forms, no
account. Recorded here at its request; the agent did not repeat it.
- https://datalemur.com/questions?category=SQL — lists **54 SQL
  questions**; every row shows the same status icon (a dash, "not
  attempted"); **no lock icon on any row**, Easy to Hard.
- https://datalemur.com/questions/yoy-growth-rate (Hard, Wayfair) — opens
  logged out with the full problem, the table schema, a **PostgreSQL 14
  editor** and **Run Code / Submit** buttons; Question / Solution /
  Discussion / Submissions tabs visible. **Submitting was not tested.**
- So the fair answer to "is DataLemur free?" is: its SQL question bank is
  open — the questions opened, Easy to Hard, showed the problem and an
  editor without an account, and no row of the 54 carries a lock. Its paid
  plans ($15 / $60 / $300) are what the pricing page lists them as: "100+
  SQL Interview questions … with multiple hints and full solutions!", "70+
  Data Science interview questions", free access to the video course on
  yearly and lifetime, and with the $300 plan a 1-hour coaching call, a
  signed book and lifetime access to "250+ interview questions". What
  exactly a logged-out visitor lacks is **not stated**, and whether
  submitting needs an account was **not tested**. The pages must not call
  DataLemur paid-only, and must not infer anything from the list's lack of
  free/paid markers beyond what this read saw.

### Interview Query — refused, no page built
- https://www.interviewquery.com/pricing — **HTTP 429** to WebFetch on
  2026-12-12 (the third refusal today, after two other agents). Not routed
  around: no Apify, no proxy, no browser, and no other interviewquery.com
  URL was tried after the refusal.
- Consequence: **no /interview-query-alternatives/ page.** The latest
  readable facts stay those of `competitors-2026-12-07.md` §2 (prices did
  not render; "1000+" questions, "6000+" company guides, 9 learning paths /
  350+ lessons, coaching, peer mock interviews, a job board, "Step-by-step
  practice" on "120+ real interview questions"). /datalemur-alternatives/
  quotes only those, dated 2026-12-07, and quotes no Interview Query price.

### Dollar figures the competitor-answer pages quote
Tests: `tests/competitor-facts.test.js` (every page) and
`tests/competitor-answers.test.js`, which binds each figure in an answer
sentence or the comparison table to the list of the vendor it belongs to
(one line per vendor below; a figure from another vendor's line fails).
- DataLemur: $15, $60, $300 (read 2026-12-12)
- StrataScratch: $0, $24, $139, $11.58, $289 (read 2026-12-12)
- LeetCode: $35, $159 (as listed 2026-09-13; 403 on 2026-12-12)
- Interview Query: none
- The video course's own price on DataLemur's FAQ is not quoted.
