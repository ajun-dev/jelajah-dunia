import type { ExplorerProgress } from '@/domain/entities/progress';
import type { ProgressRepository } from '@/domain/ports/progressRepository';
import { createDefaultProgress } from '@/domain/services/passportService';
import { parseExplorerProgress } from '@/infrastructure/schemas/progressSchema';

export const PROGRESS_STORAGE_KEY = 'jelajahdunia:explorer-progress:v1';

function getBrowserLocalStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function serializeExplorerProgress(progress: ExplorerProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function parseImportedProgressJson(
  rawJson: string,
):
  | { readonly ok: true; readonly data: ExplorerProgress }
  | { readonly ok: false; readonly message: string } {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      message:
        'Berkas tidak bisa dibaca sebagai JSON. Pastikan Anda memilih berkas .json yang benar.',
    };
  }

  return parseExplorerProgress(parsedJson);
}

export class LocalStorageProgressRepository implements ProgressRepository {
  private readonly storage: Storage | null;
  private readonly storageKey: string;

  public constructor(storage?: Storage | null, storageKey: string = PROGRESS_STORAGE_KEY) {
    this.storage = storage !== undefined ? storage : getBrowserLocalStorage();
    this.storageKey = storageKey;
  }

  public load(): ExplorerProgress {
    if (this.storage === null) {
      return createDefaultProgress();
    }

    try {
      const raw = this.storage.getItem(this.storageKey);
      if (raw === null) {
        return createDefaultProgress();
      }

      const parsed = parseImportedProgressJson(raw);
      if (parsed.ok) {
        return parsed.data;
      }

      // Recover cleanly if stored localStorage payload was corrupted or tampered with.
      const fallback = createDefaultProgress();
      this.save(fallback);
      return fallback;
    } catch {
      return createDefaultProgress();
    }
  }

  public save(progress: ExplorerProgress): void {
    if (this.storage === null) {
      return;
    }

    const validated = parseExplorerProgress(progress);
    if (!validated.ok) {
      return;
    }

    try {
      this.storage.setItem(this.storageKey, JSON.stringify(validated.data));
    } catch {
      // Ignore storage quota errors in restricted/private browser contexts.
    }
  }

  public reset(): ExplorerProgress {
    const fresh = createDefaultProgress();
    if (this.storage !== null) {
      try {
        this.storage.removeItem(this.storageKey);
      } catch {
        // Ignore removal error and return default state.
      }
    }
    return fresh;
  }
}
