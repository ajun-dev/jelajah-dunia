import type { ReactElement, ReactNode } from 'react';

export interface CardProps {
  readonly as?: 'div' | 'section' | 'article';
  readonly className?: string;
  readonly ariaLabelledBy?: string;
  readonly children: ReactNode;
}

export function Card({
  as = 'div',
  className = '',
  ariaLabelledBy,
  children,
}: CardProps): ReactElement {
  const baseClassName =
    `rounded-3xl border-2 border-line bg-surface p-5 shadow-sm ${className}`.trim();

  if (as === 'section') {
    return (
      <section aria-labelledby={ariaLabelledBy} className={baseClassName}>
        {children}
      </section>
    );
  }

  if (as === 'article') {
    return (
      <article aria-labelledby={ariaLabelledBy} className={baseClassName}>
        {children}
      </article>
    );
  }

  return (
    <div aria-labelledby={ariaLabelledBy} className={baseClassName}>
      {children}
    </div>
  );
}
