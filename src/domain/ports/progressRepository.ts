import type { ExplorerProgress } from '@/domain/entities/progress';

export interface ProgressRepository {
  load(): ExplorerProgress;
  save(progress: ExplorerProgress): void;
  reset(): ExplorerProgress;
}
