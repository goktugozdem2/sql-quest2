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

---

## 2026-12-06 (C3, laptop, Sunday run on the orchestrator's ask)

C3 is still paused to 2026-12-14 (orchestrator row 2026-11-30). This run
was asked for by name, with one rule: no new drafts while 3 C3 drafts wait,
only a reply draft if a reply needs one, and a candidate list for the next
run. **Nothing was sent, posted, opened, submitted or drafted.**

### Gmail (searched ~08:00 UTC, read-only; customer threads not opened)

| Note | State |
|---|---|
| NYU Data Services (14), York Library (15), Penn Libraries (16) | **All three sent by the founder on 2026-12-05**, 16:50–17:30 UTC. The run's premise ("3 drafts waiting") was a day out of date. |
| York Library | Automatic acknowledgement 2026-12-05 16:50 UTC ("we aim to respond within three working days"). No human reply yet; read again from 2026-12-10. |
| NYU, Penn | No reply, no bounce (~15 h after sending, on a weekend). |
| Northwestern RCDS (13), MIT CAPD (12), onjob.io via Pitch N Hire (7b), Analytics Insight (10), boot.dev, Data Science Weekly | No human reply. Only the bounces already logged (onjob.io support, 11-23) and MIT's holiday auto-reply. |
| Data Analysis Journal (11), Data Career Jumpstart (6) | Still drafts with no recipient (founder steps). |

**Human replies to C3 outreach: 0. Reply drafts made: 0.** The inbox's
other replies this week (customer threads, the bootcamp and MSBA
acknowledgements) belong to E1 and C4.

**C3 email drafts waiting for the founder: 0** with a recipient, 2 without
one. Under the run's own rule ("new drafts only if fewer than 3 wait") the
next run may draft; this run kept to the pause and the explicit "no new
drafts" and wrote the candidates below instead.

### Live-link check (curl + GitHub code search, ~08:10 UTC)

| Page | HTTP | `sqlquest.app` in HTML |
|---|---|---|
| PavelGrigoryevDS/awesome-data-analysis README | 200 | no |
| alexeygrigorev/data-science-interviews `awesome.md` | 200 | no |
| amartinson193/The-Ultimate-List-of-Free-SQL-Resources README | 200 | no |
| Extremesarova/data-science-resources README | 200 | no |
| onjob.io/best/sql-practice-sites/ | 200 | no |
| boot.dev/blog/backend/best-sql-practice-sites | 200 | no ("sql quest…" hits were "SQL questions") |
| revarta.com/blog/best-interview-prep-app-for-data-analysts-2026 | 200 | no (same false hit) |
| thequerylab.com/blog/best-sql-practice-websites | 200 | plain-text mention only, no link (unchanged) |
| analyticsinsight.net "Where to Practice SQL in 2026" | 200 | no |
| capd.mit.edu "Ace the data science technical interview" | 200 | no |
| rcdsdocs.it.northwestern.edu SQL Resource Guide | 200 | no |
| UCSD Library, Guide for Independent Projects → Data science interview prep | 200 | no; guide last updated 2026-11-05 (unchanged since our 11-23 note) |
| guides.nyu.edu/quant/sql | 200 | no (sent yesterday) |
| subjectguides.york.ac.uk/coding/sql | 200 | no (sent yesterday) |
| guides.library.upenn.edu/sql-business (all three tabs) | 200 | no (sent yesterday) |

`gh search code "sqlquest.app"` outside our repo: the same four repos as
11-25 (johanccs/infra-setup, vincemaina/ae-practise-tool, an Xcode bundle
id, a scraped leads CSV). **Links earned since 11-01: 0.**

### Candidates for the next run (researched, not drafted)

Type 1 (educators who teach a trap-page mistake) again found nobody with a
published contact: the NOT IN / NULL and fan-out pages that rank are vendor
docs, interview-prep competitors, or Substack/Buttondown posts with no
inbox. The five below are types 2 and 3: maintained university pages that
already list a SQL practice or interview-prep site, each with a published
team inbox (addresses not recorded here).

