# The company ask (`intakeAfterFirstSolve`) — readiness for the flip, 2026-12-08

Founder, 2026-12-08: "try it". This note checks that the dark flag is ready
on today's main (5fa1ed07), walks it on production, and proposes its slot.
**The flag's value is not changed here** (`intakeAfterFirstSolve: false`).

**Verdict: READY with the fixes in this PR.** Before it, it was NEEDS FIX:
three small defects found on the walk and in the code. None of them shows
while the flag is off. Before the flip there is one open question, and it is
about where the test fits, not about the code: see "The slot".

## 1. Readiness on current main

| Check | Result |
|---|---|
| `tests/company-ask.test.js` | 19 / 19 on main; 23 / 23 with this PR (4 new tests) |
| Full suite | 300 files, 5,749 passed, 2 skipped on main (before this PR) |
| `INTAKE_COMPANIES` = the app's `?company=` `VALID` list | yes, 34 = 34, no difference either way (`tests/company-set-match.test.js` binds it). Chime, PayPal, Coinbase and Monzo are on both lists. |
| Fires at the first correct solve | yes. The effect on `challengeStatus === 'success'` counts this solve (`solves === 1`), and `companyAskDecision` assigns only there |
| Yields to the first-solve intent modal | yes. `companyAskShowingRef` suppresses the modal (`intent_ask_suppressed {by:'company_ask'}`, seen in production on all three ask-arm walks); control gets the modal as today (walked) |
| Arm hash | FNV + murmur3 finalizer (`companyAskArm`). Over 20,000 random aids, P(ask) within every arm of the 10 other hashed tests stays between 0.494 and 0.512: `companyDirect`, `freeQuotaHoldout`, `firstRunBannerRun`, `firstScreen`, `mobileOneLayer`, `modalLayout`, `mobileRunBar`, `runSubmitNudge`, `runnableStarter`, `quotaWallInline`. No parity mirror. |
| `runnableStarter` (on) | no overlap: it acts at an empty editor before a solve; the ask comes after the solve |
| `firstRunBannerRun` (dark, 12-11) | no overlap: it acts on #91's banner before the first run, and the ask after the first solve. Its read (open → run) is upstream, so the ask cannot touch it |
| `freeQuotaHoldout` (on, enrols to 12-25) | independent hash; the ask gates nothing and counts nothing toward the quota. Walk aid `…0` was enrolled `quota`, and the line showed the same as it would in `holdout` |
| `challengeFollowUps` (dark) | no overlap: it appears only after a correct 362 Submit, never a first solve (362 is Hard and behind the quota). Two inline cards could share a panel only if 362 were someone's first or third solve |
| `mobileOneLayer` (on) | the ask is inline, not a layer, so `oneLayerPick` never holds it. In `control` (aid `…4`) the radar pop, the level-up and the achievement toast all open at the same solve, and the line sits under them. Dismissing the radar pop shows it. As designed, but it is the busiest panel in the app |
| `firstSessionTournament` (dark, launches 12-12) | **defect, fixed here.** Arm B (on its ladder) and arm D (until its tabs open) set `pathUi.suppressAsks`, which skips the render. But the decision effect did not know that: it still wrote `intake_shown` and counted the ask for a line nobody saw, so the answer rate would have read low. Now `companyAskDecision({ suppressed })` still assigns the arm (the denominator is unchanged, and the read splits by `tArm`) but asks nothing |
| Ledger claim and metric | the claim "one question after the first solve: which company" and `company_ask_split` both exist and still fit: the events, steps and SQL match the code. The claim had **no baseline**; one is added (below). The metric's exclusions gain the `a2a2…` walk aids |

## 2. Production walk (sqlquest.app, `/app/?ff_features_intakeAfterFirstSolve=true`)

Browser pane, storage cleared before each run, synthetic QA aids
`a2a21208000000000000000000000000`–`…4`. No account was created and no
payment was made. The override forces only the flag; **the arm still comes
from the aid's hash**. So the ask arm was reached by choosing aids that hash
to `ask` (`…0`, `…3`, `…4`), and control with `…1`. Those events did reach
`pro_events` (checked: `company_ask_assigned` ×4, `intake_shown` ×4,
`intake_answered` ×3, `intake_skipped` ×1, `company_ask_payoff_clicked` ×2,
`intent_ask_suppressed` ×3). They all fall before any flip, and the metric
now excludes `a2a2%`. The guest walks also wrote the usual guest rows and
the holdout enrolment for those aids.

### 1366 × 900

