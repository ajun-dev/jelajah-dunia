import type { AvatarId } from '@/domain/constants/avatars';
import type { MilestoneBadgeId } from '@/domain/constants/milestones';

export const PROGRESS_SCHEMA_VERSION = 1;

export interface AudioPreferences {
  readonly soundEffectsEnabled: boolean;
  readonly readAloudEnabled: boolean;
}

export interface ExplorerProgress {
  readonly schemaVersion: typeof PROGRESS_SCHEMA_VERSION;
  readonly avatarId: AvatarId;
  readonly visitedCountryCodes: readonly string[];
  readonly totalStars: number;
  readonly quizHighScore: number;
  readonly quizzesCompleted: number;
  readonly audioPreferences: AudioPreferences;
}

export interface MilestoneEvaluation {
  readonly id: MilestoneBadgeId;
  readonly unlocked: boolean;
  readonly currentValue: number;
  readonly targetValue: number;
}
