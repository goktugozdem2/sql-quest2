# Monzo — the Credit post, and a re-read of the page's sources, 2026-12-22 (C5)

Item S23 of `docs/reads/competitors-2026-12-21.md`: Monzo's own post on
Credit hiring shows on the Monzo SQL query and `/monzo-sql-interview/` did
not cite it. Read today, with the five monzo.com posts the page already cites,
so the page's "Accessed" date holds for every source.

**How:** plain `curl` straight from monzo.com (monzo.com was added to this
environment's allowed hosts for this run), HTTP 200 on all six,
2026-12-22 13:48–13:49 UTC. No third-party fetcher.

| key on the page | URL | date the post shows | read today |
|---|---|---|---|
| monzo-ds-2026 | monzo.com/blog/interviewing-for-data-science-at-monzo | "27 April 2026" | 200, the 12-19 quotes still present |
| monzo-ae-2026 | monzo.com/blog/interviewing-for-analytics-engineering-at-monzo | "25 May 2026" | 200, the 12-19 quotes still present |
| monzo-data-2022 | monzo.com/blog/2022/03/21/data-hiring-at-monzo | "21 March 2022" | 200, "We don't set a time limit" present |
| monzo-joiner-2022 | monzo.com/blog/2022/05/18/joining-monzo-as-a-data-scientist | "17 May 2022" | 200, "metric formulation (which included extensive SQL and data visualisation)" present |
| monzo-ai-2024 | monzo.com/blog/the-ultimate-guide-on-using-ai-to-ace-an-interview-at-monzo | "30 July 2024" | 200, "refine and not replace" present |
| monzo-credit-2026 | monzo.com/blog/interviewing-for-credit-at-monzo | "Published on: 9 September 2026", in "Data" | 200, **new on the page** |

## Short quotes from the Credit post, as read today

The loop, as listed under "Our Interview Structure":
- "Recruiter Call (30 minutes)", "Initial Call (30–45 minutes)",
  "Case Study Interview (60 minutes)", "Role Specific Interview (60 minutes)",
  "Values & Collaboration Interview (60 minutes)".
- "For more senior and leadership roles (L50 and above) there's an additional
  60-minute leadership interview".
- The Initial Call section itself says "Length: 45 minutes via Google Meet."
  The list says 30–45. The page row uses the list's range.

Initial call: "Project deep dive: Walking through a key analytical or credit
strategy project you've delivered." Its tip: "Be prepared to discuss your
specific role, the tools used (e.g., SQL, Python), key metrics, and trade-offs".

Case study: "a real-world commercial business scenario split into four
progressive sections where operational and financial data are introduced
step-by-step. Have a pen, paper, and basic calculator handy." And: "Our case
studies are typically set outside traditional banking or financial services."

Role specific, "For credit risk & analytics roles": "portfolio investigation
scenarios (evaluating entry rates, roll rates, cure rates, or macro shifts),
forecasting/IFRS 9 impact assessments, and how you evaluate credit strategy
changes."

## What the post does not say

- **No SQL test, no coding round, no take-home.** The only mention of SQL in
  the post is the "(e.g., SQL, Python)" in the initial call's tip, as a tool
  to talk about. The page row says exactly that.
- No tool or platform for any stage beyond Google Meet.
- Nothing on difficulty or on how often any topic comes up.

## What moved onto the page

One row in "The Monzo SQL interview, as Monzo describes it" (data entry
`monzo` in `src/data/company-interviews.js`): **Credit and credit-risk roles**,
cited to the new source `monzo-credit-2026`. The page's "Accessed" date moves
from 19 Dec 2026 to 22 Dec 2026, backed by the table above. Guard:
`tests/monzo-credit-2026-12-22.test.js`.
