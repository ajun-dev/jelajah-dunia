import type { ButtonHTMLAttributes, ReactElement, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  readonly type?: 'button' | 'submit' | 'reset';
  readonly variant?: ButtonVariant;
  readonly fullWidth?: boolean;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary:
    'border-sky-brand-dark bg-sky-brand text-white hover:bg-sky-brand-dark active:translate-y-0.5',
  secondary: 'border-line-strong bg-surface text-ink hover:bg-parchment active:translate-y-0.5',
  success:
    'border-leaf-brand-dark bg-leaf-brand text-white hover:bg-leaf-brand-dark active:translate-y-0.5',
  danger:
    'border-coral-brand-dark bg-coral-brand text-white hover:bg-coral-brand-dark active:translate-y-0.5',
  ghost: 'border-transparent bg-transparent text-ink hover:bg-parchment active:translate-y-0.5',
};

export function Button({
  type = 'button',
  variant = 'primary',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: ButtonProps): ReactElement {
  const widthClass = fullWidth ? 'w-full' : '';
  const combinedClassName = [
    'inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-5 py-2.5 text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-55',
    VARIANT_CLASSES[variant],
    widthClass,
    className,
  ]
    .filter((token) => token.length > 0)
    .join(' ');

  if (type === 'submit') {
    return (
      <button type="submit" className={combinedClassName} {...rest}>
        {children}
      </button>
    );
  }

  if (type === 'reset') {
    return (
      <button type="reset" className={combinedClassName} {...rest}>
        {children}
      </button>
    );
  }

  return (
    <button type="button" className={combinedClassName} {...rest}>
      {children}
    </button>
  );
}
