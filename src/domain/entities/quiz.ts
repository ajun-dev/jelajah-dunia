import type { QuizMode, QuizRoundLength } from '@/domain/constants/quiz';
import type { Country } from '@/domain/entities/country';

export interface QuizOption {
  readonly id: string;
  readonly label: string;
  readonly countryCode: string;
}

export interface QuizQuestion {
  readonly id: string;
  readonly mode: QuizMode;
  readonly targetCountry: Country;
  readonly options: readonly QuizOption[];
  readonly correctOptionId: string;
}

export interface QuizRound {
  readonly mode: QuizMode;
  readonly requestedLength: QuizRoundLength;
  readonly questions: readonly QuizQuestion[];
}

export interface QuizResultSummary {
  readonly mode: QuizMode;
  readonly correctCount: number;
  readonly totalQuestions: number;
  readonly bestStreak: number;
  readonly starsEarned: number;
}
