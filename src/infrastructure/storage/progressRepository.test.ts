import { describe, expect, it } from 'vitest';
import type { ProgressRepository } from '@/domain/ports/progressRepository';
import {
  createDefaultProgress,
  recordQuizCompletion,
  unlockPassportStamp,
} from '@/domain/services/passportService';
import { InMemoryProgressRepository } from '@/infrastructure/storage/inMemoryProgressRepository';
import {
  LocalStorageProgressRepository,
  parseImportedProgressJson,
  PROGRESS_STORAGE_KEY,
  serializeExplorerProgress,
} from '@/infrastructure/storage/localStorageProgressRepository';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => {
      store.clear();
    },
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

function runProgressRepositoryContract(
  label: string,
  createRepository: () => ProgressRepository,
): void {
  describe(`ProgressRepository LSP contract (${label})`, () => {
    it('loads default progress, persists updates, and resets cleanly', () => {
      const repository = createRepository();
      const initial = repository.load();
      expect(initial).toEqual(createDefaultProgress());

      const withStamp = unlockPassportStamp(initial, 'ID').progress;
      const withQuiz = recordQuizCompletion(withStamp, {
        mode: 'flag',
        correctCount: 5,
        totalQuestions: 5,
        bestStreak: 5,
        starsEarned: 3,
      });

      repository.save(withQuiz);
      expect(repository.load()).toEqual(withQuiz);

      const afterReset = repository.reset();
      expect(afterReset).toEqual(createDefaultProgress());
      expect(repository.load()).toEqual(createDefaultProgress());
    });
  });
}

runProgressRepositoryContract('InMemoryProgressRepository', () => new InMemoryProgressRepository());
runProgressRepositoryContract(
  'LocalStorageProgressRepository',
  () => new LocalStorageProgressRepository(createMemoryStorage()),
);

describe('LocalStorageProgressRepository resilience & JSON export/import', () => {
  it('recovers gracefully when localStorage contains corrupted JSON', () => {
    const storage = createMemoryStorage();
    storage.setItem(PROGRESS_STORAGE_KEY, '{corrupted-json');

    const repository = new LocalStorageProgressRepository(storage);
    const loaded = repository.load();
    expect(loaded).toEqual(createDefaultProgress());
  });

  it('round-trips exported progress JSON and rejects malformed files in Bahasa Indonesia', () => {
    const progress = unlockPassportStamp(createDefaultProgress(), 'JP').progress;
    const serialized = serializeExplorerProgress(progress);

    const parsed = parseImportedProgressJson(serialized);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data).toEqual(progress);
    }

    const malformed = parseImportedProgressJson('not json');
    expect(malformed.ok).toBe(false);
    if (!malformed.ok) {
      expect(malformed.message).toContain('JSON');
    }
  });
});
