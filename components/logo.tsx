import { cn } from '@/lib/utils';

/** A cup of chai with a code prompt on it. The same drawing is in public/icon.svg, favicon.ico, apple-icon.png and share.png. */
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
      <path d="M14.5 9.8c-2.1-2 2.1-3.7 0-5.9" stroke="#ffa116" strokeWidth="2.7" />
      <path d="M22 15.5h1.2a3 3 0 0 1 0 6H22" className="stroke-background" strokeWidth="2.6" />
      <path d="M5.5 12.5h18v9a5.5 5.5 0 0 1-5.5 5.5h-7a5.5 5.5 0 0 1-5.5-5.5z" className="fill-background" />
      <path d="m12.8 16.4 3.1 2.9-3.1 2.9" className="stroke-foreground" strokeWidth="2.5" />
    </svg>
  );
}
