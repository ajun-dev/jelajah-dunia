import { useCallback, useState } from 'react';
import { useAppServices } from '@/application/context/AppServicesContext';
import type { QuizMode, QuizRoundLength } from '@/domain/constants/quiz';
import type { Country } from '@/domain/entities/country';
import type { QuizQuestion, QuizResultSummary, QuizRound } from '@/domain/entities/quiz';
import { calculateQuizStars, generateQuizRound } from '@/domain/services/quizGenerator';

export type QuizPhase = 'setup' | 'playing' | 'summary';

export interface QuizAnswerFeedback {
  readonly selectedOptionId: string;
  readonly isCorrect: boolean;
  readonly correctLabel: string;
}

export interface UseQuizSessionOptions {
  readonly countries: readonly Country[];
  readonly soundEffectsEnabled: boolean;
  readonly onRoundCompleted: (summary: QuizResultSummary) => void;
  readonly random?: () => number;
}

export interface QuizSessionController {
  readonly phase: QuizPhase;
  readonly mode: QuizMode;
  readonly roundLength: QuizRoundLength;
  readonly currentIndex: number;
  readonly totalQuestions: number;
  readonly currentQuestion: QuizQuestion | null;
  readonly score: number;
  readonly streak: number;
  readonly bestStreak: number;
  readonly feedback: QuizAnswerFeedback | null;
  readonly summary: QuizResultSummary | null;
  readonly setMode: (mode: QuizMode) => void;
  readonly setRoundLength: (length: QuizRoundLength) => void;
  readonly startRound: (overrides?: {
    readonly mode?: QuizMode;
    readonly length?: QuizRoundLength;
  }) => void;
  readonly submitAnswer: (optionId: string) => void;
  readonly nextQuestion: () => void;
  readonly returnToSetup: () => void;
}

export function useQuizSession(options: UseQuizSessionOptions): QuizSessionController {
  const { countries, soundEffectsEnabled, onRoundCompleted, random } = options;
  const { soundPlayer } = useAppServices();

  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [mode, setMode] = useState<QuizMode>('flag');
  const [roundLength, setRoundLength] = useState<QuizRoundLength>(5);
  const [round, setRound] = useState<QuizRound | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [feedback, setFeedback] = useState<QuizAnswerFeedback | null>(null);
  const [summary, setSummary] = useState<QuizResultSummary | null>(null);

  const startRound = useCallback(
    (overrides?: { readonly mode?: QuizMode; readonly length?: QuizRoundLength }): void => {
      const targetMode = overrides?.mode ?? mode;
      const targetLength = overrides?.length ?? roundLength;

      setMode(targetMode);
      setRoundLength(targetLength);

      const roundInput =
        random !== undefined
          ? { countries, mode: targetMode, length: targetLength, random }
          : { countries, mode: targetMode, length: targetLength };

      const generated = generateQuizRound(roundInput);
      if (generated.questions.length === 0) {
        return;
      }

      setRound(generated);
      setCurrentIndex(0);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setFeedback(null);
      setSummary(null);
      setPhase('playing');
    },
    [countries, mode, random, roundLength],
  );

  const currentQuestion = round?.questions[currentIndex] ?? null;

  const submitAnswer = useCallback(
    (optionId: string): void => {
      if (phase !== 'playing' || currentQuestion === null || feedback !== null) {
        return;
      }

      const isCorrect = optionId === currentQuestion.correctOptionId;
      const correctOption = currentQuestion.options.find(
        (option) => option.id === currentQuestion.correctOptionId,
      );

      if (isCorrect) {
        setScore((prev) => prev + 1);
        setStreak((prev) => {
          const updated = prev + 1;
          setBestStreak((best) => Math.max(best, updated));
          return updated;
        });
      } else {
        setStreak(0);
      }

      if (soundEffectsEnabled) {
        soundPlayer.playTone(isCorrect ? 'correct' : 'encourage');
      }

      setFeedback({
        selectedOptionId: optionId,
        isCorrect,
        correctLabel: correctOption?.label ?? currentQuestion.targetCountry.nameId,
      });
    },
    [currentQuestion, feedback, phase, soundEffectsEnabled, soundPlayer],
  );

  const nextQuestion = useCallback((): void => {
    if (round === null || feedback === null) {
      return;
    }

    const nextIdx = currentIndex + 1;
    if (nextIdx < round.questions.length) {
      setCurrentIndex(nextIdx);
      setFeedback(null);
      return;
    }

    const total = round.questions.length;
    const completedSummary: QuizResultSummary = {
      mode: round.mode,
      correctCount: score,
      totalQuestions: total,
      bestStreak,
      starsEarned: calculateQuizStars(score, total),
    };

    setSummary(completedSummary);
    setFeedback(null);
    setPhase('summary');
    onRoundCompleted(completedSummary);
  }, [bestStreak, currentIndex, feedback, onRoundCompleted, round, score]);

  const returnToSetup = useCallback((): void => {
    setPhase('setup');
    setFeedback(null);
    setSummary(null);
  }, []);

  return {
    phase,
    mode,
    roundLength,
    currentIndex,
    totalQuestions: round?.questions.length ?? 0,
    currentQuestion,
    score,
    streak,
    bestStreak,
    feedback,
    summary,
    setMode,
    setRoundLength,
    startRound,
    submitAnswer,
    nextQuestion,
    returnToSetup,
  };
}
