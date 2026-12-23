// The clock of a timed mock (2026-12-23).
//
// One clock ends a mock: the total. Until this date every question also had a
// hard limit: at zero the question was recorded as unanswered, whatever was in
// the box, and the mock moved on. Two extra minutes on one question, made up
// on another, is a normal way to sit a timed test, so `timeLimit` is now a
// GUIDE: shown, counted, and never a cut-off.
//
// Pure functions; app.jsx draws them and ends the mock.

/** Seconds left on the total clock at which the pill changes. */
export const TOTAL_LOW_SECONDS = 5 * 60;
export const TOTAL_LAST_SECONDS = 60;

/** @returns {null|'low'|'last'} how close the total clock is to its end */
export function totalClockLevel(used, total) {
  const left = Number(total) - Number(used);
  if (!Number.isFinite(left)) return null;
  if (left <= TOTAL_LAST_SECONDS) return 'last';
  if (left <= TOTAL_LOW_SECONDS) return 'low';
  return null;
}

/** @returns {boolean} the only condition that ends a timed mock by itself */
export function totalClockEnded(used, total) {
  return Number(total) > 0 && Number(used) >= Number(total);
}

/** @returns {boolean} past the question's guide time: information, no action */
export function overQuestionGuide(used, guide) {
  return Number(guide) > 0 && Number(used) > Number(guide);
}

/**
 * Is there an answer in the box when the total runs out? If so it is graded as
 * it stands; an empty box is a time-out. (A wrong answer cut off by the clock
 * keeps the time-out mark, so half a query is never read as evidence of a weak
 * skill: weakConceptsFromHistory.)
 */
export function hasAnswerInTheBox({ isMcq, selectedOption, query }) {
  return isMcq
    ? selectedOption !== null && selectedOption !== undefined
    : String(query || '').trim().length > 0;
}

/**
 * The questions the person never reached, as time-outs, so the results say
 * "5 of 15" and not "5 of 6". Same shape submitInterviewAnswer stores;
 * `localize` gives the option and explanation text in the person's language.
 */
export function unreachedAnswers(questions, answeredCount, localize = (q) => q) {
  return (questions || []).slice(answeredCount).map((q, i) => {
    const text = localize(q) || q;
    return {
      questionIndex: answeredCount + i,
      questionId: q.id,
      ...(q.type === 'mcq' ? { questionType: 'mcq', selectedOptionId: null, correctOptionId: q.correctOptionId } : {}),
      dataset: q.dataset || null,
      questionTitle: q.title,
      questionDescription: q.description,
      difficulty: q.difficulty,
      concepts: q.concepts,
      userQuery: '',
      correctSolution: q.type === 'mcq'
        ? ((text.options || []).find(o => o.id === q.correctOptionId) || {}).text || ''
        : q.solution,
      explanation: text.explanation || q.explanation || '',
      hints: q.hints || [],
      userOutput: { columns: [], rows: [] },
      expectedOutput: { columns: [], rows: [] },
      correct: false,
      score: 0,
      maxScore: q.points,
      timeUsed: 0,
      timeLimit: q.timeLimit,
      timedOut: true,
      skipped: false,
      hintsUsed: 0,
    };
  });
}
