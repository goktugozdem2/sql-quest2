// Interview concepts — the lazy half (2026-12-09, live).
//
// Built into public/concept-set.js (vite.concept-set.config.js), NOT into
// app.js: the app injects it the first time the Interview tab opens, so
// nobody who never opens that tab downloads a byte of it (app.js had ~4.7 kB
// of budget; the card, the done screen and both languages cost ~1 kB of it
// inline). Pure half and the whole story: src/utils/concept-set.js.
//
// window.SQLQuestConceptSet:
//   questions(bank) → the Warm-Up questions tagged `concept: true`
//   next(set, id) → the next question, or null at the end
//   progress(set, answered) → { done, total }
//   opened(set, answered) / answered(q, idx) → event payloads
//   EVENTS → { opened, answered } event names
//   text(lang, key, vars) → 'title' | 'count'
//   card(h, { set, answered, lang, onOpen }) → the Interview tab card
//   done(h, { set, answered, lang, onAgain, onClose }) → the set's last screen
// `h` is React.createElement from the app (React stays the app's). The
// modal, its options, the explanation and the scoring are the Warm-Up's own,
// in app.jsx.
//
// A .jsx file so Tailwind (content: src/**/*.{html,jsx}) sees its classes;
// it uses h(...) rather than JSX syntax so it needs no JSX transform. Every
// class here is one app.jsx already uses (styles.css unchanged).
import {
  conceptSetQuestions, nextConceptQuestion, conceptSetProgress, conceptAnsweredPayload,
  conceptOpenedPayload, CONCEPT_SET_OPENED, CONCEPT_QUESTION_ANSWERED,
} from '../utils/concept-set.js';

// English and Turkish, as the Interview tab speaks both; anything else falls
// back to English. `right` because the Warm-Up's record keeps only right answers.
export const CONCEPT_SET_COPY = {
  en: {
    title: 'Interview concepts',
    sub: '{total} questions on indexes, query plans, NULLs and warehouse SQL, with the reason after each answer. Free. {done} of {total} right so far.',
    cta: 'Open the set',
    count: '{done}/{total} right',
    done: 'That is the set: {done} of {total} right so far.',
    again: 'Go through it again',
    close: 'Close',
  },
  tr: {
    title: 'Mülakat kavramları',
    sub: 'İndeksler, sorgu planları, NULL ve veri ambarı SQL\'i üzerine {total} soru; her cevaptan sonra nedeni. Ücretsiz. Şu ana kadar {total} sorudan {done} tanesi doğru.',
    cta: 'Seti aç',
    count: '{done}/{total} doğru',
    done: 'Set bitti: şu ana kadar {total} sorudan {done} tanesi doğru.',
    again: 'Baştan geç',
    close: 'Kapat',
  },
};

function text(lang, key, vars = {}) {
  const dict = CONCEPT_SET_COPY[lang] || CONCEPT_SET_COPY.en;
  const s = dict[key] || CONCEPT_SET_COPY.en[key] || key;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export const conceptSetApi = {
  questions: conceptSetQuestions,
  next: nextConceptQuestion,
  progress: conceptSetProgress,
  opened: conceptOpenedPayload,
  answered: conceptAnsweredPayload,
  EVENTS: { opened: CONCEPT_SET_OPENED, answered: CONCEPT_QUESTION_ANSWERED },
  text,

  card(h, { set, answered, lang, onOpen } = {}) {
    if (!Array.isArray(set) || set.length === 0) return null;
    const p = conceptSetProgress(set, answered);
    return h('div', { className: 'bg-gray-800/50 border border-gray-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3', 'data-testid': 'interview-concept-set' },
      h('div', { className: 'min-w-0' },
        h('h3', { className: 'font-bold text-gray-200' }, text(lang, 'title')),
        h('p', { className: 'text-sm text-gray-400 mt-1' }, text(lang, 'sub', p))),
      h('button', { type: 'button', onClick: onOpen, 'data-testid': 'interview-concept-set-open', className: 'px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-medium whitespace-nowrap' },
        text(lang, 'cta')));
  },

  done(h, { set, answered, lang, onAgain, onClose } = {}) {
    return h('div', { className: 'py-6 text-center', 'data-testid': 'concept-set-done' },
      h('p', { className: 'text-[#F2F0EA] font-medium mb-2' }, text(lang, 'done', conceptSetProgress(set, answered))),
      h('div', { className: 'flex gap-2 mt-4' },
        h('button', { type: 'button', onClick: onAgain, className: 'flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 rounded-xl font-bold text-sm' }, text(lang, 'again')),
        h('button', { type: 'button', onClick: onClose, className: 'px-4 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm text-gray-400' }, text(lang, 'close'))));
  },
};

if (typeof window !== 'undefined') window.SQLQuestConceptSet = conceptSetApi;
