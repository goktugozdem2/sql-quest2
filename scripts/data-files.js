// Ordered source data files that are concatenated into /data.js.
// Keep feature flags and config first so later files can read them.
export const dataFiles = [
  'feature-flags.js',
  'config.js',
  'datasets.js',
  'challenges.js',
  'challenge-companies.js',
  'exercises.js',
  'lessons.js',
  'warm-up-questions.js',
  'daily-challenges-new.js',
  'mock-interviews.js',
  'thirty-day-challenge.js',
  'thirty-day-complete-1.js',
  'thirty-day-complete-2.js',
  'goals.js',
  'sectors.js',
  'sector-tags.js',
  'finans-data.js',
  'finans-fraud-data.js',
  'neobank-data.js',
  'payments-data.js',
  'gayrimenkul-data.js',
  'uretim-data.js',
  'sector-challenges.js',
  // The interviewer's follow-ups (challengeFollowUps, dark) — content only.
  'challenge-follow-ups.js',
  // After every bank file: appends the Debug items only when
  // features.debugQuestions is true (it reads the flag set above).
  'debug-challenges.js',
];
