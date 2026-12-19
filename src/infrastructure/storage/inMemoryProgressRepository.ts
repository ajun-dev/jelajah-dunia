import type { ExplorerProgress } from '@/domain/entities/progress';
import type { ProgressRepository } from '@/domain/ports/progressRepository';
import { createDefaultProgress } from '@/domain/services/passportService';

export class InMemoryProgressRepository implements ProgressRepository {
  private state: ExplorerProgress;

  public constructor(initialState?: ExplorerProgress) {
    this.state = initialState ?? createDefaultProgress();
  }

  public load(): ExplorerProgress {
    return {
      ...this.state,
      visitedCountryCodes: [...this.state.visitedCountryCodes],
      audioPreferences: { ...this.state.audioPreferences },
    };
  }

  public save(progress: ExplorerProgress): void {
    this.state = {
      ...progress,
      visitedCountryCodes: [...progress.visitedCountryCodes],
      audioPreferences: { ...progress.audioPreferences },
    };
  }

  public reset(): ExplorerProgress {
    this.state = createDefaultProgress();
    return this.load();
  }
}
