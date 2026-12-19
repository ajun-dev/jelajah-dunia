import type { ReactElement } from 'react';
import type { AvatarId } from '@/domain/constants/avatars';

export interface ExplorerAvatarProps {
  readonly avatarId: AvatarId;
  readonly size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASS_MAP: Readonly<Record<'sm' | 'md' | 'lg', string>> = {
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
};

export function ExplorerAvatarIcon({ avatarId, size = 'md' }: ExplorerAvatarProps): ReactElement {
  const sizeClass = SIZE_CLASS_MAP[size];

  switch (avatarId) {
    case 'compass':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="32" cy="32" r="28" fill="#E0F2FE" stroke="#1E293B" strokeWidth="3" />
          <circle cx="32" cy="32" r="20" fill="#FFFFFF" stroke="#0369A1" strokeWidth="2.5" />
          <polygon points="32,14 38,32 32,36 26,32" fill="#B91C1C" />
          <polygon points="32,50 26,32 32,28 38,32" fill="#0369A1" />
          <circle cx="32" cy="32" r="4" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="32" cy="32" r="28" fill="#FEF3C7" stroke="#1E293B" strokeWidth="3" />
          <ellipse cx="32" cy="36" rx="18" ry="17" fill="#92400E" />
          <circle cx="24" cy="30" r="7" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <circle cx="40" cy="30" r="7" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <circle cx="24" cy="30" r="3" fill="#1E293B" />
          <circle cx="40" cy="30" r="3" fill="#1E293B" />
          <polygon points="32,34 28,41 36,41" fill="#F59E0B" />
        </svg>
      );
    case 'rocket':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="32" cy="32" r="28" fill="#E0F2FE" stroke="#1E293B" strokeWidth="3" />
          <path
            d="M32 12c7 6 10 15 10 24H22c0-9 3-18 10-24Z"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="28" r="5" fill="#0369A1" />
          <path d="M22 36l-6 8h10l2-8h-6Z" fill="#B91C1C" />
          <path d="M42 36l6 8H38l-2-8h6Z" fill="#B91C1C" />
          <path d="M27 42l5 10 5-10H27Z" fill="#F59E0B" />
        </svg>
      );
    case 'turtle':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="32" cy="32" r="28" fill="#DCFCE7" stroke="#1E293B" strokeWidth="3" />
          <circle cx="48" cy="30" r="6" fill="#15803D" stroke="#1E293B" strokeWidth="2" />
          <circle cx="50" cy="29" r="1.5" fill="#FFFFFF" />
          <path
            d="M14 38c2-12 10-18 19-18s16 6 17 18H14Z"
            fill="#15803D"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <rect x="18" y="38" width="7" height="7" rx="3" fill="#166534" />
          <rect x="38" y="38" width="7" height="7" rx="3" fill="#166534" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="32" cy="32" r="28" fill="#FEF3C7" stroke="#1E293B" strokeWidth="3" />
          <polygon
            points="32,12 38,25 52,27 42,37 44,51 32,44 20,51 22,37 12,27 26,25"
            fill="#F59E0B"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="31" r="2" fill="#1E293B" />
          <circle cx="37" cy="31" r="2" fill="#1E293B" />
          <path d="M28 37c2 2 6 2 8 0" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="32" cy="32" r="28" fill="#DCFCE7" stroke="#1E293B" strokeWidth="3" />
          <path
            d="M48 16C31 16 18 26 18 42c0 3 1 5 2 6 16 0 28-13 28-32Z"
            fill="#15803D"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M16 48L42 22" stroke="#FEF3C7" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    default: {
      const exhaustiveCheck: never = avatarId;
      return exhaustiveCheck;
    }
  }
}
