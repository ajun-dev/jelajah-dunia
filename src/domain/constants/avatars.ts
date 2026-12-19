export const EXPLORER_AVATAR_IDS = ['compass', 'owl', 'rocket', 'turtle', 'star', 'leaf'] as const;

export type AvatarId = (typeof EXPLORER_AVATAR_IDS)[number];

export const DEFAULT_AVATAR_ID: AvatarId = 'compass';
