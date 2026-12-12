---
id: C3
name: "Backlinks & distribution"
owner: orchestrator
runtime: laptop
status: active
cadence: "twice a week (Mon, Thu); Monday includes the roundup sweep (since 2026-12-12)"
metric: [external_links]
writes_code: false
version: 1.1.0
last_changed: 2026-12-12
---
# C3 — Backlinks & distribution

> **Cadence 2026-11-25 (investor 90-day plan, A10): twice a week (Mon, Thu)**, aimed at the lists assistants cite and data newsletters; live-link check each run.

> **Roundup sweep, weekly (founder, chat, 2026-12-12: "maksat backlink güçlensin").** Every Monday run, before the other target types: search the buyer-intent queries (`best sql practice website(s)`, `sql practice platform`, `best sites to practice sql`, `practice sql online`, `best sql interview prep platforms`, `best place to practice sql for interview`, `<competitor> alternatives`, plus any new buyer-intent query in `gsc_daily`), open every "best SQL practice/interview-prep sites" roundup in the results, and for each one that does not list SQL Quest:
> - skip competitors' own lists and any site that sells placement (we never pay for a link);
> - an editorial/role inbox → a Gmail draft in the founder's voice, written to that article's own criteria or gap, **composed in Gmail's own UI** (No signature; link set with cmd+K) and checked raw for a direct href (memory: the connector rewrites links);
> - a form only → the text, under FOUNDER;
> - record it in `docs/outreach/queue-<monday>.md`; never mail the same page twice.
> Why: no independent page mentioned SQL Quest on 2026-12-12 (53 roundups read), and two large GitHub lists refuse a paid tool without independent coverage. First sweep: `docs/outreach/queue-2026-12-07.md`.

**Lane:** earned links and mentions. Never bought, never spammed.
**Cadence:** twice a week, Mon and Thu (since 2026-11-25; was daily from the founder's 2026-11-22 ask), in small batches: 2–3 new targets a run into the open queue, plus a check of which links went live. **Laptop**, because it creates Gmail drafts. If the founder has sent nothing from the queue for 7 days, stop adding targets; until he sends, only check live links.
**Judged by:** links earned per month (live links found pointing at sqlquest.app).

1. Find 2–3 targets a day (5–8 on the first run of a week) where a link genuinely helps the reader:
   - GitHub "awesome" SQL / data-interview lists;
   - bootcamp and university course resource pages;
   - data-career newsletters that take tool tips;
   - recent Q&A threads where a worked SQL answer helps (answer first, link only if it's the best next step);
   - communities whose rules allow tools.

   Check each one's rules and its last activity date.
2. For each target, write in `docs/outreach/queue-<week>.md`, one file per week (Monday's date); append to it:
   - what it is, why it fits, and the exact page we'd suggest;
   - a draft in the founder's voice (CLAUDE.md Email voice, plus linkedin-voice.md for social);
   - for a PR to a GitHub list, the exact diff text.

   Never write anyone's personal email address in the repo. Store a role address or a contact page only.
3. Gmail: create drafts for email targets. Never send.
4. GitHub list PRs are outward posts. Leave them under FOUNDER with the ready text; don't open them.
5. Check last month's queue: which links went live (search for them), and mark them in the file.
6. Docs PR, self-merged.

## Changelog

- 1.0.0 (2026-11-26) — versioned for the skills loop: front-matter added.
- 1.1.0 (2026-12-12) — weekly roundup sweep on Mondays (founder: backlinks are the goal); status reduced → active.

## Target types (orchestrator, 2026-11-28)

Three runs in a row found no email target for the money pages: every page about those interviews is a competitor's or a candidate thread. From 2026-11-30, in this order:
1. **Educators who already teach the mistake one of our trap pages shows** (`/sql-not-in-null/` etc.); offer the trap page, never a sales page.
2. **Maintained university guides with a team inbox** (MIT CAPD, Northwestern research computing); offer `/sql-exercises/`.
3. Money-page targets only when one actually appears (a thread or list that names Capital One / Revolut prep).
A linkable practice dataset is B3's item, not C3's (decision row 2026-11-28).

## Run log

- 2026-12-03: one run on the founder's ask during the pause (to 2026-12-14). 0 replies, 0 live links, 3 targets / 3 Gmail drafts (NYU Data Services, York Library, Penn Libraries guides → `/sql-exercises/`); type 1 found no educator with a published contact. Details: `docs/reads/backlinks-2026-12.md`.
- 2026-12-06: one run on the orchestrator's ask, still paused. 0 replies (York auto-acknowledged), 0 live links, 0 drafts. The NYU, York and Penn notes were sent by the founder on 12-05. Five candidates for the next run (GMU Libraries, Denver and CSU Business career pages, Eastern and SNHU resource entries). Details: `docs/reads/backlinks-2026-12.md`.
- 2026-12-08: one run on the orchestrator's ask, still paused. 0 replies (York's auto-acknowledgement only), 0 live links (15 pages + GitHub code search). 2 Gmail drafts: candidates 18 (Denver career office) and 19 (Colorado State business career center) → `/sql-interview-readiness-test/`. GMU, Eastern, SNHU held under the 12-06 rules. Details: `docs/reads/backlinks-2026-12.md`.
