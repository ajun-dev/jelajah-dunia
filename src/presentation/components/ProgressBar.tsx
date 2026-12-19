import type { ReactElement } from 'react';

export interface ProgressBarProps {
  readonly value: number;
  readonly max: number;
  readonly label: string;
  readonly showFraction?: boolean;
}

export function ProgressBar({
  value,
  max,
  label,
  showFraction = true,
}: ProgressBarProps): ReactElement {
  const safeMax = Math.max(1, max);
  const clampedValue = Math.min(Math.max(0, value), safeMax);

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-sm font-bold text-ink">
        <span>{label}</span>
        {showFraction ? (
          <span className="text-ink-muted">
            {clampedValue} / {safeMax}
          </span>
        ) : null}
      </div>
      <progress
        className="storybook-progress block h-4 w-full"
        value={clampedValue}
        max={safeMax}
        aria-label={label}
      />
    </div>
  );
}
