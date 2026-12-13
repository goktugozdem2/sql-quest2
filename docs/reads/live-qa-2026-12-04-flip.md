# Live QA — 2026-12-04, the Stripe flip (A2, laptop)

Production after #554 (merge 1be9820f) turned `stripeInterviewSet` ON. Deploy, CI and Smoke were green. The morning walk is `docs/reads/live-qa-2026-12-04.md` (PR #553); this is the second walk of the day, on the flip.

**What is live (read 13:53–13:58 UTC, cache-busted):**
- `/app/` serves `app.js?v=723e264d` and `data.js?v=c148f6de`.
- The live `data.js` has `stripeInterviewSet:!0`. The Stripe mock carries `pinSub`, `pinSub_tr`, `formatLine`, `formatLine_tr` and `clockLine`.
- `/stripe-sql-interview/` and `/llms.txt` are **byte-equal** to `public/` at 1be9820f.

**How the walk ran.**
- The in-app Browser pane on https://sqlquest.app, 1280×900, 13:54–14:00 UTC. The viewport was reset to desktop afterwards.
- Six fresh guests. Each started on `/robots.txt` with storage cleared, and its aid was set to `a2a21204f1…0001`, `…0002`, `…0003`, `…0004`, `…0005` or `…0006` before the first tracked page. The `a2a2` prefix rule in the fleet README excludes them.
- Company-direct arms (`companyDirectArm`): `…0006` is `direct`; the other five are `list`.
- Writes: real guest rows. One solve (`…0001` solved 360).
- Nobody signed in, no plan button was pressed, no checkout started, no tutor call was made, and the exit survey was left unanswered. Storage was cleared at the end.
- Console errors: 0. Failed requests: only the Vercel speed-insights beacon aborted by navigation, which is benign.

## 0. Smoke

At 13:53–13:56 UTC, `SMOKE_HERMETIC=1 node scripts/smoke-test.js https://sqlquest.app` passed **32/32**.

## 1. `/stripe-sql-interview/`: PASS

- **Hero.** It reads "Solve Stripe question 1 now: Failed Charges by Decline Code — free, no sign-up" and links `/app/?company=Stripe&goal=interview`.
  - In the `direct` arm (`…0006`) it opens **360** ("#5 of 48 · ID 360").
  - In the `list` arm (`…0001`, `…0002`) it lands on the Stripe list. There, the banner's "Start with question 1: Failed Charges by Decline Code →" opens **360**.
- **Topic practice.** "A Stripe set written for their reported screen, on data shaped like theirs — still SQL Quest's own questions, not Stripe's. In the app's Stripe set the first 3 are free to try."
- **FAQ, "Are the Stripe practice challenges free?"** The JSON-LD answer appears verbatim in the rendered DOM:
  > In the Stripe set in the app, the first 3 of the 12 written for its reported screen are free to try, with no signup — they count toward your 10 free challenge solves. Pro ($29/mo or $99/yr) opens all 48, the timed practice screen and the rest of the 300+ bank. Every challenge runs in the browser and shows its solution once solved.
- **First-screen Pro line.** "the other 45 questions of the 48 in the Stripe set (its first 3 are free), all 300+ questions without the stop at 10 free challenge solves, and the full mock interview bank. Closest to this interview: the Stripe practice screen (Pro), … the length and the count are our choice, not Stripe's format."
- **No format claim.** Every line on the page that mentions a format or the mock says it is ours, not Stripe's ("not Stripe's format", "Stripe does not publish the format", "One report is not a format"). There is no "real round" and no "the screen before the screen".
- **Overflow.** 0 elements reach past 1280 px.
- **Links.** 110 unique hrefs.
  - All 98 sqlquest.app links answer 200, following redirects.
  - 3 external links answer 200.
  - The rest are expected, not defects:
    - the two font `preconnect` hosts answer 404 at their root;
    - 4 PracHub source links answer 403 and 2 Interview Query source links answer 429. Both sites refuse automated fetches (the 12-03 papercut), so these are not dead links;
    - one `data:` favicon.

## 2. Stripe company view: PASS

