import Link from 'next/link';
import { paths } from '@/lib/site';
import { cn } from '@/lib/utils';

const LISTS = { DSA: paths.dsa, SQL: paths.problems };

/** DSA or SQL, above the title of both problem lists. */
export function ListSwitch({ here }: { here: keyof typeof LISTS }) {
  return (
    <nav aria-label="Problem lists" className="mb-5 inline-flex gap-1 rounded-lg bg-secondary p-1">
      {Object.entries(LISTS).map(([name, href]) => (
        <Link
          key={name}
          href={href}
          aria-current={name === here ? 'page' : undefined}
          className={cn(
            'flex min-h-10 items-center rounded-md px-5 font-medium text-muted-foreground hover:text-foreground',
            name === here && 'bg-card text-foreground',
          )}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
