// Internationalization registry — added May 2026 after Elena's "filtreler
// kafa karıştırıcı, bazı kelimeler Türkçe bazı İngilizce" feedback.
//
// Single source of truth for every translatable string in the app.
// Designed to scale: adding a new language is a single new top-level
// entry plus a new SUPPORTED_LANGS row. Strings are organized by
// namespace ('common', 'nav', 'practice', etc.) so a future split into
// per-section JSON files is mechanical.
//
// USAGE:
//   import { t, setLang, useLanguage } from './utils/i18n.js';
//   t('practice', 'search')            // → "Search by name, id..." (en) / "İsim..." (tr)
//   t('common', 'showing', { n: 12, total: 198 })  // → "Showing 12 of 198"
//   setLang('tr')                       // → switches and notifies subscribers
//
// FALLBACK CHAIN:
//   1. requested language + namespace + key
//   2. English (canonical) namespace + key
//   3. the key itself (so missing translations are still readable)
//
// To add a new language (e.g. Spanish):
//   1. Add `es: { common: {...}, ... }` block to TRANSLATIONS below.
//   2. Add `{ code: 'es', label: 'Español', flag: '🇪🇸' }` to SUPPORTED_LANGS.
//   3. That's it — switcher picks it up automatically.

// ─── Supported languages ───────────────────────────────────────────────
//
// `wip: true` flags a language as work-in-progress: it shows in the
// language menu but with a "(beta)" tag and English fallbacks fill any
// missing strings. Use this when a translation is partially complete.
export const SUPPORTED_LANGS = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'tr', label: 'Türkçe',  flag: '🇹🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸', wip: true },
];

const FALLBACK_LANG = 'en';

