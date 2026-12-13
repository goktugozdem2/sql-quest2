# Three company pages "off page one" — why, and one change each (C1, 2026-12-13)

Row 3 of the work queue in `docs/plans/seo-roadmap-2026-12-13.md`. A read; no
page changed. Pages: `/stripe-sql-interview/`, `/capital-one-sql-interview/`,
`/shopify-sql-interview/`.

**Sources.** `gsc_daily` (Google only; page slice and query×page slice, never
summed), 28 days 2026-11-13 → 12-10 against 2026-10-16 → 11-12. One US web
search per head query and a fetch of the pages that surfaced, 2026-12-13.
Our three live pages fetched the same day. No customer rows were read.

**Limits.**
- The web search shows which domains surface, not Google's exact order.
- Google hides most of these pages' queries. The query×page slice shows 18 of
  176 impressions for Stripe, 12 of 203 for Capital One, 10 of 255 for
  Shopify. The other 90–96% are anonymised, so "the queries the page shows
  for" is a sample, and a small one.
- Every page here changed inside the window (list in section 5). No
  before/after in this file is clean.

## 1. The headline: the 28-day average is not where these pages sit

The roadmap's positions (14.7, 12.3, 11.2) are impression-weighted means. On
three days the whole site was shown for a burst of deep results, and those
days pull every mean down.

| Day | Company pages shown | of them deeper than 20 | Their impressions (deep / all) | Site-wide, non-company pages (deep / all) |
|---|---|---|---|---|
| Thu 11-19 (a normal day) | 24 | 0 | 0 / 93 | 43 / 1,350 |
| Thu 11-26 | 28 | 12 | 55 / 158 | 1,813 / 4,637 |
| Fri 11-27 | 29 | 9 | 53 / 132 | 1,434 / 3,769 |
| Thu 12-03 | 32 | 20 | 176 / 279 | 6,580 / 9,993 |
| Wed 12-09 (a normal day) | 29 | 0 | 0 / 160 | 125 / 3,355 |

It hit blog posts, question pages and topic pages on the same days, so it is
not about these three pages or about company pages. The cause is not known
from this table (a wider test by Google, or something reading deep result
pages — both fit; neither is shown).

The same pages, read by day instead of by impression:

| Page | Period | Impr. | Clicks | Mean pos. | Median daily pos. | Days on page one | Mean without days deeper than 15 |
|---|---|---|---|---|---|---|---|
| Stripe | prior 28 | 67 | 2 | 4.9 | 4.0 | 24 of 25 | 4.3 |
| Stripe | last 28 | 176 | 11 | 14.5 | 6.0 | 20 of 26 | 7.1 |
| Capital One | prior 28 | 100 | 8 | 6.1 | 5.3 | 23 of 27 | 5.8 |
| Capital One | last 28 | 203 | 14 | 12.2 | 7.8 | 18 of 28 | 7.9 |
| Shopify | prior 28 | 44 | 5 | 23.3 | 8.0 | 12 of 20 | 7.8 |
| Shopify | last 28 | 255 | 25 | 11.2 | 7.9 | 20 of 27 | 7.2 |

