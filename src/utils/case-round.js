// A mock whose first N questions are free (2026-11-22, the Metrics & Case
// Round, lanes C5/B3).
//
// The company-set gate's shape applied to a mock: a free person sits the
// first `freeQuestionCount` questions as a timed, scored run of their own,
// and the run ends on the Pro modal (reason 'case_round'). Pro sits all of
// it. Nothing here changes a price or a flag: it reads the mock's own field.
//
// Pure, so tests/metrics-case-round.test.js can pin it without React.

export const CASE_ROUND_MOCK_ID = 'metrics-case-round';

// The BIE screen (2026-12-20, mission part 1): the same preview shape, its
// own modal reason so its money path is attributable on its own
// (docs/plans/mission-widening-python-dashboard-2026-12-16.md).
export const BIE_SCREEN_MOCK_ID = 'bie-python-dashboard';
export const BIE_SCREEN_REASON = 'bie_screen';

// The reasons a finished preview may open with. A mock names its own with
// `previewReason`; anything else (or nothing) is the case round's.
export const PREVIEW_REASONS = ['case_round', BIE_SCREEN_REASON];

/** How many leading questions are free, 0 when the mock has no preview. */
export function freePreviewCount(interview) {
  const n = Number(interview && interview.freeQuestionCount);
  const total = Array.isArray(interview && interview.questions) ? interview.questions.length : 0;
  if (!Number.isInteger(n) || n <= 0 || total === 0) return 0;
  return Math.min(n, total);
}

/**
 * The free count as page copy, from the mock's own `freeQuestionCount`
 * (2026-11-25, A1 on #174: the company-page line said "the first 3" as a
 * literal, so a mock moved to 5 would have left four pages saying 3).
 * Empty when the mock has no preview: then there is nothing free to offer.
 */
export function freePreviewLabel(interview) {
  const n = freePreviewCount(interview);
  if (n === 0) return '';
  return n === 1
    ? 'the first question is free, the rest is Pro'
    : `the first ${n} questions are free, the rest is Pro`;
}

/** True when this person can start the mock at all (whole or preview). */
export function canStartMock(interview, isPro) {
  if (!interview) return false;
  return !!interview.isFree || !!isPro || freePreviewCount(interview) > 0;
}

/**
 * The run this person gets. Pro, a free mock, or a mock with no preview: the
 * mock as it is. Otherwise a copy cut to the free questions, carrying
 * `previewOf` so the runner knows to end on the Pro modal. The id stays the
 * mock's own, so saved progress, history and events keep one key.
 */
export function mockRunFor(interview, isPro) {
  const free = freePreviewCount(interview);
  if (!interview || interview.isFree || isPro || free === 0 || free >= interview.questions.length) {
    return { interview, preview: false };
  }
  const total = interview.questions.length;
  const questions = interview.questions.slice(0, free);
  return {
    interview: {
      ...interview,
      questions,
      questionsCount: free,
      totalTime: questions.reduce((s, q) => s + (Number(q.timeLimit) || 0), 0) || interview.totalTime,
      previewOf: { total, free },
    },
    preview: true,
  };
}

/**
 * Saved progress resumes only into a run that still holds its question.
 * A person who saved question 7 as Pro and is now free gets the 3-question
 * preview: resuming at 7 would open on a question the run does not have.
 * Start fresh instead (A1 on #174, 2026-11-22).
 */
export function canResumeProgress(progress, run) {
  if (!progress || !run || progress.interviewId !== run.id) return false;
  const n = Array.isArray(run.questions) ? run.questions.length : 0;
  const i = progress.questionIndex;
  const answers = Array.isArray(progress.answers) ? progress.answers : [];
  if (!(Number.isInteger(i) && i >= 0 && i < n && answers.length <= n)) return false;
  // The question on screen: saved by id since 2026-12-12. A sitting saved
  // before a mock's questions were revised (`questionsRevisedAt` on the mock)
  // carries no id and cannot be checked, so it starts fresh — otherwise an
  // empty question-1 sitting would carry its hint and timer onto a different
  // question 1.
  if (typeof progress.questionId === 'string') {
    if (run.questions[i]?.id !== progress.questionId) return false;
  } else if (run.questionsRevisedAt) {
    return false;
  }
  // 2026-12-12: the Capital One screen mock was reordered (6 → 1 → 8). A
  // sitting saved in the old order would resume onto different questions at
  // the same positions. Every saved answer carries the id of the question it
  // answered (questionIndex + questionId); if any of them no longer sits at
  // that position in the run, start fresh instead of mixing two orders.
  return answers.every((a) => {
    if (!a || typeof a.questionId !== 'string' || !Number.isInteger(a.questionIndex)) return true;
    const q = run.questions[a.questionIndex];
    return !!q && q.id === a.questionId;
  });
}

/**
 * The saved progress the Resume banner may offer, or null. The banner and
 * startInterview must agree: a sitting the guard would refuse is not offered.
 */
export function resumableProgress(progress, mocks, isPro) {
  if (!progress || !Array.isArray(mocks)) return null;
  const mock = mocks.find(m => m && m.id === progress.interviewId);
  if (!mock) return null;
  return canResumeProgress(progress, mockRunFor(mock, isPro).interview) ? progress : null;
}

/** The Pro modal reason a finished preview opens with: the mock's own `previewReason`, else 'case_round'. */
export function previewEndReason(interview, { solvedCount = 0 } = {}) {
  const p = interview && interview.previewOf;
  if (!p) return null;
  const own = interview.previewReason;
  return {
    type: PREVIEW_REASONS.includes(own) ? own : 'case_round',
    topic: interview.title || null,
    interviewId: interview.id || null,
    freeCount: p.free,
    total: p.total,
    solvedCount,
  };
}