// ─── Translation registry ──────────────────────────────────────────────
const TRANSLATIONS = {
  en: {
    // App-wide common labels
    common: {
      all: 'All', save: 'Save', cancel: 'Cancel', close: 'Close',
      ok: 'OK', back: 'Back', next: 'Next', previous: 'Previous',
      submit: 'Submit', clear: 'Clear', loading: 'Loading…',
      yes: 'Yes', no: 'No',
      showing: 'Showing {n} of {total} {label}',
      challenges: 'challenges', search: 'Search',
      free: 'Free', pro: 'Pro',
      language: 'Language',
      wipBadge: 'working on it',
    },

    // Top navigation tabs + the row of utility buttons (Daily/WarmUp/etc.)
    nav: {
      coach: 'Coach', practice: 'Practice', interview: 'Interview',
      interviewSub: 'Timed mock interviews, by company',
      board: 'Board', profile: 'Profile',
      daily: 'Daily', dailyDone: 'Done',
      warmup: 'Warm Up', weekly: 'Weekly',
      thirtyDay: '30-Day', dayN: 'Day {n}',
      goals: 'Goals',
      practiceLabel: 'Practice', coachLabel: 'Coach',
    },

    // Welcome-back card on the practice/home dashboard
    welcome: {
      title: 'Welcome back',
      titleShort: 'Welcome back!',
      lastSessionDaysAgo: 'Last session — {n} days ago',
      lastSessionToday: 'Last session — today',
      lastSessionYesterday: 'Last session — yesterday',
      attempted: 'ATTEMPTED', solved: 'SOLVED', topFocus: 'TOP FOCUS',
      level: 'Level {n}',
      resumeLabel: 'Resume where you left off:',
      pickUpHint: 'Pick up where you left off.',
      jumpBackIn: 'Jump back in',
      continueColon: 'Continue:',
      continuePrefix: 'Continue: {title}',
    },

    // SQL Challenges section header + meta
    challenges: {
      title: 'SQL Challenges',
      subtitle: 'LeetCode-style problems to test your skills',
      solvedCount: 'Solved: {n}/{total}',
      // Sub-tabs inside the Practice tab
      tabChallenges: 'Challenges',
      tabDrills: 'Drills',
      tabReadSQL: 'Read SQL',
    },

    // Practice tab — covered fully (was tPractice)
    practice: {
      view: 'View', allChallenges: 'All Challenges', learningPath: 'Learning Path',
      // The Debug question type (debugQuestions, 2026-11-23)
      debugBadge: 'Debug',
      debugFraming: 'An AI assistant wrote this for the task below. It returns the wrong answer.',
      debugSpotPrompt: 'Optional: tap the line number where you think the bug is.',
      debugSpotRight: 'Line {line}: yes, the bug is there. Now fix it.',
      debugSpotWrong: 'Line {line}: the bug is somewhere else. Run the query and compare its output with the expected output.',
      debugReset: "Reset to the AI's query",
      debugBugWas: 'The bug:',
      debugTrapLink: 'Read this trap in detail',
      debugFilter: 'Debug',
      debugStatsTitle: 'Debug practice',
      debugStatsSpots: 'Bugs spotted: {correct} of {n}',
      debugStatsFixes: 'Fixes solved: {solved} of {n}',
      difficulty: 'Difficulty', status: 'Status', type: 'Type',
      easy: 'Easy', medium: 'Medium', hard: 'Hard',
      unsolved: 'Unsolved', started: 'Started', solved: 'Solved',
      moreFilters: 'More filters', moreFiltersHide: 'Hide filters',
      company: 'Company', companyAll: 'All companies', sector: 'Sector', skill: 'Skill',
      activeFilters: 'Active filters', clearAll: 'Clear all',
      noResults: 'No challenges match these filters',
      noResultsHint: 'Try clearing one of the active filters above.',
      search: 'Search by name, id, skill, or company',
      searchClear: 'Clear search',
      noSearchResults: 'No challenges match',
      noSearchHint: 'Try a shorter query, an id like 27, or a skill like "join distinct".',
      backToChallenges: 'Back to Challenges',
      tutorOff: 'Tutor: Off', tutorSmart: 'Tutor: Smart', tutorCoach: 'Tutor: Coach',
      tutorOffMsg: "Live Tutor turned off — you're flying solo.",
      tutorSmartMsg: "Smart mode: I'll only nudge after a wrong submit.",
      tutorCoachMsg: "Coach mode: I'll watch you type and warn on common traps.",
      // Active challenge view chrome — surfaced after Tuncay's #3 wedge
      // (Türkçe seçtim, soruları İngilizce gördüm) on the labels too,
      // not just the challenge content.
      exitDrill: 'Exit Drill',
      prevButton: 'Previous',
      nextQuestion: 'Next Question',
      finishDrill: 'Finish Drill',
      drillNext: 'Next ({n}/{total})',
      positionOf: 'of',
      solvedBadge: 'Solved',
      stepRead: 'Read the Question',
      stepWrite: 'Write Your Query',
      stepCheck: 'Check the Result',
      stepCheckHint: 'Run shows your rows. Submit grades them.',
      stepNext: 'Next Question',
      realIdTip: 'The ID is what the search box matches — type it to jump straight here.',
      recommendedFilterOn: 'Showing your recommended stage only.',
      recommendedFilterShowAll: 'Show all {n} challenges',
      // Asked after the 3rd wrong answer on one challenge. The single question
      // that separates a badly written challenge from an honestly hard one —
      // no other signal we collect can tell those apart.
      stuckTitle: 'Third try on this one.',
      stuckQ: 'Is the question unclear, or is it just hard?',
      stuckUnclear: 'The question is unclear',
      stuckHard: "It's just hard",
      stuckBug: 'Something looks broken',
      stuckThanks: 'Noted — thank you. This goes straight to the person who wrote it.',
      stuckAddSentence: 'Add a sentence',
      errorTitle: 'Query didn\'t run',
      errorDesc: 'This is a database error, not a wrong answer — your streak is safe. Fix the query and run it again.',
      dialectChip: 'Graded on SQLite',
      dialectTip: 'Your query runs on SQLite in the browser. MySQL\'s GROUP_CONCAT(... SEPARATOR ...) and Postgres\' STRING_AGG or :: casts won\'t parse here — same idea, different spelling.',
      tablesUsed: 'Tables Used',
      skillsPracticedShow: 'Show skills practiced ({n})',
      skillsPracticedShown: 'Skills practiced:',
      reveal: 'Reveal',
      hideShort: 'Hide',
      example: 'Example',
      exampleInput: 'Input:',
      exampleOutput: 'Output:',
      showStructure: 'Show Structure',
      hideStructure: 'Hide Structure',
      showHint: 'Show Hint',
      hideHint: 'Hide Hint',
      sampleData: 'Sample Data',
      firstNRows: '(first 3 rows)',
      // Editor + result chrome
      run: 'Run',
      submit: 'Submit',
      helpShort: 'Help',
      hideAlt: 'Hide',
      editorPlaceholder: 'Write your SQL solution here...',
      // The line above Run in the `mobileRunBar` bar arm (src/utils/mobile-run-bar.js).
      runBarFirstHint: 'Tap Run to see the table',
      runnableStarterLine: 'Press Run to see the data first.',
      expectedOutput: 'Expected Output ({n} rows)',
      expectedOutputOne: 'Expected Output (1 row)',
      // Header / guest banner
      logIn: 'Log in',
      logInTooltip: 'Already have an account? Log in and the progress here comes with you.',
      playingAsGuest: 'Playing as Guest',
      progressNotSaved: 'Saved in this browser only. Create a free account to keep it on any device.',
      saveProgressBtn: 'Save Progress',
      // Skill radar / panel chrome
      allSkills: 'All Skills (weakest → strongest)',
      newScoreTag: 'New',
      fix5: 'Fix 5 →',
      fix5Tooltip: 'Fix {topic} — 5 focused challenges',
      studyWithTutor: 'Study with AI tutor',
      last30Days: 'Your last 30 days',
      last30Empty: 'Solve a few challenges and come back — the 30-day trajectory of your practice per skill will show up here as sparklines.',
      cumulativePerSkill: 'Cumulative solves per skill',
      sparklineHelp: "Each sparkline shows your cumulative solves over the last 30 days. A steepening curve means you're ramping up on that skill.",
      improvementTips: 'Improvement Tips',
      drillInCoach: 'Drill in Coach →',
      allSkillsAbove50: 'All skills above 50%! Keep practicing to master them.',
      // Mock interview free-trial banner
      freeTrialAvailable: 'Free Trial Available',
      freeTrialSub: 'Try our SQL Fundamentals interview for free! Upgrade to Pro for every interview.',
      // Score explainer panel
      whatNumbersMean: 'What these numbers mean',
      scoringIntro: 'Each skill is scored 0–100 based on five signals:',
      signalSuccessRate: 'Success rate',
      signalSuccessRateDesc: 'ratio of your passing submissions to total attempts',
      signalDifficulty: 'Difficulty',
      signalDifficultyDesc: 'harder challenges count more',
      signalCoverage: 'Coverage',
      signalCoverageDesc: "% of challenges for this skill you've solved",
      signalSpeed: 'Speed',
      signalSpeedDesc: 'how quickly you solve',
      signalHintPenalty: 'Hint penalty',
      signalHintPenaltyDesc: 'small deduction per hint used (capped at 20)',
      tierUnpracticed: "Haven't practiced yet",
      tierBuilding: 'Building competence',
      tierReady: 'Interview-ready',
      basedOnSolves: 'Based on {n} solves across {sessions} practice sessions.',
      decayNote: 'Scores decay over time if you stop practicing (spaced-repetition aware).',
      cumulativeSolveCount: '{n} solves',
      cumulativeSolveCountOne: '1 solve',
      // Practice tab challenge cards
      xpEarned: '+{n} XP earned',
      xpToEarn: '+{n} XP',
      startedTag: 'Started',
      proLockedBadge: 'Pro',
      skillDrillHeader: 'Skill Drill',
      questionLabel: 'Question',
      // Submit feedback
      acceptedTitle: 'Accepted!',
      acceptedDescXP: 'Your solution is correct. +{n} XP',
      showStructurePenalty: '(used Show Structure, -15%)',
      wrongTitle: 'Wrong Answer',
      wrongDesc: "Your output doesn't match the expected result. Try again!",
      // What's next + tour prompt
      whatsNext: "What's Next?",
      nextSameDiff: 'Next {difficulty} →',
      tryHarderDiff: 'Try {difficulty} ⬆',
      appTourPrompt: 'Nice! Want a quick tour of the rest of SQL Quest?',
      appTourPromptSub: '60 seconds — Coach, Interview, Board, Profile.',
      takeTourBtn: 'Take tour',
      // Boot / loading screen
      bootSettingUp: 'Setting up SQL Quest',
      bootLoadingEngine: 'Loading SQL engine',
      bootPreparingDatasets: 'Preparing datasets',
      lazyDatasetLoading: 'Loading this dataset…',
      lazyDatasetFailed: 'This dataset did not load.',
      lazyDatasetRetry: 'Try again',
      lazyDatasetDismiss: 'Dismiss',
      bootReadyToGo: 'Ready to go',
      // Generic result panel
      resultErrorLabel: 'Error',
      resultNoResults: 'No results',
      // Misc daily / achievement
      allDoneToday: 'All Done for Today!',
      newRankAchieved: 'New rank achieved!',
      achievementBadge: 'Achievement!',
      // Auth modal sub-line
      practiceWithRealData: 'Personalized SQL interview practice. Your Skillmap finds the gap, the coach picks what to solve next.',
      statInterviewQuestions: 'Interview questions',
      statCompanySets: 'Company sets',
      statCoachValue: 'AI',
      statCoachLabel: 'Coach on every query',
      // Profile / overall stats
      overallStats: 'Overall Stats',
      totalXp: 'Total XP',
      challengesSolvedLabel: 'Challenges Solved',
      queriesRun: 'Queries Run',
      dayStreak: 'Day Streak',
      aiTutorProgress: 'AI Tutor Progress',
      lessonsCompleted: 'Lessons Completed',
      // Live interview chrome
      retryMode: '(Retry Mode)',
      practiceModeTag: 'Practice Mode',
      noTimeLimit: 'No Time Limit',
      questionGuide: 'This question {used} · guide {guide}',
      questionGuideNote: 'A guide, not a limit. Only the total clock ends the mock.',
      totalTimeLabel: 'Total',
      quitInterview: '✕ Quit',
      quitConfirm: 'Are you sure you want to quit? Your progress will be saved.',
      questionPrefix: 'Question {n}: {title}',
      pointsLabelShort: 'pts',
      availableTables: 'Available Tables & Columns',
      expectedOutputPreview: 'Expected Output Preview',
      conceptsLabel: 'Concepts',
      yourSqlQuery: 'Your SQL Query:',
      sqlPlaceholder: 'Write your SQL query here...',
      chooseOneAnswer: 'Choose one answer:',
      sqlScratchpad: 'SQL scratchpad',
      correctAnswerLabel: 'Correct answer',
      hintCounter: 'Hint ({used}/{total})',
      hintPenalty: '(-15% pts)',
      hintConfirmQ: 'Use a hint? It costs {n} points on this question.',
      companySetMatched: 'These are SQL Quest challenges matched to the topics candidates report for {company} — not questions {company} has asked.',
      companySetSourced: 'A {company} set written for their reported screen, on data shaped like theirs — still SQL Quest\'s own questions, not {company}\'s.',
      // No dated public source for this company: the set is topic practice, and the page and the app both say so (2026-09-29).
      companySetGeneral: 'These are SQL Quest challenges tagged by topic from the {bank} bank, not modelled on {company}\'s interview — we have no dated public source for it, so this is general practice on the kind of data {company} works with.',
      hintConfirmQOne: 'Use a hint? It costs 1 point on this question.',
      hintConfirmYes: 'Use hint',
      hintConfirmNo: 'Not now',
      // Analytics modal
      analyticsTitle: 'Interview Performance Analytics',
      noAnalyticsTitle: 'No interview data yet',
      noAnalyticsSub: 'Complete some interviews to see your performance analytics!',
      closeBtn: 'Close',
    },

    // Coach tab landing
    coach: {
      title: 'Coach', subtitle: 'Adaptive learning path',
      pickGoal: 'Pick a goal', startNow: 'Start now',
      yourNextStep: 'Your next step', allCaughtUp: "You're all caught up — pick a new goal.",
      // Quick Drill card (auto-targets weakest skill)
      quickDrill: 'QUICK DRILL', yourWeakestSkill: 'YOUR WEAKEST SKILL',
      drillIt: 'Drill it →',
      drillSubtitle: 'One focused challenge. Solves here count {mult}× on the radar.',
      // Focus Tracks card
      focusTracks: 'Focus Tracks',
      focusTracksHelp: 'Curated challenge paths for mastering a specific skill. Solve in order for the smoothest ramp from fundamentals to interview-level.',
      solvedFraction: '{n} / {total} solved',
      // Your goal card
      yourGoal: 'Your goal',
      takePlacement: 'Take placement', retakePlacement: 'Retake placement',
      changeGoal: 'Change goal',
      changeGoalConfirm: 'Change goal? Your radar stays, but this goal\'s step progress resets.',
      pctComplete: '{n}% complete',
      // Coach page, 2026-09-12 (P0-4): step counter, named step, radar panel.
      stepOf: 'Step {n} of {m}',
      upNext: 'Up next',
      xpChip: '+{n} XP',
      skillRadar: 'Skillmap',
      radarOverall: 'Overall {n} / 100',
      weakestThree: 'Weakest three',
      radarEmpty: 'Your first solves draw this.',
      skillmapEmptyTitle: 'Your Skillmap Starts Here',
      skillmapEmptyBody: 'Nine SQL skills, scored from 0 to 100. Every challenge you solve scores the skills it uses, so the weakest ones show you what to practise next.',
      skillmapLegendStrong: '70 and up: strong',
      skillmapLegendMid: '40 to 69: getting there',
      skillmapLegendWeak: 'Under 40: practise this next',
      skillmapLegendNew: 'Grey: not started yet',
      skillmapStart: 'Solve your first challenge',
      skillmapWeakest: 'Next: improve {skill}',
      retrievalDue: 'Due today · spaced retrieval',
      retrievalDueSub: 'Weak skills come back at 3, 7 and 14 days. One challenge each, at the level you have shown.',
      retrievalSince: '{n} days since you practised this',
      retrievalStart: 'Retrieve',
      // The Coach's Debug door (coachDebugDoor, 2026-11-25).
      debugDoorEyebrow: 'Debug practice',
      debugDoorTitle: 'Fix a query an AI wrote',
      debugDoorWhy: 'Some interviews now include fixing a query someone else wrote, and at work that query is often an AI’s. Each one here returns the wrong answer: find the bug and fix it.',
      debugDoorCTA: 'Fix it',
      debugDoorSeeAll: 'See all {n}',
      debugDoorLocked: 'opens with Pro',
      perDay: '{n} a day',
      streakDays: '{n}-day streak',
      solvesCount: '{n} solved',
      forYou: 'For you:',
    },

    // Auth screens
    auth: {
      login: 'Log in', signup: 'Sign up', logout: 'Log out',
      username: 'Username', password: 'Password',
      forgotPassword: 'Forgot password?',
      orContinueAs: 'Or continue as guest',
      welcome: 'Welcome to SQL Quest',
    },

    // Settings
    settings: {
      title: 'Settings', preferences: 'Preferences',
      languageHelp: 'Choose your preferred language. App restarts automatically.',
    },

    // In-app feedback — the only inbound channel that doesn't depend on email.
    feedback: {
      openAria: 'Send feedback or ask a question',
      title: 'Tell us anything',
      subtitle: 'Bug, confusing challenge, missing feature, or just stuck — it reaches a person.',
      placeholder: "What's on your mind?",
      // Topic chips. 7 people opened this box in its first 10 days and not one
      // of them sent anything: an empty textarea is a blank page, and a blank
      // page is where a half-formed complaint goes to die. One tap commits you
      // and turns "what's on your mind?" into a specific question.
      topicBug: 'Something broke',
      topicConfusing: 'A challenge confused me',
      topicIdea: 'I want a feature',
      topicOther: 'Something else',
      placeholderBug: 'What did you do, and what happened instead?',
      placeholderConfusing: 'Which challenge, and what was unclear?',
      placeholderIdea: "What would you add, and what would it let you do?",
      placeholderOther: "What's on your mind?",
      // The `review` topic has no chip — it is set only when someone arrives
      // from the review card's "send a private note instead" path, so the
      // existing four-chip widget is visually unchanged for everyone else.
      placeholderReview: 'What worked, what did not, what would you tell someone considering it?',
      // The 1:1 session door's request (hidden `tutoring` topic).
      placeholderTutoring: 'What would you like to work on in a 1:1 session, and is there an interview date? Leave an email so I can reply.',
      placeholderCourseSet: 'Your course\'s SQL order, topic by topic. I will build a set in that order.',
      emailPlaceholder: 'Email (optional — only so we can reply)',
      // Quote consent. A DISTINCT checkbox, default off, because sending
      // feedback is not consent to be quoted. Nothing is offered in return
      // for ticking it.
      quoteConsent: 'You may quote this on the site',
      quoteConsentHelp: 'Off by default. Nothing changes in your account either way.',
      quoteNamePlaceholder: 'Name to show with the quote (optional)',
      send: 'Send',
      sending: 'Sending…',
      thanks: 'Got it — thank you',
      thanksBody: 'We read every one.',
      error: "Couldn't send. Check your connection and try again.",
      // Capture points 2-4 (src/utils/feedback-prompts.js). One line each,
      // skippable, no price named anywhere.
      exitQ: 'What held you back?',
      exitTooExpensive: 'Too expensive',
      exitNotReady: 'Not ready yet',
      exitMoreFree: 'Want more free practice',
      exitNotWhatINeed: 'Not what I need',
      exitOther: 'Other',
      exitOtherPlaceholder: 'In a few words (optional)',
      stuckPromptQ: "What's unclear here?",
      stuckPromptPlaceholder: 'One line is enough',
      day2Q: 'One thing that would make SQL Quest better for you?',
      day2Placeholder: 'One line is enough',
      promptSkip: 'Skip',
      promptSend: 'Send',
      promptThanks: 'Thanks. A person reads this.',
      // The interview asks (2026-11-25, src/utils/interview-asks.js).
      leastReadyQ: 'Which part of the real interview do you feel least ready for?',
      lrTimePressure: 'Writing correct SQL against the clock',
      lrWindowFunctions: 'Window functions and ranking',
      lrJoinsAggregation: 'Joins and GROUP BY without double counting',
      lrBusinessQuestion: 'Turning the business question into a query',
      lrExplaining: 'Explaining my approach out loud',
      lrEdgeCases: 'NULLs, dates and edge cases',
      lrNoInterview: "I'm not preparing for an interview",
      lrOther: 'Something else',
      leastReadyOtherPlaceholder: 'In a few words',
      debriefQ: 'What do you wish you had practised more?',
      debriefPlaceholder: 'One line is enough',
      outcomeAskQ: 'Did your interview happen?',
      outcomeAskPassed: 'Yes, it went well',
      outcomeAskFailed: 'Yes, not this time',
      outcomeAskNotYet: 'Not yet',
      // IR-2 (src/utils/feedback-context.js): on a challenge, one line above
      // the textarea. Three pieces so "tutor" can be the button.
      tutorLineBefore: 'This box goes to the founder. For help with this query, the ',
      tutorLineLink: 'tutor',
      tutorLineAfter: ' answers right now.',
    },

    // Review ask — the post-solve card. Copy rules, in the code because they
    // are legal and not stylistic: nothing here offers anything in exchange
    // for a review (FTC 16 CFR 255 + every platform's terms), and nothing
    // here suggests WHAT to write. See src/utils/review-ask.js.
    // Back from Stripe without paying (src/utils/checkout-return.js).
    checkoutReturn: {
      title: "You didn't finish checkout.",
      titleNotOpened: "Checkout didn't open.",
      back: 'Back to checkout',
      notNow: 'Not now',
      question: 'What stopped you?',
      tooExpensive: 'Too expensive',
      cardProblem: "Card didn't work",
      noCardYet: "Didn't want to enter a card",
      justLooking: 'Just looking',
      other: 'Something else',
      placeholder: 'In a few words (optional)',
      send: 'Send',
      thanks: 'Thanks. A person reads this.',
      error: "Couldn't send. Check your connection and try again.",
    },

    review: {
      title: 'Would you say this out loud somewhere?',
      // States the two facts the user needs to decide: why it helps us, and
      // that we cannot see who wrote what. No superlatives, no "we'd love it
      // if", no star rating implied.
      body: "You've solved {n} challenges here. A public review is the main way anyone else finds this site — it's one person building it, and there's no ad budget.",
      privacy: "Reviews go to Trustpilot, not to us. We can't see who wrote what, and nothing you write changes anything in your account.",
      cta: 'Leave a public review',
      ctaPlatform: 'Review on {platform}',
      privateNote: 'Send me a private note instead',
      dismiss: 'No thanks',
      dismissAria: "Don't ask again",
      // The share link, surfaced here because its only other home — the
      // archetype banner on Profile → Skills — has produced zero clicks of
      // any kind since it shipped.
      copyLink: 'Copy your profile link',
    },

    // Profile tab — sub-tabs, archetype card, proficiency, skill map
    profile: {
      tabSkills: 'Skills', tabAchievements: 'Achievements', tabReports: 'Reports',
      skillMapTitle: 'SQL Skill Map',
      yourArchetype: 'YOUR ARCHETYPE',
      profileBtn: 'Profile', shareBtn: 'Copy image',
      copyLinkBtn: 'Copy link', linkCopied: 'Link copied',
      linkCopiedBody: 'Paste it anywhere — it unfurls as your radar card.',
      proficiency: 'SQL Proficiency',
      proficiencyBeginner: 'Beginner', proficiencyIntermediate: 'Intermediate',
      proficiencyAdvanced: 'Advanced', proficiencyExpert: 'Expert',
      countStrong: 'Strong', countModerate: 'Moderate',
      countWeak: 'Weak', countNew: 'New',
      yourShape: 'YOUR SHAPE',
      // Profile modal — header + stat tiles + share/invite/subscription
      modalTitle: 'Profile',
      guestUser: 'Guest User',
      notSaved: 'Not saved',
      synced: 'Synced',
      localOnly: 'Local',
      progressNotSaved: 'Saved in this browser only',
      progressNotSavedDesc: 'Create a free account to keep your {xp} XP and {n} solved challenges on any device, not just here.',
      createAccountCTA: 'Create Account & Save Progress',
      statQueries: 'Queries', statChallenges: 'Challenges',
      statAiLessons: 'AI Lessons', statAchievements: 'Achievements',
      shareSectionTitle: 'Share Your Progress',
      shareSectionSubtitle: 'Show off your SQL skills and inspire others to learn!',
      btnProgressCard: 'Progress Card',
      btnStreakBadge: 'Streak Badge',
      btnCertificate: '30-Day Certificate',
      inviteSectionTitle: 'Invite Friends — Earn XP',
      inviteSectionSubtitle: 'You and your friend each get +250 XP when they sign up!',
      copy: 'Copy', copied: 'Referral link copied!',
      friendsJoined: '{n} friends joined',
      friendJoined: '1 friend joined',
      viewReferralHub: 'View Referral Hub →',
      subscriptionTitle: 'Subscription',
      planFree: 'Free Plan',
      planMonthly: 'Monthly', planAnnual: 'Annual', planLifetime: 'Lifetime', planPilot: 'Pilot', planEducator: 'Educator',
      planValidForever: 'Valid forever',
      planRenewsOn: 'Renews on {date} ({n} days)',
      planExpiresOn: 'Expires on {date} ({n} days)',
      autoRenewLabel: 'Auto-renew:',
      autoRenewOn: 'ON', autoRenewOff: 'OFF',
      manageSubscription: 'Manage subscription',
      planUpgrade: 'Upgrade',
      planManage: 'Manage',
      planUpgradePrompt: 'Upgrade to unlock all mock interviews',
      recentQueries: 'Recent Queries',
      noQueries: 'No queries yet',
      changePassword: 'Change Password',
      currentPassword: 'Current Password',
      newPassword: 'New Password',
      confirmPassword: 'Confirm New Password',
      cancelChange: 'Cancel',
      // Radar axis labels — kept as is (these are SQL skill names, brand-neutral)
      // but we still surface short forms in the dictionary so a contributor
      // could localize them (e.g. JOIN → BAĞLAMA) if desired. For now keep en.
    },

    // Archetype identities (SkillRadar). Each archetype has a stable id;
    // the helper exports the id so the UI can localize name+tagline here.
    archetypes: {
      explorer_name: 'The Explorer',
      explorer_tagline: 'Mapping the territory. Every solve sharpens the shape.',
      explorer_taglineEmpty: 'Fresh start. Your shape begins with your next solve.',
      window_wizard_name: 'The Window Wizard',
      window_wizard_tagline: 'ROW_NUMBER, RANK, LAG — you see the patterns others miss.',
      join_master_name: 'The Join Master',
      join_master_tagline: "You weave tables together like it's breathing.",
      aggregation_ace_name: 'The Aggregation Ace',
      aggregation_ace_tagline: 'COUNT, SUM, GROUP — the numbers bend to you.',
      logic_surgeon_name: 'The Logic Surgeon',
      logic_surgeon_tagline: 'Conditional logic, nested precision. Every edge case accounted for.',
      null_whisperer_name: 'The NULL Whisperer',
      null_whisperer_tagline: 'Where others get tripped up, you see the empty cells clearly.',
      data_wrangler_name: 'The Data Wrangler',
      data_wrangler_tagline: 'Strings and dates are putty in your hands.',
      full_stack_name: 'The Full-Stack Analyst',
      full_stack_tagline: 'Strong across the board. No weak spots.',
      journey_person_name: 'The Journey-Person',
      journey_person_tagline: 'Broad footing, leveling up every skill.',
      apprentice_name: 'The Apprentice',
      apprentice_tagline: 'The basics are locking in. Momentum building.',
    },

    // Daily Challenge modal — header, reminder setup, difficulty selector,
    // struggling alert, progress steps, stats bar.
    daily: {
      title: 'Daily Challenge',
      headerMeta: '{day} • {topic} • {difficulty}',
      streakLabel: '{n} day streak',
      reminderSettings: 'Reminder settings',
      reminderTitle: 'Never Miss a Challenge',
      reminderSubtitle: 'Daily at 11:00 AM (GMT+3)',
      browserNotify: 'Browser Notify',
      notificationsOn: '✓ Notifications On',
      googleCalendar: 'Google Calendar',
      notificationsEnabled: 'Browser notifications enabled!',
      recommendedDifficulty: 'Recommended Difficulty',
      basedOnPerformance: 'Based on your challenge performance',
      easy: 'Easy', medium: 'Medium', hard: 'Hard',
      recommendedHint: '★ Recommended: {diff} • You can always adjust',
      strugglingTitle: 'Having a tough week?',
      strugglingMsg: "No worries - that's how we learn! Want to try an easier challenge today to rebuild momentum?",
      tryEasy: 'Yes, try Easy',
      keepDifficulty: 'Keep current difficulty',
      stepWarmup: 'Warm-up',
      stepChallenge: 'Challenge',
      stepWarmupBadge: 'Step 1: Warm-up',
      stepWarmupTime: '30 seconds',
      stepChallengeBadge: 'Step 2: SQL Challenge',
      avgSolve: 'Avg solve: {range} min',
      solveRate: '{pct}% solve rate',
      xpAward: '+{n} XP',
      shareProgress: 'Share Progress',
      checkAnswer: 'Check Answer',
      continueToChallenge: 'Continue to Challenge →',
    },

    // Leaderboard / Board tab
    board: {
      title: 'Leaderboard',
      shareBtn: 'Share', inviteBtn: 'Invite',
      league: 'League',
      yourPlace: '#{rank} of {total}',
      notPlacedYet: 'Solve one challenge to take your place',
      toNextTier: '{xp} XP to {tier}',
      rankGrandmaster: 'Grandmaster', rankMaster: 'Master',
      rankExpert: 'Expert', rankAdvanced: 'Advanced',
      rankIntermediate: 'Intermediate', rankBeginner: 'Beginner',
    },

    // Goals (Hedefler) modal
    goals: {
      title: 'Weekly Goals',
      empty: 'No goals set yet. Add one below!',
      addNew: 'Add a new goal (max 3 active):',
      passInterviews: 'Pass 2 Interviews',
      solveChallenges: 'Solve 5 Challenges',
      earnXP: 'Earn 500 XP',
      streak5: '5-Day Streak',
      close: 'Close',
    },

    // Lesson list sidebar (Coach + AI tutor) + 10 canonical AI lesson titles.
    // Lesson titles are looked up by `lesson_${id}` so the data file
    // (src/data/exercises.js) keeps its English `title` field as the
    // canonical source — UI substitutes the localized version at render.
    lessons: {
      title: 'Lessons',
      lesson_1: 'Introduction to SQL',
      lesson_2: 'SELECT Statement',
      lesson_3: 'Filtering with WHERE',
      lesson_4: 'Combining Conditions',
      lesson_5: 'Sorting Results',
      lesson_6: 'Aggregate Functions',
      lesson_7: 'GROUP BY',
      lesson_8: 'HAVING Clause',
      lesson_9: 'JOIN Basics',
      lesson_10: 'Advanced Queries',
      // Lesson topic subtitles (shown under the title in lesson header).
      // Same fallback rule: UI uses i18n_t result if a key exists, otherwise
      // falls back to data-file `topic`.
      topic_1: 'What is SQL and why it matters',
      topic_2: 'Retrieving data from tables',
      topic_3: 'Using conditions to filter data',
      topic_4: 'Using AND, OR to combine filters',
      topic_5: 'Ordering data with ORDER BY',
      topic_6: 'Calculating statistics with COUNT, SUM, AVG, MIN, MAX',
      topic_7: 'Grouping data for aggregate analysis',
      topic_8: 'Filtering grouped data',
      topic_9: 'Combining data from multiple tables',
      topic_10: 'Subqueries and complex analysis',
    },

    // AI SQL Tutor hub — landing card + sidebar + skill mastery panel
    aiTutor: {
      // Hub landing
      hubTitle: 'AI SQL Tutor',
      hubSubtitle: 'Learn SQL interactively with your personal AI tutor. Each lesson includes teaching, examples, and practice questions with real-time feedback.',
      welcomeBack: 'Welcome back!',
      completedFraction: "You've completed {n} of {total} lessons",
      continueLearning: 'Continue Learning →',
      startOver: 'Start Over',
      startLearning: 'Start Learning →',
      reviewLessons: 'Review Lessons',
      allDone: 'All lessons completed!',
      // Stat tiles
      statLessons: 'Lessons',
      statInteractive: 'Interactive',
      statInteractiveSub: 'Teaching',
      statRealtime: 'Real-time',
      statRealtimeSub: 'Feedback',
      statXpPerLesson: 'Per Lesson',
      // Sidebar (lesson list panel)
      aiLessonsHeader: 'AI Lessons',
      aiTutorActive: 'AI Tutor Active',
      dailyAiCalls: 'Daily AI Calls',
      upgradeForMore: '⬆ Upgrade for more calls',
      lessonsCompletedFraction: '{n}/{total} completed',
      currentSession: 'Current Session',
      coding: 'Coding:',
      totalAsked: 'Total asked:',
      concepts: 'Concepts:',
      attempts: 'Attempts:',
      phase: 'Phase:',
      phaseConceptCheck: 'Concept Check',
      phaseReview: 'Review',
      get3InRowPractice: 'Get 3 correct in a row to advance!',
      get3CorrectComplete: 'Get 3 correct to complete lesson!',
      // Skill mastery panel
      yourSqlSkills: 'Your SQL Skills',
      totalPractice: 'Total Practice:',
      questionsCount: '{n} questions',
      successRate: 'Success Rate:',
      // Lesson header (when a lesson is open) + chat + sandbox
      lessonPrefix: 'Lesson {n}',
      backToLessons: '← Back to Lessons',
      studySession: 'Study Session',
      tutorBadge: 'AI Tutor',
      send: 'Send',
      restart: '↺ Restart',
      continueConvo: 'Continue the conversation...',
      placeholderIntro: "Say 'ready' to start learning...",
      placeholderTeaching: "Ask questions or say 'practice' when ready...",
      placeholderPractice: 'Use the SQL Sandbox below, or ask for hints...',
      placeholderFeedback: "Continue or click 'Start Comprehension Check'...",
      placeholderComprehension: 'Explain the concept in your own words...',
      sandboxTitle: 'SQL Sandbox',
      sandboxSubtitle: 'Test queries anytime • Table: {table}',
      sandboxPlaceholder: 'Write SQL here to explore the data... (Ctrl+Enter to run)',
      sandboxRun: 'Run',
      sandboxUseAsAnswer: 'Use as Answer',
      runQueryHint: 'Run a query to see results here',
      availableColumns: 'Available columns:',
      // Submit Answer card
      submitTitle: 'Submit Your Answer',
      submitSubtitle: 'Use the SQL Sandbox below to test first!',
      submitDesc: "When you're confident in your answer, paste it here and submit for AI feedback.",
      submitPlaceholder: 'Paste your final SQL answer here...',
      btnTest: 'Test',
      btnSubmit: 'Submit Answer',
      // Phase badges
      phaseHook: 'Hook',
      phaseProbe: 'Gauging',
      phaseAttempt: 'Try It',
      phaseDiscover: 'Discovering',
      phaseReveal: 'The Concept',
      phasePractice: 'Practice',
      phaseFeedback: 'Feedback',
      phaseMastery: 'Mastery',
      phaseIntro: 'Introduction',
      phaseTeaching: 'Learning',
      phaseComprehension: 'Comprehension',
      phaseStudy: 'Studying',
      phaseComplete: 'Complete',
      phaseDefault: 'Review',
      // Quick action buttons in chat row
      btnReady: "I'm ready! →",
      btnReadyToPractice: 'Ready to practice →',
      btnNextQuestion: 'Next question →',
      btnNextLesson: 'Next Lesson →',
      btnHint: 'Get a hint',
      btnHintShort: 'Hint',
      btnIDontKnow: "I don't know",
      btnShowAnswer: 'Show me the answer',
      btnBuildStepByStep: 'Build step by step',
      btnStartMasteryCheck: 'Start Mastery Check',
      btnTeachItBack: 'Teach it back to prove you own it',
      streakLabel: 'Streak: {n}/3',
      discoveryLabel: 'Discovery {n}/2',
      buildingStep: 'Building step {n}/6',
      exitGuided: 'Exit guided mode',
      tryWritingHint: 'Try writing SQL above or ask for help!',
    },

    // Coach next-step card — step-type labels + dynamic reasons +
    // placement check inline state.
    pro: {
      coachStripLine: 'Free includes the Coach. Pro adds a higher daily AI Tutor limit, Hard challenges, and the full interview bank.',
      // Under `freeQuota` (2026-09-26): the free tier is {quota} challenge solves.
      coachStripLineQuota: 'Free includes the Coach and {quota} challenge solves. Pro opens the whole bank, Hard included, a higher daily AI Tutor limit, and the full interview bank.',
      coachStripCTA: 'See plans',
      paySuccessTitle: "You're Pro now.",
      paySuccessBody: 'Payment confirmed — your {plan} plan is active. Every Pro feature is unlocked.',
      payPendingTitle: 'Payment received',
      payPendingBody: 'Activation can take a minute. Keep practicing — Pro switches on automatically.',
      payVerifyCTA: 'Check now',
      payVerifyChecking: 'Checking…',
      payVerifyNotFound: "We can't see the payment yet. It usually lands within a minute — if it doesn't, reply to your Stripe receipt and Göktuğ will sort it out by hand.",
      paySuccessCTA: 'Start practicing →',
      payGuestCTA: 'Create a free account to keep Pro forever',
      payLater: 'Later — keep practicing',
      payGuestSignupTitle: 'Payment confirmed!',
      payGuestSignupBody: 'Create your account now so your Pro is yours forever — on any device.',
      // The Pro modal's Debug line (debugQuestions, founder 2026-11-23): Debug
      // is part of Pro under the same free rules, no separate price.
      debugFeature: 'Fix an AI-written query: the Debug set.',
    },
    coachNext: {
      label: 'Next step',
      lesson: 'Lesson',
      challenge: 'Challenge',
      drill: 'Drill: {skill}',
      mastery: 'Mastery Check: {skill}',
      retrieval: 'Retrieval Check',
      reasonLesson: 'Learn this concept first — it unlocks the next challenges.',
      reasonChallenge: "Apply what you've learned on a real challenge.",
      reasonDrillScored: 'Drill {skill} — your radar shows {score}/100.',
      reasonDrillBlind: 'Drill {skill} with 5 focused challenges.',
      reasonMastery: 'Prove mastery of {skill} — solve {n} fresh challenges{level}.',
      reasonMasteryLevel: ' at {level}+',
      reasonRetrieval: 'Come back tomorrow and solve a challenge on this skill — retrieval beats re-reading.',
      reasonGeneric: 'Next step.',
      placementBadge: 'Placement Check · calibrates your radar',
      placementAnswered: '{n} of {total} answered',
      skipPlacement: 'Skip placement',
      startCTA: 'Start →',
      continueCTA: 'Continue →',
      graduated: 'You graduated!',
    },

    // Paywall surfaces (2026-09-06, docs/plans/paywall-surfaces-plan.md):
    // the Hard-list banner + preview pill (D-1), the collision catcher
    // (D-2), the Coach's hard-preview offer (D-3), the win line (D-4) and
    // the all-beaten state (D-5). Every count is a placeholder — {n}, {x},
    // {hard}, {locked} — computed from the bank at render, never typed here.
    // One/Many pairs because the bank can carry a single preview.
    paywall: {
      coachReason: "You're ready for a hard one — this one's free.",
      previewPill: 'Free preview',
      bannerLeadOne: '{n} of the {hard} Hard challenges is a free preview',
      bannerLeadMany: '{n} of the {hard} Hard challenges are free previews',
      bannerTail: ' — the unlocked rows on top. Solve them before deciding on Pro.',
      bannerCounter: '{x} of {n} solved',
      beatenLeadOne: 'Your 1 free Hard preview: beaten.',
      beatenLeadMany: 'All {n} free Hard previews: beaten.',
      beatenTail: 'The other {locked} are Pro.',
      hardIsPro: 'Hard is Pro — all {locked} of them.',
      unlockHard: 'Unlock Hard',
      catcherTitle: "That one's Pro.",
      // Cold start (2026-09-08): shown to someone who met a paid wall with
      // zero solves. No price, no "Pro", no Hard preview — they have not been
      // given anything yet, so nothing is asked of them.
      coldStartTitle: 'Start here first',
      coldStartLine: "That one is part of Pro — but you haven't solved anything here yet. Solve one free challenge first and every Pro ask opens right after; this one takes a couple of minutes.",
      coldStartCta: 'Solve this one',
      coldStartAnyway: 'Unlock Pro anyway →',
      coldStartAnywayNote: 'Already decided? Go straight to the plans.',
      catcherUntouchedOne: "But you haven't touched your free one yet — 1 Hard preview, full problem, no card.",
      catcherUntouchedMany: "But you haven't touched your free ones yet — {n} Hard previews, full problem, no card.",
      catcherWaitingOne: 'But 1 of your free ones is still waiting — a Hard preview, full problem, no card.',
      catcherWaitingMany: 'But {n} of your free ones are still waiting — Hard previews, full problem, no card.',
      tryFree: 'Try this one free',
      unlockAllPro: 'or unlock all {locked} with Pro',
      winLead: 'Hard preview',
      winSolved: 'solved',
      winRemainingLast: 'that was the last free one.',
      winRemainingOne: '1 more is free.',
      winRemainingMany: '{n} more are free.',
    },

    // Onboarding tour — frame + 5 nav step contents
    tour: {
      stepXofY: 'Step {n} of {total}',
      skipTour: 'Skip tour',
      next: 'Next →',
      gotIt: "Got it, let's go!",
      coachTitle: 'Coach',
      coachBody: "Your personal AI learning path. It picks the next challenge, lesson, or drill based on what you know and where you're going.",
      practiceTitle: 'Practice',
      practiceBody: "All 126 challenges. Filter by difficulty or topic. This is where you'll spend most of your time — SQL is a muscle you build by writing queries.",
      interviewTitle: 'Interview',
      interviewBody: "Timed mock interviews modeled on real FAANG + top-tier company rounds. When you're close to ready for a job, this is your proving ground.",
      boardTitle: 'Board',
      boardBody: 'Streaks, XP, achievements, leaderboard. Daily consistency is what actually builds SQL mastery — this is where you see yourself progress.',
      profileTitle: 'Profile',
      profileBody: 'Your public Skillmap. A shareable proof-of-skill you can put on LinkedIn, Twitter, or your resume. Recruiters can see exactly what you can do.',
    },

    // Notifications popup (top-right bell)
    notifications: {
      title: 'Notifications',
      allCaughtUp: 'All caught up!',
      dismiss: 'Dismiss',
      useFreeze: 'Use Freeze',
    },

    // The streak card (2026-09-21): replaced the Daily Login Reward modal.
    // One practice number, a week of dots, +10 XP once a question is solved
    // today. Not a modal — the header chip opens it (src/utils/streak-card.js).
    streakCard: {
      headline: 'Day {n}. Keep it going.',
      headlineStart: 'Day 1 starts with one question.',
      bodyKeep: 'Solve one question today to keep your streak.',
      bodyStart: 'Solve one question to start a streak.',
      best: 'Best: {best}. {gap} to beat.',
      claimed: '+{xp} XP claimed today.',
      claimCta: 'Claim +{xp} XP',
      solveCta: 'Solve one now',
      chipTitle: 'Your practice streak',
      close: 'Close',
    },

    // Share-progress toast (slides up after level-ups / achievements /
    // certificates). The title is dynamic ("Level Up: {name}!", "Achievement
    // Unlocked: {name}!"); the subtitle + share action labels are static.
    shareToast: {
      shareYourProgress: 'Share your progress!',
      btnTwitter: 'X',
      btnLinkedin: 'LinkedIn',
      btnReddit: 'Reddit',
      btnCopy: 'Copy',
      // Title prefixes (the dynamic name comes from data files)
      levelUp: 'Level Up: {name}!',
      achievementUnlocked: 'Achievement Unlocked: {name}!',
      certificate: '30-Day Master Certificate!',
      learningSql: 'Learning SQL!',
    },

    // Drills tab (Practice → Alıştırmalar) — lesson list + exercise card +
    // table reference. Reuses lessons.lesson_N for titles. Mirrors
    // aiTutor's submit/sandbox shape but a separate namespace because the
    // copy is tuned for "drill" mode (no AI feedback, exact-string match).
    drills: {
      overallProgress: 'Overall Progress',
      exercisesCompleted: 'Exercises Completed',
      tableLabel: 'Table:',
      exerciseXofY: 'Exercise {n} of {total}',
      diffEasy: 'Easy', diffMedium: 'Medium', diffHard: 'Hard',
      completedBadge: '✓ Completed',
      tablesToJoin: 'Tables to JOIN:',
      joinKey: 'Join key: {key}',
      expectedOutput: 'Expected Output ({n} rows)',
      expectedOutputOne: 'Expected Output (1 row)',
      queryPlaceholder: 'Write your SQL query here...',
      btnTest: 'Test',
      btnSubmit: 'Submit Answer',
      correctXP: 'Correct! +{n} XP',
      notQuiteRight: 'Not quite right. Check your query.',
      yourOutput: 'Your Output ({n} rows):',
      yourOutputOne: 'Your Output (1 row):',
      errorPrefix: 'Error: {msg}',
      errorChecking: 'Error checking result.',
      availableTables: 'Available Tables & Columns',
    },

    // Mock Interview list — filter chips + card chrome (Best Score / X
    // attempts / Retry / Practice / Pass: N% / min / questions / +N more)
    interviewList: {
      sectionCompany: 'Company mocks',
      sectionCompanyNote: 'Built from dated candidate reports of that company\'s process.',
      sectionGeneral: 'General practice',
      sectionGeneralNote: 'Interview-style practice, not modelled on any one company.',
      filterAll: 'All',
      filterEasy: 'Easy',
      filterMedium: 'Medium',
      filterHard: 'Hard',
      filterSolved: 'Solved',
      filterUnsolved: 'Unsolved',
      badgeFree: 'FREE',
      badgeFirstFree: 'FIRST {n} FREE',
      badgePro: 'PRO',
      meta: '{min} min · {q} questions · Pass: {pct}%',
      minutesLabel: '{n} min',
      questionsLabel: '{n} questions',
      passLabel: 'Pass: {pct}%',
      moreSkills: '+{n} more',
      bestScore: 'Best Score',
      attemptsOne: '{n} attempt',
      attemptsMany: '{n} attempts',
      btnRetry: 'Retry',
      btnPractice: 'Practice',
      btnPracticeMode: 'Practice Mode',
      btnStart: 'Start Interview',
      btnUnlockPro: 'Unlock Pro',
    },

    // Interview tab
    interview: {
      title: 'SQL Mock Interviews',
      subtitle: 'Practice with timed, real-world interview questions',
      proMember: 'PRO Member',
      interviewsCompleted: 'Interviews Completed', passed: 'Passed',
      avgScore: 'Avg Score', analytics: 'Analytics',
      recommendedForYou: 'Recommended for You',
      retryToImprove: 'Retry "{title}" to improve your score from {pct}%',
      focusAreas: 'Focus areas: {list}',
      startNow: 'Start Now',
      questionsToReview: 'Questions to Review ({n} remaining)',
      viewAllPast: 'View all past interviews →',
      // Target pin (2026-09-12). No prediction words: the pin names a screen we
      // could source, or says plainly that we could not.
      targetPinTitle: 'Your target: {company}',
      targetPinSub: 'The one screen format we could source. Everything below is general practice.',
      targetPinSubMore: 'The screen in the format candidates describe, then a live SQL round to practise what follows it. Everything below is general practice.',
      noTargetTitle: 'No sourced screen format for {company} yet',
      noTargetSub: '{n} challenges carry the {company} tag. That is the honest prep; we do not invent a format.',
      noTargetCta: 'Open the {company} challenges',
    },

    // Interview countdown — pick a company, pick a date, get a plan.
    // SHIPPED OFF behind FEATURE_FLAGS.features.interviewCountdown.
    //
    // Every string here is written under one rule: the number is progress
    // through OUR material and nothing else. No sentence may imply an
    // interview outcome, and `tests/interview-prep.test.js` fails the build on
    // prediction words in either language. `whatItIs` and `notAffiliated` are
    // the two that carry the honesty; they are not decoration and must not be
    // shortened away.
    intake: {
      optional: 'Optional',
      progress: '{n} / {m}',
      skip: 'Skip',
      goalTitle: 'What brings you here?',
      goalSub: 'It changes what the Coach recommends first.',
      goalEyebrow: 'Your goal',
      goalRequired: 'Pick the one closest — you can change it later.',
      goalInterview: 'An interview is coming',
      goalInterviewSub: 'Interview-style challenges and mock interviews.',
      goalJob: 'Getting job-ready',
      goalJobSub: 'The SQL an analyst job actually asks for.',
      goalGeneral: 'SQL in general',
      goalGeneralSub: 'Fundamentals first, then whatever you need.',
      dateTitleInterview: 'When is the interview?',
      dateTitleJob: 'When do you want to be job-ready?',
      dateTitleGeneral: 'Working toward a date?',
      dateSub: 'We count the days and show them next to your progress.',
      dateNone: 'No date yet',
      dateContinue: 'Continue',
      dateInvalid: 'Pick a day from today onward, within two years.',
      roleTitle: 'What do you do, or want to do?',
      roleSub: 'It tells us who we are building for.',
      roleAnalyst: 'Data / business analyst',
      roleDataScientist: 'Data scientist / ML',
      roleEngineer: 'Software / data engineer',
      roleProduct: 'Product, marketing or ops',
      roleStudent: 'Student',
      roleOther: 'Something else',
      companyTitle: 'Which company is it with?',
      companySub: 'The Coach shows how your Skillmap matches that company\'s practice set, and what to solve next in it.',
      companyPlaceholder: 'Choose a company',
      companyNone: 'Another company, or not sure',
      levelTitle: 'What level is the role?',
      levelSub: 'It tells us who we are building for.',
      levelEntry: 'Entry level / intern',
      levelMid: 'Mid level',
      levelSenior: 'Senior or above',
      daysLeft: '{n} days left',
      // The goal-note date ask (flag goalNoteDateAsk): one inline line after
      // an interview answer from the email, never a modal.
      noteDateTitle: 'When is it?',
      noteDateSub: 'Pick the day and we count down to it.',
      noteDateSave: 'Save date',
      noteDateSkip: 'Skip',
    },
    tournamentPath: {
      // Tournament arm B (single path) — docs/plans/first-session-tournament-2026-11-26.md §3.
      // The wall and plan-end lines, the "Pro" label and `plan_end` are money
      // copy: founder's go, orchestrator-decisions 2026-11-26.
      ladderLine: 'Finding your level · question {q} of {n}',
      ladderLineShort: 'Your level · {q} of {n}',
      nextQuestion: 'Next question →',
      stepDown: "This one's a step up — try a closer one →",
      levelTitle: 'Your level: {tier}',
      levelWhy: 'Set from how you solved the last four.',
      planLine: 'Your plan: {n} questions · {k}/{n}',
      planLineShort: 'Plan · {k}/{n}',
      next: 'Next →',
      nextInPlan: 'Next in your plan →',
      whyToggle: 'Why this plan',
      stepsToggle: 'All steps',
      pro: 'Pro',
      wall: '{k} of {n} done — the rest of your plan is Pro.',
      seePro: 'See Pro',
      planDone: 'Plan done: {k} of {n}.',
      mockStep: 'Mock: {title}',
      tierFoundations: 'Foundations',
      tierIntermediate: 'Intermediate',
      tierAdvanced: 'Advanced',
      tierReady: 'Interview-ready',
      // Arm D (interview sprint) — plan §4; the wall line is money copy (founder's go 2026-11-26).
      sprintEyebrow: 'Your sprint',
      sprintSub: 'Two taps. We plan the days for you.',
      sprintLearning: 'Just learning SQL',
      sprintLengthQ: 'How long is your sprint?',
      sprintLengthQCompany: 'Your {company} sprint: how long?',
      sprint7: '7 days',
      sprint14: '14 days',
      sprintNoDate: 'No date',
      sprintSkip: 'Skip',
      sprintChange: 'Change',
      sprintLine: 'Day {d} of {D} · {n} today',
      sprintLineCompany: 'Day {d} of {D} · {company} sprint · {n} today',
      sprintLineDone: "Day {d} of {D} · today's {n} done",
      sprintSetUp: 'Set up your sprint →',
      sprintWall: 'Day {d} of {D} — the rest of your {company} sprint is Pro.',
    },
    companyAsk: {
      question: 'Which company are you preparing for?',
      placeholder: 'Type a company',
      undecided: 'Not sure yet',
      skip: 'Skip',
      noMatch: 'Not in our list yet. Pick "Not sure yet".',
      done: 'Saved: {company}. Your plan follows it from now on.',
      seePlan: 'Your {company} plan →',
      seeInterview: '{company} interview prep →',
      undecidedDone: 'Noted. You can pick a company later on the Coach tab.',
    },
    goalGate: {
      eyebrow: 'Your goal',
      title: 'Set your goal to continue',
      titleExpired: 'Your deadline has passed. Set the next one',
      sub: 'Four answers. The Coach plans from them: what to practise, in what order, and how much a day until your date.',
      goalQ: 'What is your goal?',
      deadlineQ: 'What is your deadline?',
      deadlineQInterview: 'When is the interview?',
      in14: '2 weeks',
      in30: '1 month',
      in90: '3 months',
      in180: '6 months',
      pickDate: 'Pick a date',
      daysOut: '{n} days from today',
      levelQ: 'What level do you want to reach?',
      level_foundations: 'Foundations',
      level_foundationsSub: 'SELECT, WHERE, sorting, simple totals',
      level_intermediate: 'Intermediate',
      level_intermediateSub: 'JOINs, GROUP BY, subqueries',
      level_advanced: 'Advanced',
      level_advancedSub: 'Window functions, CTEs, NULL traps',
      level_interview_ready: 'Interview-ready',
      level_interview_readySub: 'Hard questions, under time',
      industryQ: 'Which industry?',
      industrySub: 'The one you work in, or want to.',
      ind_finance: 'Finance, banking, fintech',
      ind_tech: 'Tech, software, SaaS',
      ind_ecommerce: 'E-commerce, retail',
      ind_healthcare: 'Healthcare',
      ind_consulting: 'Consulting',
      ind_marketing: 'Marketing, media',
      ind_real_estate: 'Real estate',
      ind_manufacturing: 'Manufacturing, logistics, energy',
      ind_public: 'Public sector, education, research',
      ind_other: 'Something else',
      companyQ: 'Which company?',
      companyOptional: 'Optional',
      companyNone: 'Not one company',
      submit: 'Save my goal',
      stillNeeded: 'Still needed: {list}',
      f_goal: 'goal',
      f_deadline: 'deadline',
      f_targetLevel: 'target level',
      f_industry: 'industry',
      required: 'All four are required.',
      login: 'Already have an account? Log in',
      edit: 'Edit goal',
    },
    goalMeasure: {
      eyebrow: 'Where you are',
      title: 'Ten quick questions',
      sub: 'They show where you stand on the skills your goal asks for. About five minutes.',
      count: 'Question {n} of {m}',
      correct: 'Correct. ',
      wrong: 'Not quite. ',
      next: 'Next question →',
      finish: 'See where I stand →',
      skip: 'Skip the check',
      resultCompany: 'On the skills the {company} set asks for, you are at {n}/100.',
      resultGeneral: 'On the nine SQL skills you are at {n}/100.',
      weakest: 'Weakest: {list}.',
      disclaimerCompany: 'Weighted by the skill mix of our {company} practice set ({count} challenges) — a weighting of our set, not a measurement of {company}\'s interview.',
      disclaimerGeneral: 'Every skill weighted equally. It measures our material, not an interview.',
      stored: 'From your readiness test {days} days ago.',
      storedToday: 'From your readiness test today.',
      skillmap: 'Your Skillmap on the check',
      build: 'Build my plan',
      buildSub: 'Your plan starts from the weakest skill and works toward your goal.',
    },
    plan: {
      title: 'Your plan',
      titleCompany: 'Your {company} plan',
      daysLeft: '{n} days left',
      perDay: '{n} a day',
      weakest: 'Weakest now:',
      needSolves: 'Solve {n} questions and this plan names your weakest skills.',
      today: 'Today',
      remaining: '{done} of {total} free questions done.',
      remainingQuota: '{done} of {total} questions done.',
    },
    companySetMatch: {
      eyebrow: '{company} practice set',
      score: '{n}% Skillmap match',
      parts: 'You have solved {solved} of the {total} challenges in the set, and your Skillmap scores {skills} on the skills it asks for.',
      weakest: 'Weakest of those skills: {skill}.',
      next: 'Next: {title} →',
      needSolves: 'Solve {n} challenges and this card shows how your Skillmap matches the set.',
      whatItIs: 'Half how much of our {company} practice set you have solved, half your Skillmap weighted by the skills in it. A weighting of our set, not a measurement of {company}\'s interview.',
    },
    interviewPrep: {
      title: 'Interviewing somewhere specific?',
      subtitle: 'Pick the company and the date. You get back what to do between now and then.',
      targetLabel: 'Company',
      targetPlaceholder: 'Choose a company',
      dateLabel: 'Interview date',
      onlyTargets: 'A number appears only for companies we have purpose-built challenges AND a full mock for. Every other company here has at least {n} questions carrying its tag: the plan is built from those and your weakest skills, and no number is put over it.',
      groupSigned: 'With a timed mock and a number',
      groupTagged: 'A plan from tagged questions',
      taggedNote: "Built from the {n} questions tagged {company} and your weakest skills — not {company}'s process.",
      clear: 'Clear',
      readinessTitle: 'Where you are',
      readinessScore: '{n} of 100',
      whatItIs: 'This counts how much of our own {company} material you have finished: {n} challenges written on the same tables as the mock, your Skillmap on what those challenges ask for, and the timed mock. It measures our material, not an interview.',
      notAffiliated: 'The mock follows a format candidates describe. SQL Quest is not affiliated with {company} and has no knowledge of how they actually assess anyone.',
      partCoverage: '{company} challenges finished',
      partSkills: 'Radar on the skills this set asks for',
      partMock: 'Timed mock',
      partWeight: '{pct}% of the number',
      mockNotTaken: 'not sat yet — left out of the number, not counted as zero',
      mockScore: 'best sitting: {n}%',
      notEnoughEvidence: 'Solve a few more challenges first — under {n} there is nothing here worth putting a number on.',
      planTitle: 'Today',
      planDay: 'Day {n}',
      planRest: 'The rest of the plan',
      daysToGo: '{n} days to go',
      daysToGoOne: 'tomorrow',
      daysToGoToday: 'today',
      statusToday: "It's today. Nothing new to start — this is what is left, if you want a last look at it.",
      // Worded without the word "passed" on purpose: the copy guard in
      // tests/interview-prep.test.js bans pass/passed/passing outright rather
      // than trying to tell an innocent "the date has passed" from a claim
      // about an interview. A blanket ban is a guard; a clever one is not.
      statusPast: 'That date is behind us now. Set a new one whenever you have it.',
      statusNothingLeft: "You have finished everything written for {company}, and sat the mock. What is below is general practice.",
      statusBeyond: 'Your date is {n} days out — further than there is {company} material for. This plan is the {d} days of work that exist; after that it is open practice.',
      itemTarget: '{company} set',
      itemDrill: 'Drill · {skill}',
      itemMock: 'Full mock · {n} min',
      open: 'Open',
      emptyToday: 'Nothing scheduled for today.',
      // The Coach's rehearsal offer (2026-09-08). These four live in THIS
      // namespace rather than in `coachNext` on purpose: the prediction-word
      // guard in tests/interview-prep.test.js reads the interviewPrep block in
      // both languages, and copy that names a company next to a readiness idea
      // belongs inside that guard. `coachMockWhat` is the honesty line and is
      // not decoration — it is the same fact `notAffiliated` carries on the
      // card, said again where the offer is made.
      coachMockTitle: 'Timed mock · {company}',
      coachMockReason: "You're close to the bar this path sets. The mock is one {n}-minute sitting — do it now, while there is still time to work on what it shows you.",
      coachMockWhat: 'It follows a format candidates describe. SQL Quest is not affiliated with {company}, and the result measures our own material.',
      coachMockCTA: 'Sit the mock →',
    },
    // Interview-first status strip (2026-09-18): WHO · WHEN · WHERE I AM ·
    // HOW FAR. The WHERE labels say what the number IS — the honesty guard
    // in tests/interview-prep.test.js reads this namespace too.
    interviewStatus: {
      labelWho: 'Company',
      labelWhen: 'Date',
      labelHowFar: 'Plan',
      nameCompany: 'Name the company',
      setDate: 'Set the date',
      days: '{n} days',
      dayOne: '1 day',
      dayToday: 'today',
      datePast: 'date is behind us',
      whereReadiness: 'readiness',
      whereCheck: 'check score',
      whereCoverage: 'set coverage',
      whereSolved: 'solved so far',
      of: 'of',
      today: 'today',
      left: 'left',
      pro: 'Pro',
      noPlan: 'no plan yet',
    },
    // Pilot seat codes (2026-12-01, flag `pilotCodes`): the ask a guest
    // meets after opening /app/?pilot=<CODE>. src/utils/pilot-code.js holds
    // the result lines.
    pilot: {
      createAccount: 'Create a free account',
      signIn: 'Sign in',
      signupTitle: 'Your program gave you Pro',
      signupBody: 'Pilot Pro goes on a signed-in account. Create a free account here, or sign in if you have one, and it turns on right away.',
      haveAccount: 'Already have an account? Sign in',
    },
    mockFeedback: {
      readTrap: 'Read this trap in detail →',
      timedOut: 'Time is up',
      clockEndedNote: 'The clock ran out on question {n} of {total}. What you had there was graded as it stood; the questions after it score 0.',
      clockEndedLastNote: 'The clock ran out on the last question. What you had there was graded as it stood.',
      skipped: 'Skipped',
      correct: 'Correct!',
      wrong: 'Not quite',
      pointsEarned: '+{n} points',
      pointsEarnedOne: '+1 point',
      maxPoints: '(max {n})',
      solutionOnResults: 'The correct solution is on the results screen.',
      skippedNote: 'No points for this one. The solution is on the results screen.',
      seeResults: 'See results →',
      nextQuestion: 'Next question →',
      skipConfirmQ: 'Skip this question? It scores 0.',
      skipConfirmYes: 'Skip',
      skipConfirmNo: 'Keep working',
      approachLabel: 'Explain your approach',
      approachPlaceholder: 'Say it the way you would to the interviewer: which tables, the join key and why, what could double-count, how you check the result.',
      approachButton: 'Get feedback',
      approachLoading: 'Reading…',
      approachNote: 'A live round is judged on the explanation too. Saved with your answer.',
      approachReview: 'Your explanations',
    },
    // The interview debrief (flag interviewDebrief, 2026-12-02): one inline
    // card after a passed / failed click on the outcome note. The consent
    // line is its own, default off, and offers nothing in exchange
    // (src/utils/interview-debrief.js).
    interviewDebrief: {
      title: 'What did they ask?',
      sub: 'The question or task, in your own words. Even a rough version helps the next person preparing for the same screen.',
      placeholder: 'e.g. "Monthly active users from an events table, then the share who bought within 7 days."',
      companyLabel: 'Interview:',
      consent: 'You can quote this on SQL Quest without my name',
      consentHelp: 'Off by default. Nothing changes in your account either way.',
      send: 'Send',
      sending: 'Sending…',
      skip: 'Skip',
      thanks: 'Thank you. The founder reads every one of these himself.',
      error: 'It did not send. Try again in a moment.',
    },
    // The hired status asks before it switches (2026-12-06, FB-2026-12-06-1):
    // "Got the offer?" on the Coach opens one question; only the explicit
    // yes writes the status. The `?outcome=passed` dialog shares the answers.
    postHire: {
      gotOffer: 'Got the offer?',
      switchLink: 'Switch to your first 90 days',
      confirmQuestion: 'Did you accept a job offer?',
      confirmWhat: 'If you did, your Coach switches from interview prep to your first 90 days in the job. You can switch back from that card.',
      confirmYes: 'Yes, I accepted an offer',
      confirmNotYet: 'Not yet',
      backToPrep: 'Not hired yet? Back to interview prep',
      offerTitle: 'Did you get the offer?',
      offerBody: 'If you did, SQL Quest switches from interview prep to your first 90 days in the job: real requests from a PM, on real data, where you decide the columns.',
      // The First 90 Days card (ticket titles stay in English: they are data).
      cardEyebrow: 'First 90 Days',
      cardTitle: 'Requests from the business, on real data',
      cardBody: 'A ticket says what someone needs to know, not which columns to return. You pick the grain and the filters; the answer is checked on its figures. {done} of {total} done.',
      ticketDone: 'Done',
      ticketOpen: 'Open',
    },
    authErrors: {
      resetSessionFailed: 'We could not start the password reset. Open the link from the email again; if it keeps failing, request a new one with "Forgot password".',
      resetLinkExpired: 'This password reset link has expired or was already used. Request a new one with "Forgot password".',
    },
  },

  tr: {
    common: {
      all: 'Tümü', save: 'Kaydet', cancel: 'İptal', close: 'Kapat',
      ok: 'Tamam', back: 'Geri', next: 'İleri', previous: 'Önceki',
      submit: 'Gönder', clear: 'Temizle', loading: 'Yükleniyor…',
      yes: 'Evet', no: 'Hayır',
      showing: '{total} {label}\'den {n} tanesi gösteriliyor',
      challenges: 'soru', search: 'Ara',
      free: 'Ücretsiz', pro: 'Pro',
      language: 'Dil',
      wipBadge: 'yakında',
    },

    nav: {
      coach: 'Koç', practice: 'Pratik', interview: 'Mülakat',
      interviewSub: 'Şirkete göre süreli deneme mülakatları',
      board: 'Skor', profile: 'Profil',
      daily: 'Günlük', dailyDone: 'Bitti',
      warmup: 'Isınma', weekly: 'Haftalık',
      thirtyDay: '30 Gün', dayN: 'Gün {n}',
      goals: 'Hedefler',
      practiceLabel: 'Pratik', coachLabel: 'Koç',
    },

    welcome: {
      title: 'Tekrar hoş geldin',
      titleShort: 'Tekrar hoş geldin!',
      lastSessionDaysAgo: 'Son oturum — {n} gün önce',
      lastSessionToday: 'Son oturum — bugün',
      lastSessionYesterday: 'Son oturum — dün',
      attempted: 'DENENEN', solved: 'ÇÖZÜLEN', topFocus: 'ODAK',
      level: 'Seviye {n}',
      resumeLabel: 'Kaldığın yerden devam:',
      pickUpHint: 'Kaldığın yerden devam et.',
      jumpBackIn: 'Geri dön',
      continueColon: 'Devam:',
      continuePrefix: 'Devam: {title}',
    },

    challenges: {
      title: 'SQL Soruları',
      subtitle: 'Becerilerini sınayan LeetCode-tarzı sorular',
      solvedCount: 'Çözülen: {n}/{total}',
      tabChallenges: 'Sorular',
      tabDrills: 'Alıştırmalar',
      tabReadSQL: 'SQL Oku',
    },

    practice: {
      view: 'Görünüm', allChallenges: 'Tüm Sorular', learningPath: 'Öğrenme Yolu',
      // Hata Ayıklama soru tipi (debugQuestions, 2026-11-23)
      debugBadge: 'Hata Ayıkla',
      debugFraming: 'Bunu aşağıdaki görev için bir yapay zekâ asistanı yazdı. Yanlış sonuç döndürüyor.',
      debugSpotPrompt: 'İsteğe bağlı: hatanın olduğunu düşündüğün satırın numarasına dokun.',
      debugSpotRight: 'Satır {line}: evet, hata orada. Şimdi düzelt.',
      debugSpotWrong: 'Satır {line}: hata başka bir yerde. Sorguyu çalıştır ve çıktısını beklenen çıktıyla karşılaştır.',
      debugReset: 'Yapay zekânın sorgusuna dön',
      debugBugWas: 'Hata:',
      debugTrapLink: 'Bu tuzağı ayrıntılı oku',
      debugFilter: 'Hata Ayıkla',
      debugStatsTitle: 'Hata ayıklama pratiği',
      debugStatsSpots: 'Bulunan hatalar: {correct}/{n}',
      debugStatsFixes: 'Çözülen düzeltmeler: {solved}/{n}',
      difficulty: 'Zorluk', status: 'Durum', type: 'Tür',
      easy: 'Kolay', medium: 'Orta', hard: 'Zor',
      unsolved: 'Çözülmedi', started: 'Başladım', solved: 'Çözüldü',
      moreFilters: 'Daha fazla filtre', moreFiltersHide: 'Filtreleri gizle',
      company: 'Şirket', companyAll: 'Tüm şirketler', sector: 'Sektör', skill: 'Beceri',
      activeFilters: 'Aktif filtreler', clearAll: 'Hepsini temizle',
      noResults: 'Bu filtrelere uyan soru yok',
      noResultsHint: 'Yukarıdaki filtrelerden birini kaldırmayı dene.',
      search: 'İsim, id, beceri veya şirket ile ara',
      searchClear: 'Aramayı temizle',
      noSearchResults: 'Eşleşen soru yok',
      noSearchHint: 'Daha kısa bir sorgu, "27" gibi bir id, ya da "join distinct" gibi bir beceri dene.',
      backToChallenges: 'Sorulara Dön',
      tutorOff: 'Koç: Kapalı', tutorSmart: 'Koç: Akıllı', tutorCoach: 'Koç: Tam',
      tutorOffMsg: 'Canlı Koç kapatıldı — şimdi tek başına uçuyorsun.',
      tutorSmartMsg: 'Akıllı mod: yalnız yanlış cevap sonrası söyleyeceğim.',
      tutorCoachMsg: 'Tam mod: yazarken seni izleyip yaygın tuzakları uyaracağım.',
      exitDrill: 'Drill\'den Çık',
      prevButton: 'Önceki',
      nextQuestion: 'Sonraki Soru',
      finishDrill: 'Drill\'i Bitir',
      drillNext: 'Sonraki ({n}/{total})',
      positionOf: '/',
      solvedBadge: 'Çözüldü',
      stepRead: 'Soruyu Oku',
      stepWrite: 'Sorgunu Yaz',
      stepCheck: 'Sonucu Kontrol Et',
      stepCheckHint: '“Çalıştır” sorgunun satırlarını gösterir, “Gönder” puanlar.',
      stepNext: 'Sonraki Soru',
      realIdTip: 'Arama kutusu ID ile eşleşir — yazınca doğrudan buraya gelirsin.',
      recommendedFilterOn: 'Yalnızca önerilen aşaman gösteriliyor.',
      recommendedFilterShowAll: '{n} sorunun tamamını göster',
      stuckTitle: 'Bu soruda üçüncü denemen.',
      stuckQ: 'Soru mu belirsiz, yoksa sadece zor mu?',
      stuckUnclear: 'Soru belirsiz',
      stuckHard: 'Sadece zor',
      stuckBug: 'Bir şey bozuk görünüyor',
      stuckThanks: 'Not alındı — teşekkürler. Doğrudan soruyu yazan kişiye gidiyor.',
      stuckAddSentence: 'Bir cümle ekle',
      errorTitle: 'Sorgu çalışmadı',
      errorDesc: 'Bu bir veritabanı hatası, yanlış cevap değil — serin bozulmadı. Sorguyu düzeltip tekrar çalıştır.',
      dialectChip: 'SQLite ile puanlanır',
      dialectTip: 'Sorgun tarayıcıda SQLite üzerinde çalışır. MySQL\'in GROUP_CONCAT(... SEPARATOR ...) veya Postgres\'in STRING_AGG / :: yazımları burada çalışmaz — aynı fikir, farklı yazım.',
      tablesUsed: 'Kullanılan Tablolar',
      skillsPracticedShow: 'Pratiği yapılan beceriler ({n})',
      skillsPracticedShown: 'Pratiği yapılan beceriler:',
      reveal: 'Göster',
      hideShort: 'Gizle',
      example: 'Örnek',
      exampleInput: 'Giriş:',
      exampleOutput: 'Çıktı:',
      showStructure: 'Yapıyı Göster',
      hideStructure: 'Yapıyı Gizle',
      showHint: 'İpucunu Göster',
      hideHint: 'İpucunu Gizle',
      sampleData: 'Örnek Veri',
      firstNRows: '(ilk 3 satır)',
      run: 'Çalıştır',
      submit: 'Gönder',
      helpShort: 'Yardım',
      hideAlt: 'Gizle',
      editorPlaceholder: 'SQL çözümünü buraya yaz...',
      // The Turkish button reads "Çalıştır", so the line names that, not "Run".
      runBarFirstHint: 'Tabloyu görmek için Çalıştır\'a dokun',
      runnableStarterLine: 'Önce veriyi görmek için Çalıştır\'a bas.',
      expectedOutput: 'Beklenen Çıktı ({n} satır)',
      logIn: 'Giriş Yap',
      logInTooltip: 'Hesabın var mı? Giriş yap, buradaki ilerlemen seninle gelir.',
      playingAsGuest: 'Misafir Modu',
      progressNotSaved: 'Yalnız bu tarayıcıda kayıtlı. Her cihazdan erişmek için ücretsiz hesap oluştur.',
      saveProgressBtn: 'İlerlemeyi Kaydet',
      allSkills: 'Tüm Beceriler (en zayıf → en güçlü)',
      newScoreTag: 'Yeni',
      fix5: '5 Soru Çöz →',
      fix5Tooltip: '{topic} eksiğini kapat — 5 odaklı soru',
      studyWithTutor: 'AI Tutor ile çalış',
      last30Days: 'Son 30 günün',
      last30Empty: 'Birkaç soru çöz ve geri dön — son 30 gündeki beceri pratiğin burada sparkline olarak görünecek.',
      cumulativePerSkill: 'Beceri başına kümülatif çözüm',
      sparklineHelp: 'Her sparkline son 30 gündeki kümülatif çözümlerini gösterir. Eğri dikleşiyorsa o beceride hızlanıyorsun demektir.',
      improvementTips: 'Geliştirme İpuçları',
      drillInCoach: "Coach'ta Pratik Yap →",
      allSkillsAbove50: 'Tüm becerilerin %50 üstünde! Ustalaşmak için pratiğe devam.',
      freeTrialAvailable: 'Ücretsiz Deneme Mevcut',
      freeTrialSub: 'SQL Fundamentals mülakatını ücretsiz dene! Tüm mülakatlar için Pro\'ya geç.',
      whatNumbersMean: 'Bu sayılar ne anlama geliyor',
      scoringIntro: 'Her beceri beş sinyale göre 0–100 arası puanlanır:',
      signalSuccessRate: 'Başarı oranı',
      signalSuccessRateDesc: 'doğru gönderimlerinin toplam denemelere oranı',
      signalDifficulty: 'Zorluk',
      signalDifficultyDesc: 'zor sorular daha çok sayar',
      signalCoverage: 'Kapsam',
      signalCoverageDesc: 'bu beceriden çözdüğün soruların yüzdesi',
      signalSpeed: 'Hız',
      signalSpeedDesc: 'ne kadar çabuk çözüyorsun',
      signalHintPenalty: 'İpucu cezası',
      signalHintPenaltyDesc: 'her ipucu için küçük düşüş (max 20)',
      tierUnpracticed: 'Henüz pratik yapılmamış',
      tierBuilding: 'Yetkinlik geliştiriliyor',
      tierReady: 'Mülakata hazır',
      basedOnSolves: '{n} çözüm, {sessions} pratik oturumu temel alındı.',
      decayNote: 'Pratik durdurulursa puanlar zamanla düşer (spaced-repetition farkındalıklı).',
      cumulativeSolveCount: '{n} çözüm',
      cumulativeSolveCountOne: '1 çözüm',
      xpEarned: '+{n} XP kazanıldı',
      xpToEarn: '+{n} XP',
      startedTag: 'Başladı',
      proLockedBadge: 'Pro',
      skillDrillHeader: 'Beceri Drilli',
      questionLabel: 'Soru',
      acceptedTitle: 'Kabul Edildi!',
      acceptedDescXP: 'Çözümün doğru. +{n} XP',
      showStructurePenalty: '(Yapıyı Göster kullanıldı, -%15)',
      wrongTitle: 'Yanlış Cevap',
      wrongDesc: 'Çıktın beklenen sonucu eşlemiyor. Tekrar dene!',
      whatsNext: 'Sıradaki?',
      nextSameDiff: 'Sonraki {difficulty} →',
      tryHarderDiff: '{difficulty} dene ⬆',
      appTourPrompt: 'Süper! SQL Quest\'in geri kalanını hızlıca gezdireyim mi?',
      appTourPromptSub: '60 saniye — Coach, Mülakat, Liderlik, Profil.',
      takeTourBtn: 'Tura başla',
      bootSettingUp: 'SQL Quest hazırlanıyor',
      bootLoadingEngine: 'SQL motoru yükleniyor',
      bootPreparingDatasets: 'Veri kümeleri hazırlanıyor',
      lazyDatasetLoading: 'Veri kümesi yükleniyor…',
      lazyDatasetFailed: 'Veri kümesi yüklenemedi.',
      lazyDatasetRetry: 'Tekrar dene',
      lazyDatasetDismiss: 'Kapat',
      bootReadyToGo: 'Hazır',
      resultErrorLabel: 'Hata',
      resultNoResults: 'Sonuç yok',
      allDoneToday: 'Bugünkü görevler tamam!',
      newRankAchieved: 'Yeni rütbe açıldı!',
      achievementBadge: 'Başarı!',
      practiceWithRealData: 'Kişiselleştirilmiş SQL mülakat pratiği. Skillmap eksiğini bulur, koç sıradaki soruyu seçer.',
      statInterviewQuestions: 'Mülakat sorusu',
      statCompanySets: 'Şirket seti',
      statCoachValue: 'AI',
      statCoachLabel: 'Her sorguda koç',
      overallStats: 'Genel İstatistikler',
      totalXp: 'Toplam XP',
      challengesSolvedLabel: 'Çözülen Sorular',
      queriesRun: 'Çalıştırılan Sorgular',
      dayStreak: 'Günlük Seri',
      aiTutorProgress: 'AI Tutor İlerlemesi',
      lessonsCompleted: 'Tamamlanan Dersler',
      retryMode: '(Tekrar Modu)',
      practiceModeTag: 'Pratik Modu',
      noTimeLimit: 'Süre Sınırsız',
      questionGuide: 'Bu soru {used} · önerilen {guide}',
      questionGuideNote: 'Öneri, sınır değil. Mock\'u yalnızca toplam süre bitirir.',
      totalTimeLabel: 'Toplam',
      quitInterview: '✕ Çık',
      quitConfirm: 'Çıkmak istediğine emin misin? İlerlemen kaydedilecek.',
      questionPrefix: 'Soru {n}: {title}',
      pointsLabelShort: 'puan',
      availableTables: 'Tablolar ve Kolonlar',
      expectedOutputPreview: 'Beklenen Çıktı Önizlemesi',
      conceptsLabel: 'Konseptler',
      yourSqlQuery: 'SQL Sorgun:',
      sqlPlaceholder: 'SQL sorgunu buraya yaz...',
      chooseOneAnswer: 'Bir cevap seç:',
      sqlScratchpad: 'SQL karalama alanı',
      correctAnswerLabel: 'Doğru cevap',
      hintCounter: 'İpucu ({used}/{total})',
      hintPenalty: '(-%15 puan)',
      hintConfirmQ: 'İpucu kullanılsın mı? Bu sorudan {n} puan düşer.',
      companySetMatched: 'Bunlar, adayların {company} için anlattığı konulara eşleştirilmiş SQL Quest sorularıdır — {company}\'ın sorduğu sorular değil.',
      companySetSourced: 'Adayların anlattığı {company} ekranı için, onlarınkine benzer veri üzerine yazılmış bir set — yine de SQL Quest\'in kendi soruları, {company}\'ınkiler değil.',
      companySetGeneral: 'Bunlar {bank} soruluk bankadan konuya göre etiketlenmiş SQL Quest sorularıdır, {company} mülakatına göre modellenmemiştir — elimizde tarihli, herkese açık bir kaynak yok; bu, {company}\'ın çalıştığı türde veri üzerinde genel pratiktir.',
      hintConfirmYes: 'İpucunu kullan',
      hintConfirmNo: 'Şimdi değil',
      analyticsTitle: 'Mülakat Performans Analitiği',
      noAnalyticsTitle: 'Henüz mülakat verisi yok',
      noAnalyticsSub: 'Performans analitiğini görmek için bazı mülakatları tamamla!',
      closeBtn: 'Kapat',
    },

    coach: {
      title: 'Koç', subtitle: 'Adaptif öğrenme yolu',
      pickGoal: 'Hedef seç', startNow: 'Şimdi başla',
      yourNextStep: 'Sıradaki adımın', allCaughtUp: 'Tamamladın — yeni bir hedef seç.',
      quickDrill: 'HIZLI ALIŞTIRMA', yourWeakestSkill: 'EN ZAYIF BECERİN',
      drillIt: 'Çalış →',
      drillSubtitle: 'Tek odaklı soru. Buradaki çözümler radarda {mult}× sayılır.',
      focusTracks: 'Odak Yolları',
      focusTracksHelp: 'Belirli bir beceriyi ustalaşmak için seçilmiş soru patikaları. Sırayla çöz: temellerden mülakat seviyesine en pürüzsüz geçiş.',
      solvedFraction: '{n} / {total} çözüldü',
      yourGoal: 'Hedefin',
      takePlacement: 'Seviye testi', retakePlacement: 'Seviyeyi yenile',
      changeGoal: 'Hedefi değiştir',
      changeGoalConfirm: 'Hedefi değiştirmek mi? Radarın kalır ama bu hedefteki adımların sıfırlanır.',
      pctComplete: '%{n} tamamlandı',
      stepOf: 'Adım {n} / {m}',
      upNext: 'Sırada',
      xpChip: '+{n} XP',
      skillRadar: 'Beceri radarı',
      radarOverall: 'Genel {n} / 100',
      weakestThree: 'En zayıf üç',
      radarEmpty: 'İlk çözümlerin bunu çizer.',
      skillmapEmptyTitle: 'Beceri Radarın Burada Başlıyor',
      skillmapEmptyBody: 'Dokuz SQL becerisi, 0–100 arası puan. Çözdüğün her soru kullandığı becerileri puanlar; en zayıf olanlar sıradaki çalışmanı gösterir.',
      skillmapLegendStrong: '70 ve üstü: güçlü',
      skillmapLegendMid: '40–69: yolda',
      skillmapLegendWeak: '40\'ın altı: sıradaki çalışma',
      skillmapLegendNew: 'Gri: henüz başlanmadı',
      skillmapStart: 'İlk sorunu çöz',
      skillmapWeakest: 'Sıradaki: {skill} becerini geliştir',
      retrievalDue: 'Bugün · aralıklı tekrar',
      retrievalDueSub: 'Zayıf beceriler 3, 7 ve 14 gün sonra geri gelir. Her biri için, gösterdiğin seviyede bir soru.',
      retrievalSince: '{n} gündür çalışmadın',
      retrievalStart: 'Hatırla',
      debugDoorEyebrow: 'Hata ayıklama pratiği',
      debugDoorTitle: 'Yapay zekânın yazdığı bir sorguyu düzelt',
      debugDoorWhy: 'Bazı mülakatlarda artık başkasının yazdığı bir sorguyu düzeltmek isteniyor; işte o sorgu çoğu zaman bir yapay zekânın. Buradakilerin her biri yanlış cevap döndürüyor: hatayı bul ve düzelt.',
      debugDoorCTA: 'Düzelt',
      debugDoorSeeAll: '{n} tanesini gör',
      debugDoorLocked: 'Pro ile açılır',
      perDay: 'günde {n}',
      streakDays: '{n} günlük seri',
      solvesCount: '{n} çözüldü',
      forYou: 'Senin için:',
    },

    auth: {
      login: 'Giriş yap', signup: 'Kayıt ol', logout: 'Çıkış',
      username: 'Kullanıcı adı', password: 'Şifre',
      forgotPassword: 'Şifremi unuttum',
      orContinueAs: 'Ya da misafir olarak devam et',
      welcome: 'SQL Quest\'e hoş geldin',
    },

    settings: {
      title: 'Ayarlar', preferences: 'Tercihler',
      languageHelp: 'Tercih ettiğin dili seç. Uygulama otomatik olarak yenilenecek.',
    },

    feedback: {
      openAria: 'Geri bildirim gönder veya soru sor',
      title: 'Ne olursa yaz',
      subtitle: 'Hata, kafa karıştıran bir soru, eksik bir özellik ya da sadece takıldın — bir insana ulaşıyor.',
      placeholder: 'Aklında ne var?',
      topicBug: 'Bir şey bozuldu',
      topicConfusing: 'Bir soru kafamı karıştırdı',
      topicIdea: 'Bir özellik istiyorum',
      topicOther: 'Başka bir şey',
      placeholderBug: 'Ne yaptın, bunun yerine ne oldu?',
      placeholderConfusing: 'Hangi soru ve neresi belirsizdi?',
      placeholderIdea: 'Ne eklerdin ve bu sana ne kazandırırdı?',
      placeholderOther: 'Aklında ne var?',
      placeholderReview: 'Ne işe yaradı, ne yaramadı, kullanmayı düşünen birine ne söylerdin?',
      placeholderTutoring: 'Birebir seansta ne üzerinde çalışmak istersin, mülakat tarihin var mı? Cevap yazabilmem için e-posta bırak.',
      placeholderCourseSet: 'Dersinin SQL sırası, konu konu. O sırayla bir set kurarım.',
      emailPlaceholder: 'E-posta (isteğe bağlı — sadece cevap yazabilelim diye)',
      quoteConsent: 'Bunu sitede alıntılayabilirsin',
      quoteConsentHelp: 'Varsayılan olarak kapalı. İşaretlesen de işaretlemesen de hesabında hiçbir şey değişmez.',
      quoteNamePlaceholder: 'Alıntıda görünecek isim (isteğe bağlı)',
      send: 'Gönder',
      sending: 'Gönderiliyor…',
      thanks: 'Ulaştı — teşekkürler',
      thanksBody: 'Hepsini okuyoruz.',
      error: 'Gönderilemedi. Bağlantını kontrol edip tekrar dene.',
      exitQ: 'Seni ne durdurdu?',
      exitTooExpensive: 'Çok pahalı',
      exitNotReady: 'Henüz hazır değilim',
      exitMoreFree: 'Daha fazla ücretsiz pratik istiyorum',
      exitNotWhatINeed: 'İhtiyacım olan bu değil',
      exitOther: 'Diğer',
      exitOtherPlaceholder: 'Birkaç kelimeyle (isteğe bağlı)',
      stuckPromptQ: 'Burada ne belirsiz?',
      stuckPromptPlaceholder: 'Bir satır yeter',
      day2Q: "SQL Quest'i senin için daha iyi yapacak tek bir şey?",
      day2Placeholder: 'Bir satır yeter',
      promptSkip: 'Geç',
      promptSend: 'Gönder',
      promptThanks: 'Teşekkürler. Bunu bir insan okuyor.',
      leastReadyQ: 'Gerçek mülakatın hangi kısmına en az hazır hissediyorsun?',
      lrTimePressure: 'Süre baskısı altında doğru SQL yazmak',
      lrWindowFunctions: 'Window fonksiyonları ve sıralama',
      lrJoinsAggregation: 'Çift saymadan JOIN ve GROUP BY',
      lrBusinessQuestion: 'İş sorusunu sorguya çevirmek',
      lrExplaining: 'Yaklaşımımı sesli anlatmak',
      lrEdgeCases: 'NULL, tarih ve uç durumlar',
      lrNoInterview: 'Mülakata hazırlanmıyorum',
      lrOther: 'Başka bir şey',
      leastReadyOtherPlaceholder: 'Birkaç kelimeyle',
      debriefQ: 'Keşke daha çok neye çalışsaydım?',
      debriefPlaceholder: 'Bir satır yeter',
      outcomeAskQ: 'Mülakatın oldu mu?',
      outcomeAskPassed: 'Evet, iyi geçti',
      outcomeAskFailed: 'Evet, bu sefer olmadı',
      outcomeAskNotYet: 'Henüz değil',
      tutorLineBefore: 'Bu kutu kurucuya gider. Bu sorguyla ilgili yardım için ',
      tutorLineLink: 'tutor',
      tutorLineAfter: ' hemen cevap verir.',
    },

    checkoutReturn: {
      title: 'Ödemeyi tamamlamadın.',
      titleNotOpened: 'Ödeme sayfası açılmadı.',
      back: 'Ödemeye geri dön',
      notNow: 'Şimdi değil',
      question: 'Seni ne durdurdu?',
      tooExpensive: 'Çok pahalı',
      cardProblem: 'Kartım çalışmadı',
      noCardYet: 'Kart girmek istemedim',
      justLooking: 'Sadece bakıyordum',
      other: 'Başka bir şey',
      placeholder: 'Birkaç kelimeyle (isteğe bağlı)',
      send: 'Gönder',
      thanks: 'Teşekkürler. Bunu bir insan okuyor.',
      error: 'Gönderilemedi. Bağlantını kontrol edip tekrar dene.',
    },

    review: {
      title: 'Bunu bir yerde yüksek sesle söyler misin?',
      body: 'Burada {n} soru çözdün. Bu siteyi başkalarının bulmasının başlıca yolu herkese açık bir değerlendirme — siteyi tek kişi yapıyor ve reklam bütçesi yok.',
      privacy: 'Değerlendirmeler bize değil Trustpilot’a gidiyor. Kimin ne yazdığını göremiyoruz ve ne yazarsan yaz hesabında hiçbir şey değişmiyor.',
      cta: 'Herkese açık değerlendirme yaz',
      ctaPlatform: '{platform} üzerinde değerlendir',
      privateNote: 'Bunun yerine bana özel not gönder',
      dismiss: 'Teşekkürler, istemiyorum',
      dismissAria: 'Bir daha sorma',
      copyLink: 'Profil linkini kopyala',
    },

    profile: {
      tabSkills: 'Beceriler', tabAchievements: 'Başarımlar', tabReports: 'Raporlar',
      skillMapTitle: 'SQL Beceri Haritası',
      yourArchetype: 'TARZIN',
      profileBtn: 'Profil', shareBtn: 'Görseli kopyala',
      copyLinkBtn: 'Linki kopyala', linkCopied: 'Link kopyalandı',
      linkCopiedBody: 'İstediğin yere yapıştır — radar kartın olarak açılır.',
      proficiency: 'SQL Yetkinliği',
      proficiencyBeginner: 'Başlangıç', proficiencyIntermediate: 'Orta',
      proficiencyAdvanced: 'İleri', proficiencyExpert: 'Uzman',
      countStrong: 'Güçlü', countModerate: 'Orta',
      countWeak: 'Zayıf', countNew: 'Yeni',
      yourShape: 'ŞEKLİN',
      modalTitle: 'Profil',
      guestUser: 'Misafir Kullanıcı',
      notSaved: 'Kaydedilmedi',
      synced: 'Eşitlendi',
      localOnly: 'Yerel',
      progressNotSaved: 'Yalnız bu tarayıcıda kayıtlı',
      progressNotSavedDesc: 'Ücretsiz hesap aç, {xp} XP\'ni ve {n} çözdüğün soruyu yalnız burada değil her cihazda tut.',
      createAccountCTA: 'Hesap Aç ve İlerlemeyi Kaydet',
      statQueries: 'Sorgu', statChallenges: 'Soru',
      statAiLessons: 'AI Dersi', statAchievements: 'Başarım',
      shareSectionTitle: 'İlerlemeni Paylaş',
      shareSectionSubtitle: 'SQL becerilerini sergile, başkalarına öğrenme ilhamı ver!',
      btnProgressCard: 'İlerleme Kartı',
      btnStreakBadge: 'Seri Rozeti',
      btnCertificate: '30 Günlük Sertifika',
      inviteSectionTitle: 'Arkadaş Davet Et — XP Kazan',
      inviteSectionSubtitle: 'Arkadaşın kayıt olduğunda her ikiniz de +250 XP kazanırsınız!',
      copy: 'Kopyala', copied: 'Davet bağlantısı kopyalandı!',
      friendsJoined: '{n} arkadaş katıldı',
      friendJoined: '1 arkadaş katıldı',
      viewReferralHub: 'Davet Merkezi →',
      subscriptionTitle: 'Abonelik',
      planFree: 'Ücretsiz Plan',
      planMonthly: 'Aylık', planAnnual: 'Yıllık', planLifetime: 'Ömür Boyu', planPilot: 'Pilot', planEducator: 'Eğitmen',
      planValidForever: 'Süresiz geçerli',
      planRenewsOn: '{date} tarihinde yenilenir ({n} gün)',
      planExpiresOn: '{date} tarihinde sona erer ({n} gün)',
      autoRenewLabel: 'Otomatik yenileme:',
      autoRenewOn: 'AÇIK', autoRenewOff: 'KAPALI',
      manageSubscription: 'Aboneliği yönet',
      planUpgrade: 'Yükselt',
      planManage: 'Yönet',
      planUpgradePrompt: 'Tüm mülakatların kilidini açmak için Pro\'ya geç',
      recentQueries: 'Son Sorgular',
      noQueries: 'Henüz sorgu yok',
      changePassword: 'Şifreyi Değiştir',
      currentPassword: 'Mevcut Şifre',
      newPassword: 'Yeni Şifre',
      confirmPassword: 'Yeni Şifreyi Onayla',
      cancelChange: 'İptal',
    },

    archetypes: {
      explorer_name: 'Kâşif',
      explorer_tagline: 'Araziyi haritalandırıyorsun. Her çözüm şeklini biraz daha keskinleştirir.',
      explorer_taglineEmpty: 'Yeni başlangıç. Şeklin bir sonraki çözümünle ortaya çıkacak.',
      window_wizard_name: 'Pencere Büyücüsü',
      window_wizard_tagline: 'ROW_NUMBER, RANK, LAG — başkalarının kaçırdığı örüntüleri görürsün.',
      join_master_name: 'JOIN Ustası',
      join_master_tagline: 'Tabloları nefes alır gibi birleştiriyorsun.',
      aggregation_ace_name: 'Toplama Şampiyonu',
      aggregation_ace_tagline: 'COUNT, SUM, GROUP — sayılar sana boyun eğer.',
      logic_surgeon_name: 'Mantık Cerrahı',
      logic_surgeon_tagline: 'Koşullu mantık, iç içe hassasiyet. Her uç durum hesaba katılmış.',
      null_whisperer_name: 'NULL Fısıldayıcısı',
      null_whisperer_tagline: 'Başkalarının takıldığı yerde sen boş hücreleri açıkça görürsün.',
      data_wrangler_name: 'Veri Sihirbazı',
      data_wrangler_tagline: 'String\'ler ve tarihler ellerinde balmumu gibi.',
      full_stack_name: 'Tam Donanımlı Analist',
      full_stack_tagline: 'Her alanda güçlüsün. Zayıf nokta yok.',
      journey_person_name: 'Yolcu',
      journey_person_tagline: 'Geniş tabanlı, her beceride seviye atlıyorsun.',
      apprentice_name: 'Çırak',
      apprentice_tagline: 'Temeller oturuyor. Momentum biriyor.',
    },

    daily: {
      title: 'Günlük Soru',
      headerMeta: '{day} • {topic} • {difficulty}',
      streakLabel: '{n} günlük seri',
      reminderSettings: 'Hatırlatma ayarları',
      reminderTitle: 'Bir Günü Bile Kaçırma',
      reminderSubtitle: 'Her gün 11:00 (GMT+3)',
      browserNotify: 'Tarayıcı Bildirimi',
      notificationsOn: '✓ Bildirimler Açık',
      googleCalendar: 'Google Takvim',
      notificationsEnabled: 'Tarayıcı bildirimleri açıldı!',
      recommendedDifficulty: 'Önerilen Zorluk',
      basedOnPerformance: 'Performansına göre',
      easy: 'Kolay', medium: 'Orta', hard: 'Zor',
      recommendedHint: '★ Önerilen: {diff} • İstediğin zaman değiştirebilirsin',
      strugglingTitle: 'Zor bir hafta mı?',
      strugglingMsg: 'Sorun değil — böyle öğreniriz! Bugün momentumu yeniden kurmak için daha kolay bir soru denemek ister misin?',
      tryEasy: 'Evet, Kolay deneyeyim',
      keepDifficulty: 'Mevcut zorluğu koru',
      stepWarmup: 'Isınma',
      stepChallenge: 'Soru',
      stepWarmupBadge: 'Adım 1: Isınma',
      stepWarmupTime: '30 saniye',
      stepChallengeBadge: 'Adım 2: SQL Sorusu',
      avgSolve: 'Ort. çözüm: {range} dk',
      solveRate: '%{pct} çözüm oranı',
      xpAward: '+{n} XP',
      shareProgress: 'İlerlemeyi Paylaş',
      checkAnswer: 'Cevabı Kontrol Et',
      continueToChallenge: 'Soruya Devam →',
    },

    board: {
      title: 'Sıralama',
      shareBtn: 'Paylaş', inviteBtn: 'Davet et',
      league: 'Ligi',
      yourPlace: '{total} kişi içinde #{rank}',
      notPlacedYet: 'Bir soru çöz, yerini al',
      toNextTier: '{tier} ligine {xp} XP',
      rankGrandmaster: 'Büyük Usta', rankMaster: 'Usta',
      rankExpert: 'Uzman', rankAdvanced: 'İleri',
      rankIntermediate: 'Orta', rankBeginner: 'Başlangıç',
    },


    goals: {
      title: 'Haftalık Hedefler',
      empty: 'Henüz hedef yok. Aşağıdan bir tane ekle!',
      addNew: 'Yeni hedef ekle (en fazla 3 aktif):',
      passInterviews: '2 Mülakat Geç',
      solveChallenges: '5 Soru Çöz',
      earnXP: '500 XP Kazan',
      streak5: '5 Günlük Seri',
      close: 'Kapat',
    },

    lessons: {
      title: 'Dersler',
      lesson_1: 'SQL\'e Giriş',
      lesson_2: 'SELECT Komutu',
      lesson_3: 'WHERE ile Filtreleme',
      lesson_4: 'Koşulları Birleştirme',
      lesson_5: 'Sonuçları Sıralama',
      lesson_6: 'Toplama Fonksiyonları',
      lesson_7: 'GROUP BY',
      lesson_8: 'HAVING Cümlesi',
      lesson_9: 'JOIN Temelleri',
      lesson_10: 'İleri Seviye Sorgular',
      topic_1: 'SQL nedir ve neden önemli',
      topic_2: 'Tablolardan veri çekmek',
      topic_3: 'Koşullarla veri filtrelemek',
      topic_4: 'AND, OR ile filtreleri birleştirmek',
      topic_5: 'ORDER BY ile veri sıralamak',
      topic_6: 'COUNT, SUM, AVG, MIN, MAX ile istatistik hesaplamak',
      topic_7: 'Toplu analiz için veriyi gruplamak',
      topic_8: 'Gruplanmış veriyi filtrelemek',
      topic_9: 'Birden fazla tablodan veri birleştirmek',
      topic_10: 'Alt sorgular ve karmaşık analiz',
    },

    aiTutor: {
      hubTitle: 'AI SQL Koçu',
      hubSubtitle: 'Kişisel AI koçunla SQL\'i interaktif öğren. Her ders öğretim, örnekler ve gerçek zamanlı geri bildirimle pratik sorular içerir.',
      welcomeBack: 'Tekrar hoş geldin!',
      completedFraction: '{total} dersten {n} tanesini tamamladın',
      continueLearning: 'Öğrenmeye Devam →',
      startOver: 'Baştan Başla',
      startLearning: 'Öğrenmeye Başla →',
      reviewLessons: 'Dersleri Tekrar Et',
      allDone: 'Tüm dersler tamamlandı!',
      statLessons: 'Ders',
      statInteractive: 'İnteraktif',
      statInteractiveSub: 'Öğretim',
      statRealtime: 'Gerçek Zamanlı',
      statRealtimeSub: 'Geri Bildirim',
      statXpPerLesson: 'Ders Başına',
      aiLessonsHeader: 'AI Dersleri',
      aiTutorActive: 'AI Koç Aktif',
      dailyAiCalls: 'Günlük AI Hakkı',
      upgradeForMore: '⬆ Daha fazla hak için Pro\'ya geç',
      lessonsCompletedFraction: '{n}/{total} tamamlandı',
      currentSession: 'Mevcut Oturum',
      coding: 'Kodlama:',
      totalAsked: 'Toplam soru:',
      concepts: 'Kavramlar:',
      attempts: 'Denemeler:',
      phase: 'Aşama:',
      phaseConceptCheck: 'Kavram Kontrolü',
      phaseReview: 'İnceleme',
      get3InRowPractice: 'İlerlemek için art arda 3 doğru cevap ver!',
      get3CorrectComplete: 'Dersi tamamlamak için 3 doğru cevap ver!',
      yourSqlSkills: 'SQL Becerilerin',
      totalPractice: 'Toplam Pratik:',
      questionsCount: '{n} soru',
      successRate: 'Başarı Oranı:',
      lessonPrefix: 'Ders {n}',
      backToLessons: '← Derslere Dön',
      studySession: 'Çalışma Oturumu',
      tutorBadge: 'AI Koç',
      send: 'Gönder',
      restart: '↺ Yeniden Başla',
      continueConvo: 'Sohbete devam et...',
      placeholderIntro: 'Başlamak için "hazırım" yaz...',
      placeholderTeaching: 'Soru sor ya da hazır olduğunda "pratik" yaz...',
      placeholderPractice: 'Aşağıdaki SQL Alanını kullan ya da ipucu iste...',
      placeholderFeedback: 'Devam et ya da "Kavram Kontrolünü Başlat" tıkla...',
      placeholderComprehension: 'Kavramı kendi cümlenle anlat...',
      sandboxTitle: 'SQL Alanı',
      sandboxSubtitle: 'İstediğin zaman sorgu dene • Tablo: {table}',
      sandboxPlaceholder: 'Veriyi keşfetmek için buraya SQL yaz... (Ctrl+Enter ile çalıştır)',
      sandboxRun: 'Çalıştır',
      sandboxUseAsAnswer: 'Cevap Olarak Kullan',
      runQueryHint: 'Sonuçları görmek için bir sorgu çalıştır',
      availableColumns: 'Mevcut sütunlar:',
      submitTitle: 'Cevabını Gönder',
      submitSubtitle: 'Önce aşağıdaki SQL Alanında test et!',
      submitDesc: 'Cevabından eminsen buraya yapıştır ve AI geri bildirimi için gönder.',
      submitPlaceholder: 'Son SQL cevabını buraya yapıştır...',
      btnTest: 'Test Et',
      btnSubmit: 'Cevabı Gönder',
      phaseHook: 'Kanca',
      phaseProbe: 'Yoklama',
      phaseAttempt: 'Dene',
      phaseDiscover: 'Keşfet',
      phaseReveal: 'Kavram',
      phasePractice: 'Pratik',
      phaseFeedback: 'Geri Bildirim',
      phaseMastery: 'Ustalık',
      phaseIntro: 'Giriş',
      phaseTeaching: 'Öğrenme',
      phaseComprehension: 'Kavrama',
      phaseStudy: 'Çalışma',
      phaseComplete: 'Tamamlandı',
      phaseDefault: 'İnceleme',
      btnReady: 'Hazırım! →',
      btnReadyToPractice: 'Pratiğe hazırım →',
      btnNextQuestion: 'Sonraki soru →',
      btnNextLesson: 'Sonraki Ders →',
      btnHint: 'İpucu al',
      btnHintShort: 'İpucu',
      btnIDontKnow: 'Bilmiyorum',
      btnShowAnswer: 'Cevabı göster',
      btnBuildStepByStep: 'Adım adım kur',
      btnStartMasteryCheck: 'Ustalık Sınavını Başlat',
      btnTeachItBack: 'Sahip olduğunu kanıtlamak için bana öğret',
      streakLabel: 'Seri: {n}/3',
      discoveryLabel: 'Keşif {n}/2',
      buildingStep: 'Adım {n}/6 kuruluyor',
      exitGuided: 'Rehberli moddan çık',
      tryWritingHint: 'Yukarıya SQL yazmayı dene ya da yardım iste!',
    },

    pro: {
      coachStripLine: "Ücretsiz plan Coach'u içerir. Pro; günlük tavanı kalkmış AI Tutor, Zor sorular ve tüm mülakat bankasını ekler.",
      coachStripLineQuota: "Ücretsiz plan Coach'u ve {quota} challenge çözümünü içerir. Pro; Zor sorular dahil tüm bankayı, günlük tavanı kalkmış AI Tutor'u ve tüm mülakat bankasını açar.",
      coachStripCTA: 'Planları gör',
      paySuccessTitle: 'Artık Pro’sun.',
      paySuccessBody: 'Ödeme onaylandı — {plan} planın aktif. Tüm Pro özellikler açık.',
      payPendingTitle: 'Ödeme alındı',
      payPendingBody: 'Aktivasyon bir dakika sürebilir. Çalışmaya devam et — Pro otomatik açılacak.',
      payVerifyCTA: 'Şimdi kontrol et',
      payVerifyChecking: 'Kontrol ediliyor…',
      payVerifyNotFound: 'Ödemeyi henüz göremiyoruz. Genelde bir dakika içinde düşer — düşmezse Stripe makbuzunu yanıtla, Göktuğ elle halleder.',
      paySuccessCTA: 'Çalışmaya başla →',
      payGuestCTA: 'Pro’yu sonsuza dek korumak için ücretsiz hesap aç',
      payLater: 'Sonra — çalışmaya devam',
      payGuestSignupTitle: 'Ödeme onaylandı!',
      payGuestSignupBody: 'Hesabını şimdi oluştur — Pro’n her cihazda sonsuza dek senin olsun.',
      debugFeature: "AI'ın yazdığı sorguyu düzelt: Hata Ayıklama seti.",
    },
    coachNext: {
      label: 'Sıradaki adım',
      lesson: 'Ders',
      challenge: 'Soru',
      drill: 'Alıştırma: {skill}',
      mastery: 'Ustalık Sınavı: {skill}',
      retrieval: 'Hatırlama Kontrolü',
      reasonLesson: 'Önce bu kavramı öğren — sonraki soruları kilidini açacak.',
      reasonChallenge: 'Öğrendiklerini gerçek bir soruda uygula.',
      reasonDrillScored: '{skill} alıştırması — radarın {score}/100 gösteriyor.',
      reasonDrillBlind: '{skill} için 5 odaklı soru çöz.',
      reasonMastery: '{skill} ustalığını kanıtla — {n} yeni soru çöz{level}.',
      reasonMasteryLevel: ', en az {level} seviyesinde',
      reasonRetrieval: 'Yarın gel ve bu beceriden bir soru çöz — hatırlama tekrar okumaktan iyidir.',
      reasonGeneric: 'Sıradaki adım.',
      placementBadge: 'Seviye Tespiti · radarını kalibre eder',
      placementAnswered: '{total} sorudan {n} tanesi cevaplandı',
      skipPlacement: 'Seviye testini atla',
      startCTA: 'Başla →',
      continueCTA: 'Devam →',
      graduated: 'Mezun oldun!',
    },

    paywall: {
      coachReason: 'Zor bir soruya hazırsın — bu ücretsiz.',
      previewPill: 'Ücretsiz önizleme',
      bannerLeadOne: '{hard} Zor sorudan {n} tanesi ücretsiz önizleme',
      bannerLeadMany: '{hard} Zor sorudan {n} tanesi ücretsiz önizleme',
      bannerTail: ' — açık satırlar en üstte. Pro’ya karar vermeden önce onları çöz.',
      bannerCounter: '{n} önizlemeden {x} tanesi çözüldü',
      beatenLeadOne: 'Tek ücretsiz Zor önizleme: çözüldü.',
      beatenLeadMany: '{n} ücretsiz Zor önizlemenin hepsi: çözüldü.',
      beatenTail: 'Kalan {locked} tanesi Pro.',
      hardIsPro: 'Zor sorular Pro — {locked} tanesinin tamamı.',
      unlockHard: 'Zor soruları aç',
      catcherTitle: 'O soru Pro’da.',
      coldStartTitle: 'Önce buradan başla',
      coldStartLine: 'O soru Pro\'ya dahil — ama burada henüz hiçbir şey çözmedin. Önce bir ücretsiz soru çöz, ardından tüm Pro kapıları açılır; bu soru birkaç dakika sürer.',
      coldStartCta: 'Bunu çöz',
      coldStartAnyway: 'Yine de Pro\'ya geç →',
      coldStartAnywayNote: 'Kararını verdiysen doğrudan planlara git.',
      catcherUntouchedOne: 'Ama ücretsiz olana henüz dokunmadın — 1 Zor önizleme, tam soru, kart yok.',
      catcherUntouchedMany: 'Ama ücretsiz olanlara henüz dokunmadın — {n} Zor önizleme, tam soru, kart yok.',
      catcherWaitingOne: 'Ama ücretsiz olanlardan 1 tanesi hâlâ seni bekliyor — Zor önizleme, tam soru, kart yok.',
      catcherWaitingMany: 'Ama ücretsiz olanlardan {n} tanesi hâlâ seni bekliyor — Zor önizleme, tam soru, kart yok.',
      tryFree: 'Bunu ücretsiz dene',
      unlockAllPro: 'ya da Pro ile {locked} tanesinin hepsini aç',
      winLead: 'Zor önizleme',
      winSolved: 'çözüldü',
      winRemainingLast: 'bu son ücretsiz olandı.',
      winRemainingOne: '1 tane daha ücretsiz.',
      winRemainingMany: '{n} tane daha ücretsiz.',
    },

    tour: {
      stepXofY: 'Adım {n} / {total}',
      skipTour: 'Turu atla',
      next: 'İleri →',
      gotIt: 'Anladım, başlayalım!',
      coachTitle: 'Koç',
      coachBody: 'Kişisel AI öğrenme yolun. Bildiklerine ve nereye gittiğine göre sıradaki soruyu, dersi veya alıştırmayı seçer.',
      practiceTitle: 'Pratik',
      practiceBody: '126 sorunun tamamı. Zorluk veya konuya göre filtrele. Zamanın çoğunu burada geçireceksin — SQL sorgu yazarak gelişen bir kas.',
      interviewTitle: 'Mülakat',
      interviewBody: 'FAANG ve üst seviye şirket mülakatlarına göre tasarlanmış süreli denemeler. İşe hazır olmaya yaklaştığında ispat alanın burası.',
      boardTitle: 'Skor',
      boardBody: 'Seriler, XP, başarımlar, sıralama. Günlük tutarlılık SQL ustalığını gerçekten kuran şey — burada kendi ilerlemeni görürsün.',
      profileTitle: 'Profil',
      profileBody: 'Halka açık beceri radarın. LinkedIn, Twitter veya CV\'ne koyabileceğin paylaşılabilir bir yetkinlik kanıtı. İşverenler tam olarak ne yapabildiğini görür.',
    },

    notifications: {
      title: 'Bildirimler',
      allCaughtUp: 'Hepsi temizlendi!',
      dismiss: 'Kapat',
      useFreeze: 'Donma Kullan',
    },

    streakCard: {
      headline: '{n}. gün. Devam et.',
      headlineStart: '1. gün tek bir soruyla başlar.',
      bodyKeep: 'Serini korumak için bugün bir soru çöz.',
      bodyStart: 'Seri başlatmak için bir soru çöz.',
      best: 'En iyi: {best}. Geçmek için {gap} gün.',
      claimed: 'Bugünün +{xp} XP’si alındı.',
      claimCta: '+{xp} XP al',
      solveCta: 'Şimdi bir soru çöz',
      chipTitle: 'Pratik serin',
      close: 'Kapat',
    },

    shareToast: {
      shareYourProgress: 'İlerlemeni paylaş!',
      btnTwitter: 'X',
      btnLinkedin: 'LinkedIn',
      btnReddit: 'Reddit',
      btnCopy: 'Kopyala',
      levelUp: 'Seviye Atlandı: {name}!',
      achievementUnlocked: 'Başarım Kazanıldı: {name}!',
      certificate: '30 Günlük Usta Sertifikası!',
      learningSql: 'SQL Öğreniyorum!',
    },

    drills: {
      overallProgress: 'Genel İlerleme',
      exercisesCompleted: 'Alıştırma Tamamlandı',
      tableLabel: 'Tablo:',
      exerciseXofY: '{total} alıştırmadan {n}.',
      diffEasy: 'Kolay', diffMedium: 'Orta', diffHard: 'Zor',
      completedBadge: '✓ Tamamlandı',
      tablesToJoin: 'JOIN edilecek tablolar:',
      joinKey: 'JOIN anahtarı: {key}',
      expectedOutput: 'Beklenen Çıktı ({n} satır)',
      queryPlaceholder: 'SQL sorgunu buraya yaz...',
      btnTest: 'Test Et',
      btnSubmit: 'Cevabı Gönder',
      correctXP: 'Doğru! +{n} XP',
      notQuiteRight: 'Tam değil. Sorgunu kontrol et.',
      yourOutput: 'Senin Çıktın ({n} satır):',
      errorPrefix: 'Hata: {msg}',
      errorChecking: 'Sonuç kontrol edilirken hata oluştu.',
      availableTables: 'Mevcut Tablolar ve Sütunlar',
    },


    interviewList: {
      sectionCompany: 'Şirket mockları',
      sectionCompanyNote: 'O şirketin sürecine dair tarihli aday raporlarından hazırlandı.',
      sectionGeneral: 'Genel pratik',
      sectionGeneralNote: 'Mülakat tarzı pratik; belirli bir şirketi örnek almaz.',
      filterAll: 'Tümü',
      filterEasy: 'Kolay',
      filterMedium: 'Orta',
      filterHard: 'Zor',
      filterSolved: 'Çözülen',
      filterUnsolved: 'Çözülmeyen',
      badgeFree: 'ÜCRETSİZ',
      badgeFirstFree: 'İLK {n} ÜCRETSİZ',
      badgePro: 'PRO',
      meta: '{min} dk · {q} soru · Geçme: %{pct}',
      minutesLabel: '{n} dk',
      questionsLabel: '{n} soru',
      passLabel: 'Geçme: %{pct}',
      moreSkills: '+{n} daha',
      bestScore: 'En İyi Skor',
      attemptsOne: '{n} deneme',
      attemptsMany: '{n} deneme',
      btnRetry: 'Yeniden Dene',
      btnPractice: 'Pratik',
      btnPracticeMode: 'Pratik Modu',
      btnStart: 'Mülakatı Başlat',
      btnUnlockPro: 'Pro Aç',
    },

    interview: {
      title: 'SQL Mülakat Provaları',
      subtitle: 'Süreli, gerçek mülakat sorularıyla pratik yap',
      proMember: 'PRO Üye',
      interviewsCompleted: 'Tamamlanan Mülakat', passed: 'Geçilen',
      avgScore: 'Ort. Skor', analytics: 'Analiz',
      recommendedForYou: 'Senin İçin Önerilen',
      retryToImprove: '"{title}"\'yi yeniden dene — skorunu %{pct} üstüne çıkar',
      focusAreas: 'Odak konuları: {list}',
      startNow: 'Şimdi Başla',
      questionsToReview: 'Gözden Geçirilecek Sorular ({n} kaldı)',
      viewAllPast: 'Tüm geçmiş mülakatları gör →',
      targetPinTitle: 'Hedefin: {company}',
      targetPinSub: 'Kaynağını gösterebildiğimiz tek ekran formatı. Aşağıdakiler genel pratik.',
      targetPinSubMore: 'Adayların anlattığı formatta eleme sınavı, ardından sonrasını çalışmak için canlı bir SQL turu. Aşağıdakiler genel pratik.',
      noTargetTitle: '{company} için kaynaklı bir ekran formatı yok',
      noTargetSub: '{n} challenge {company} etiketi taşıyor. Dürüst hazırlık bu; format uydurmuyoruz.',
      noTargetCta: '{company} challenge\'larını aç',
    },

    // Bkz. EN bloğundaki not: buradaki hiçbir cümle bir mülakat sonucunu ima
    // edemez. `whatItIs` ve `notAffiliated` dürüstlüğü taşıyan iki satır;
    // kısaltılıp atılamazlar.
    intake: {
      optional: 'İsteğe bağlı',
      progress: '{n} / {m}',
      skip: 'Atla',
      goalTitle: 'Seni buraya ne getirdi?',
      goalSub: 'Koçun önce ne önereceğini değiştirir.',
      goalEyebrow: 'Hedefin',
      goalRequired: 'En yakın olanı seç — sonra değiştirebilirsin.',
      goalInterview: 'Bir mülakat var',
      goalInterviewSub: 'Mülakat tarzı sorular ve deneme mülakatları.',
      goalJob: 'İşe hazırlanıyorum',
      goalJobSub: 'Bir analist işinin gerçekten sorduğu SQL.',
      goalGeneral: 'Genel olarak SQL',
      goalGeneralSub: 'Önce temeller, sonra ne gerekiyorsa.',
      dateTitleInterview: 'Mülakat ne zaman?',
      dateTitleJob: 'Ne zamana kadar işe hazır olmak istiyorsun?',
      dateTitleGeneral: 'Bir tarihe mi çalışıyorsun?',
      dateSub: 'Günleri sayar, ilerlemenin yanında gösteririz.',
      dateNone: 'Henüz tarih yok',
      dateContinue: 'Devam',
      dateInvalid: 'Bugünden sonraki, iki yıl içinde bir gün seç.',
      roleTitle: 'Ne iş yapıyorsun, ya da yapmak istiyorsun?',
      roleSub: 'Kimin için yaptığımızı anlamamıza yarar.',
      roleAnalyst: 'Veri / iş analisti',
      roleDataScientist: 'Veri bilimci / ML',
      roleEngineer: 'Yazılım / veri mühendisi',
      roleProduct: 'Ürün, pazarlama veya operasyon',
      roleStudent: 'Öğrenci',
      roleOther: 'Başka bir şey',
      companyTitle: 'Mülakat hangi şirketle?',
      companySub: 'Koç, Skillmap\'inin o şirketin pratik setiyle ne kadar örtüştüğünü ve sette sıradaki soruyu gösterir.',
      companyPlaceholder: 'Bir şirket seç',
      companyNone: 'Başka bir şirket ya da emin değilim',
      levelTitle: 'Pozisyon hangi seviyede?',
      levelSub: 'Kimin için geliştirdiğimizi anlamamıza yardım eder.',
      levelEntry: 'Giriş seviyesi / stajyer',
      levelMid: 'Orta seviye',
      levelSenior: 'Kıdemli ve üstü',
      daysLeft: '{n} gün kaldı',
      noteDateTitle: 'Ne zaman?',
      noteDateSub: 'Günü seç, geri sayımı biz tutalım.',
      noteDateSave: 'Tarihi kaydet',
      noteDateSkip: 'Geç',
    },
    tournamentPath: {
      ladderLine: 'Seviyeni buluyoruz · soru {q}/{n}',
      ladderLineShort: 'Seviyen · {q}/{n}',
      nextQuestion: 'Sonraki soru →',
      stepDown: 'Bu bir adım ileri — daha yakın bir soru dene →',
      levelTitle: 'Seviyen: {tier}',
      levelWhy: 'Son dört soruyu nasıl çözdüğüne göre belirlendi.',
      planLine: 'Planın: {n} soru · {k}/{n}',
      planLineShort: 'Plan · {k}/{n}',
      next: 'Sonraki →',
      nextInPlan: 'Planındaki sonraki →',
      whyToggle: 'Bu plan neden böyle',
      stepsToggle: 'Tüm adımlar',
      pro: 'Pro',
      wall: "{n} sorunun {k} tanesi tamam — planının geri kalanı Pro'da.",
      seePro: "Pro'yu gör",
      planDone: 'Plan tamam: {k}/{n}.',
      mockStep: 'Mülakat: {title}',
      tierFoundations: 'Temel',
      tierIntermediate: 'Orta',
      tierAdvanced: 'İleri',
      tierReady: 'Mülakata hazır',
      sprintEyebrow: 'Sprintin',
      sprintSub: 'İki dokunuş. Günleri senin için planlıyoruz.',
      sprintLearning: 'Sadece SQL öğreniyorum',
      sprintLengthQ: 'Sprintin ne kadar sürsün?',
      sprintLengthQCompany: '{company} sprintin ne kadar sürsün?',
      sprint7: '7 gün',
      sprint14: '14 gün',
      sprintNoDate: 'Tarih yok',
      sprintSkip: 'Geç',
      sprintChange: 'Değiştir',
      sprintLine: '{D} günün {d}. günü · bugün {n}',
      sprintLineCompany: '{D} günün {d}. günü · {company} sprinti · bugün {n}',
      sprintLineDone: '{D} günün {d}. günü · bugünün {n} sorusu tamam',
      sprintSetUp: 'Sprintini kur →',
      sprintWall: "{D} günün {d}. günü — {company} sprint'inin geri kalanı Pro'da.",
    },
    companyAsk: {
      question: 'Hangi şirkete hazırlanıyorsun?',
      placeholder: 'Şirket yaz',
      undecided: 'Henüz belli değil',
      skip: 'Geç',
      noMatch: 'Listemizde henüz yok. "Henüz belli değil"i seç.',
      done: 'Kaydedildi: {company}. Planın artık buna göre.',
      seePlan: '{company} planın →',
      seeInterview: '{company} mülakat hazırlığı →',
      undecidedDone: 'Tamam. Şirketi sonra Koç sekmesinden seçebilirsin.',
    },
    goalGate: {
      eyebrow: 'Hedefin',
      title: 'Devam etmek için hedefini belirle',
      titleExpired: 'Hedef tarihin geçti. Yenisini belirle',
      sub: 'Dört cevap. Koç planını bunlardan kurar: neyi, hangi sırayla ve tarihine kadar günde ne kadar çalışacağını.',
      goalQ: 'Hedefin ne?',
      deadlineQ: 'Son tarihin ne?',
      deadlineQInterview: 'Mülakat ne zaman?',
      in14: '2 hafta',
      in30: '1 ay',
      in90: '3 ay',
      in180: '6 ay',
      pickDate: 'Tarih seç',
      daysOut: 'Bugünden {n} gün sonra',
      levelQ: 'Hangi seviyeye ulaşmak istiyorsun?',
      level_foundations: 'Temel',
      level_foundationsSub: 'SELECT, WHERE, sıralama, basit toplamlar',
      level_intermediate: 'Orta',
      level_intermediateSub: 'JOIN, GROUP BY, alt sorgular',
      level_advanced: 'İleri',
      level_advancedSub: 'Window fonksiyonları, CTE, NULL tuzakları',
      level_interview_ready: 'Mülakata hazır',
      level_interview_readySub: 'Zor sorular, süre altında',
      industryQ: 'Hangi sektör?',
      industrySub: 'Çalıştığın ya da çalışmak istediğin.',
      ind_finance: 'Finans, bankacılık, fintech',
      ind_tech: 'Teknoloji, yazılım, SaaS',
      ind_ecommerce: 'E-ticaret, perakende',
      ind_healthcare: 'Sağlık',
      ind_consulting: 'Danışmanlık',
      ind_marketing: 'Pazarlama, medya',
      ind_real_estate: 'Gayrimenkul',
      ind_manufacturing: 'Üretim, lojistik, enerji',
      ind_public: 'Kamu, eğitim, araştırma',
      ind_other: 'Başka bir alan',
      companyQ: 'Hangi şirket?',
      companyOptional: 'İsteğe bağlı',
      companyNone: 'Belirli bir şirket değil',
      submit: 'Hedefimi kaydet',
      stillNeeded: 'Eksik: {list}',
      f_goal: 'hedef',
      f_deadline: 'son tarih',
      f_targetLevel: 'hedef seviye',
      f_industry: 'sektör',
      required: 'Dördü de zorunlu.',
      login: 'Hesabın var mı? Giriş yap',
      edit: 'Hedefi düzenle',
    },
    goalMeasure: {
      eyebrow: 'Nerede olduğun',
      title: 'On kısa soru',
      sub: 'Hedefinin istediği becerilerde nerede olduğunu gösterir. Yaklaşık beş dakika.',
      count: 'Soru {n} / {m}',
      correct: 'Doğru. ',
      wrong: 'Tam değil. ',
      next: 'Sonraki soru →',
      finish: 'Nerede olduğumu gör →',
      skip: 'Kontrolü atla',
      resultCompany: '{company} setinin istediği becerilerde 100 üzerinden {n} noktasındasın.',
      resultGeneral: 'Dokuz SQL becerisinde 100 üzerinden {n} noktasındasın.',
      weakest: 'En zayıf: {list}.',
      disclaimerCompany: '{company} pratik setimizin ({count} soru) beceri dağılımına göre ağırlıklandırıldı — bu bizim setimizin ağırlıklandırması; {company} mülakatının ölçümü değil.',
      disclaimerGeneral: 'Her beceri eşit ağırlıkta. Bizim materyalimizi ölçer, bir mülakatı değil.',
      stored: '{days} gün önceki hazırlık testinden.',
      storedToday: 'Bugünkü hazırlık testinden.',
      skillmap: 'Kontroldeki Skillmap\'in',
      build: 'Planımı oluştur',
      buildSub: 'Planın en zayıf beceriden başlar ve hedefine doğru ilerler.',
    },
    plan: {
      title: 'Planın',
      titleCompany: '{company} planın',
      daysLeft: '{n} gün kaldı',
      perDay: 'günde {n}',
      weakest: 'Şu an en zayıf:',
      needSolves: '{n} soru çöz, plan en zayıf becerilerini söylesin.',
      today: 'Bugün',
      remaining: '{total} ücretsiz sorudan {done} tanesi bitti.',
      remainingQuota: '{total} sorudan {done} tanesi bitti.',
    },
    companySetMatch: {
      eyebrow: '{company} pratik seti',
      score: '%{n} Skillmap uyumu',
      parts: 'Setteki {total} sorudan {solved} tanesini çözdün; Skillmap\'in setin sorduğu becerilerde {skills} puan.',
      weakest: 'Bu becerilerden en zayıfı: {skill}.',
      next: 'Sıradaki: {title} →',
      needSolves: '{n} soru çöz, bu kart Skillmap\'inin setle uyumunu göstersin.',
      whatItIs: 'Yarısı {company} pratik setimizden ne kadar çözdüğün, yarısı setteki becerilere göre ağırlıklandırılmış Skillmap\'in. Bu bizim setimizin ağırlıklandırması; {company} mülakatının ölçümü değil.',
    },
    interviewPrep: {
      title: 'Belirli bir yerle mülakatın mı var?',
      subtitle: 'Şirketi ve tarihi seç. Bugünle o gün arasında ne yapacağını geri alırsın.',
      targetLabel: 'Şirket',
      targetPlaceholder: 'Bir şirket seç',
      dateLabel: 'Mülakat tarihi',
      onlyTargets: 'Sayı yalnızca hem özel olarak yazılmış sorularımız hem de tam bir provamız olan şirketler için görünür. Buradaki diğer her şirketin etiketini taşıyan en az {n} soru var: plan o sorulardan ve en zayıf becerilerinden kurulur, üstüne bir sayı konmaz.',
      groupSigned: 'Süreli prova ve sayı ile',
      groupTagged: 'Etiketli sorulardan bir plan',
      taggedNote: '{company} etiketli {n} sorudan ve en zayıf becerilerinden kuruldu — {company} şirketinin süreci değil.',
      clear: 'Temizle',
      readinessTitle: 'Nerede olduğun',
      readinessScore: '100 üzerinden {n}',
      whatItIs: 'Bu sayı, kendi {company} materyalimizin ne kadarını bitirdiğini sayar: provayla aynı tablolar üzerine yazılmış {n} soru, bu soruların istediği becerilerdeki beceri radarın ve süreli prova. Kendi materyalimizi ölçer, bir mülakatı değil.',
      notAffiliated: 'Prova, adayların anlattığı bir formatı izler. SQL Quest {company} ile bağlantılı değildir ve onların kimi nasıl değerlendirdiğine dair bir bilgisi yoktur.',
      partCoverage: 'Bitirilen {company} sorusu',
      partSkills: 'Bu setin istediği becerilerde radar',
      partMock: 'Süreli prova',
      partWeight: 'sayının %{pct} kadarı',
      mockNotTaken: 'henüz girilmedi — sayının dışında bırakıldı, sıfır sayılmadı',
      mockScore: 'en iyi deneme: %{n}',
      notEnoughEvidence: 'Önce birkaç soru daha çöz — {n} altında burada sayıya dökülecek bir şey yok.',
      planTitle: 'Bugün',
      planDay: '{n}. gün',
      planRest: 'Planın kalanı',
      daysToGo: '{n} gün kaldı',
      daysToGoOne: 'yarın',
      daysToGoToday: 'bugün',
      statusToday: 'Bugün. Yeni bir şeye başlamanın anlamı yok — son bir kez bakmak istersen kalanlar bunlar.',
      statusPast: 'Bu tarih geride kaldı. Yenisi olduğunda gir.',
      statusNothingLeft: '{company} için yazılmış her şeyi bitirdin ve provaya girdin. Aşağıdakiler genel pratik.',
      statusBeyond: 'Tarihine {n} gün var — {company} materyalinin yeteceğinden daha uzak. Bu plan var olan {d} günlük işi kapsıyor; sonrası serbest pratik.',
      itemTarget: '{company} seti',
      itemDrill: 'Alıştırma · {skill}',
      itemMock: 'Tam prova · {n} dk',
      open: 'Aç',
      emptyToday: 'Bugün için planlanmış bir şey yok.',
      // Koç'un prova teklifi (2026-09-08). EN bloğundaki nota bakın: bu dört
      // satır bilerek bu ad alanında duruyor, çünkü tahmin-kelimesi koruması
      // her iki dilde de burayı okuyor. `coachMockWhat` süs değil — kartın
      // `notAffiliated` satırındaki aynı gerçeği, teklifin yapıldığı yerde
      // bir kez daha söyler.
      coachMockTitle: 'Süreli prova · {company}',
      coachMockReason: 'Bu yolun koyduğu çıtaya yaklaştın. Prova tek oturumda {n} dakika — şimdi gir ki gösterdiği eksikler için hâlâ vaktin olsun.',
      coachMockWhat: 'Adayların anlattığı bir formatı izler. SQL Quest {company} ile bağlantılı değildir; sonuç kendi materyalimizi ölçer.',
      coachMockCTA: 'Provaya gir →',
    },
    interviewStatus: {
      labelWho: 'Şirket',
      labelWhen: 'Tarih',
      labelHowFar: 'Plan',
      nameCompany: 'Şirketi yaz',
      setDate: 'Tarihi belirle',
      days: '{n} gün',
      dayOne: '1 gün',
      dayToday: 'bugün',
      datePast: 'tarih geride kaldı',
      whereReadiness: 'hazırlık',
      whereCheck: 'kontrol puanı',
      whereCoverage: 'set kapsamı',
      whereSolved: 'çözülen',
      of: '/',
      today: 'bugün',
      left: 'kaldı',
      pro: 'Pro',
      noPlan: 'henüz plan yok',
    },
    pilot: {
      createAccount: 'Ücretsiz hesap aç',
      signIn: 'Giriş yap',
      signupTitle: 'Programınız size Pro verdi',
      signupBody: 'Pilot Pro giriş yapılmış bir hesaba açılır. Burada ücretsiz bir hesap açın ya da hesabınız varsa giriş yapın; hemen açılır.',
      haveAccount: 'Hesabınız var mı? Giriş yapın',
    },
    mockFeedback: {
      readTrap: 'Bu tuzağı detaylı oku →',
      timedOut: 'Süre doldu',
      clockEndedNote: 'Süre {total} sorunun {n}. sorusunda doldu. O soruda yazdığın haliyle puanlandı; sonraki sorular 0 puan.',
      clockEndedLastNote: 'Süre son soruda doldu. O soruda yazdığın haliyle puanlandı.',
      skipped: 'Atlandı',
      correct: 'Doğru!',
      wrong: 'Yanlış',
      pointsEarned: '+{n} puan',
      maxPoints: '(maks {n})',
      solutionOnResults: 'Doğru çözüm sonuç ekranında.',
      skippedNote: 'Bu sorudan puan yok. Çözüm sonuç ekranında.',
      seeResults: 'Sonuçları Gör →',
      nextQuestion: 'Sonraki Soru →',
      skipConfirmQ: 'Bu soru atlansın mı? 0 puan alır.',
      skipConfirmYes: 'Atla',
      skipConfirmNo: 'Devam et',
      approachLabel: 'Yaklaşımını anlat',
      approachPlaceholder: 'Mülakatçıya anlatır gibi yaz: hangi tablolar, hangi join anahtarı ve neden, ne iki kez sayılabilir, sonucu nasıl kontrol edersin.',
      approachButton: 'Geri bildirim al',
      approachLoading: 'Okunuyor…',
      approachNote: 'Canlı turda anlatım da değerlendirilir. Cevabınla birlikte kaydedilir.',
      approachReview: 'Anlatımların',
    },
    interviewDebrief: {
      title: 'Ne sordular?',
      sub: 'Soruyu ya da görevi kendi cümlelerinle yaz. Kabaca bile olsa, aynı mülakata hazırlanan bir sonraki kişiye yardımı olur.',
      placeholder: 'ör. "Bir events tablosundan aylık aktif kullanıcılar, sonra 7 gün içinde satın alanların oranı."',
      companyLabel: 'Mülakat:',
      consent: 'Bunu SQL Quest\'te adımı vermeden alıntılayabilirsin',
      consentHelp: 'Varsayılan olarak kapalı. İşaretlesen de işaretlemesen de hesabında hiçbir şey değişmez.',
      send: 'Gönder',
      sending: 'Gönderiliyor…',
      skip: 'Geç',
      thanks: 'Teşekkürler. Kurucu bunların her birini kendisi okuyor.',
      error: 'Gönderilemedi. Birazdan tekrar dene.',
    },
    postHire: {
      gotOffer: 'Teklifi aldın mı?',
      switchLink: 'İlk 90 gününe geç',
      confirmQuestion: 'Bir iş teklifini kabul ettin mi?',
      confirmWhat: 'Ettiysen Koç, mülakat hazırlığından işteki ilk 90 gününe geçer. O karttan geri dönebilirsin.',
      confirmYes: 'Evet, bir teklifi kabul ettim',
      confirmNotYet: 'Henüz değil',
      backToPrep: 'Henüz işe girmedin mi? Mülakat hazırlığına dön',
      offerTitle: 'Teklifi aldın mı?',
      offerBody: 'Aldıysan SQL Quest mülakat hazırlığından işteki ilk 90 gününe geçer: bir PM\'den gerçek veri üzerinde gerçek istekler; kolonlara sen karar verirsin.',
      cardEyebrow: 'İlk 90 Gün',
      cardTitle: 'İş tarafından gelen istekler, gerçek veri üzerinde',
      cardBody: 'Bir talep, birinin neyi bilmesi gerektiğini söyler; hangi kolonları döndüreceğini değil. Satır düzeyini ve filtreleri sen seçersin; cevap rakamlarına göre kontrol edilir. {total} talepten {done} tanesi bitti.',
      ticketDone: 'Bitti',
      ticketOpen: 'Aç',
    },
    authErrors: {
      resetSessionFailed: 'Şifre sıfırlama oturumu kurulamadı. Linki email\'den tekrar tıkla; eğer aynı hata sürerse "Şifremi unuttum" ile yeni bir link iste.',
      resetLinkExpired: 'Şifre sıfırlama linki süresi dolmuş veya kullanılmış. Lütfen yeni bir link iste — "Şifremi unuttum" butonuna tekrar tıkla.',
    },
  },

  // Spanish placeholder. WIP — most strings fall back to English until
  // a Spanish-speaking contributor fills them in. Adding even a few key
  // namespaces (nav, common) is enough for an MVP Spanish UX.
  es: {
    common: {
      all: 'Todos', save: 'Guardar', cancel: 'Cancelar', close: 'Cerrar',
      yes: 'Sí', no: 'No', loading: 'Cargando…',
      language: 'Idioma',
      wipBadge: 'en desarrollo',
    },
    nav: {
      coach: 'Coach', practice: 'Práctica', interview: 'Entrevista',
      board: 'Ranking', profile: 'Perfil',
    },
    // Other namespaces fall back to English.
  },
};