(The page slice gives Stripe 11 clicks / 14.5 and Capital One 14 / 12.2 for
this window; the roadmap's 12 / 14.7 and 13 / 12.3 were read a day earlier.)

So: all three are on page one on a typical day, in its lower half (6–8).
The real movement is smaller than the roadmap row says, and it differs by
page:
- **Stripe** slipped about two places (median 4.0 → 6.0) while impressions
  rose 2.6×.
- **Capital One** slipped the most, and it has not come back: median 5.3
  through 11-22, 11.3 for 11-23 → 11-30, 11.0 for 12-01 → 12-11.
- **Shopify** did not slip. Its median was 8 before and is 8 now;
  impressions rose 5.8× and clicks 5 → 25.

Weekly, page slice (impressions / clicks / mean position):

| Week of | Stripe | Capital One | Shopify |
|---|---|---|---|
| 10-19 | 17 / 0 / 7.2 | 21 / 2 / 4.5 | 7 / 1 / 18.4 |
| 10-26 | 20 / 1 / 4.0 | 29 / 4 / 5.7 | 11 / 1 / 38.3 |
| 11-02 | 16 / 1 / 3.4 | 24 / 1 / 6.0 | 13 / 3 / 16.5 |
| 11-09 | 13 / 0 / 4.5 | 28 / 2 / 6.9 | 26 / 2 / 14.3 |
| 11-16 | 21 / 2 / 4.9 | 29 / 3 / 6.1 | 21 / 0 / 7.1 |
| 11-23 | 47 / 0 / 20.9 | 46 / 3 / 15.4 | 76 / 7 / 13.0 |
| 11-30 | 67 / 8 / 17.6 | 75 / 5 / 15.4 | 107 / 12 / 10.9 |
| 12-07 (5 days) | 38 / 2 / 7.4 | 39 / 1 / 9.2 | 36 / 6 / 8.8 |

## 2. Stripe — `/stripe-sql-interview/`

**Queries Google shows (query×page slice; 18 of 176 impressions).**

| Query | Last 28: impr. / clicks / pos. | Prior 28 |
|---|---|---|
| stripe sql interview questions | 13 / 2 / 2.8 | 11 / 1 / 2.6 |
| stripe sql | 3 / 0 / 12.3 | — |
| stripe data analyst interview | 1 / 0 / 5.0 | — |

On its head query the page is third, and has been for eight weeks. Only
"stripe sql" sits in the 4–20 band, and that query is mostly people who want
to query Stripe's data, not interview for Stripe.

**Cannibalisation: none.** No other page of ours is shown for a query with
"stripe" in it. `/blog/payments-sql-interview-questions/` went live on 12-07
(11 impressions, position 8.6, no Stripe-named query yet). Watch it.

**What surfaces for "stripe sql interview questions".** DataLemur's blog
post, Glassdoor question pages, Let's Data Science, a DEV post, Interview
Query, Blind threads, Exponent, PracHub.
- DataLemur: "8 Stripe SQL Interview Questions (Updated 2025)", updated
  4 Jan 2025, about 2,000 words, eight questions of which three are concept
  questions. No source for "often asks", no format.
- Let's Data Science: 15 problems (7 SQL), titles only; it says itself that
  none is a real Stripe question. No format.
- Ours: about 3,500 words, a reported-format block with numbered,
  dated sources read on 3 Dec 2026, a 12-question set, a follow-up ladder.

Our page is deeper and better sourced than what ranks above it. What it
lacks is in the result itself: the title is "Stripe SQL Interview Questions
— Practice Payments & Revenue" and the description still reads "MRR, churn,
payment analytics, and fraud patterns with AI tutoring. Free." Both were
written for the page before it became sourced on 12-04. Neither carries a
year, a count or the one thing no rival has (a dated account of the round).
The page above us leads with a count and a year.

**The one change (C5): rewrite the title and the description to say what the
page now is** — a year, the 12-question set, the reported format. For
example the Shopify form: "Stripe SQL Interview Questions (2026): 12
Practice Problems", and a description that opens on the reported shape "as
candidates report it". Inside `tests/snippet-length.test.js`; counts from
the set, not typed.

- **Evidence.** Position 2.8 on the head query with 2 clicks in 13
  impressions; page CTR 6.3% (11 / 176) against Shopify's 9.8% (25 / 255)
  with the year-and-count title, at a similar median position. The content
  gap runs in our favour, so content is not the lever.
- **Falsified if** over the 28 days after the change, on at least 150
  impressions, page CTR is not above 6.3% while the median daily position
  stays within 2 of 6.0. If position moves more than that, the read is
  void, not a pass.
- **Honest size.** At this volume a pass is a handful of clicks a month.

## 3. Capital One — `/capital-one-sql-interview/`

**Queries Google shows (query×page slice; 12 of 203 impressions).**

| Query | Last 28: impr. / clicks / pos. | Prior 28 |
|---|---|---|
| codesignal sql practice | 3 / 0 / 7.7 | 2 / 0 / 10.5 |
| capital one data challenge | 2 / 1 / 7.0 | — |
| capital one code signal questions | 1 / 0 / 11.0 | — |
| capital one codesignal assessment questions | 1 / 0 / 21.0 | — |
| codesignal sql | — | 3 / 0 / 7.0 |

No "capital one sql interview questions" row is visible in either period.

**Cannibalisation: a split, not a fight — but the titles now overlap.**
The blog guide `/blog/capital-one-codesignal-data-analyst-assessment/` is
the door for this company: 924 impressions, 55 clicks, position 7.6 (438 /
25 / 7.5 before). Of the visible queries naming Capital One or CodeSignal,
it takes 116 of 126 impressions ("capital one codesignal" 8.6, "capital one
data science assessment" 7.0, "capital one data analytics assessment" 5.6,
"capital one data analyst assessment" 4.7). The company page takes 10. Only
one visible query shows both pages. That is the arrangement the 10-12 read
chose ("the blog is the door, the page is the product", #77), and the pair
together is on page one with 69 clicks.

What changed: on 12-01 the page's title went from "Capital One SQL Interview
(2026): 25 Questions + Mock" to "Capital One SQL: Data Analyst CodeSignal
Prep (2026)" (#505, ledger claim on `gsc_position`, read 2026-12-22). The
blog's title is "Capital One CodeSignal Data Analyst Assessment: Format".
The two titles now share "Capital One", "CodeSignal" and "Data Analyst", and
the page's title no longer has the word "Interview". The page's slide began
on 11-24, a week before that change, so the title did not start it. It also
has not reversed it: median 11.0 for 12-01 → 12-11, and the blog eased from
6.6 to 8.2 over the same days.

**What surfaces for "capital one sql interview questions data analyst".**
DataLemur's post first, then a wall of Glassdoor interview pages, a DEV
post, Let's Data Science.
- DataLemur: "9 Capital One SQL Interview Questions (Updated 2025)", updated
  15 Feb 2025, about 1,500 words of body, nine questions of which three are
  concept questions. It never mentions CodeSignal or an online assessment,
  and sources nothing.
- Glassdoor: dated candidate reports. One describes a CodeSignal proctored
  test, another about 14 SQL and Excel questions.
- Ours: about 2,400 words, the screen as candidates report it with dated
  sources, a 25-question set, a timed mock in the reported order.

Nothing that ranks has more on the page than ours. The exact-phrase title
and Glassdoor's domain are what sit above us. **For this query the honest
answer is mostly authority, not content.**

**The one change (C5): none before 2026-12-22; then, if the title claim
fails, give the title back the words "SQL Interview Questions" and take
"CodeSignal" out of it.** The H1 sub-line, the description and the body keep
the CodeSignal framing, always "as candidates report it". The blog keeps the
CodeSignal queries; the page gets the interview-questions one, where the
first result does not mention the assessment at all.

- **Evidence.** The blog already holds the CodeSignal queries at 7.6; the
  page was at a median of 5.3 under the old "SQL Interview" title and has
  been at 11 since; the head query's first result wins on the exact phrase
  with weaker content.
- **Why wait.** #505 has a written claim and a read date. Changing the title
  a second time before 12-22 destroys that read. The page also changed on
  12-06, 12-11 and 12-12.
- **Falsified if** 28 days after the title change the page's median daily
  position is not back to 8 or better, or the blog's position worsens by
  more than 1.5 from 7.6. In either case, stop title work on this page: what
  is left is links.
- **Not the change:** merging the page into the blog, or any new Capital One
  page. Capital One is the sharpest buyer signal we have (CLAUDE.md).

## 4. Shopify — `/shopify-sql-interview/`

**Queries Google shows (query×page slice; 10 of 255 impressions).**

| Query | Last 28: impr. / clicks / pos. | Prior 28 |
|---|---|---|
| shopify sql server | 4 / 0 / 57.0 | 11 / 0 / 66.9 |
| shopify sql | 3 / 0 / 10.3 | — |

Both are people who want SQL access to a Shopify store. They are part of why
the mean is poor and they are not our readers. No interview query is
visible; the 25 clicks all came from anonymised queries.

**Cannibalisation: none.** No other page is shown for a Shopify-named query.
`/blog/ecommerce-sql-interview-questions/` (live 12-07: 30 impressions, 2
clicks, 5.9) is the one to watch.

**This page is not falling.** Median daily position 8 before and 8 now,
impressions 44 → 255, clicks 5 → 25, CTR 9.8%, after it became sourced on
11-23. The 23.3 → 11.2 in the mean is the deep days thinning out.

**What surfaces for "shopify sql interview questions".** DataLemur's post, a
DEV post, Glassdoor pages, Blind threads, a 1point3acres thread, Let's Data
Science.
- DataLemur: "8 Shopify SQL Interview Questions (Updated 2025)", updated
  14 Apr 2025, about 1,400 words, eight questions of which three are
  concept questions, no source, no format.
- The DEV post (promotes a prep product): "Posted on May 1", 6,000–7,000
  words, **five SQL questions each with the full query, a step-by-step trace
  and why it works**; a format paragraph with no source.
- Ours: about 2,000 words, Shopify's own posting plus dated candidate
  reports, 15 runnable problems as cards that say what each measures. One
  "debug this query" block. No worked answer on the page.

The gap is the one section 2 of the roadmap names for practice queries: the
pages around us answer "interview questions" with a question and its
answer. Ours sends the reader to the app for every answer.

**The one change (C5, with B3 for the solution text): one worked question on
the page** — a Shopify-set challenge that `publishProblems` already allows,
with its statement, the bank's reference query and three lines on why,
linking to its `/questions/` page. One question, on this page only, as a
test; not a new template block for every company page.

- **Evidence.** It is the only content difference that runs against us on
  any of the three pages, and it is on the page with the most clicks and a
  rising trend, where a gain is easiest to see.
- **Falsified if** over the 28 days after the change the page has fewer
  clicks than the 25 of this window, or its median daily position is worse
  than 8. If clicks from the page to the app per landing person halve, take
  the block out whatever the ranking does.
- **Confound.** The first screen shipped on 12-12 (#681). Leave at least two
  weeks between that and this, or the two cannot be told apart.

## 5. What changed on these pages inside the window

- Shopify: sourced rows 11-23 (#209); first screen and deeper rows 12-12
  (#681).
- Stripe: payments practice block 11-29 (#464); count fix 11-30 (#486);
  sourced, with a first screen 12-04 (#533); signed set live 12-04 (#554);
  set links 12-09 (#637).
- Capital One: title and H1 12-01 (#505); first screen 12-06 (#578); screen
  box 12-11 (#670); mock order 12-12 (#689).
- All company pages: hero button 11-22 (#110); first screens moved into the
  hero 11-27 (#434).

## 6. Summary

| Page | Why it reads "off page one" | The one change | Who | When |
|---|---|---|---|---|
| Stripe | Deep days in the mean. Real: 4 → 6, third on its head query | Title and description that match the sourced page (year, 12 questions, reported format) | C5 | now |
| Capital One | Deep days, plus a real slide 5 → 11 since 11-24. The blog is the door and holds 7.6. Mostly authority | Nothing before the 12-22 read of #505; on a fail, "SQL Interview Questions" back in the title, "CodeSignal" left to the blog | C5 | after 12-22 |
| Shopify | Deep days and two off-topic queries. Real: steady at 8, clicks ×5 | One worked question with its solution on the page | C5 + B3 | from 12-26 |

Two things for C1 itself:
- Report company pages by **median daily position** next to the mean. The
  mean made three page-one pages look like page-two pages.
- The deep-impression days (11-26, 11-27, 12-03) are site-wide and
  unexplained. S1 should look at them before anyone reads a position change
  across those dates.

No claim in this file about a company's interview comes from anywhere but
the dated sources already on our pages; competitor facts are what their
pages showed on 2026-12-13.
