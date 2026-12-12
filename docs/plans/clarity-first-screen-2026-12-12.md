# Clarity: one next step on the first screen, and a progress line (2026-12-12)

**Status:** plan. Nothing built. Asked for by the founder in chat,
2026-12-12 ("Netlik değişikliğini planla, sade ana ekran ve ilerleme
çizgisi").

**What it answers:** four `FB-` lines from three different people, all
returning users:

- `FB-2026-12-04-1` (`day2` row 27, Practice tab, 7 solves, back after four
  weeks): too many sections, unclear where to start.
- `FB-2026-12-06-2` (`day2` row 31, Learning Path tab, job-ready guest):
  too many headers at the top, a cluttered Browse page, a dark background.
- `FB-2026-12-08-1` (a reply to the founder, 11 solves): after about six
  challenges, nothing shows which topics are still ahead.
- `FB-2026-12-08-2` (the same reply): a line like "halfway through the Easy
  ones, then Medium".

n is three people. That is enough to say what to build and not enough to
promise it works, so this ships as an A/B with the rule written below
before any data.

**What it does not do:**
- It does not change the palette or the dark background. That is a
  `DESIGN.md` decision, outside this change.
- It does not remove a feature. Everything that is on the screen today
  stays one tap away.
- It does not lock anything by difficulty. Nothing is locked by difficulty
  today, and the progress line must not suggest a gate that does not exist.

---

## 1. What a returning user sees today (measured on main `82c6e55`)

**They land on Learning Path (`activeTab = 'guide'`, `src/app.jsx:8213`).**
There is no last-tab memory, so login and a resumed guest both land there.

**Learning Path, above the fold, with no goal**, in render order. Each of
the ten blocks can render:

1. the First 90 Days card (hired people only);
2. the interview prep card (off: `interviewFirst: false`);
3. "Got the offer?";
4. **"Your plan"** (`practice-plan`);
5. the **Debug door** (`coach-debug-door`, after the first solve);
6. **"Your SQL Learning Path"** (`renderSqlRoadmap`): a progress % bar,
   "Next: stage · x/y", the "Start next step" button and the stage cards;
7. the Foundations roadmap lesson;
8. **"Pick a goal to get started"**;
9. **Quick Drill** (weakest skill under 65);
10. **Focus Tracks**.

With no goal there is no next-step card. Four blocks (4, 5, 6, 8) each
offer a different first action, and the roadmap's button is the closest
thing to "the" next step. With a goal, the goal's next-step card comes
after blocks 1–7 and 9–10.

**Practice, above the first challenge card:**

1. the "Welcome back" recap;
2. the company banner, if filtered;
3. the title with solved/total and a bar;
4. the free-quota counter;
5. the **Learning Path stage picker** (one card per stage);
6. search;
7. difficulty chips;
8. status chips;
9. the Debug chip;
10. "More filters";
11. the active-filter bar;
12. "Showing X of Y";
13. the recommended-filter note.

**Header stack (every tab):** the header (logo, level/XP, streak,
lives/coin, notifications, Pro, identity), then whichever is live:

- the billing line;
- the trial-ending line;
- the resume banner (15 s);
- the email banner;
- the primary tabs;
- the guest banner;
- on Practice, "Want guided lessons? Learning Path keeps your place."

**Progress UI that exists:** path %, stage x/y, the goal's "Step n of m",
the Skillmap radar and the solved/total bar. **None of it says what the
next few topics are, or how far along one skill's Easy → Medium a person
is.** There is no "6 of 14 Easy on Joins".

**No test touches these screens for a returning user.**
- The tournament enrols new browsers only (`hasPriorAppUse`).
- `firstScreenChallenge` runs on the first-run start screen.
- `companyDirectOpen` needs 0 solves.
- `runnableStarter` and `mobileRunBar` run inside the editor.

So the cell "returning user × first screen" is empty on both devices
(fragile area 9).

---

## 2. The change

Two parts behind one flag, `clarityFirstScreen`, in one A/B. They answer
the same complaint ("where do I start, how far am I"), so they are tested
as one change. Splitting them would halve n, which we do not have.

### 2a. One next step, the rest folded

**On Learning Path**, for a person in scope (§3), the first block under the
header is one card, `clarity-next-step`:

> **Next: {challenge title}** · {difficulty} · {canonical skill}
> {one line on why: "next on your Learning Path" / "next step in {goal}" / "continue where you stopped"}
> [ Start ] — the accent button, the only one on the card
> {the progress line, §2b}

Blocks 4–10 above move under one closed **"Your plan, path and tools"**
disclosure, in today's order and with today's markup. Exceptions:

- the goal's next-step card stays open when a goal is active, because it
  *is* the next step: `clarity-next-step` then wraps it rather than
  duplicating it;
- the First 90 Days card stays above everything for hired people (that
  status opens its own screen).

**One resolver decides the step: `resolveNextStep()`**
(`src/utils/next-step.js`, pure), in this order:

1. an active goal's `computeNextStep(...).step`, when it is a challenge,
   lesson or drill;
2. the resume target, if the last activity was an unsolved challenge opened
   in the last 7 days;
3. the Learning Path's next unsolved step (`getSqlRoadmapState`, which
   moves into the helper as a pure input);