On `/app/?company=Stripe&goal=interview` (guest `…0001`):
- **List.** 48 rows. Only **360 (#5), 361 (#20) and 362 (#21)** are open. The other 45 carry 🔒 Pro, including 174, 175, 176 and 286 above 360.
- **"Free preview".** 0 in the full list (the morning walk saw 5 rows with it in the flag-on preview: 11, 24, 30, 50, 86).
- **Hard filter.** 22 rows, all locked. There is no "free previews … unlocked rows on top" banner and no "Free preview".
- **Walls.**
  - At 0 solves, 174 opens the cold-start "Start here first" modal.
  - After the solve, 363 opens the company-set modal: "Stripe's set: three free, the rest is Pro. You solved 1 of Stripe's 48. The first 3 are free to try. The other 45 — and the Stripe Data Analyst — SQL and Metrics Practice Screen — open with Pro: the set, ranked the way Stripe asks it. …". Both plans showed, with the trial line. Nothing was pressed.
- **Solved is kept.** 360 was solved through the editor (Accepted). Back on the list, its row reads "Solved" without a lock. Clicking it opens 360 with the query kept, and no modal.
- **Banner, verbatim (cold):**
  > You're practicing Stripe SQL questions.
  > A Stripe set written for their reported screen, on data shaped like theirs — still SQL Quest's own questions, not Stripe's.
  > 3 of Stripe's 48 are free to try — 0 of 3 solved. The rest and the Stripe Data Analyst — SQL and Metrics Practice Screen open with Pro.
  > Start with question 1: Failed Charges by Decline Code →
- **Banner after the solve:** "… 1 of 3 solved. …", with the next line "Next Stripe question: Daily Approval and Decline Share →".
- **Counter.** "Solved: 1/48 Stripe · 1 of 10 free solves used".
- **Plan card ("YOUR STRIPE PLAN … TODAY").**
  - Cold (`…0002`): **360, 361, 362**, "0 of 3 questions done."
  - Warm (`…0001`): **361, 362**, "1 of 3 questions done."

## 3. The Stripe mock: PASS

- **Interview tab pin, EN:**
  > 🎯 YOUR TARGET: STRIPE — "A practice screen, not Stripe's format: the question shapes come from candidate reports, the length and the count are ours. Everything below is general practice."
  - The mock card under it opens with "A practice screen, not Stripe's format: …".
  - The old "The one screen format we could source." line is gone, and there is no "real round" on the tab.
  - The Stripe mock is pinned, not listed under "COMPANY MOCKS — Built from dated candidate reports…". That section lists only the two Capital One mocks and the Revolut one.
- **Interview tab pin, TR** (switched in Profile → Settings → Dil):
  > HEDEFIN: STRIPE — "Bir pratik eleme, Stripe'ın formatı değil: soru şekilleri aday aktarımlarından, süre ve soru sayısı bizim. Aşağıdakiler genel pratik."
  - Switched back to EN afterwards.
- **Pro modal, `mock_link`** (from the page's "Start the Stripe practice screen · Pro →"):
  > "Stripe Data Analyst — SQL and Metrics Practice Screen is Pro. 30 minutes, 4 questions, timed and scored. Our practice screen, not Stripe's format: the reported shapes under a clock. Pro opens it and every other mock, plus the Hard set."
  - There is no "real round" in it.
  - The generic "WHAT YOU GET WITH PRO" list still says "Sit the screen before you sit the screen — the timed mock bank, Revolut and Capital One formats included". That bullet names only the two sourced members and makes no claim about Stripe.
- **"Unlock Pro" on the pinned Stripe mock** opens the generic modal ("Walk into the interview ready."). It does not name the mock and makes no format claim.
- **Coach mock step / offer: not walked.**
  - The curriculum mock step sits at position 6 of interview-prep under `goalWallEarly`. A fresh guest reaches it only after five steps.
  - The prep card is dark (`interviewCountdown` off).
  - Checked instead: the live bundles. `app.js` reads `mockLine(mock,'clockLine')` before "The way the real round is asked.", and `data.js` carries the Stripe `clockLine`. `tests/practice-screen-copy.test.js` pins all three call sites.

## 4. Regression: PASS

| View (guest) | Free and open | Locked | "Free preview" | Hard banner | Banner |
|---|---|---|---|---|---|
| Revolut (`…0003`) | 300, 301, 303 | 35 of 38 | 0 (morning: 11 and 24) | none (19 Hard) | "3 of Revolut's 38 are free to try — 0 of 3 solved. The rest and the Revolut Data Analyst — HackerRank-Style SQL Screen open with Pro." → "Card Spend by Category, August 2026" |
| Capital One (`…0004`) | 275, 276, 277 | 22 of 25 | 0 | none (6 Hard) | "3 of Capital One's 25 are free to try — 0 of 3 solved. The rest and the Capital One Data Analyst — CodeSignal-Style Mock open with Pro." → "Monthly Spend Per Account" |
| Amazon (`…0005`) | 10 Medium + 3 Hard previews ("13 open on the free tier + 26 Pro") | 26 Hard | 3 (correct here) | "6 of the 93 Hard challenges are free previews — the unlocked rows on top." (unchanged, general list) | general matched-topics banner; no company-set gate |

- **Capital One's Interview pin is unchanged:** "The screen in the format candidates describe, then a live SQL round to practise what follows it."

## 5. llms.txt: PASS

- Line 34: "One mock is free; the company mocks (Capital One, Revolut, Stripe) are Pro."
- Line 192: "In the Capital One, Revolut and Stripe company sets the first 3 are free to try, and they count toward the 10."
- Line 87: "Stripe — 48 tagged challenges, a set authored for it (the first 3 free to try) and a timed mock screen (Pro)."

## Defect (1, minor, copy, not a rollback)

**"ranked the way Stripe asks it."** The company-set Pro modal (seen live, section 2) says "open with Pro: the set, ranked the way Stripe asks it".
- That states how Stripe asks its questions. The page says Stripe does not publish its format, and the mock says it is not Stripe's format.
- The same template is in two more places, both reachable after the flip:
  - the set-complete banner, "… ranked the way {company} asks them" (`src/app.jsx` ~39780);
  - the gated milestone modal (~33961).
- Source: `src/app.jsx` ~33871 (`proModalReason.type === 'company_set'`).
- The wording predates the flip and is the same for Capital One and Revolut. For a practice-screen member it is a claim with no dated source, so it breaks the CLAUDE.md rule.
- Fix: read a practice-screen line from the mock through `mockLine` (the #554 pattern), or say "the rest of the set" for every member.
- It does not mislead about price or access, so the flag stays on.

## Papercuts (not defects of this deploy)

- **Turkish uppercase.** Under TR, `<html lang>` stays `en`, so CSS `uppercase` renders "Hedefin" as "HEDEFIN" and "Şirket" as "ŞIRKET" (the dotted İ is lost). This predates the flip.
- **Cold-start pointer in a signed set.** In a signed company view, the cold-start "Start here first" modal points to "Your First Query" rather than the set's free question 1 (360 / 300 / 275). This predates the flip and was seen on Revolut in the morning.
- **Unnamed mock modal.** The pinned company mock's "Unlock Pro" opens the generic modal, not the `mock_link` one that names the mock.
