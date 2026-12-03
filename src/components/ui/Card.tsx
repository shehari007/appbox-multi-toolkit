import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Removes the default padding for cards whose content manages its own. */
  flush?: boolean;
  /** Adds a hover lift — only for cards that are themselves links or buttons. */
  interactive?: boolean;
}

export function Card({ flush = false, interactive = false, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'card',
        !flush && 'p-5',
        interactive && 'transition-colors duration-150 hover:border-border-strong hover:bg-card-hover',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Right-aligned controls — segmented switches, copy buttons, menus. */
  actions?: ReactNode;
  className?: string;
}

export function CardHeader({ title, description, icon, actions, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && <span className="mt-[3px] shrink-0 text-accent-text [&_svg]:size-[17px]">{icon}</span>}
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold tracking-[-0.005em] text-fg">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] leading-relaxed text-fg-muted">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/**
 * A large highlighted number — the primary answer a calculator produces.
 * Deliberately loud: it's what the user came to the page for.
 */
export interface ResultProps {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  className?: string;
}

export function Result({ label, value, hint, className }: ResultProps) {
  return (
    <div
      className={cn('rounded-lg bg-accent-soft px-5 py-4 shadow-[inset_3px_0_0_var(--accent)]', className)}
    >
      <div className="eyebrow text-accent-text">{label}</div>
      <div className="tabular mt-1.5 text-3xl font-semibold leading-tight tracking-[-0.02em] text-fg sm:text-[2rem]">
        {value}
      </div>
      {hint && <div className="mt-1.5 text-[13px] text-fg-muted">{hint}</div>}
    </div>
  );
}

/** Compact metric tile for supporting figures around a `Result`. */
export interface StatProps {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  className?: string;
}

export function Stat({ label, value, hint, className }: StatProps) {
  return (
    <div className={cn('rounded-lg border border-border bg-bg-subtle px-4 py-3', className)}>
      <div className="eyebrow text-[10.5px] text-fg-subtle">{label}</div>
      <div className="tabular mt-1 text-lg font-semibold text-fg">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-fg-muted">{hint}</div>}
    </div>
  );
}
