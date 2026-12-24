# Design System — SQL Quest

## Product Context
- **What this is:** A gamified SQL learning platform with four modes (Blitz, Practice, Daily Query, Gauntlet). The query is the hero.
- **Who it's for:** Broad consumer — complete beginners, students, and working devs/analysts brushing up or prepping for interviews.
- **Space/industry:** Online learning / dev education. Peers: Duolingo, Mimo, SoloLearn, DataCamp, HackerRank, SQLZoo, SQL Noir.
- **Project type:** Web app (React + Tailwind, static build).

## Aesthetic Direction
- **Direction:** Editorial-Arcade hybrid. Dense, crafted, taste-forward, with one unapologetic burst of arcade color for wins/XP/CTAs.
- **Decoration level:** Intentional. Subtle grain on dark surfaces, hairline 1px dividers, visible-but-quiet grid. No blobs, no gradients anywhere in the UI (flat colour only, 2026-12-16), no 3-icon feature grids, no mascots.
- **Icons, not emoji (2026-12-16).** UI chrome uses one set of thin line icons. Emoji are content at most (a user's own text), never a button, badge, heading or list marker. Fewer icons is better: an icon earns its place by naming an action.
- **Room (2026-12-16).** Comfortable, never cramped. When a surface feels tight, remove content or stack it; do not shrink type or gutters to make it fit. Two columns only where both have room at 1024px.
- **Mood:** A beautifully typeset arcade. Serious about craft, playful about progress. Linear's restraint + Pitchfork's typographic confidence + a single neon win-state that punches.
- **Differentiation:** The category splits between clean-modern-mint (Duolingo/Mimo/DataCamp, all interchangeable) and heavy-theme (SQL Noir, SQLPD). Nobody owns "crafted adult playful." That's the gap.

## Typography
- **Display/Hero:** **Fraunces** (variable serif, italic 800 for mode headers and hero). "BLITZ." in big Fraunces italic is the signature.
- **Body/UI:** **Geist Sans** (300/400/500/600). Tabular-nums on. Not Inter.
- **Query/Code (hero font):** **JetBrains Mono** (400/500/700). Berkeley Mono is the paid upgrade path if licensed.
- **Numbers (score/timer/XP):** **Geist Mono** with `font-variant-numeric: tabular-nums` — no layout shift as digits tick.
- **Loading:** Google Fonts via `<link preconnect>`:
  `https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,800;1,9..144,600;1,9..144,800&family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap`
- **Scale (rem, 16px base):**
  - xs 12 / sm 14 / base 15 / md 17 / lg 20 / xl 28 / 2xl 36 / 3xl 56 / hero clamp(56px, 10vw, 128px)
- **Floor: 12px.** Nothing in the product is set smaller than 12px (`text-xs`), labels and badges included. Body copy is 14px or more. `tests/design-rules.test.js` fails on `text-[8|9|10|11px]`.
- **Blacklist:** Inter, Roboto, Poppins, Montserrat, Arial, Helvetica. No cartoon/display fonts.

## Color
- **Approach:** Restrained. Three brand colours with fixed jobs (2026-12-16, design review): **purple** is the brand and the default colour of anything interactive or highlighted, **yellow** is action (primary CTAs, hover, scores), **green** is success. Red is for errors only. No blue, cyan or teal in UI chrome. Dark mode primary; light mode exists.
- **Dark palette (primary):**
  ```
  --bg         #0E0F13   near-black, slight cool
  --surface    #16181F   raised card
  --surface-2  #1F222B   elevated
  --border     #2A2E38
  --text       #F2F0EA   warm off-white, NOT pure white
  --text-muted #8A8E99
  --accent     #FFE34D   arcade yellow — the only accent
  --accent-ink #0E0F13   text on accent
  --brand      #C084FC   purple (Tailwind purple-400) — links, selection, progress, info
  --brand-deep #7C3AED   purple (purple-600) — badges and filled brand surfaces
  ```
- **SQL syntax (part of the brand palette, not a generic IDE theme):**
  ```
  --sql-keyword #7CC4FF   cool blue — SELECT/FROM/WHERE/JOIN/GROUP BY
  --sql-string  #B5E48C   muted green — string literals
  --sql-number  #FFB86C   warm orange — numeric literals
  --sql-comment #8A8E99   italic — comments
  ```
- **Semantic:**
  ```
  --success #4ADE80
  --error   #FF6B6B
  --warning #FFB020
  --info    #C084FC   purple, not blue (2026-12-16)
  ```
  Status reads like a traffic light: success green, warning yellow, error red. A neutral "in progress" or "you are here" state is purple.
- **Light mode:**
  ```
  --bg         #F6F4EE   warm paper
  --surface    #FFFFFF
  --surface-2  #EFEDE5
  --border     #E0DCD0
  --text       #15171C
  --text-muted #6B6E78
  --accent     #F5C518   slightly deeper yellow for contrast
  --sql-keyword #0B5FB8
  --sql-string  #3F7A2E
  ```
- **Accent rule:** Yellow appears ONLY on: primary CTAs, score/XP values, leaderboard medal ranks, streak indicators, win-state flashes, and **the hover/focus state of a link or text button** (2026-12-16, founder: "tıklanabilir her şeyde hover sarı olsun") — in the app that is `hover:text-accent` (focus-visible follows in src/input.css), or `sq-hover-accent` on a text button coloured by an inline style; filled buttons keep their own hover and red delete links stay red, and **the dataset name in a lesson title** (2026-12-17, design review B3: "Read **HR** table…", one word per title). Never on resting borders, backgrounds, icons, or decoration. Scarcity is the point: at rest the page has one yellow thing per view.
- **Hover rule (2026-12-16):** everything clickable shows it is clickable on hover and on keyboard focus: links and text buttons turn yellow; cards and filled buttons lift their border or background one step. Anything that is NOT clickable must not look clickable (no hover state, no pointer, no selected-row look on a locked step).
- **Nothing grows (2026-12-21):** hover, focus, click or selection never changes an element's size: no `scale` on hover, active or selected. State shows as colour and fill (a chip fills, a border lifts, an icon turns yellow), so nothing next to it moves. A timer's last-seconds warning may pulse; it is a warning, not an answer to the hand.

## Spacing
- **Base unit:** 4px.
- **Density:** Comfortable. Not Linear-compact, not Mimo-airy.
- **Scale:** `2xs 2 · xs 4 · sm 8 · md 12 · lg 16 · xl 24 · 2xl 32 · 3xl 48 · 4xl 72`

## Layout
- **Approach:** Hybrid. Grid-disciplined for query/practice surfaces (monospace alignment matters). Editorial/asymmetric for mode select, marketing, dashboards.
- **Max content width:** 1120px.
- **Grid:** 12-col desktop, 6-col tablet, 4-col mobile. 24px gutters.
- **Border radius:** Restrained, hierarchical. `sm 4 · md 6 · lg 10 · pill 9999`. No uniform 16px bubbles.
- **Dividers:** 1px, `--border` color. Hairlines, not heavy rules.

## Motion
- **Approach:** Intentional. Quiet everywhere, expressive only on win states.
- **Easing:** enter `ease-out` · exit `ease-in` · move `ease-in-out`
- **Duration:** micro 80ms · short 150ms · medium 250ms · long 400ms
- **Win states:** score pop, streak flame, XP gain — these get 400ms choreography with a subtle overshoot. Everything else is 150ms or less.
- **Reduced motion:** honor `prefers-reduced-motion` — collapse all win-state choreography to opacity fades.

## Deliberate Risks (do not water these down without re-review)
1. **Fraunces italic serif for display.** Category uses sans. Commit to no mascot — it would fight the serif.
2. **Three colours with fixed jobs (purple brand, yellow action, green success).** Duolingo uses a rainbow, and so had we, by accident ("unicorn kusmuş gibi", design review 2026-12-16). Scarcity is still the point; every yellow means "do this".
3. **SQL syntax colors are brand colors.** The blue/green/orange in the query editor is a product signature, not a reusable generic IDE theme.

## Decisions Log
| Date       | Decision                                | Rationale |
|------------|-----------------------------------------|-----------|
| 2026-04-08 | Initial design system created           | /design-consultation — research-backed proposal (gap between Duolingo-clone and niche-theme category). Broad-consumer audience. User approved preview page directly. |
| 2026-12-16 | Purple · yellow · green; no blue, no gradients; 12px floor; icons not emoji; yellow hover | Design review recorded 2026-12-16 (`docs/plans/design-review-2026-12-16.md`), founder's go. Pass A applied the mechanical rules across the app (blue/cyan/sky/indigo → purple, teal → green, gradients → flat, <12px → 12px). SQL syntax colours unchanged: they are the brand palette for code, not UI chrome. Emoji → line icons is pass A2. |
| 2026-12-16 | Orange and amber get their jobs (pass A1b) | Read line by line: streak, XP/score numbers and warnings (stuck, started, hint used, query error, trial ending) → yellow; a wrong answer and a mismatched result → red (the review: "eşleşmiyorsa kırmızıya dönsün"); filters, selection, headings, card frames, buttons → purple. Kept as scales: password strength (red→green) and the interview difficulty ladder (medium-hard). `tests/design-rules.test.js` fails on any other orange/amber. |
| 2026-12-16 | Icons, not emoji (pass A2) | Lucide line icons through `<Icon name="…" />` (src/components/Icon.js), drawn by the lucide shim in src/app.html — which until this pass looked icons up by kebab name and drew an empty span for every icon in the app (lucide 1.x keys them PascalCase). Emoji as a whole JSX label became an icon; a status emoji opening a label (streak, lock, done, wrong, warning, hint, trophy, Pro, time) became an icon; every other emoji in JSX text, strings and i18n was removed. Left: an emoji that is the whole value of a string (data icons, level badges) — pass A2b. `tests/design-icons.test.js`. |
| 2026-12-18 | Emoji held as values draw as icons (pass A2b) | Levels, badges, achievements, archetypes, sectors, goals, milestone icons and nav labels still carry an emoji as a value. `<Glyph value>` (src/components/Icon.js) draws each emoji through `EMOJI_ICON` (one Lucide icon per emoji, colour dots keep their colour) and never prints the emoji; an emoji with no mapping draws nothing. `stripEmoji()` serves attributes and `<option>`. Emoji inside data sentences (lesson headings, hints) were removed. Not interface, left: the share-card canvas and the social share messages. `tests/design-glyph-a2b.test.js`. |
| 2026-12-21 | Icons centre on their text; chips hold nothing invisible (pass A6) | The lucide shim wraps every icon in an inline-flex span with `vertical-align: -0.125em`, so an icon inside running text centres on the words (it sat 2–3 px high); flex and grid rows ignore it. A chip never holds a dot the colour of its own selected background, and icon and word in a chip are spaced by a flex gap, not a trailing space. Boxes in one row share a height and start their titles on the same line. `tests/design-align-a6.test.js`. |
| 2026-12-21 | Nothing grows on hover or click | The designer: "tıklanınca büyümesin, sadece içi dolsun". Seven `hover:scale` sites removed (challenge cards, mistake chips, speed-run buttons and cards, the feedback button); the feedback button turns yellow instead. `tests/design-no-grow.test.js`. |
| 2026-12-21 | Share buttons carry the platform's real mark | X, Reddit and WhatsApp marks from simple-icons (CC0) in each platform's brand colour (X black, not the old Twitter blue); LinkedIn in words, because its mark is not in simple-icons (removed at LinkedIn's request). Never an emoji, an arrow or a stand-in icon for a platform. Paths in `src/data/brand-marks.js`, drawn by `src/components/BrandIcon.js`. `tests/brand-icons.test.js`. |
| 2026-12-23 | The challenge screen is four numbered steps, question left, editor right from 1024 px | The designer: "1-2-3-4, scroll gerekmesin". Submit was 319 px below a 1440x900 screen. Numbers are labels (purple, never the accent); sub-heads inside a card are 14 px italic grey; sections inside a card are split by a hairline, not by a box in a box. |
| 2026-12-23 | The Interview tab and a mock are balanced blocks: two mocks a row, two blocks a column | The designer: "soru alanı çok daraltılmış, 2-2-2-2 gibi dengeli bloklar". The left half of a mock held four boxes, two of them scrolling, and the right half was empty. Two tables a person compares (result, expected output) share one table style and sit together. Numbers that would all be zero are not shown. |