// ─── State + subscribers ───────────────────────────────────────────────
//
// `currentLang` is the cached active language. We also track listeners
// so React components can re-render on switch without a full reload.
let currentLang = null;
const listeners = new Set();

/**
 * Resolve the active language. Order:
 *   1. Cached value (set by a previous setLang or first call)
 *   2. localStorage `sqlquest_lang` (sticky from URL ?lang=tr or switcher)
 *   3. Browser locale (navigator.language) — TR for tr-TR / tr-CY users
 *   4. FALLBACK_LANG (English)
 */
export function getCurrentLang() {
  if (currentLang) return currentLang;
  try {
    const stored = (typeof localStorage !== 'undefined' && localStorage.getItem('sqlquest_lang')) || null;
    if (stored && TRANSLATIONS[stored]) {
      currentLang = stored;
      return stored;
    }
    if (typeof navigator !== 'undefined' && navigator.language) {
      const browser = navigator.language.toLowerCase();
      // Match prefix so "tr-TR", "tr-CY", "tr" all map to 'tr'.
      const match = SUPPORTED_LANGS.find(l => browser.startsWith(l.code) && !l.wip);
      if (match) {
        currentLang = match.code;
        return match.code;
      }
    }
  } catch (_) { /* localStorage / navigator not available */ }
  currentLang = FALLBACK_LANG;
  return FALLBACK_LANG;
}

