import {
  MILESTONE_IDS,
  MILESTONE_THRESHOLDS,
  type MilestoneBadgeId,
} from '@/domain/constants/milestones';
import type { Country } from '@/domain/entities/country';
import type { ExplorerProgress, MilestoneEvaluation } from '@/domain/entities/progress';

interface MilestoneContext {
  readonly progress: ExplorerProgress;
  readonly visitedCountries: readonly Country[];
}

type MilestoneStrategy = (context: MilestoneContext) => MilestoneEvaluation;

const MILESTONE_STRATEGIES: Readonly<Record<MilestoneBadgeId, MilestoneStrategy>> = {
  beginner_explorer: ({ progress }) => {
    const count = progress.visitedCountryCodes.length;
    return {
      id: 'beginner_explorer',
      unlocked: count >= MILESTONE_THRESHOLDS.BEGINNER_STAMPS,
      currentValue: Math.min(count, MILESTONE_THRESHOLDS.BEGINNER_STAMPS),
      targetValue: MILESTONE_THRESHOLDS.BEGINNER_STAMPS,
    };
  },
  asia_friend: ({ visitedCountries }) => {
    const asiaCount = visitedCountries.filter((country) => country.continent === 'Asia').length;
    return {
      id: 'asia_friend',
      unlocked: asiaCount >= MILESTONE_THRESHOLDS.ASIA_STAMPS,
      currentValue: Math.min(asiaCount, MILESTONE_THRESHOLDS.ASIA_STAMPS),
      targetValue: MILESTONE_THRESHOLDS.ASIA_STAMPS,
    };
  },
  flag_master: ({ progress }) => {
    const score = progress.quizHighScore;
    return {
      id: 'flag_master',
      unlocked: score >= MILESTONE_THRESHOLDS.FLAG_MASTER_HIGH_SCORE,
      currentValue: Math.min(score, MILESTONE_THRESHOLDS.FLAG_MASTER_HIGH_SCORE),
      targetValue: MILESTONE_THRESHOLDS.FLAG_MASTER_HIGH_SCORE,
    };
  },
  world_captain: ({ progress, visitedCountries }) => {
    const continentsVisited = new Set(visitedCountries.map((country) => country.continent)).size;
    const totalStamps = progress.visitedCountryCodes.length;
    const unlocked =
      totalStamps >= MILESTONE_THRESHOLDS.WORLD_CAPTAIN_STAMPS &&
      continentsVisited >= MILESTONE_THRESHOLDS.WORLD_CAPTAIN_CONTINENTS;

    return {
      id: 'world_captain',
      unlocked,
      currentValue: Math.min(totalStamps, MILESTONE_THRESHOLDS.WORLD_CAPTAIN_STAMPS),
      targetValue: MILESTONE_THRESHOLDS.WORLD_CAPTAIN_STAMPS,
    };
  },
};

export function evaluateMilestones(
  progress: ExplorerProgress,
  countries: readonly Country[],
): readonly MilestoneEvaluation[] {
  const visitedSet = new Set(progress.visitedCountryCodes);
  const visitedCountries = countries.filter((country) => visitedSet.has(country.cca2));
  const context: MilestoneContext = { progress, visitedCountries };

  return MILESTONE_IDS.map((milestoneId) => MILESTONE_STRATEGIES[milestoneId](context));
}