| # | Page | Read | Updated | What it lists now | Route | Our page | Odds |
|---|---|---|---|---|---|---|---|
| 17 | George Mason University Libraries, InfoGuide "Working with Data: SQL & Databases" (infoguides.gmu.edu/data-work/sql) | 2026-12-06 | **2026-12-03** | Database concepts, NoSQL, and two practice links (SQLZoo, W3Schools) | Data & Digital Scholarship Services' team inbox, published on the guide's "Get Help" tab | `/sql-exercises/` | low–medium |
| 18 | University of Denver Career & Professional Development, "Technical Interview Preparation" (career.du.edu/resources/technical-interview-preparation/) | 2026-12-06 | 2026-10-06 (new 2026-09-18) | An "Online Resources" list: Big Interview, Indeed, LinkedIn Learning, O*NET, LeetCode, DataLemur; sample data question "Write a SQL query to find the top-selling product" | the career office's general inbox, published on career.du.edu/contact/ | `/sql-interview-readiness-test/` (ten questions, no signup), `/sql-exercises/` as the second link | medium |
| 19 | Colorado State University, College of Business Career Management Center, "Preparing for Technical Interviews" (bizcareers.colostate.edu/resources/preparing-for-technical-interviews/) | 2026-12-06 | 2025-11-06 | A "Data Science" block: DataLemur, StrataScratch, SQLPad, Kaggle, Awesome Data Science; also LeetCode, HackerRank, interviewing.io | the Career Management Center's inbox, published on the page | `/sql-interview-readiness-test/` | low–medium |
| 20 | Eastern University Center for Career Development, resource library entry "DataLemur" (careers.eastern.edu/resources/datalemur/) | 2026-12-06 | 2025-08-22 | One entry per tool; DataLemur's is "practice SQL interview questions for free" | the Center's inbox, published on the page | ask for a sibling entry: `/sql-exercises/` | low |
| 21 | Southern New Hampshire University Career360 (COCE), resource "Ace the SQL & Data Science Interview" (career360.snhu.edu/resources/ace-the-sql-data-science-interview/) | 2026-12-06 | 2025-06-02 | A DataLemur entry; a sibling "Data Analyst Interview Questions" entry | the COCE career office's inbox, published on the page | ask for a sibling entry: `/sql-exercises/` | low |

Notes for whoever drafts them:
- 18–21 share a career-site platform (same layout, the same DataLemur
  wording on two of them). Write each note on its own page's words; never
  one body for all four. Say nothing about how often anything is asked.
- 18 is the best fit: a fresh page written for students, which already
  sends data students to a SQL interview site and asks a SQL question.
- 17 is the fifth library guide in a row (after NYU, York, Penn); hold it
  until York or NYU answers, so we learn whether that type works at all.
- 20 and 21 are thin pages with old dates; draft them only if 18 or 19 is
  answered.

### Looked at and skipped today

