import { cn } from '@/lib/utils';

/** An open lock with a code prompt on it. The same drawing is in public/icon.svg, favicon.ico, apple-icon.png and share.png. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn('size-8', className)}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" className="fill-foreground" />
      <path d="M11 15v-4.7a5 5 0 0 1 9.6-2" stroke="#ffa116" strokeWidth="3" />
      <rect x="6.5" y="13.5" width="19" height="13" rx="3" className="fill-background" />
      <path d="m14.2 17 3.3 3-3.3 3" className="stroke-foreground" strokeWidth="2.6" />
    </svg>
  );
}
