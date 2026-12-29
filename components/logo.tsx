import { cn } from '@/lib/utils';

/** Three rows of a table, with the one you asked for picked out. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-foreground" />
      <rect x="7" y="8" width="18" height="4" rx="1.5" className="fill-background" />
      <rect x="7" y="14" width="18" height="4" rx="1.5" fill="#ffa116" />
      <rect x="7" y="20" width="18" height="4" rx="1.5" className="fill-background" />
    </svg>
  );
}
