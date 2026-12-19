export const QUIZ_MODES = ['flag', 'capital'] as const;

export type QuizMode = (typeof QUIZ_MODES)[number];

export const QUIZ_ROUND_LENGTHS = [5, 10] as const;

export type QuizRoundLength = (typeof QUIZ_ROUND_LENGTHS)[number];

export const QUIZ_CHOICES_COUNT = 4;

export const QUIZ_STAR_THRESHOLDS = {
  THREE_STARS_RATIO: 0.9,
  TWO_STARS_RATIO: 0.6,
  MINIMUM_COMPLETION_STARS: 1,
} as const;
