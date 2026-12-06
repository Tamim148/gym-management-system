import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'success' | 'warn';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  // White, not text-chalk: chalk flips dark in the light portal theme.
  primary: 'bg-crimson text-white hover:bg-crimson-hover',
  secondary: 'border border-steel bg-iron text-chalk hover:border-crimson',
  ghost: 'text-chrome hover:bg-steel/50 hover:text-chalk',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700',
  warn: 'border border-amber-500/60 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20',
};

const SIZES: Record<Size, string> = {
  sm: 'min-h-10 px-3 text-xs',
  md: 'min-h-12 px-4 text-sm',
  lg: 'min-h-[52px] px-6 text-sm',
};

/** Class string for anything that should look like a button (also <a> and <Link>). */
export function buttonClass(
  variant: Variant = 'primary',
  size: Size = 'md',
  extra = '',
): string {
  return `inline-flex items-center justify-center gap-2 rounded-xl font-bold uppercase tracking-wider transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />;
}
