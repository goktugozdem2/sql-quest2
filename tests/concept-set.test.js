// Interview concepts (2026-12-09): the Warm-Up questions tagged
// `concept: true`, openable on demand from the Interview tab.
//
// What must hold:
//   1. The set is exactly the tagged questions of the Warm-Up bank, in bank
//      order — one source of truth; adding a question is tagging it.
//   2. Answering in the set records concept_question_answered {qid, correct};
//      opening it records concept_set_opened.
//   3. The new state sits above the showAuth / dbReady early returns, and the
//      card sits below the mock list (the tab's first screen is unchanged).
//   4. The daily Warm-Up rotation is unchanged: same ten a day, drawn from
//      the whole bank, tag or no tag.
//   5. A concept answer is scored by the Warm-Up's answerWarmUp, which never
//      touches solved challenges, so it never counts toward the free quota.
//   6. The card and its copy ride in the lazy bundle public/concept-set.js
//      (src/concept-set/entry.jsx), not in app.js.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  conceptSetQuestions, nextConceptQuestion, conceptSetProgress, conceptAnsweredPayload,
  conceptOpenedPayload, CONCEPT_SET_OPENED, CONCEPT_QUESTION_ANSWERED,
} from '../src/utils/concept-set.js';
import { conceptSetApi, CONCEPT_SET_COPY } from '../src/concept-set/entry.jsx';

const read = rel => readFileSync(new URL(rel, import.meta.url), 'utf8');
const sb = { window: {} };
vm.createContext(sb);
vm.runInContext(read('../src/data/warm-up-questions.js'), sb);
const bank = sb.window.warmUpQuizBank;
const app = read('../src/app.jsx');

describe('the concept set is the tagged Warm-Up questions', () => {
  it('lists exactly w131-w141, in bank order (w137-w141, ask-first, 2026-12-10)', () => {
    expect(conceptSetQuestions(bank).map(q => q.id)).toEqual(['w131', 'w132', 'w133', 'w134', 'w135', 'w136', 'w137', 'w138', 'w139', 'w140', 'w141']);
  });
  it('is every question carrying concept: true and nothing else', () => {
    const tagged = bank.filter(q => q.concept === true).map(q => q.id);
    expect(conceptSetQuestions(bank).map(q => q.id)).toEqual(tagged);
    // the set holds the bank's own objects, not copies
    for (const q of conceptSetQuestions(bank)) expect(bank).toContain(q);
  });
  it('leaves out a malformed tagged question and an untagged one', () => {
    const fake = [
      { id: 'a', concept: true, q: '?', options: ['x', 'y'], correct: 1 },
      { id: 'b', concept: true, q: '?', options: ['x', 'y'], correct: 2 },
      { id: 'c', concept: 'yes', q: '?', options: ['x', 'y'], correct: 0 },
      { id: 'd', q: '?', options: ['x', 'y'], correct: 0 },
      null,
    ];
    expect(conceptSetQuestions(fake).map(q => q.id)).toEqual(['a']);
    expect(conceptSetQuestions(undefined)).toEqual([]);
  });
  it('the app reads the set from the Warm-Up bank, never from a copy', () => {
    expect(conceptSetApi.questions).toBe(conceptSetQuestions);
    expect(app).toContain('const conceptSet = conceptApi ? conceptApi.questions(warmUpQuestions) : [];');
    expect(app).toContain('const warmUpQuestions = window.warmUpQuizBank || [];');
  });
});

describe('walking the set', () => {
  const set = conceptSetQuestions(bank);
  it('goes in order, ends with null, and an unknown id starts over', () => {
    expect(nextConceptQuestion(set, 'w131').id).toBe('w132');
    expect(nextConceptQuestion(set, 'w136').id).toBe('w137');
    expect(nextConceptQuestion(set, 'w141')).toBe(null);
    expect(nextConceptQuestion(set, 'w1').id).toBe('w131');
    expect(nextConceptQuestion([], 'w131')).toBe(null);
  });
  it('counts the right answers from the Warm-Up record (Set or array)', () => {
    expect(conceptSetProgress(set, new Set(['w131', 'w1', 'w136']))).toEqual({ done: 2, total: 11 });
    expect(conceptSetProgress(set, ['w133'])).toEqual({ done: 1, total: 11 });
    expect(conceptSetProgress(set, null)).toEqual({ done: 0, total: 11 });
  });
});

