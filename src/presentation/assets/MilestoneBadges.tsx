import type { ReactElement } from 'react';
import type { MilestoneBadgeId } from '@/domain/constants/milestones';

export interface MilestoneBadgeIconProps {
  readonly badgeId: MilestoneBadgeId;
  readonly unlocked: boolean;
}

export function MilestoneBadgeIcon({ badgeId, unlocked }: MilestoneBadgeIconProps): ReactElement {
  const ringFill = unlocked ? '#FEF3C7' : '#F6F0E0';
  const stroke = unlocked ? '#1E293B' : '#94A3B8';
  const accentPrimary = unlocked ? '#0369A1' : '#94A3B8';
  const accentSecondary = unlocked ? '#15803D' : '#CBD5E1';
  const accentGold = unlocked ? '#F59E0B' : '#CBD5E1';

  switch (badgeId) {
    case 'beginner_explorer':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
          <circle cx="32" cy="32" r="28" fill={ringFill} stroke={stroke} strokeWidth="3" />
          <path
            d="M16 42l10-16 8 10 6-9 8 15H16Z"
            fill={accentSecondary}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="20" r="5" fill={accentGold} />
        </svg>
      );
    case 'asia_friend':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
          <circle cx="32" cy="32" r="28" fill={ringFill} stroke={stroke} strokeWidth="3" />
          <path
            d="M16 28h32l-4 14H20l-4-14Z"
            fill={accentPrimary}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M14 28c6-4 12-6 18-10 6 4 12 6 18 10H14Z"
            fill={accentGold}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'flag_master':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
          <circle cx="32" cy="32" r="28" fill={ringFill} stroke={stroke} strokeWidth="3" />
          <line
            x1="22"
            y1="16"
            x2="22"
            y2="48"
            stroke={stroke}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M23 18h22l-5 8 5 8H23V18Z"
            fill={accentPrimary}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="26" r="3" fill={accentGold} />
        </svg>
      );
    case 'world_captain':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
          <circle cx="32" cy="32" r="28" fill={ringFill} stroke={stroke} strokeWidth="3" />
          <circle cx="32" cy="35" r="15" fill={accentPrimary} stroke={stroke} strokeWidth="2.2" />
          <path
            d="M22 33c3-4 8-5 12-3 2 1 4 4 7 4-1 5-6 9-11 9-4 0-8-4-8-10Z"
            fill={accentSecondary}
          />
          <path
            d="M20 20l4-6 8 4 8-4 4 6H20Z"
            fill={accentGold}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    default: {
      const exhaustiveCheck: never = badgeId;
      return exhaustiveCheck;
    }
  }
}
