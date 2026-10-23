import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'secondary' | 'ghost' | 'onDark' | 'teal';
type Size = 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-display font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60';

/**
 * Each variant carries its own colour pair. Variants are never overridden by
 * stacking `bg-*` / `text-*` utilities onto a button — Tailwind resolves
 * same-specificity utilities by stylesheet order, not class order, so the
 * override silently loses. Add a variant instead.
 */
const variants: Record<Variant, string> = {
  primary: 'bg-blue text-white hover:bg-ink-accent active:bg-ink',
  secondary: 'border-2 border-blue text-blue hover:bg-blue/10',
  ghost: 'text-ink hover:bg-ink/5',
  onDark: 'border-2 border-teal text-white hover:bg-teal hover:text-ink',
  teal: 'bg-teal text-brand-deep hover:bg-white hover:text-brand-deep',
};

const sizes: Record<Size, string> = {
  md: 'px-5 py-2.5 text-[0.9375rem]',
  lg: 'px-7 py-3.5 text-base',
};

type CommonProps = {
  variant?: Variant | undefined;
  size?: Size | undefined;
  children: ReactNode;
  className?: string | undefined;
};

function classes({ variant = 'primary', size = 'md', className = '' }: CommonProps) {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`;
}

type ButtonProps = CommonProps & Omit<ComponentPropsWithoutRef<'button'>, 'children' | 'className'>;

export function Button({ variant, size, className, children, ...rest }: ButtonProps) {
  return (
    <button className={classes({ variant, size, className, children })} {...rest}>
      {children}
    </button>
  );
}

type AnchorButtonProps = CommonProps & {
  href: string;
  external?: boolean | undefined;
  target?: string | undefined;
  rel?: string | undefined;
};

export function AnchorButton({
  href,
  external,
  target,
  rel,
  variant,
  size,
  className,
  children,
}: AnchorButtonProps) {
  return (
    <a
      href={href}
      className={classes({ variant, size, className, children })}
      {...(external ? { target: target ?? '_blank', rel: rel ?? 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

type LinkButtonProps = CommonProps & {
  to: string;
  onClick?: (() => void) | undefined;
};

/** react-router link styled as a button. */
export function LinkButton({ to, onClick, variant, size, className, children }: LinkButtonProps) {
  return (
    <Link to={to} onClick={onClick} className={classes({ variant, size, className, children })}>
      {children}
    </Link>
  );
}