describe('the events', () => {
  const q = bank.find(x => x.id === 'w134');
  it('names are the metric\'s', () => {
    expect(CONCEPT_SET_OPENED).toBe('concept_set_opened');
    expect(CONCEPT_QUESTION_ANSWERED).toBe('concept_question_answered');
    expect(conceptSetApi.EVENTS).toEqual({ opened: 'concept_set_opened', answered: 'concept_question_answered' });
    expect(conceptSetApi.answered).toBe(conceptAnsweredPayload);
    expect(conceptSetApi.opened).toBe(conceptOpenedPayload);
    const metrics = read('../docs/agent/metrics.md');
    expect(metrics).toContain('## `concept_set_use`');
    expect(metrics).toContain('`concept_question_answered {qid, correct}`');
  });
  it('the answer payload is {qid, correct} and nothing else', () => {
    expect(conceptAnsweredPayload(q, q.correct)).toEqual({ qid: 'w134', correct: true });
    expect(conceptAnsweredPayload(q, (q.correct + 1) % 4)).toEqual({ qid: 'w134', correct: false });
  });
  it('the open payload carries the set size and how many were right before', () => {
    expect(conceptOpenedPayload(conceptSetQuestions(bank), new Set(['w131']))).toEqual({ total: 11, answeredBefore: 1 });
  });
  it('answering in concept mode records the event, from answerWarmUp', () => {
    const start = app.indexOf('  const answerWarmUp = (idx) => {');
    const block = app.slice(start, app.indexOf('\n  };\n', start));
    expect(start).toBeGreaterThan(0);
    expect(block).toContain("if (warmUpMode === 'concepts' && conceptApi) trackActivationEvent(conceptApi.EVENTS.answered, conceptApi.answered(warmUpQuestion, idx));");
    expect(app.match(/trackActivationEvent\(conceptApi\.EVENTS\.answered/g)).toHaveLength(1);
  });
  it('opening the set records concept_set_opened, and the card opens it', () => {
    const start = app.indexOf('  const openConceptSet = (via = ');
    const block = app.slice(start, app.indexOf('\n  };\n', start));
    expect(start).toBeGreaterThan(0);
    expect(block).toContain('trackActivationEvent(conceptApi.EVENTS.opened, { ...conceptApi.opened(conceptSet, warmUpAnswered), via });');
    expect(block).toContain("setWarmUpMode('concepts');");
    expect(app).toContain("onOpen: () => openConceptSet('card')");
  });
});

describe('placement in app.jsx', () => {
  const authAt = app.indexOf('  if (showAuth) {');
  const dbAt = app.indexOf('  if (!dbReady) return (');
  it('the state and the set sit above the early returns', () => {
    for (const marker of [
      "const [warmUpMode, setWarmUpMode] = useState('daily');",
      'const [, setConceptSetTick] = useState(0);',
      "if (activeTab === 'trials') loadConceptSet().then(() => setConceptSetTick(n => n + 1), () => {});",
      'const conceptSet = conceptApi ? conceptApi.questions(warmUpQuestions) : [];',
      "const openConceptSet = (via = 'card') => {",
    ]) {
      const at = app.indexOf(marker);
      expect(at, marker).toBeGreaterThan(0);
      expect(at, marker).toBeLessThan(authAt);
      expect(at, marker).toBeLessThan(dbAt);
    }
  });
  it('the card is on the Interview tab, below the mock list and above Recent Attempts', () => {
    const tab = app.indexOf("{activeTab === 'trials' && (");
    const list = app.indexOf('{/* Interview List */}', tab);
    const card = app.indexOf("{conceptApi && conceptApi.card(React.createElement, { set: conceptSet, answered: warmUpAnswered, lang, onOpen: () => openConceptSet('card') })}");
    const history = app.indexOf('{/* Interview History */}', tab);
    expect(tab).toBeGreaterThan(0);
    expect(card).toBeGreaterThan(list);
    expect(card).toBeLessThan(history);
    // not behind a Pro check: the line before it closes the mock list
    const before = app.slice(app.lastIndexOf('}); })()}', card), card);
    expect(before).not.toMatch(/userProStatus|canAccess|isContentLocked|setShowProModal|ftbFlag/);
  });
});

describe('the daily Warm-Up rotation is unchanged', () => {
  const start = app.indexOf('  const getTodaysWarmUpQuestions = () => {');
  const src = app.slice(start, app.indexOf('\n  };\n', start) + 5);
  const todayOn = (iso) => {
    const Real = Date;
    class Fixed extends Real { constructor(...a) { if (a.length === 0) super(iso); else super(...a); } }
    return new Function('warmUpQuestions', 'Date', `${src}\nreturn getTodaysWarmUpQuestions();`)(bank, Fixed).map(q => q.id);
  };
  it('reads no tag', () => {
    expect(start).toBeGreaterThan(0);
    expect(src).not.toMatch(/concept/);
  });
  it('gives the same ten on pinned days, concept questions included', () => {
    // Re-pinned 2026-12-10 for 141 questions (w137-w141): the rotation is
    // a function of the bank's length, so a longer bank moves the days.
    expect(todayOn('2026-12-09T12:00:00')).toEqual(['w58', 'w59', 'w60', 'w61', 'w15', 'w32', 'w62', 'w63', 'w64', 'w65']);
    expect(todayOn('2026-01-13T12:00:00')).toEqual(['w131', 'w132', 'w133', 'w134', 'w135', 'w136', 'w137', 'w138', 'w139', 'w140']);
    expect(todayOn('2026-12-18T12:00:00')).toEqual(['w137', 'w138', 'w139', 'w140', 'w141', 'w1', 'w7', 'w17', 'w18', 'w35']);
  });
  it('the daily path resets the modal to daily mode', () => {
    const s = app.indexOf('  const startWarmUp = () => {');
    expect(app.slice(s, s + 120)).toContain("setWarmUpMode('daily');");
  });
});

describe('free and outside the quota', () => {
  it('answerWarmUp never touches solved challenges or attempts', () => {
    const start = app.indexOf('  const answerWarmUp = (idx) => {');
    const block = app.slice(start, app.indexOf('\n  };\n', start));
    expect(block).not.toMatch(/setSolvedChallenges|solvedChallenges|setChallengeAttempts|interviewHistory/);
  });
});

describe('the lazy bundle (public/concept-set.js)', () => {
  const set = conceptSetQuestions(bank);
  const h = React.createElement;
  it('the card names the set, its size and the right answers, in both languages', () => {
    const en = renderToStaticMarkup(conceptSetApi.card(h, { set, answered: new Set(['w131', 'w132']), lang: 'en', onOpen() {} }));
    expect(en).toContain('data-testid="interview-concept-set"');
    expect(en).toContain('Interview concepts');
    expect(en).toContain('11 questions');
    expect(en).toContain('2 of 11 right so far');
    expect(en).toContain('Free.');
    const tr = renderToStaticMarkup(conceptSetApi.card(h, { set, answered: [], lang: 'tr', onOpen() {} }));
    expect(tr).toContain('Mülakat kavramları');
    expect(tr).toContain('11 sorudan 0 tanesi doğru');
    expect(renderToStaticMarkup(conceptSetApi.card(h, { set, lang: 'es' }))).toContain('Interview concepts');
  });
  it('no card for an empty set', () => {
    expect(conceptSetApi.card(h, { set: [], lang: 'en' })).toBe(null);
  });
  it('the card never uses the accent yellow (DESIGN.md: not a primary CTA)', () => {
    const html = renderToStaticMarkup(conceptSetApi.card(h, { set, lang: 'en' })) + renderToStaticMarkup(conceptSetApi.done(h, { set, lang: 'en' }));
    expect(html).not.toMatch(/FFE34D|yellow/i);
  });
  it('every key exists in English and Turkish, every placeholder filled', () => {
    expect(Object.keys(CONCEPT_SET_COPY.tr).sort()).toEqual(Object.keys(CONCEPT_SET_COPY.en).sort());
    for (const lang of ['en', 'tr']) for (const key of Object.keys(CONCEPT_SET_COPY.en)) {
      expect(conceptSetApi.text(lang, key, { done: 2, total: 6 }), `${lang}.${key}`).not.toMatch(/\{\w+\}/);
    }
    expect(conceptSetApi.text('en', 'count', { done: 3, total: 6 })).toBe('3/6 right');
  });
  it('is built by its own config, loaded by the app, and its copy is not in app.jsx', () => {
    expect(read('../package.json')).toContain('vite build --config vite.concept-set.config.js');
    expect(read('../vite.concept-set.config.js')).toContain("fileName: () => 'concept-set.js'");
    expect(app).toContain("const loadConceptSet = followUpsLoader({ src: '/concept-set.js', name: 'SQLQuestConceptSet' });");
    expect(read('../src/concept-set/entry.jsx')).toContain('window.SQLQuestConceptSet = conceptSetApi;');
    for (const phrase of ["'Interview concepts'", 'Go through it again', 'Mülakat kavramları', 'right so far']) expect(app).not.toContain(phrase);
    expect(app).not.toMatch(/from '\.\/utils\/concept-set\.js'|from '\.\/concept-set\//);
    const built = new URL('../public/concept-set.js', import.meta.url);
    expect(existsSync(built)).toBe(true);
    expect(read('../public/concept-set.js')).toContain('SQLQuestConceptSet');
    expect(read('../public/app.js')).not.toContain('Go through it again');
  });
});
