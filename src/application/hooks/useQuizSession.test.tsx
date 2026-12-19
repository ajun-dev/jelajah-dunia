import { act, renderHook } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AppServicesProvider, type AppServices } from '@/application/context/AppServicesContext';
import { useQuizSession } from '@/application/hooks/useQuizSession';
import type { SoundCue } from '@/domain/ports/audioFeedback';
import { OFFLINE_COUNTRIES } from '@/infrastructure/data/offlineCountries';
import { NoopSpeechNarrator } from '@/infrastructure/speech/webSpeechNarrator';
import { InMemoryProgressRepository } from '@/infrastructure/storage/inMemoryProgressRepository';

function createDeterministicRandom(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return value / 4_294_967_296;
  };
}

describe('useQuizSession', () => {
  it('completes a 5-question round, plays sound cues, tracks streaks, and reports summary', () => {
    const playedCues: SoundCue[] = [];
    const onRoundCompleted = vi.fn();

    const testServices: AppServices = {
      catalogProvider: {
        loadCountries: async () =>
          Promise.resolve({
            countries: OFFLINE_COUNTRIES,
            source: 'offline' as const,
            fetchedAtIso: '2026-12-19T00:00:00.000Z',
          }),
      },
      progressRepository: new InMemoryProgressRepository(),
      speechNarrator: new NoopSpeechNarrator(),
      soundPlayer: {
        isSupported: () => true,
        playTone: (cue) => {
          playedCues.push(cue);
        },
      },
    };

    function Wrapper({ children }: { readonly children: ReactNode }): ReactElement {
      return <AppServicesProvider services={testServices}>{children}</AppServicesProvider>;
    }

    const { result } = renderHook(
      () =>
        useQuizSession({
          countries: OFFLINE_COUNTRIES,
          soundEffectsEnabled: true,
          onRoundCompleted,
          random: createDeterministicRandom(12),
        }),
      { wrapper: Wrapper },
    );

    expect(result.current.phase).toBe('setup');

    act(() => {
      result.current.startRound({ mode: 'flag', length: 5 });
    });

    expect(result.current.phase).toBe('playing');
    expect(result.current.totalQuestions).toBe(5);

    for (let index = 0; index < 5; index += 1) {
      const question = result.current.currentQuestion;
      expect(question).not.toBeNull();
      if (question === null) {
        return;
      }

      const chosenId =
        index === 2
          ? (question.options.find((opt) => opt.id !== question.correctOptionId)?.id ?? '')
          : question.correctOptionId;

      act(() => {
        result.current.submitAnswer(chosenId);
      });

      expect(result.current.feedback?.isCorrect).toBe(index !== 2);

      act(() => {
        result.current.nextQuestion();
      });
    }

    expect(result.current.phase).toBe('summary');
    expect(result.current.summary).toEqual({
      mode: 'flag',
      correctCount: 4,
      totalQuestions: 5,
      bestStreak: 2,
      starsEarned: 2,
    });
    expect(playedCues).toEqual(['correct', 'correct', 'encourage', 'correct', 'correct']);
    expect(onRoundCompleted).toHaveBeenCalledTimes(1);
  });
});
