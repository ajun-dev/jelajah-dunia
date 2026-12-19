import { describe, expect, it } from 'vitest';
import type { Country } from '@/domain/entities/country';
import {
  calculateQuizStars,
  generateQuizRound,
  shuffleDeterministic,
} from '@/domain/services/quizGenerator';
import { OFFLINE_COUNTRIES } from '@/infrastructure/data/offlineCountries';

function createSeededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}

describe('quizGenerator', () => {
  it('shuffles deterministically without mutating the original array', () => {
    const input = ['A', 'B', 'C', 'D', 'E'] as const;
    const first = shuffleDeterministic(input, createSeededRandom(42));
    const second = shuffleDeterministic(input, createSeededRandom(42));

    expect(first).toEqual(second);
    expect(input).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(new Set(first)).toEqual(new Set(input));
  });

  it('generates non-repeating flag quiz questions with 4 unique options each', () => {
    const round = generateQuizRound({
      countries: OFFLINE_COUNTRIES,
      mode: 'flag',
      length: 5,
      random: createSeededRandom(7),
    });

    expect(round.questions).toHaveLength(5);

    const targetCodes = new Set(round.questions.map((question) => question.targetCountry.cca2));
    expect(targetCodes.size).toBe(5);

    for (const question of round.questions) {
      expect(question.options).toHaveLength(4);
      const optionIds = new Set(question.options.map((option) => option.id));
      const optionLabels = new Set(question.options.map((option) => option.label));
      expect(optionIds.size).toBe(4);
      expect(optionLabels.size).toBe(4);
      expect(optionIds.has(question.correctOptionId)).toBe(true);
    }
  });

  it('generates capital quiz questions and excludes countries without official capitals', () => {
    const firstOffline = OFFLINE_COUNTRIES[0];
    expect(firstOffline).toBeDefined();
    if (firstOffline === undefined) {
      return;
    }

    const noCapitalCountry: Country = {
      ...firstOffline,
      cca2: 'ZZ',
      nameId: 'Pulau Tanpa Ibu Kota',
      capital: 'Belum memiliki ibu kota resmi',
    };

    const round = generateQuizRound({
      countries: [...OFFLINE_COUNTRIES, noCapitalCountry],
      mode: 'capital',
      length: 10,
      random: createSeededRandom(99),
    });

    expect(round.questions).toHaveLength(10);
    for (const question of round.questions) {
      expect(question.targetCountry.cca2).not.toBe('ZZ');
      expect(
        question.options.some((option) => option.label === question.targetCountry.capital),
      ).toBe(true);
    }
  });

  it('returns an empty round when fewer than 4 eligible countries exist', () => {
    const round = generateQuizRound({
      countries: OFFLINE_COUNTRIES.slice(0, 3),
      mode: 'flag',
      length: 5,
      random: createSeededRandom(1),
    });

    expect(round.questions).toHaveLength(0);
  });

  it('calculates encouraging star rewards accurately', () => {
    expect(calculateQuizStars(5, 5)).toBe(3);
    expect(calculateQuizStars(9, 10)).toBe(3);
    expect(calculateQuizStars(3, 5)).toBe(2);
    expect(calculateQuizStars(1, 5)).toBe(1);
    expect(calculateQuizStars(0, 5)).toBe(1);
    expect(calculateQuizStars(0, 0)).toBe(0);
  });
});
