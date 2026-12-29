import Link from 'next/link';
import { TOPICS } from '@/content/topics';
import { PROBLEMS } from '@/lib/problems';
import { paths } from '@/lib/site';
import type { TopicId } from '@/lib/types';

/** Every topic with its number of problems. */
export function TopicChips({ not }: { not?: TopicId }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {(Object.entries(TOPICS) as [TopicId, string][])
        .filter(([id]) => id !== not)
        .map(([id, name]) => (
          <li key={id}>
            <Link
              href={paths.topic(id)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-medium hover:bg-secondary/70"
            >
              {name}
              <span className="text-muted-foreground tabular-nums">
                {PROBLEMS.filter((p) => p.topic === id).length}
              </span>
            </Link>
          </li>
        ))}
    </ul>
  );
}
