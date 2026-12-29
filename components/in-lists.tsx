import Link from 'next/link';
import { listsWith } from '@/lib/practice-lists';
import { paths } from '@/lib/site';

/** Links to the practice lists that a lesson or question is in. item: 'problem:aov' */
export function InLists({ item }: { item: string }) {
  const lists = listsWith(item);
  if (!lists.length) return null;
  return (
    <p className="prose-links text-sm text-muted-foreground">
      Part of{' '}
      {lists.map((l, i) => (
        <span key={l.id}>
          {i > 0 && (i === lists.length - 1 ? ' and ' : ', ')}
          <Link href={paths.list(l.id)}>{l.title}</Link>
        </span>
      ))}
      .
    </p>
  );
}
