// Interview concepts (2026-12-09, founder): the concept questions of the
// Warm-Up bank, openable on demand from the Interview tab.
//
// Why: #638 added six engine-concept questions to the daily Warm-Up (w131-
// w136: index cost, SCAN vs SEARCH, filter before the join, NOT IN with a
// NULL, micro-partition pruning, QUALIFY). The Warm-Up shows 10 a day in
// rotation, so nobody could choose them; a person preparing for a screen
// could meet them only by chance.
//
// One source of truth: the questions stay in src/data/warm-up-questions.js
// (window.warmUpQuizBank) and the set is whatever carries `concept: true`
// there, in bank order. Adding a question to the set is tagging it, never
// copying it. The app opens the set in the Warm-Up modal and scores it with
// the Warm-Up's own answerWarmUp (+5 XP on a first correct answer, the same
// answered-once record), so a concept question is not a challenge and never
// counts toward the free solve quota (practiceSolves in paid-wall.js reads
// solved challenges and mock answers only).
//
// Guards: tests/concept-set.test.js. Metric: concept_set_use.

export const CONCEPT_SET_OPENED = 'concept_set_opened';
export const CONCEPT_QUESTION_ANSWERED = 'concept_question_answered';

// The tagged questions, in bank order. Anything malformed is left out so the
// modal never opens on a question it cannot render.
export function conceptSetQuestions(bank) {
  if (!Array.isArray(bank)) return [];
  return bank.filter(q => q && q.concept === true && typeof q.id === 'string'
    && Array.isArray(q.options) && q.options.length > 1
    && Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length);
}

// The question after `currentId` in the set, or null at the end (the modal
// then shows the set's done screen). An id outside the set starts it over.
export function nextConceptQuestion(set, currentId) {
  if (!Array.isArray(set) || set.length === 0) return null;
  const i = set.findIndex(q => q.id === currentId);
  if (i < 0) return set[0];
  return set[i + 1] || null;
}

// How many of the set this browser has answered correctly at least once
// (the Warm-Up's answered record), for the card and the modal's count.
export function conceptSetProgress(set, answered) {
  const has = answered && typeof answered.has === 'function' ? (id) => answered.has(id)
    : Array.isArray(answered) ? (id) => answered.includes(id) : () => false;
  const list = Array.isArray(set) ? set : [];
  return { done: list.filter(q => has(q.id)).length, total: list.length };
}

// The event payloads: the question id and whether the pick was right. Never
// the option text, never the person.
export function conceptAnsweredPayload(question, pickedIndex) {
  return { qid: question && question.id, correct: !!question && pickedIndex === question.correct };
}

export function conceptOpenedPayload(set, answered) {
  const { done, total } = conceptSetProgress(set, answered);
  return { total, answeredBefore: done };
}
