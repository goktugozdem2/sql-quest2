# Backlinks and mentions — December 2026 (C3 run notes)

One dated section per C3 run. November's runs are in
`docs/reads/backlinks-2026-11.md`; the open founder queue is still
`docs/outreach/queue-2026-11-26.md`. No recipient addresses are written here:
each route is named by organisation and by where its address is published.

---

## 2026-12-03 (C3, laptop, one run on the founder's ask)

C3 has been paused until 2026-12-14 since the orchestrator's 11-30 row
(0 links in November across 4 runs). The founder asked for this one run.
It follows the 11-28 target order: (1) educators who teach a trap-page
mistake, (2) maintained university guides with a published inbox, (3) money
pages only if one appears.

**Nothing was sent, posted, opened or submitted by this run.** Three Gmail
drafts were created. No PR, issue or form went out.

### Gmail (searched ~11:00 UTC, read-only)

| Note | State |
|---|---|
| Northwestern RCDS (item 13), drafted 11-28 | **Sent by the founder 2026-11-30 14:30 UTC.** No reply, no bounce. |
| MIT CAPD (item 12), sent 11-26 | Holiday auto-reply only (11-26). No human reply. |
| onjob.io via Pitch N Hire (7b), Analytics Insight (10), sent 11-26 | No reply, no bounce. |
| boot.dev, Data Science Weekly, sent 11-23 | No reply after 10 days. |
| Data Analysis Journal (11) | Still a draft (needs a subscription). |
| Data Career Jumpstart (6) | Still a draft with no recipient. |

**Human replies to C3 outreach: 0.** The two customer replies in the inbox
this week (Stripe prep threads) belong to E1, not this lane. No draft answer
was needed.

### Live-link check (curl + GitHub code search, ~11:05 UTC)

| Page | HTTP | `sqlquest.app` link in HTML |
|---|---|---|
| PavelGrigoryevDS/awesome-data-analysis README | 200 | no |
| alexeygrigorev/data-science-interviews `awesome.md` | 200 | no |
| amartinson193/The-Ultimate-List-of-Free-SQL-Resources README | 200 | no |
| Extremesarova/data-science-resources README | 200 | no |
| onjob.io/best/sql-practice-sites/ | 200 | no |
| boot.dev/blog/backend/best-sql-practice-sites | 200 | no |
| revarta.com/blog/best-interview-prep-app-for-data-analysts-2026 | 200 | no |
| thequerylab.com/blog/best-sql-practice-websites | 200 | plain-text mention only, no `<a href>` (unchanged) |
| analyticsinsight.net "Where to Practice SQL in 2026" | 200 | no |
| capd.mit.edu "Ace the data science technical interview" | 200 | no |
| rcdsdocs.it.northwestern.edu SQL Resource Guide | 200 | no (sent 11-30) |

`gh search code "sqlquest.app"`: nothing new (the two 0-star repos of 11-25,
Xcode bundle ids, a scraped leads CSV). **Links earned since 11-01: 0.**

### Target type 1 (educators who teach a trap-page mistake): no target with a route

Searched for current teaching on each trap: NOT IN with NULL, join fan-out,
BETWEEN on timestamps, average of averages, LEFT JOIN with a WHERE filter.
Pages that teach them exist, but none of the current ones publishes a contact:

| Page | Teaches | Why not |
|---|---|---|
| Pipeline Patterns (Substack), "NOT IN — Common Trap and Correct Alternatives" (2025-11-27) | `/sql-not-in-null/` | No email or contact; comments and social profiles only. A comment is a founder post. |
| Bytes & B-Tree's (Substack), Issue #011 "NULL and Three-Valued Logic" (2026-06-28) | `/sql-not-in-null/` | No contact; paid newsletter with no named author. |
| SystemCraft Press (Buttondown), "Your JOIN is quietly doubling your numbers" (2026-09-25) | `/sql-join-fan-out/` | Subscribe form only; it links no outside resources at all. |
| Daily Dose of Data Science, "A silent mistake that many SQL users…" (2024-01-05) | `/sql-not-in-null/` | Nearly two years old; no contact. |
| nolongerset.com, "A Safer Alternative to BETWEEN When Filtering Dates" (2021) | `/sql-between-timestamp/` | 2021 post for Access/VBA developers; no email (social links and a newsletter). |
| University database-course notes (RPI CSCI 4380 fall 2025, Edinburgh IDB 2025) | `/sql-not-in-null/` | Computer-science course notes with only personal faculty addresses; a commercial site's page does not belong in lecture notes. |

C3 does not invent a contact, so type 1 yields nothing this run. The
educators who did have routes (YouTube channels) were already drafted by the
influencer list of 11-24 and P1's notes of 11-26/27.

### Today's three targets (type 2, maintained university guides)