4. `pickNextChallenge` over unsolved, not locked;
5. none of the above → today's Daily.

**Rules the resolver carries (each one test-bound):**

- **Curriculum order only.** It goes through `pickNextChallengeWith`, never
  a `.find()` over `challenges` (fragile area 4; the source guard in
  `tests/challenge-order.test.js` covers the new file).
- **Never a locked step for a free person.** At the quota wall
  (`freeQuotaOn()` and 10 used) the card offers today's Daily and the
  Coach, the same free paths as `quotaFreePaths`. It never shows a Pro
  challenge with a lock as "Next". A Hard step for a free person resolves
  to its free preview or to the next non-Hard step.
- **The authored company-set gate holds.** In a company view the step
  respects `companyGateFreeIds()`.
- **It writes nothing.** It is a read over state the app already has.

**On Practice**, the same card sits above the title. The stage picker (5)
and the Debug chip (9) fold into "More filters". The rest stays as it is:
search, difficulty and the list are what people come to Practice for.
"Want guided lessons? …" is dropped in the arm, because the card already
points there.

**Header stack, in the arm only:** the resume banner is dropped, because
the card already carries "continue where you stopped". The other banners
stay: billing, trial and email are money or account lines, and touching
them is not this change's call.

### 2b. The progress line

One line inside the card, about the skill the next step trains:

> **Joins:** 6 of 14 Easy solved · Medium next
> Ahead on your path: Subqueries & CTEs → Window Functions

`skillProgress(bank, solved, skill)` (pure, same file) counts the bank's
challenges per difficulty with `challengeMatchesSkill` (canonical names
only) and returns the lowest difficulty that still has unsolved ones,
plus whether the next one up has any.

The line must stay honest:

- **The counts are the bank's real ones.** "Medium next" appears only when
  the person has solved at least half the Easy ones for that skill or has
  none left. Otherwise it reads "Easy: 6 of 14 solved".
- **No gate is implied.** No "unlock", no "to reach". The words are
  "solved" and "next".
- **The free tier is respected.** For a free person, Hard counts are
  labelled "Pro" after the free previews (`hardPreviewCounts`), never
  "0 of 32 Hard".
- **"Ahead on your path"** names the next two canonical skills in Learning
  Path stage order. It is not "your weakest skills": that is the radar's
  job, and the person asked "what is ahead".