/**
 * Switch language. Persists to localStorage AND notifies all subscribers
 * so any React component using `useLanguage()` re-renders. Returns true
 * on success, false if the requested code isn't in TRANSLATIONS.
 */
export function setLang(code) {
  if (!TRANSLATIONS[code]) return false;
  currentLang = code;
  try { localStorage.setItem('sqlquest_lang', code); } catch (_) {}
  // Notify all React subscribers so the tree re-renders.
  listeners.forEach(fn => {
    try { fn(code); } catch (_) {}
  });
  return true;
}

/**
 * Translate a key. `vars` substitutes {placeholders} in the string.
 *
 * Lookup chain:
 *   1. TRANSLATIONS[currentLang][namespace][key]
 *   2. TRANSLATIONS[FALLBACK_LANG][namespace][key]
 *   3. The key itself (so unmapped keys are still readable)
 */
export function t(namespace, key, vars = null) {
  const lang = getCurrentLang();
  const dict = TRANSLATIONS[lang] || TRANSLATIONS[FALLBACK_LANG];
  const fallback = TRANSLATIONS[FALLBACK_LANG];
  // Singular: a key with a `One` twin is used when vars.n === 1
  // ("+1 point", "1 row") — founder QA 2026-09-19, item 10.
  const oneKey = vars && Number(vars.n) === 1 ? `${key}One` : null;
  let str =
    (oneKey && dict[namespace] && dict[namespace][oneKey]) ||
    (oneKey && fallback[namespace] && fallback[namespace][oneKey]) ||
    (dict[namespace] && dict[namespace][key]) ||
    (fallback[namespace] && fallback[namespace][key]) ||
    key;

  if (vars && typeof str === 'string') {
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
  }
  return str;
}

