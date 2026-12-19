import { useCallback, useMemo, useState } from 'react';
import { useAppServices } from '@/application/context/AppServicesContext';
import type { AvatarId } from '@/domain/constants/avatars';
import type { Country } from '@/domain/entities/country';
import type {
  AudioPreferences,
  ExplorerProgress,
  MilestoneEvaluation,
} from '@/domain/entities/progress';
import type { QuizResultSummary } from '@/domain/entities/quiz';
import { evaluateMilestones } from '@/domain/services/badgeEvaluator';
import {
  recordQuizCompletion,
  selectExplorerAvatar,
  unlockPassportStamp,
  updateAudioPreferences,
} from '@/domain/services/passportService';
import {
  parseImportedProgressJson,
  serializeExplorerProgress,
} from '@/infrastructure/storage/localStorageProgressRepository';

export interface ImportProgressOutcome {
  readonly ok: boolean;
  readonly message: string;
}

export interface ExplorerProgressController {
  readonly progress: ExplorerProgress;
  readonly milestones: readonly MilestoneEvaluation[];
  readonly visitCountry: (countryCode: string) => boolean;
  readonly completeQuiz: (summary: QuizResultSummary) => void;
  readonly changeAvatar: (avatarId: AvatarId) => void;
  readonly updateAudio: (patch: Partial<AudioPreferences>) => void;
  readonly exportProgressJson: () => string;
  readonly importProgressJson: (rawJson: string) => ImportProgressOutcome;
  readonly resetProgress: () => void;
}

export function useExplorerProgress(countries: readonly Country[]): ExplorerProgressController {
  const { progressRepository, soundPlayer } = useAppServices();
  const [progress, setProgress] = useState<ExplorerProgress>(() => progressRepository.load());

  const persist = useCallback(
    (next: ExplorerProgress) => {
      setProgress(next);
      progressRepository.save(next);
    },
    [progressRepository],
  );

  const visitCountry = useCallback(
    (countryCode: string): boolean => {
      let isNew = false;
      setProgress((current) => {
        const outcome = unlockPassportStamp(current, countryCode);
        isNew = outcome.isNewStamp;
        if (outcome.isNewStamp) {
          progressRepository.save(outcome.progress);
          if (outcome.progress.audioPreferences.soundEffectsEnabled) {
            soundPlayer.playTone('stamp');
          }
          return outcome.progress;
        }
        return current;
      });
      return isNew;
    },
    [progressRepository, soundPlayer],
  );

  const completeQuiz = useCallback(
    (summary: QuizResultSummary): void => {
      setProgress((current) => {
        const next = recordQuizCompletion(current, summary);
        progressRepository.save(next);
        if (next.audioPreferences.soundEffectsEnabled) {
          soundPlayer.playTone('celebrate');
        }
        return next;
      });
    },
    [progressRepository, soundPlayer],
  );

  const changeAvatar = useCallback(
    (avatarId: AvatarId): void => {
      setProgress((current) => {
        const next = selectExplorerAvatar(current, avatarId);
        progressRepository.save(next);
        return next;
      });
    },
    [progressRepository],
  );

  const updateAudio = useCallback(
    (patch: Partial<AudioPreferences>): void => {
      setProgress((current) => {
        const next = updateAudioPreferences(current, patch);
        progressRepository.save(next);
        return next;
      });
    },
    [progressRepository],
  );

  const exportProgressJson = useCallback(
    (): string => serializeExplorerProgress(progress),
    [progress],
  );

  const importProgressJson = useCallback(
    (rawJson: string): ImportProgressOutcome => {
      const parsed = parseImportedProgressJson(rawJson);
      if (!parsed.ok) {
        return { ok: false, message: parsed.message };
      }

      persist(parsed.data);
      return {
        ok: true,
        message: 'Data kemajuan penjelajah berhasil dimuat!',
      };
    },
    [persist],
  );

  const resetProgress = useCallback((): void => {
    const fresh = progressRepository.reset();
    setProgress(fresh);
  }, [progressRepository]);

  const milestones = useMemo(() => evaluateMilestones(progress, countries), [progress, countries]);

  return {
    progress,
    milestones,
    visitCountry,
    completeQuiz,
    changeAvatar,
    updateAudio,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  };
}
