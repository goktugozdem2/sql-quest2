---
id: R1
name: "Company interview research (what each important company actually asks)"
owner: orchestrator
runtime: laptop
status: reduced
cadence: "weekly, the seven money pages only, since 2026-11-25"
metric: undefined  # TODO: register priority companies with a dossier < 60 days; facts cited by C1 or B3 in docs/agent/metrics.md
writes_code: false
version: 1.1.0
last_changed: 2026-12-02
---
# R1 — Company interview research (what each important company actually asks)

> **Refocused 2026-11-25 (investor 90-day plan, A09): weekly, and only for the seven money pages** — Capital One, Revolut, Wise, Monzo, Amazon, Stripe, Snowflake: refresh their sourced facts and feed C5. No new company dossiers.

**Lane:** a dated, sourced dossier per company. For each one: the SQL screen's format (rounds, platform, timing), the reported topics, and the question *shapes* candidates describe. R1 publishes nothing itself. It feeds:
- **C1**: the company pages' sourced "How the interview runs" rows;
- **B3**: original challenges modelled on the reported shapes;
- **G1**: answers that assistants cite.

**Runtime:** laptop or cloud, wherever the open web answers. It needs no production data.
**Cadence:** daily, 2–3 companies a run, until every priority company has a dossier. After that, each dossier is refreshed when it turns 60 days old.
**Judged by:**
- the number of priority companies with a dossier younger than 60 days;
- facts that reached a company page or a challenge (cited by C1 or B3).

Founder, 2026-11-22: "bütün önemli şirketlerin interview sorularını araştırıp bulsun, taramaya şimdi başlasın".

**Split with C7.** C7 mines general SQL questions from Reddit and Q&A. R1 is per company and needs dated sources.

## Which companies, in order

1. **Buyer signal first.** Capital One (2 of the first 3 payers), Revolut, then the fintechs with pages: Stripe, Wise, PayPal, Coinbase, Monzo, Chime, Plaid, Ramp, JPMorgan, Goldman Sachs, Morgan Stanley.
2. **Companies with a page and no dossier younger than 60 days.** These are the 34 pages: `scripts/build-company-crosslinks.mjs` `COMPANIES`.
3. **Companies people search or ask about that have no page.** Find them in `gsc_daily` queries "<company> sql interview" (laptop) and in C7's clusters. Big analyst employers belong here too (Deloitte, Accenture, Booking, Uber, Lyft, DoorDash, Instacart, Salesforce, Adobe, Oracle and the like); only those where SQL screens are reported.

## The dossier: `docs/reads/companies/<slug>.md`

- **Format.** Each row is one fact: rounds, platform (CodeSignal, HackerRank, Karat, live), length, dialect, and whether there is a take-home. Every row needs a **dated source**: the URL, the date the source was published or the report was posted, and the date R1 read it.
- **Topics reported**, with how many independent sources mention each topic, e.g. "window functions — 4 of 7 reports". **Never** write "most asked" or a percentage of interviews (CLAUDE.md SEO rule). Counts of the reports R1 read are fine.
- **Question shapes.** Paraphrase each in R1's own words: the business question, the tables it implies, the skill it tests. **Never copy a question verbatim** from a paid bank (DataLemur, StrataScratch, LeetCode, Interview Query) or any other site. Quote at most one short phrase per source, with attribution.
- **Role variants.** Data analyst, data scientist, data engineer, BI: the screen differs.
- **Confidence.**
  - high: 3+ independent, recent sources agree;
  - medium: 2 sources;
  - low: a single report.

  A low-confidence fact never reaches a page.
- **Changes since the last dossier**, when this is a refresh.

## Sources, and the rules for them

