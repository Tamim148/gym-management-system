import type { ButtonHTMLAttributes } from 'react';
import { ArrowRight } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'success' | 'warn';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  // White, not text-chalk: chalk flips dark in the light portal theme.
  // Primary lifts 1px with a crimson shadow; Tailwind v4 only applies hover: on devices that can hover.
  primary:
    'bg-crimson text-white motion-safe:hover:-translate-y-px hover:bg-crimson-hover hover:shadow-[0_12px_24px_-12px_rgb(220_30_38/0.65)]',
  secondary: 'border border-steel bg-iron text-chalk hover:border-chrome hover:bg-steel/40',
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
  return `inline-flex items-center justify-center gap-2 rounded-xl font-bold uppercase tracking-wider transition-[color,background-color,border-color,box-shadow,translate,scale] duration-150 ease-out motion-safe:active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;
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

/** Arrow for a main call to action (parent needs `group`). Slides in on hover; always shown on touch screens. */
export function CtaArrow() {
  return (
    <ArrowRight
      aria-hidden="true"
      className="h-4 w-4 transition-[opacity,translate] duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 [@media(hover:hover)]:motion-safe:-translate-x-2 [@media(hover:hover)]:opacity-0"
    />
  );
}