/**
 * Subscribe to language changes. Returns an unsubscribe function.
 * Used by React's useLanguage() hook in app.jsx.
 */
export function subscribeLang(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Reset the cache. Used by tests; rarely needed in app code.
 */
export function _resetLangCache() {
  currentLang = null;
}

/**
 * Return a copy of a challenge with localized text fields, falling back
 * to English when a translation is missing. The challenge object stays
 * the same shape so existing render code keeps working — only `title`,
 * `description`, `hint`, and `example.input` / `example.output` are
 * swapped.
 *
 * Why a separate helper instead of wrapping the whole `currentChallenge`
 * state at the source: AI Tutor / Coach prompts feed the challenge into
 * Claude in English (Claude's SQL reasoning is sharper in English, and
 * we don't want to translate then re-translate). So we keep two views:
 *   - `currentChallenge` (raw, English) → AI prompt context
 *   - `displayChallenge` (localized) → JSX render points
 *
 * Schema convention: each translatable field gets a `_<lang>` suffix
 * inline on the challenge object, e.g. `description_tr`. Missing fields
 * pass through unchanged. `solution`, `tables`, `skills`, `category`,
 * `dataset`, `difficulty`, `xpReward` stay raw — those are technical
 * identifiers, not display text.
 */
export function localizeChallenge(challenge, lang = getCurrentLang()) {
  if (!challenge || lang === FALLBACK_LANG) return challenge;
  const titleK = `title_${lang}`;
  const descK = `description_${lang}`;
  const hintK = `hint_${lang}`;
  const exampleK = `example_${lang}`;
  // Only rebuild if at least one localization exists — avoids
  // shallow-cloning every challenge on every render when no TR yet.
  if (
    !challenge[titleK] &&
    !challenge[descK] &&
    !challenge[hintK] &&
    !challenge[exampleK]
  ) {
    return challenge;
  }
  return {
    ...challenge,
    title: challenge[titleK] || challenge.title,
    description: challenge[descK] || challenge.description,
    hint: challenge[hintK] || challenge.hint,
    example: challenge[exampleK] || challenge.example,
  };
}

/**
 * Localize an inside-interview question. Same _<lang>-suffix
 * convention. Hints is an array of strings, so the per-language
 * version (hints_tr / hints_es) is also an array — fall back per
 * field, not per element, since the agent always populates the
 * full array when localizing.
 */
export function localizeQuestion(q, lang = getCurrentLang()) {
  if (!q || lang === FALLBACK_LANG) return q;
  const titleK = `title_${lang}`;
  const descK = `description_${lang}`;
  const hintsK = `hints_${lang}`;
  const explK = `explanation_${lang}`;
  // MCQ questions (mock-interviews `type: 'mcq'`) carry per-option text and a
  // post-answer explanation. Both are read straight out of the localized
  // question object by the runner, so they must be swapped here — an option
  // list left in English is the one place a half-translated question is
  // actually unusable rather than merely ugly. SQL stays SQL: `codeSnippets[].sql`
  // is never translated, only its label.
  const hasOptionTr = Array.isArray(q.options) && q.options.some(o => o && o[`text_${lang}`]);
  const hasSnippetTr = Array.isArray(q.codeSnippets) && q.codeSnippets.some(c => c && c[`label_${lang}`]);
  if (!q[titleK] && !q[descK] && !q[hintsK] && !q[explK] && !hasOptionTr && !hasSnippetTr && !q[`practiceTitle_${lang}`] && !q[`practiceNote_${lang}`] && !q[`gradingNotes_${lang}`]) return q;
  const out = {
    ...q,
    title: q[titleK] || q.title,
    description: q[descK] || q.description,
    hints: q[hintsK] || q.hints,
  };
  if (q[explK] || q.explanation !== undefined) out.explanation = q[explK] || q.explanation;
  // Practice-mode-only framing (2026-09-19): the trap warning and the
  // method named in the title, which a timed screen does not give.
  if (q[`practiceTitle_${lang}`]) out.practiceTitle = q[`practiceTitle_${lang}`];
  if (q[`practiceNote_${lang}`]) out.practiceNote = q[`practiceNote_${lang}`];
  // A written question's reference answer and grading notes (the Metrics &
  // Case Round, 2026-11-22), shown after the answer is submitted.
  if (q[`gradingNotes_${lang}`]) out.gradingNotes = q[`gradingNotes_${lang}`];
  if (Array.isArray(q.options)) {
    out.options = q.options.map(o => (o ? { ...o, text: o[`text_${lang}`] || o.text } : o));
  }
  if (Array.isArray(q.codeSnippets)) {
    out.codeSnippets = q.codeSnippets.map(c => (c ? { ...c, label: c[`label_${lang}`] || c.label } : c));
  }
  return out;
}

/**
 * Same idea as localizeChallenge but for mock-interviews. Swaps the
 * card-level fields (title, description, role) when the interview
 * object has matching `*_<lang>` versions. Skills, difficulty, and
 * timing/scoring fields stay in their canonical English shape so
 * existing render code and skill-matching logic keep working.
 */
export function localizeInterview(interview, lang = getCurrentLang()) {
  if (!interview || lang === FALLBACK_LANG) return interview;
  const titleK = `title_${lang}`;
  const descK = `description_${lang}`;
  const roleK = `role_${lang}`;
  if (!interview[titleK] && !interview[descK] && !interview[roleK]) {
    return interview;
  }
  return {
    ...interview,
    title: interview[titleK] || interview.title,
    description: interview[descK] || interview.description,
    role: interview[roleK] || interview.role,
  };
}

// Default export for convenience: just the t() helper.
export default t;
