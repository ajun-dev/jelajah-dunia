import { DEFAULT_AVATAR_ID, type AvatarId } from '@/domain/constants/avatars';
import {
  PROGRESS_SCHEMA_VERSION,
  type AudioPreferences,
  type ExplorerProgress,
} from '@/domain/entities/progress';
import type { QuizResultSummary } from '@/domain/entities/quiz';

const ISO_ALPHA_2_PATTERN = /^[A-Z]{2}$/;

export function createDefaultProgress(): ExplorerProgress {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    avatarId: DEFAULT_AVATAR_ID,
    visitedCountryCodes: [],
    totalStars: 0,
    quizHighScore: 0,
    quizzesCompleted: 0,
    audioPreferences: {
      soundEffectsEnabled: true,
      readAloudEnabled: true,
    },
  };
}

export interface UnlockStampOutcome {
  readonly progress: ExplorerProgress;
  readonly isNewStamp: boolean;
}

export function unlockPassportStamp(
  progress: ExplorerProgress,
  countryCode: string,
): UnlockStampOutcome {
  const normalizedCode = countryCode.trim().toUpperCase();
  if (!ISO_ALPHA_2_PATTERN.test(normalizedCode)) {
    return { progress, isNewStamp: false };
  }

  if (progress.visitedCountryCodes.includes(normalizedCode)) {
    return { progress, isNewStamp: false };
  }

  return {
    progress: {
      ...progress,
      visitedCountryCodes: [...progress.visitedCountryCodes, normalizedCode],
    },
    isNewStamp: true,
  };
}

export function recordQuizCompletion(
  progress: ExplorerProgress,
  summary: QuizResultSummary,
): ExplorerProgress {
  return {
    ...progress,
    totalStars: progress.totalStars + Math.max(0, summary.starsEarned),
    quizHighScore: Math.max(progress.quizHighScore, summary.correctCount),
    quizzesCompleted: progress.quizzesCompleted + 1,
  };
}

export function selectExplorerAvatar(
  progress: ExplorerProgress,
  avatarId: AvatarId,
): ExplorerProgress {
  if (progress.avatarId === avatarId) {
    return progress;
  }

  return {
    ...progress,
    avatarId,
  };
}

export function updateAudioPreferences(
  progress: ExplorerProgress,
  patch: Partial<AudioPreferences>,
): ExplorerProgress {
  return {
    ...progress,
    audioPreferences: {
      ...progress.audioPreferences,
      ...patch,
    },
  };
}