| Target | Why not |
|---|---|
| danhuss/awesome-sql (455 stars) | Its Resources section takes learning sites, but its open PR queue is a row of unmerged product submissions (11-26 → 12-03); a PR there is noise, and the route is the founder's. |
| planetopendata/awesome-sqlite, lichuang/awesome-sqlite | No learning or practice section; recent PRs are product submissions, unmerged. |
| mbiesiad/awesome-sql | 37 stars, last push 2025-10. |
| codewithfimi.com "Best Free SQL Practice Websites" (2026-02-12) | Plain-text list, no outbound links; contact form only. |
| CSUN, Virginia Tech, NAU, ACU, Rochester career blogs ("Top Data Analyst Interview Questions") | Syndicated posts with no practice links to sit beside. |
| WSU ASCC "Data Analyst Interviews are changing with AI" (2026-07-15) | A vendor-written post linking its own guides; a pitch there would be a guest-post ask. |
| Illinois Commons Knowledge, "There's been a Murder in SQL City!" | 2022 post. |
| Colorado State Coding Support Hub SQL page (updated 2026-12-04) | Still a GitHub PR route (founder's); still only W3Schools. Parked as on 12-03. |
| Alexander Obregon (Substack), "SQL anti joins for finding missing" | Teaches the trap, but the publication is a Java blog with no published contact. |

### FOUNDER

1. Nothing to send from C3 today. The three library notes went out on
   12-05; York acknowledged.
2. Still open from November: the amartinson193 PR, the
   awesome-data-analysis PR, the Data Analysis Journal reply (subscribe
   first), the Data Career Jumpstart draft (no recipient), the
   alternativeto.net edit, the dev.to price line, the Capital One thread
   answer (queue item 4).

**Next:** read York/NYU/Penn from 2026-12-10. The next run (restart
2026-12-14, or earlier if asked) drafts 18 and 19 first. The 11-28 rule
stands: 0 links from types 1 and 2 by 2026-12-31 → C3 drops to weekly.

---

## 2026-12-08 (C3, laptop, Tuesday run on the orchestrator's ask)

C3 is still paused to 2026-12-14 (orchestrator row 2026-11-30); the
orchestrator asked for this run by name. It does what the 12-06 run left for
"the next run": read the replies, check the live links, draft candidates 18
and 19. **Nothing was sent, posted, opened or submitted.** Two Gmail drafts
were created. No PR to a list, no issue, no form.

### Gmail (searched ~08:15 UTC, read-only; customer threads not opened)

| Note | State |
|---|---|
| NYU Data Services (14), Penn Libraries (16), sent 12-05 | No reply, no bounce (~2.5 days, one weekend). |
| York Library (15), sent 12-05 | Only the automatic acknowledgement of 12-05 ("within three working days" → from 12-10). |
| Northwestern RCDS (13), MIT CAPD (12), onjob.io via Pitch N Hire (7b), Analytics Insight (10), boot.dev, Data Science Weekly | No human reply. |
| Data Analysis Journal (11), Data Career Jumpstart (6) | Still drafts with no recipient (founder steps). |

**Human replies to C3 outreach: 0. Reply drafts: 0.** No earlier C3 draft
to the two offices below exists in Gmail (searched sent and drafts), so
neither is a duplicate.

### Live-link check (curl + GitHub code search, ~08:30 UTC)

All 15 pages answered 200; none carries an `href` to `sqlquest.app`:
the four GitHub lists (awesome-data-analysis, data-science-interviews
`awesome.md`, amartinson193, Extremesarova), onjob.io, boot.dev, Revarta,
thequerylab (plain-text mention only, unchanged), MIT CAPD, Northwestern
RCDS docs (site root), NYU, York, Penn, and the two pages drafted today
(Denver, Colorado State). Analytics Insight and UCSD were not re-fetched
this run.

`gh search code "sqlquest.app"` outside our repos: the four known repos plus
one new hit, `Littlekongg69/TUBES-Mobile-Web` (0 stars), which is an Xcode
bundle name `sqlquest.app`, not a link. **Links earned since 11-01: 0.**

### Today's two targets (candidates 18 and 19 of 12-06)

| # | Target | Re-read | What it lists now | Route | Our page | Odds |
|---|---|---|---|---|---|---|
| 18 | University of Denver Career & Professional Development, "Technical Interview Preparation" (career.du.edu/resources/technical-interview-preparation/) | 2026-12-08 | An Online Resources list (RAIN Careers, Big Interview, Indeed, LinkedIn Learning, O*NET, LeetCode, one SQL interview-question site); a Data Analytics sample question "Write a SQL query to find the top-selling product"; no update date on the page (the 12-06 read had 2026-10-06) | Career Advising's team inbox, published on career.du.edu/contact/ | `/sql-interview-readiness-test/`, `/sql-exercises/` as the second link | medium |
| 19 | Colorado State University, College of Business Career Management Center, "Preparing for Technical Interviews" (bizcareers.colostate.edu/resources/preparing-for-technical-interviews/) | 2026-12-08 | A Data Science block of five entries (three SQL/data practice sites, Kaggle, Awesome Data Science), plus general coding-interview platforms; written for "students applying to technical roles" | the Career Management Center's team inbox, published on the page | `/sql-interview-readiness-test/` | low–medium |

#### 18. University of Denver — Gmail draft
- **Why it helps the reader.** The page already asks a SQL question and
  already sends students to SQL practice; what it does not give a student is
  a way to find which SQL skill is weak before practising. The readiness
  check does that in ten questions with no signup (checked live today: 200,
  "Ten questions, no signup, about five minutes"). `/sql-exercises/` is
  offered second, for a worked example (checked live: 200, solutions block
  present).
- **Draft:** "From the person who builds SQL Quest — a SQL check for your
  Technical Interview Preparation page". Quotes the page's own sample
  question, names no other site, discloses the paid tier in the gates'
  words, one question, no follow-up.

#### 19. Colorado State College of Business — Gmail draft
- **Why it helps the reader.** The Data Science block is a list of places
  to practise; the check is a first step that says where to start. The ask
  is a sixth entry in that block.
- **Draft:** "SQL Quest's founder here — one link for the Data Science block
  of 'Preparing for Technical Interviews'". Different wording from 18
  throughout (no shared paragraph beyond the free-tier facts); the time
  figure is the page's own ("about five minutes").

Both drafts name the founder in the subject, say the note is written by hand
to a short list, sign "Göktuğ / Founder, SQL Quest", state no competitor
fact and no claim about how often anything is asked in interviews.

### Held, not drafted

| # | Why |
|---|---|
| 17 GMU Libraries | Fifth library guide in a row; held until York or NYU answers (12-06 rule). |
| 20 Eastern, 21 SNHU | Thin pages with old dates; only if 18 or 19 is answered (12-06 rule). |

No new type 1 search this run (the last two found nobody with a route).

### FOUNDER

1. Read the two new drafts in Gmail (University of Denver career office,
   Colorado State College of Business career center) and send or delete each.
2. Still open from November: the amartinson193 PR, the awesome-data-analysis
   PR, the Data Analysis Journal reply (subscribe first), the Data Career
   Jumpstart draft (no recipient), the alternativeto.net edit, the dev.to
   price line, the Capital One thread answer (queue item 4).

**Next:** read York/NYU/Penn from 2026-12-10, Denver/Colorado State once
sent. The restart on 2026-12-14 continues with 17 only if a library answers.
The 11-28 rule stands: 0 links from types 1 and 2 by 2026-12-31 → C3 drops
to weekly and the effort moves to the dataset.
