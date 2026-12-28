'use client';

import Link from 'next/link';
import { LevelBadge, Mark, type MarkKind } from '@/components/marks';
import { lessonDone, useProgress, type Progress } from '@/lib/progress';
import type { Row } from '@/lib/rows';
import { paths } from '@/lib/site';
import { cn } from '@/lib/utils';

function parts(row: Row, s: Progress): { href: string; mark: MarkKind; note?: string } {
  switch (row.type) {
    case 'lesson':
      return { href: paths.lesson(row.id), mark: lessonDone(s, row.id) ? 'done' : 'open', note: `${row.mins} min` };
    case 'problem':
      return { href: paths.problem(row.id), mark: s.solved[row.id] ? 'done' : s.tries[row.id] ? 'tried' : 'open' };
    case 'fix':
      return { href: paths.fix(row.id), mark: s.ex['fix-' + row.id] ? 'done' : 'open' };
    case 'spoken':
      return { href: paths.spoken(row.id), mark: s.said[row.id] ? 'done' : 'open', note: row.kind };
  }
}

/** Links with a done mark: lessons, problems or spoken questions. */
export function Rows({ rows, ordered, className }: { rows: Row[]; ordered?: boolean; className?: string }) {
  const progress = useProgress();
  const List = ordered ? 'ol' : 'ul';
  return (
    <List className={cn('divide-y', className)}>
      {rows.map((row) => {
        const { href, mark, note } = parts(row, progress);
        return (
          <li key={row.type + row.id}>
            <Link href={href} className="flex min-h-13 items-center gap-3 px-4 py-2.5 hover:bg-muted">
              <Mark kind={mark} />
              <span className="min-w-0 flex-1 font-medium">{row.title}</span>
              {(row.type === 'problem' || row.type === 'fix') && <LevelBadge level={row.level} />}
              {note && (
                <span
                  className={cn('shrink-0 text-sm text-muted-foreground', row.type === 'spoken' && 'max-sm:hidden')}
                >
                  {note}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </List>
  );
}
