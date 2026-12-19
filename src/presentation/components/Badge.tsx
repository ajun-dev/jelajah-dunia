import type { ReactElement, ReactNode } from 'react';

export type BadgeTone = 'sky' | 'amber' | 'leaf' | 'coral' | 'neutral';

export interface BadgeProps {
  readonly tone?: BadgeTone;
  readonly className?: string;
  readonly children: ReactNode;
}

const TONE_CLASSES: Readonly<Record<BadgeTone, string>> = {
  sky: 'border-sky-brand bg-sky-soft text-sky-ink',
  amber: 'border-amber-brand-dark bg-amber-soft text-amber-ink',
  leaf: 'border-leaf-brand bg-leaf-soft text-leaf-ink',
  coral: 'border-coral-brand bg-coral-soft text-coral-ink',
  neutral: 'border-line-strong bg-parchment text-ink',
};

export function Badge({ tone = 'neutral', className = '', children }: BadgeProps): ReactElement {
  const combined =
    `inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${TONE_CLASSES[tone]} ${className}`.trim();

  return <span className={combined}>{children}</span>;
}
