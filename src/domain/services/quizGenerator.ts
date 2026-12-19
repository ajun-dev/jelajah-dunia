import {
  QUIZ_CHOICES_COUNT,
  QUIZ_STAR_THRESHOLDS,
  type QuizMode,
  type QuizRoundLength,
} from '@/domain/constants/quiz';
import type { Country } from '@/domain/entities/country';
import type { QuizOption, QuizQuestion, QuizRound } from '@/domain/entities/quiz';

interface QuizModeStrategy {
  readonly isEligible: (country: Country) => boolean;
  readonly getOptionLabel: (country: Country) => string;
}

const UNKNOWN_CAPITAL_FALLBACK = 'Belum memiliki ibu kota resmi';

/**
 * Open-Closed strategy map for quiz modes. Adding a new mode only requires registering
 * an entry here without changing the core round-generation algorithm.
 */
const QUIZ_MODE_STRATEGIES: Readonly<Record<QuizMode, QuizModeStrategy>> = {
  flag: {
    isEligible: (country) => country.flagUrl.length > 0 && country.nameId.length > 0,
    getOptionLabel: (country) => country.nameId,
  },
  capital: {
    isEligible: (country) =>
      country.capital.trim().length > 0 && country.capital !== UNKNOWN_CAPITAL_FALLBACK,
    getOptionLabel: (country) => country.capital,
  },
};

/**
 * Unbiased Fisher-Yates shuffle returning a new array. Accepts an injectable PRNG so
 * domain tests stay strictly deterministic.
 */
export function shuffleDeterministic<T>(
  items: readonly T[],
  random: () => number = Math.random,
): T[] {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const currentItem = copy[index];
    const swapItem = copy[swapIndex];
    if (currentItem !== undefined && swapItem !== undefined) {
      copy[index] = swapItem;
      copy[swapIndex] = currentItem;
    }
  }

  return copy;
}

function buildOptionsForQuestion(params: {
  readonly targetCountry: Country;
  readonly eligibleCountries: readonly Country[];
  readonly strategy: QuizModeStrategy;
  readonly random: () => number;
}): readonly QuizOption[] {
  const { targetCountry, eligibleCountries, strategy, random } = params;
  const targetLabel = strategy.getOptionLabel(targetCountry);
  const usedLabels = new Set<string>([targetLabel.toLowerCase()]);

  const distractors: QuizOption[] = [];
  const shuffledPool = shuffleDeterministic(eligibleCountries, random);

  for (const candidate of shuffledPool) {
    if (candidate.cca2 === targetCountry.cca2) {
      continue;
    }

    const label = strategy.getOptionLabel(candidate);
    const normalizedLabel = label.toLowerCase();
    if (usedLabels.has(normalizedLabel)) {
      continue;
    }

    usedLabels.add(normalizedLabel);
    distractors.push({
      id: candidate.cca2,
      label,
      countryCode: candidate.cca2,
    });

    if (distractors.length === QUIZ_CHOICES_COUNT - 1) {
      break;
    }
  }

  const correctOption: QuizOption = {
    id: targetCountry.cca2,
    label: targetLabel,
    countryCode: targetCountry.cca2,
  };

  return shuffleDeterministic([correctOption, ...distractors], random);
}

export interface GenerateQuizRoundInput {
  readonly countries: readonly Country[];
  readonly mode: QuizMode;
  readonly length: QuizRoundLength;
  readonly random?: () => number;
}

export function generateQuizRound(input: GenerateQuizRoundInput): QuizRound {
  const random = input.random ?? Math.random;
  const strategy = QUIZ_MODE_STRATEGIES[input.mode];
  const eligibleCountries = input.countries.filter(strategy.isEligible);

  if (eligibleCountries.length < QUIZ_CHOICES_COUNT) {
    return {
      mode: input.mode,
      requestedLength: input.length,
      questions: [],
    };
  }

  const questionCount = Math.min(input.length, eligibleCountries.length);
  const selectedTargets = shuffleDeterministic(eligibleCountries, random).slice(0, questionCount);

  const questions: QuizQuestion[] = selectedTargets.map((targetCountry, index) => {
    const options = buildOptionsForQuestion({
      targetCountry,
      eligibleCountries,
      strategy,
      random,
    });

    return {
      id: `${input.mode}-${targetCountry.cca2}-${String(index + 1)}`,
      mode: input.mode,
      targetCountry,
      options,
      correctOptionId: targetCountry.cca2,
    };
  });

  return {
    mode: input.mode,
    requestedLength: input.length,
    questions,
  };
}

export function calculateQuizStars(correctCount: number, totalQuestions: number): number {
  if (totalQuestions <= 0) {
    return 0;
  }

  const accuracy = correctCount / totalQuestions;
  if (accuracy >= QUIZ_STAR_THRESHOLDS.THREE_STARS_RATIO) {
    return 3;
  }

  if (accuracy >= QUIZ_STAR_THRESHOLDS.TWO_STARS_RATIO) {
    return 2;
  }

  return QUIZ_STAR_THRESHOLDS.MINIMUM_COMPLETION_STARS;
}