- The line shows from the **5th solve** (FB-2026-12-08-1 says "after about
  six"; at 1–4 solves the counts read as nothing yet). Below 5 the card
  shows the step alone.

**After a solve**, in the arm, the existing "What's next" strip adds the
same line under its first suggestion. It adds no new block; it is the
strip that already renders.

---

## 3. Who is in scope, and the experiment

**In scope:** a person with ≥ 1 solved challenge (`practiceSolveCount`),
opening the app on a later UTC day than their first open. Out of scope:

- first-run users;
- people enrolled in tournament arms B/D (their `pathUi` already reshapes
  these screens);
- hired people;
- anyone inside an open challenge (`currentChallenge`).

**Arms:** `clarity` vs `control`, 50/50. The hash is FNV over
`${aid}:clarity_first_screen_v1`, put through the murmur3 finalizer
(`companyAskArm`'s pattern; the CLAUDE.md hash trap). The arm is assigned
at the first in-scope open, stored in `sqlquest_clarity_v1` and mirrored to
`userData.clarity`, and a stored arm always wins. `clArm` rides every
`pro_events` row from then, like `fqArm` and `tArm`.

**Independence:** a test checks that `clArm` is independent of `fqArm`,
`companyAskArm` and the CTA arm on 10,000 synthetic aids. Every read is
2×2 with `fqArm`: the holdout is live until its 2027-01-02 read, and A05
in the 90-day plan allows only independently randomised changes before
then. This change is one.

**Events (all new, all carrying `clArm`):**

- `clarity_assigned {arm, solves, tab}`, once per person;
- `clarity_next_shown {source: goal|resume|path|curriculum|daily, skill, difficulty}`,
  once per person per day;
- `clarity_next_started {source}`;
- `clarity_fold_opened {surface: guide|quests}`, i.e. how often the folded
  part is still wanted.

**Metrics to add to `docs/agent/metrics.md` before the build PR** (no
metric, no claim):

- **`return_first_run`** (primary). Of in-scope people's return days, the
  share where the person runs a challenge within 30 minutes of the first
  `app_opened` that day. This measures "knew where to start", the exact
  complaint. Unit: people. Each person's first in-scope return day counts
  once.
- **`return_next_7d`** (secondary). Of in-scope people, the share with
  another app day within 7 days after their first in-scope day. This is
  the `second_session_7d` question asked one session later.
- **Guardrails:**
  - `practice_next_day` not lower;
  - `modal_click_rate` and checkout clicks per in-scope person not lower
    (the fold must not hide the paths to Pro);
  - `clarity_fold_opened` (if more than half of the arm opens the fold
    every day, the fold hid something people need).

---

## 4. The claim (written before the data)

- **Baseline:** not read. Cloud sessions have no production data. The
  laptop reads `return_first_run` and `return_next_7d` for in-scope people
  over 2026-11-14 → 12-12 and writes them into the ledger claim before the
  flip.
- **Volume, from the 2026-11-25 second-session read:** about 110 return
  app-days a week in November. Expect roughly 60–80 in-scope people a week,
  about 30–40 per arm.
- **Target:**
  - `return_first_run` at least +10 points over control;
  - `return_next_7d` not below control;
  - no guardrail breached.
- **Read dates:**
  - **Harm read at 14 days.** Stop if `return_first_run` trails control by
    10 points or more with at least 40 people per arm.
  - **Verdict read at 6 weeks.** About 180–240 per arm. At these volumes a
    +10-point lift on a ~40% base is near the edge of what 6 weeks can see;
    say so in the read rather than extend the window after the fact.
- **Falsification:**
  - **No harm and no lift** at 6 weeks: keep control, because folding
    costs discoverability for nothing.
  - **Lift on `return_first_run` with `return_next_7d` below control:**
    the card moves people now and loses them later. Not a HIT; revisit the
    fold.
- **Confounds:**
  - the free-quota holdout (read 2×2);
  - the tournament launch (which enrols new browsers only; in-scope
    requires a later day, so its arms are out of scope, but its control
    people become in scope from their second day: split by `tArm`);
  - the holiday weeks 12-22 → 01-04 (compare the arms with each other,
    never with November).

---

## 5. The work, in PRs

1. **Pure half.** `src/utils/next-step.js`: `resolveNextStep`,
   `skillProgress`, `aheadOnPath`, `clarityArm`, `clarityInScope`. Tests in
   `tests/next-step.test.js`, each proven by a deliberate break:
   - curriculum order, with the source guard extended to the new file;
   - never a locked step at the wall;
   - the authored company gate;
   - "Medium next" only past half the Easy ones;
   - Hard labelled "Pro" for a free person;
   - arm independence;
   - the stored arm wins.

   No app change.
2. **Metrics and claim.** The two metrics plus the events in
   `docs/agent/metrics.md`; the ledger claim "clarity: one next step and a
   progress line" with the §4 text. The laptop fills the baseline.
3. **App wiring, dark.** Behind `clarityFirstScreen: false`:
   - the card on Learning Path and Practice;
   - the fold (a `<details>` around today's blocks, unchanged inside);
   - the Practice fold;
   - the resume banner dropped in the arm;
   - the strip's extra line;
   - `clArm` stamping.

   Rules:
   - **Every hook sits above `if (showAuth)` / `if (!dbReady) return`**
     (fragile area 1).
   - **Control is today's product, byte for byte.** A source guard compares
     the control render path with main.
   - **Checks:** 375 px phone and 1470 px laptop. The header stack is
     counted on both, for FB-2026-12-06-2. `npm run build` leaves a clean
     tree, test, lint and smoke all pass.
   - **Preview:** `/app?ff_features_clarityFirstScreen=true`.
4. **Flip.** A flag-queue row and a one-line PR. It is not money: no price,
   no Stripe, no money flag, no guard removed. So A0 decides it on A1's
   MERGE.
5. **After the flip.** E1 drafts the founder's notes to the three people
   who asked ("you asked, it's live"): one each, by hand, no shared
   paragraphs, founder sign-off.

**Order and dates (proposed):** PR 1 and PR 2 this week; PR 3 by 12-19; the
flip once the laptop has written the baseline. Holidays fall inside the
window either way, and the 2×2 read handles that, not a delay.

---

## 6. Open questions (the orchestrator decides; none go to the founder)

- **Folded or removed?** The plan folds. Removing blocks would be a
  stronger test of "less", but it takes features away from people who use
  them, and three voices do not justify that. The reverse rule: if
  `clarity_fold_opened` stays under 10% of the arm's days at 6 weeks, the
  next change removes the least-opened block outright.
- **Should the card also replace the goal picker for people with no goal?**
  Not in this change: the picker stays in the fold. People with no goal are
  most of the in-scope population, and the card already gives them a step.
- **Phone layout.** The card must fit above the fold at 375 × 667 with the
  header. If it does not with today's header, the arm drops the lives/coin
  cluster on phones (the `interviewFirst` call site already exists). Record
  that as part of the arm, not as a separate test.
