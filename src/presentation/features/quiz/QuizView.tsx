import { useEffect, useRef, type ReactElement } from 'react';
import { useQuizSession } from '@/application/hooks/useQuizSession';
import {
  QUIZ_CHOICES_COUNT,
  QUIZ_MODES,
  QUIZ_ROUND_LENGTHS,
  type QuizMode,
} from '@/domain/constants/quiz';
import type { Country } from '@/domain/entities/country';
import type { QuizResultSummary } from '@/domain/entities/quiz';
import { StampCheckIcon, StarIcon } from '@/presentation/assets/UiIcons';
import { Badge } from '@/presentation/components/Badge';
import { Button } from '@/presentation/components/Button';
import { Card } from '@/presentation/components/Card';
import { ProgressBar } from '@/presentation/components/ProgressBar';
import { ID_COPY } from '@/presentation/copy/idCopy';

const STAR_SLOTS = [1, 2, 3] as const;

export interface QuizViewProps {
  readonly countries: readonly Country[];
  readonly soundEffectsEnabled: boolean;
  readonly onQuizCompleted: (summary: QuizResultSummary) => void;
  readonly random?: () => number;
}

export function QuizView({
  countries,
  soundEffectsEnabled,
  onQuizCompleted,
  random,
}: QuizViewProps): ReactElement {
  const sessionOptions =
    random !== undefined
      ? { countries, soundEffectsEnabled, onRoundCompleted: onQuizCompleted, random }
      : { countries, soundEffectsEnabled, onRoundCompleted: onQuizCompleted };

  const session = useQuizSession(sessionOptions);
  const optionButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);

  const canPlay = countries.length >= QUIZ_CHOICES_COUNT;

  useEffect(() => {
    if (session.phase !== 'playing' || session.currentQuestion === null) {
      return undefined;
    }

    const activeQuestion = session.currentQuestion;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (session.feedback !== null) {
        return;
      }

      if (event.key >= '1' && event.key <= '4') {
        const optionIndex = Number.parseInt(event.key, 10) - 1;
        const chosen = activeQuestion.options[optionIndex];
        if (chosen !== undefined) {
          event.preventDefault();
          session.submitAnswer(chosen.id);
        }
        return;
      }

      const isForward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
      const isBackward = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
      if (!isForward && !isBackward) {
        return;
      }

      const focusedIndex = optionButtonRefs.current.findIndex(
        (button) => button === document.activeElement,
      );
      if (focusedIndex === -1) {
        return;
      }

      event.preventDefault();
      const total = activeQuestion.options.length;
      const delta = isForward ? 1 : -1;
      const nextIndex = (focusedIndex + delta + total) % total;
      optionButtonRefs.current[nextIndex]?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [session]);

  useEffect(() => {
    if (session.feedback !== null) {
      nextButtonRef.current?.focus();
    }
  }, [session.feedback]);

  if (!canPlay) {
    return (
      <Card as="section" className="py-10 text-center">
        <h2 className="text-2xl font-extrabold text-ink">{ID_COPY.quiz.heading}</h2>
        <p className="mt-2 text-base text-ink-muted">{ID_COPY.quiz.notEnoughCountries}</p>
      </Card>
    );
  }

  if (session.phase === 'setup') {
    return (
      <section aria-labelledby="quiz-setup-heading" className="space-y-6">
        <div className="space-y-2">
          <h2 id="quiz-setup-heading" className="text-2xl font-extrabold text-ink sm:text-3xl">
            {ID_COPY.quiz.heading}
          </h2>
          <p className="max-w-2xl text-base text-ink-muted">{ID_COPY.quiz.intro}</p>
        </div>

        <Card className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-ink">{ID_COPY.quiz.modeGroupLabel}</h3>
            <div
              role="group"
              aria-label={ID_COPY.quiz.modeGroupLabel}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              {QUIZ_MODES.map((quizMode: QuizMode) => {
                const isSelected = session.mode === quizMode;
                const copy = ID_COPY.quiz.modes[quizMode];
                return (
                  <button
                    key={quizMode}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      session.setMode(quizMode);
                    }}
                    className={`min-h-24 cursor-pointer rounded-3xl border-2 p-5 text-left transition-colors ${
                      isSelected
                        ? 'border-sky-brand bg-sky-soft text-sky-ink'
                        : 'border-line bg-paper text-ink hover:border-sky-brand'
                    }`}
                  >
                    <span className="block text-lg font-extrabold">{copy.title}</span>
                    <span className="mt-1 block text-sm font-semibold text-ink-muted">
                      {copy.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-ink">{ID_COPY.quiz.lengthGroupLabel}</h3>
            <div
              role="group"
              aria-label={ID_COPY.quiz.lengthGroupLabel}
              className="flex flex-wrap gap-3"
            >
              {QUIZ_ROUND_LENGTHS.map((length) => {
                const isSelected = session.roundLength === length;
                return (
                  <Button
                    key={length}
                    variant={isSelected ? 'primary' : 'secondary'}
                    aria-pressed={isSelected}
                    onClick={() => {
                      session.setRoundLength(length);
                    }}
                  >
                    {ID_COPY.quiz.lengthOptionLabel(length)}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <Button
              variant="success"
              onClick={() => {
                session.startRound();
              }}
              className="w-full sm:w-auto sm:px-8"
            >
              {ID_COPY.quiz.startButton}
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (session.phase === 'summary' && session.summary !== null) {
    const { summary } = session;
    return (
      <section aria-labelledby="quiz-summary-heading" className="mx-auto max-w-2xl">
        <Card className="space-y-6 p-6 text-center sm:p-8">
          <div className="flex items-center justify-center gap-3" aria-hidden="true">
            {STAR_SLOTS.map((slot) => (
              <StarIcon
                key={slot}
                className={`h-12 w-12 ${
                  slot <= summary.starsEarned ? 'text-amber-brand' : 'text-line'
                }`}
              />
            ))}
          </div>

          <div className="space-y-2">
            <h2 id="quiz-summary-heading" className="text-2xl font-extrabold text-ink sm:text-3xl">
              {ID_COPY.quiz.summaryHeading}
            </h2>
            <p className="text-lg font-bold text-ink">
              {ID_COPY.quiz.summaryScoreLine(summary.correctCount, summary.totalQuestions)}
            </p>
            <p className="text-base font-semibold text-amber-ink">
              {ID_COPY.quiz.summaryStarsLine(summary.starsEarned)}
            </p>
            <p className="text-sm font-semibold text-ink-muted">
              {ID_COPY.quiz.summaryStreakLine(summary.bestStreak)}
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
            <Button
              variant="success"
              onClick={() => {
                session.startRound();
              }}
            >
              {ID_COPY.quiz.playAgainButton}
            </Button>
            <Button variant="secondary" onClick={session.returnToSetup}>
              {ID_COPY.quiz.backToSetupButton}
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  const question = session.currentQuestion;
  if (question === null) {
    return (
      <Card as="section" className="py-10 text-center">
        <Button variant="primary" onClick={session.returnToSetup}>
          {ID_COPY.quiz.backToSetupButton}
        </Button>
      </Card>
    );
  }

  const isLastQuestion = session.currentIndex + 1 >= session.totalQuestions;

  return (
    <section aria-labelledby="quiz-question-heading" className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sky">{ID_COPY.quiz.modes[session.mode].title}</Badge>
          <Badge tone="leaf">{ID_COPY.quiz.scoreLabel(session.score)}</Badge>
          <Badge tone="amber">{ID_COPY.quiz.streakLabel(session.streak)}</Badge>
        </div>

        <Button variant="ghost" onClick={session.returnToSetup}>
          {ID_COPY.quiz.backToSetupButton}
        </Button>
      </div>

      <ProgressBar
        value={session.currentIndex + 1}
        max={session.totalQuestions}
        label={ID_COPY.quiz.questionCounter(session.currentIndex + 1, session.totalQuestions)}
      />

      <Card className="space-y-6 p-6">
        <div className="space-y-4 text-center">
          <h2 id="quiz-question-heading" className="text-xl font-extrabold text-ink sm:text-2xl">
            {question.mode === 'flag'
              ? ID_COPY.quiz.flagPrompt
              : ID_COPY.quiz.capitalPrompt(question.targetCountry.nameId)}
          </h2>

          <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl border-2 border-line bg-parchment shadow-sm">
            <img
              src={question.targetCountry.flagUrl}
              alt={
                question.mode === 'flag'
                  ? 'Bendera misteri untuk ditebak'
                  : question.targetCountry.flagAltId
              }
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {question.options.map((option, index) => {
            const isLocked = session.feedback !== null;
            const isCorrectOption = option.id === question.correctOptionId;
            const isSelectedOption = session.feedback?.selectedOptionId === option.id;

            let stateClass =
              'border-line-strong bg-paper text-ink hover:border-sky-brand hover:bg-sky-soft';
            if (isLocked && isCorrectOption) {
              stateClass = 'border-leaf-brand bg-leaf-soft text-leaf-ink';
            } else if (isLocked && isSelectedOption) {
              stateClass = 'border-amber-brand-dark bg-amber-soft text-amber-ink';
            } else if (isLocked) {
              stateClass = 'border-line bg-surface text-ink-muted opacity-70';
            }

            return (
              <button
                key={option.id}
                ref={(element) => {
                  optionButtonRefs.current[index] = element;
                }}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  session.submitAnswer(option.id);
                }}
                className={`flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-extrabold transition-colors disabled:cursor-default ${stateClass}`}
              >
                <span className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-current text-sm font-extrabold">
                    {index + 1}
                  </span>
                  <span>{option.label}</span>
                </span>
                {isLocked && isCorrectOption ? (
                  <StampCheckIcon className="h-6 w-6 shrink-0" />
                ) : null}
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs font-semibold text-ink-muted">
          {ID_COPY.quiz.keyboardHint}
        </p>

        <div aria-live="polite" className="min-h-14">
          {session.feedback !== null ? (
            <div
              className={`flex flex-col items-start justify-between gap-4 rounded-2xl border-2 p-4 sm:flex-row sm:items-center ${
                session.feedback.isCorrect
                  ? 'border-leaf-brand bg-leaf-soft text-leaf-ink'
                  : 'border-amber-brand-dark bg-amber-soft text-amber-ink'
              }`}
            >
              <p className="text-base font-extrabold">
                {session.feedback.isCorrect
                  ? ID_COPY.quiz.correctFeedback(session.feedback.correctLabel)
                  : ID_COPY.quiz.encourageFeedback(session.feedback.correctLabel)}
              </p>

              <button
                ref={nextButtonRef}
                type="button"
                onClick={session.nextQuestion}
                className="inline-flex min-h-12 min-w-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-sky-brand-dark bg-sky-brand px-5 py-2.5 text-base font-bold text-white hover:bg-sky-brand-dark"
              >
                {isLastQuestion ? ID_COPY.quiz.seeSummaryButton : ID_COPY.quiz.nextQuestionButton}
              </button>
            </div>
          ) : null}
        </div>
      </Card>
    </section>
  );
}