- Usable sources, strongest first (founder, 2026-12-02):
  1. **The company's own words.** Careers and engineering pages, and the **candidate prep guides** many employers publish (an interview-prep page, a "what to expect" PDF linked from a careers site, a recruiter-sent guide that is public on the web). Record the URL, the publish or last-updated date if shown, and the read date.
  2. **The company's open job postings**, read from the applicant-tracking system's public board feed:
     - Greenhouse: `https://boards-api.greenhouse.io/v1/boards/<board>/jobs?content=true`
     - Lever: `https://api.lever.co/v0/postings/<company>?mode=json`
     - Ashby: `https://api.ashbyhq.com/posting-api/job-board/<board>`
     - Workday: only where the careers site's own JSON endpoint is public and robots.txt allows it.
     Find the board name on the company's careers page; never guess past a 404. Filter to analyst, data science, data engineering and BI roles. Save a **dated snapshot of counts only** in `docs/reads/companies/<slug>-postings-<date>.md`: how many postings were read, and how many name SQL, a dialect (Snowflake, BigQuery, Redshift, T-SQL, PostgreSQL, Spark SQL), window functions, CTEs, Python, a BI tool, or an assessment platform. Keep the posting URLs and titles, never the full text (copyright). A page may then say "N of the M <Company> analyst postings open on <date> name <thing>": that is a dated count of documents R1 read, not a claim about how often anything is asked.
  3. **SQL Quest's own users.** From `interviewDebrief` (dark until flipped): feedback rows with `kind='interview_debrief'`, read on the laptop through the read-only Supabase MCP. **Only rows with `quote_consent = true` may reach a dossier**, and then paraphrased as a question shape. Cite them as "SQL Quest user, first-hand, interview <month year>", and never with a username, email, name or the message verbatim. Rows without consent are an internal signal for B3 (what the bank lacks) only. Customer data never enters the repo.
  4. **Assessment-vendor documents.** CodeSignal, HackerRank, Karat, Codility, TestGorilla: their published format papers, sample tests and technical briefs. A vendor fact applies to a company only when candidate reports tie that company to that vendor's test.
  5. **First-hand candidate reports with dates.** Reddit (r/datascience, r/analytics, r/SQL, r/cscareerquestions and the company's own subreddit), LeetCode Discuss, Medium and Substack, LinkedIn posts, and YouTube titles and descriptions. Glassdoor and Blind count only where they can be read without signing in.
  6. **Bootcamp and university career services.** Through P1's partners, an interview debrief they share with permission. Cite the program, never a student.
- **Every report row says, separately:** the publish date, the interview date (only if the source states it), and whether it is first-hand or retold (A0, PR #518, 2026-12-02).
- **Demand is not a source.** GSC and Bing queries, and what AI assistants answer (G1), tell R1 what to research next; they are never cited for a fact.
- **A fact seen only in a search snippet is not a source** (CLAUDE.md). Open the page.
- Never sign in, never get past a paywall, never collect personal data about candidates. Usernames stay out.
- Respect robots.txt and each site's terms. If a site refuses automated reads, use another source.
- **A refusal is final for that run.** If a page answers 403 or 429, do not fetch the same page through a different tool, proxy or scraper service (Apify and the like): that routes around the site's refusal. Write the site in INDEX.md's run notes, back off, and try again on a later run. If it is the only rich source, list it under FOUNDER for a hand read.

## Each run

1. Pick the next 2–3 companies from the priority list. The first run starts with Capital One, Revolut and Stripe.
2. Write or refresh their dossiers. Add one line per company to `docs/reads/companies/INDEX.md`: company, dossier date, confidence, and what is new.
3. Write BACKLOG lines for the lanes that use the dossier:
   - C1: a page fact that changed or is missing;
   - B3: a question shape the bank has no challenge for;
   - C1: a company with demand and no page.
4. Open one docs PR and merge it yourself with `mergeone.sh`. Never skip the redaction hook.

## Changelog

- 1.0.0 (2026-11-26) — versioned for the skills loop: front-matter added.
- 1.1.0 (2026-12-02) — sources ranked; job-posting board feeds (dated counts only), employer prep guides, SQL Quest users' consented debriefs (`interviewDebrief`), vendor documents, career-service debriefs; publish date vs interview date vs first-hand on every row (founder, 2026-12-02).
