// The first-run placement, made lighter (design review 2026-12-16, B2).
//
// The designer, walking the first screen: one page is tiring, split it in
// two; a choice once made cannot be taken back; the steps that are not open
// yet look selectable; the drag-and-drop question should be one column,
// blocks on top and the drop area below; the tour's box is narrow and sits
// off-centre. Each is pinned here against src/app.jsx.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('../', import.meta.url).pathname;
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');
const between = (a, b, from = 0) => {
  const i = app.indexOf(a, from);
  const j = app.indexOf(b, i + a.length);
  expect(i, a).toBeGreaterThan(-1);
  expect(j, b).toBeGreaterThan(i);
  return app.slice(i, j);
};

describe('the quiz is two pages', () => {
  it('the page is state, declared with the quiz answers (above every early return)', () => {
    const decl = app.indexOf("const [firstRunQuizView, setFirstRunQuizView] = useState('questions');");
    expect(decl).toBeGreaterThan(-1);
    expect(decl).toBeLessThan(app.indexOf("if (showAuth)"));
  });

  it('finishing the quiz turns to the result page, once', () => {
    const fn = between('const answerFirstRunQuizQuestion = ', 'const resetFirstRunQuiz = ');
    expect(fn).toContain("if (result.complete && !before.complete) setFirstRunQuizView('result');");
  });

  it('both quiz pages are one column; the side column is only for the lesson and intake screens', () => {
    const shell = between('{showFirstRunStart && (() => {', '{showLegacyActivityShortcuts');
    expect(shell).toContain("const quizPage = !showZeroSqlLesson && !showIntake && !showGoalMeasureOnStart ? firstRunQuizView : null;");
    expect(shell).toContain("className={quizPage ? 'mx-auto max-w-3xl' : 'grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-center'}");
    expect(shell).toContain('{!quizPage && renderFirstRunPathCard()}');
  });

  it('the result page carries the path card under the recommendation', () => {
    const page = between('data-testid="placement-result-page"', '{/* ', 0);
    expect(page).toContain('Recommended start');
    expect(page).toContain('renderFirstRunPathCard()');
  });
});

describe('an answer can be taken back', () => {
  it('"Change my answers" turns the page back and keeps the answers', () => {
    const btn = between('data-testid="placement-change-answers"', 'Change my answers');
    expect(btn).toContain("setFirstRunQuizView('questions')");
    expect(btn).not.toContain('resetFirstRunQuiz');
    expect(btn).not.toContain('setFirstRunQuizAnswers');
    expect(btn).toContain("trackActivationEvent('placement_answers_reopened'");
  });

  it('back on the questions a finished quiz offers its result again, not a dead end', () => {
    const qs = between('data-testid="placement-see-result"', 'See my starting point');
    expect(qs).toContain("setFirstRunQuizView('result')");
  });

  it('every option shows whether it is the chosen one, and stays clickable', () => {
    const q = between('const renderPlacementQuestion = ', 'return (\n                      <>');
    expect(q).toContain('aria-pressed={selected}');
    expect(q).toContain('onClick={() => answerFirstRunQuizQuestion(question.id, option.id)}');
    expect(q).toContain('text-left text-sm font-semibold');
  });

  it('Retake sits on both pages and clears the answers and the page', () => {
    const result = between('data-testid="placement-result-page"', 'renderFirstRunPathCard()');
    expect(result).toMatch(/onClick=\{resetFirstRunQuiz\}[\s\S]{0,300}Retake/);
    const qs = between('data-testid="placement-see-result"', 'Answer all 4 questions');
    expect(qs).toMatch(/onClick=\{resetFirstRunQuiz\}[\s\S]{0,300}Retake/);

    const fn = between('const resetFirstRunQuiz = ', 'const renderFirstRunPathCard = ');
    expect(fn).toContain('setFirstRunQuizAnswers({});');
    expect(fn).toContain("setFirstRunQuizView('questions');");
  });
});

describe('a step that is not open yet looks locked', () => {
  const card = () => between('const renderFirstRunPathCard = ', 'const completeFirstRun = ');

  it('steps after the current one carry a lock and no selectable look', () => {
    expect(card()).toContain("data-step-state={done ? 'done' : isCurrent ? 'current' : 'locked'}");
    expect(card()).toContain('{done ? <Icon name="Check" /> : isCurrent ? index + 1 : <Icon name="Lock" />}');
    expect(card()).toContain('cursor-default');
    // the locked badge has no border or fill: those read as a selectable row
    expect(card()).toMatch(/: 'text-gray-600'\n/);
  });

  it('the list is a list, never buttons', () => {
    expect(card()).toContain('<ol className="space-y-3">');
    expect(card()).not.toMatch(/FIRST_RUN_CHECKLIST[\s\S]{0,1500}<button/);
  });
});

describe('the drag-and-drop question is one column', () => {
  const ex = () => between('const renderFoundationOrderExercise = ', 'const render', 0);

  it('blocks on top, answer area below, no side-by-side grid', () => {
    expect(ex()).toContain('data-testid="foundation-order-exercise"');
    expect(ex()).not.toMatch(/lg:grid-cols-/);
    expect(ex().indexOf('>Blocks<')).toBeLessThan(ex().indexOf('Answer area'));
    expect(ex()).toContain('Drop blocks here, or tap a block above.');
  });
});

describe('the tour box is wider and centred on its target', () => {
  const tour = () => between('const OnboardingTour = ', 'const APP_ONBOARDING_STEPS');

  it('400 px, inside the viewport, centred on the target', () => {
    expect(tour()).toContain('const tooltipWidth = Math.min(400, window.innerWidth - 32);');
    expect(tour()).toContain('rect.left + rect.width / 2 - tooltipWidth / 2');
    expect(tour()).not.toContain('const tooltipWidth = 340;');
  });
});
