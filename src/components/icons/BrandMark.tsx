import { cn } from '@/lib/utils';

/**
 * The AppBox mark: three tiles and a signal dot in a box.
 *
 * Drawn from theme variables rather than fixed colours, so it inverts with the
 * theme (ink box on paper, paper box on graphite) while the dot stays signal
 * orange. `scripts/generate-icons.mjs` renders the same geometry with fixed
 * colours for the app icon, favicon and PWA icons — keep the two in step.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8 shrink-0', className)}>
      <rect width="32" height="32" rx="7" fill="var(--fg)" />
      <rect x="6.5" y="6.5" width="8.5" height="8.5" rx="1.6" fill="var(--bg)" />
      <circle cx="21.25" cy="10.75" r="4.6" fill="var(--brand)" />
      <rect x="6.5" y="17" width="8.5" height="8.5" rx="1.6" fill="var(--bg)" />
      <rect x="17" y="17" width="8.5" height="8.5" rx="1.6" fill="var(--bg)" />
    </svg>
  );
}

/** Mark plus the name, as used in the sidebar and mobile header. */
export function Wordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <BrandMark className={compact ? 'size-7' : 'size-8'} />
      <span className="truncate font-display text-[17px] font-bold leading-none tracking-[-0.02em] text-fg">
        AppBox
      </span>
    </span>
  );
}
