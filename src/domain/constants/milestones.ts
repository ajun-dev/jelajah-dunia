export const MILESTONE_IDS = [
  'beginner_explorer',
  'asia_friend',
  'flag_master',
  'world_captain',
] as const;

export type MilestoneBadgeId = (typeof MILESTONE_IDS)[number];

export const MILESTONE_THRESHOLDS = {
  BEGINNER_STAMPS: 3,
  ASIA_STAMPS: 5,
  FLAG_MASTER_HIGH_SCORE: 5,
  WORLD_CAPTAIN_STAMPS: 10,
  WORLD_CAPTAIN_CONTINENTS: 5,
} as const;
