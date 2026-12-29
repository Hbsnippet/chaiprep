'use client';

import Link from 'next/link';
import { LevelBadge, Mark, type MarkKind } from '@/components/marks';
import { rowDone, useProgress, type Progress } from '@/lib/progress';
import { rowHref, type Row } from '@/lib/rows';
import { cn } from '@/lib/utils';

function parts(row: Row, s: Progress): { mark: MarkKind; note?: string } {
  let mark: MarkKind = rowDone(s, row) ? 'done' : 'open';
  if (mark === 'open' && row.type === 'problem' && s.tries[row.id]) mark = 'tried';
  if (row.type === 'lesson') return { mark, note: `${row.mins} min` };
  return { mark, note: row.type === 'spoken' ? row.kind : undefined };
}

/** Links with a done mark: lessons, problems or spoken questions. */
export function Rows({ rows, ordered, className }: { rows: Row[]; ordered?: boolean; className?: string }) {
  const progress = useProgress();
  const List = ordered ? 'ol' : 'ul';
  return (
    <List className={cn('divide-y', className)}>
      {rows.map((row) => {
        const { mark, note } = parts(row, progress);
        return (
          <li key={row.type + row.id}>
            <Link href={rowHref(row)} className="flex min-h-13 items-center gap-3 px-4 py-2.5 hover:bg-muted">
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
