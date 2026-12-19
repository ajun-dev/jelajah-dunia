import { describe, expect, it } from 'vitest';
import { evaluateMilestones } from '@/domain/services/badgeEvaluator';
import {
  createDefaultProgress,
  recordQuizCompletion,
  selectExplorerAvatar,
  unlockPassportStamp,
  updateAudioPreferences,
} from '@/domain/services/passportService';
import { OFFLINE_COUNTRIES } from '@/infrastructure/data/offlineCountries';

describe('passportService & badgeEvaluator', () => {
  it('unlocks new country stamps idempotently and rejects malformed codes', () => {
    const initial = createDefaultProgress();

    const first = unlockPassportStamp(initial, 'id');
    expect(first.isNewStamp).toBe(true);
    expect(first.progress.visitedCountryCodes).toEqual(['ID']);

    const duplicate = unlockPassportStamp(first.progress, 'ID');
    expect(duplicate.isNewStamp).toBe(false);
    expect(duplicate.progress.visitedCountryCodes).toEqual(['ID']);

    const invalid = unlockPassportStamp(first.progress, '123');
    expect(invalid.isNewStamp).toBe(false);
    expect(invalid.progress.visitedCountryCodes).toEqual(['ID']);
  });

  it('updates stars, quiz high score, avatar, and audio preferences immutably', () => {
    let progress = createDefaultProgress();
    progress = recordQuizCompletion(progress, {
      mode: 'flag',
      correctCount: 4,
      totalQuestions: 5,
      bestStreak: 3,
      starsEarned: 2,
    });
    progress = recordQuizCompletion(progress, {
      mode: 'capital',
      correctCount: 8,
      totalQuestions: 10,
      bestStreak: 5,
      starsEarned: 2,
    });
    progress = selectExplorerAvatar(progress, 'owl');
    progress = updateAudioPreferences(progress, { soundEffectsEnabled: false });

    expect(progress.totalStars).toBe(4);
    expect(progress.quizHighScore).toBe(8);
    expect(progress.quizzesCompleted).toBe(2);
    expect(progress.avatarId).toBe('owl');
    expect(progress.audioPreferences).toEqual({
      soundEffectsEnabled: false,
      readAloudEnabled: true,
    });
  });

  it('unlocks all four milestone badges accurately when thresholds are met', () => {
    let progress = createDefaultProgress();
    // 5 Asia + 1 Europe + 1 Africa + 1 Americas + 2 Oceania = 10 stamps across all 5 continents
    const codes = ['ID', 'JP', 'KR', 'TH', 'IN', 'FR', 'EG', 'BR', 'AU', 'NZ'];
    for (const code of codes) {
      progress = unlockPassportStamp(progress, code).progress;
    }

    progress = recordQuizCompletion(progress, {
      mode: 'flag',
      correctCount: 5,
      totalQuestions: 5,
      bestStreak: 5,
      starsEarned: 3,
    });

    const milestones = evaluateMilestones(progress, OFFLINE_COUNTRIES);
    expect(milestones).toHaveLength(4);
    expect(milestones.every((milestone) => milestone.unlocked)).toBe(true);
  });

  it('keeps world_captain locked when stamps >= 10 but continents < 5', () => {
    let progress = createDefaultProgress();
    const codesMissingOceania = ['ID', 'JP', 'KR', 'TH', 'IN', 'SA', 'FR', 'IT', 'EG', 'BR'];
    for (const code of codesMissingOceania) {
      progress = unlockPassportStamp(progress, code).progress;
    }

    const milestones = evaluateMilestones(progress, OFFLINE_COUNTRIES);
    const captain = milestones.find((milestone) => milestone.id === 'world_captain');
    const asiaFriend = milestones.find((milestone) => milestone.id === 'asia_friend');

    expect(asiaFriend?.unlocked).toBe(true);
    expect(captain?.unlocked).toBe(false);
  });
});