| Check | Result |
|---|---|
| Line at the first correct solve (#91, challenge-arm first screen) | shown, "Which company are you preparing for?", under the warm-up card and the tour prompt, inline, not a modal |
| Intent modal | stayed shut (waited past its 3 s delay); `sqlquest_intent_asked` unset |
| Search | "mo" → Monzo, Morgan Stanley, JPMorgan (prefix, then contains); "capi" → Capital One |
| Pick a company | "Saved: Capital One. Your plan follows it from now on." + "Your Capital One plan →" + "Capital One interview prep →"; `prepTarget.company = 'Capital One'`, intent `interview` |
| "Your Capital One plan →" | opens the Learning Path / Coach with **YOUR CAPITAL ONE PLAN** (3 questions today) at the top. **Defect, fixed here:** the click kept the challenge page's scroll (y 1,150), so the person landed on "Pick a goal", below the plan |
| Interview tab | "YOUR TARGET: CAPITAL ONE", the CodeSignal-style mock pinned first |
| Skip (aid `…3`) | the line goes; no intent modal; record `asks: 1` |
| Solve 2 | no line (right) |
| Solve 3 | the line again (`data-company-ask="2"`). **But for a guest, the 3-solve "You're on fire!" save-progress modal opens over it.** After "Continue as guest" the line is there and works |
| "Not sure yet" | "Noted. You can pick a company later on the Coach tab."; record `answer: 'undecided'`; no `prepTarget`, no intent |
| Control (aid `…1`) | no line; the intent modal ("One quick question") opens as today; record `arm: 'control'` |
| Console | no errors from the app. One 403 was logged on the homepage load before the app opened, unrelated to the ask |

### 375 × 812 (mobile preset; reset to desktop after)

| Check | Result |
|---|---|
| Line at the first solve (aid `…4`, `mobileOneLayer` control, `mobileRunBar` bar) | shown, fits the width, no horizontal overflow (scrollWidth 375). Skip wraps to its own line |
| Over it at the solve moment | the radar pop, the level-up and the achievement toast (that aid is in `mobileOneLayer` control) |
| Search "rev" → Revolut → pick | confirmation + both links, stacked |
| "Revolut interview prep →" | Interview tab with YOUR TARGET: REVOLUT. **Same scroll defect:** it landed at y 1,518, past the Revolut block |
| Sizes | **Defect, fixed here:** the input was 14 px (iOS Safari zooms the page when it is focused), and the chips were 30–34 px tall, under the 44 px `mobileOneLayer` uses |
| Console | no errors |

## 3. Fixes in this PR (each test proven by a deliberate break)

1. `companyAskDecision({ suppressed })` + app.jsx passes
   `suppressed: !!pathUi.suppressAsks`. Breaks: removing the `suppressed`
   return fails "a suppressed screen asks nothing but still assigns the arm".
   Removing the app's argument fails "the decision is told when the render
   is suppressed".
2. Both payoff links call `window.scrollTo({ top: 0 })` after switching tabs
   (the pattern `closeInterview` already uses). Break: removing it from the
   plan link fails "the payoff opens its tab at the top".
3. On phones the input is 16 px (`text-base sm:text-sm`), and the input,
   "Not sure yet", Skip, the company chips and the two payoff links are
   `min-h-[44px] sm:min-h-0`. Desktop is unchanged. Break: removing it from
   Skip fails "on a phone: a 16px input and 44px targets".

Not fixed, recorded for the read: the save-progress modal over the second
ask for guests. Read `askNumber = 2` separately (the metric already splits
by it). Do not change the save prompt for this test.

## 4. The claim (ledger "one question after the first solve: which company")

- **Metric** `company_ask_split`.
- **Baseline** (28 days 11-10 → 12-07, bots, internal accounts and walk aids
  left out):
  - 247 first solvers, ≈ 8.8 a day.
  - Second solve within 24 h of the first: **69.2% (171 / 247)**. This is
    the guardrail's control level.
  - 6.1% (15) already had a company at the first solve and would never be
    asked.
  - 79% (196) answered the intent modal within an hour of the first solve.
    This is the question the ask arm gives up.
- **Target** (unchanged) ≥ 40% of people shown the line answer it; ≥ 25%
  name a company.
- **Guardrail** ask arm's second solve in 24 h not > 3 points below control.
- **Read** about 30 per arm a week: flip + 7 days is the founder's look at
  the answer rate (directional, with n). The second-solve guardrail cannot
  see 3 points at that n, so the verdict is at flip + 28 days (≈ 120 per
  arm). With the proposed slot: look 2026-12-25, verdict 2027-01-15.

## 5. The slot

Proposed order:

- `firstRunBannerRun` on 2026-12-11 (PR #621).
- **`intakeAfterFirstSolve` on 2026-12-18.**
- `challengeFollowUps` one week later, on 2026-12-25.

Why this order: the company ask reaches everyone's first solve (≈ 60 a
week), and the follow-up reaches 362's solvers (0 solves 12-04 → 12-07).
The founder's "try it" is the go for a non-money flag.

PR #621 is still open, so `docs/agent/flag-queue.md` is left to whoever
merges it. It should then move `challengeFollowUps` to 12-25 and give row 13
the 12-18 slot with "Go: founder, 2026-12-08, 'try it'".

**The one thing to settle before 12-18:** orchestrator-decisions of
2026-11-28 says "No new test is opened on open → first run or 1 → 3 solves",
and holds the date-ask follow-up (#315) "until the tournament's first read
(~2027-01-10) frees the post-first-solve cell". The company ask is a test in
that cell, and the tournament launches 12-12. With fix 1, the ask is in
practice confined to arm A and to people not enrolled: B and D suppress
asks through their first solves. That is how the 11-27 decision kept
`companyDirectOpen` / `runnableStarter` running. But half of arm A, the
tournament's control, would carry the ask. If the ask costs momentum, it
lowers control's 1 → 3 numbers. The order above therefore needs an
orchestrator row: either supersede the 11-28 line for this flag on the
founder's go (read the tournament with A split by `company_ask` arm), or
hold the flip to ~2027-01-10.

## 6. Risk to the running tests

- `freeQuotaHoldout`, `companyDirectOpen`, `runnableStarter`,
  `mobileOneLayer`, `mobileRunBar`, `modalPlansFirst`: independent hashes,
  and the ask gates nothing. No effect on their reads beyond one inline line
  after the first solve in half of first solvers.
- `firstRunBannerRun`: upstream of the ask. Unaffected.
- `firstSessionTournament`: the cell conflict above. This is the only real
  risk.
- The intent series: the ask arm does not get the first-solve intent modal
  (79% answered it). From the flip, split `intent_captured {source:'ask'}`
  by arm.