| # | Target | Read | Last updated | Route | Our page | Odds |
|---|---|---|---|---|---|---|
| 14 | NYU Libraries, "Quantitative Analysis Guide: SQL" (guides.nyu.edu/quant/sql), Data Services | 2026-12-03 | **2026-11-02** | Data Services' team inbox, published on guides.nyu.edu/dataservices | `/sql-exercises/` | low–medium |
| 15 | University of York Library, "Coding: a Practical Guide" → SQL (subjectguides.york.ac.uk/coding/sql) | 2026-12-03 | **2026-10-29** | the Library's general enquiries inbox, published on the guide | `/sql-exercises/` | low |
| 16 | Penn Libraries, "SQL for Business Guide" → Learn at your pace (guides.library.upenn.edu/sql-business) | 2026-12-03 | **2026-11-30** | the guide owner's "Email Me" link (Business & Data Analysis Librarian), published on the guide | `/sql-exercises/` | low–medium |

#### 14. NYU Data Services — Gmail draft
- **What it is.** NYU's quant guide; its SQL page lists web resources
  (Codecademy, DataCamp, SQL Zoo, 1keydata, W3Schools, a window-functions
  practice site, Codevra), a forum, library databases and books. It says
  SQL is not formally supported by Data Services, so the ask is only about
  the resource list.
- **Why it helps the reader.** The list has tutorials and drills, but no
  page that solves a full problem with the query and the reasoning.
  `/sql-exercises/` has five, runnable in the browser, no account (checked
  live today).
- **Draft:** "SQL Quest's founder here — one link for the Quantitative
  Analysis Guide's SQL page". Names the page and its update date, the
  disclosure in the gates' words, one question, no follow-up.

#### 15. University of York Library — Gmail draft
- **What it is.** The SQL section of the Library's coding guide: w3schools
  (with exercises), a FutureLearn course, IBM and Stanford edX courses, SQL
  Murder Mystery and Lost at SQL as ways to practise. Not sponsored.
- **Why it helps the reader.** The practice links are syntax drills and
  games; the next step a student needs is a realistic question answered in
  full. The route is a general enquiries inbox, so the note asks for it to
  reach whoever keeps the guide.
- **Draft:** "From SQL Quest's founder — a practice page for 'Coding: a
  Practical Guide' (SQL)".

#### 16. Penn Libraries, SQL for Business — Gmail draft
- **What it is.** A business-school library guide that teaches SQL on
  SQLite with DB Browser (Overview, Install, Learn at your pace). The
  "Learn at your pace" tab lists one course (DataQuest, free with Penn
  registration). Updated three days ago, so it is actively kept.
- **Why it helps the reader.** Our exercises run on SQLite, the dialect the
  guide teaches, on small business tables (customers, orders, employees),
  so a student who has finished the course has a next step that matches.
- **Route.** The guide publishes only its owner's "Email Me" address (no
  team inbox on the page). That is the guide's published contact for this
  purpose, so the draft goes there. The address is not recorded here.
- **Draft:** "I build SQL Quest — a SQLite practice page for the SQL for
  Business guide".

All three drafts differ in wording (no shared paragraphs beyond the
free-tier sentence the gates fix), name the founder in the subject, say the
note is written by hand to a short list, make no claim about how often
anything is asked in interviews, and name no competitor fact.

### Looked at and skipped today

| Target | Why not |
|---|---|
| University of Bath Library, "Research Software Learning Online: SQL" (updated 2026-09-21) | Lists only licensed O'Reilly and LinkedIn Learning courses and two free tools; the only route is "Report a problem". A free practice site is a poor fit for a licensed-course list. |
| University of Cincinnati Libraries, "Foundations of SQL" (updated 2026-04-06) | Workshop guide (SQLite GUI tools, a Simplilearn article); routes are two named individuals' addresses, one of them for problem reports. Weaker fit than the three above; one ask per run is enough here. |
| Colorado State "Coding Support Hub" SQL page (updated 2026-08-17) | Has an "Edit this page on GitHub" link, so the route is a PR, which is the founder's. Its list is beginner courses and two big-data articles; no practice section. Parked, not drafted. |
| Money-page targets | None appeared. Searches this run were not aimed at them (11-28 order). |

### FOUNDER

1. Read the three drafts in Gmail (NYU Data Services, York Library, Penn
   Libraries) and send or delete each.
2. Still open: the amartinson193 PR, the awesome-data-analysis PR, the Data
   Analysis Journal reply (subscribe first), the alternativeto.net edit, the
   dev.to price line, the Capital One thread answer (queue item 4).

**Next:** C3 stays paused until 2026-12-14 (orchestrator row 2026-11-30).
Revarta and UCSD live check from 2026-12-07 can ride the restart run. The
11-28 rule still stands: 0 links from types 1 and 2 by 2026-12-31 → C3 drops
to weekly and the effort moves to the dataset.
