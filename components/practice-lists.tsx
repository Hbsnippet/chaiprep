'use client';

import { ArrowRight, BriefcaseBusiness, CalendarDays, Combine, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { ListCardData } from '@/lib/practice-lists';
import type { QuestionLink } from '@/lib/problems';
import { rowDone, useProgress } from '@/lib/progress';
import { rowHref, type Row } from '@/lib/rows';
import { paths } from '@/lib/site';
import { cn } from '@/lib/utils';

const TILES: Record<string, [icon: LucideIcon, colours: string]> = {
  'business-analyst-25': [BriefcaseBusiness, 'bg-warn-soft text-warn'],
  'sql-interview-7-days': [CalendarDays, 'bg-good-soft text-good'],
  'join-mistakes': [Combine, 'bg-bad-soft text-bad'],
};

/** The practice lists as cards. */
export function ListCards({ lists }: { lists: ListCardData[] }) {
  const progress = useProgress();
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {lists.map((list) => {
        const [Icon, colours] = TILES[list.id];
        const done = list.items.filter((x) => rowDone(progress, x)).length;
        return (
          <li key={list.id} className="relative flex gap-4 panel p-4 transition-colors hover:bg-muted">
            <div className="flex min-w-0 flex-1 flex-col">
              <h3 className="text-base">
                <Link href={paths.list(list.id)} className="after:absolute after:inset-0">
                  {list.title}
                </Link>
              </h3>
              <p className="mt-1 mb-3 text-sm text-muted-foreground">{list.short}</p>
              <p className="mt-auto text-sm text-muted-foreground tabular-nums">
                {done ? `${done} of ${list.items.length} done` : `${list.items.length} steps`}
              </p>
              {done > 0 && <Progress className="mt-2" value={(done / list.items.length) * 100} aria-hidden="true" />}
            </div>
            <span className={cn('grid size-16 shrink-0 place-items-center rounded-lg', colours)}>
              <Icon className="size-7" aria-hidden="true" />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** How far you are in a list, and the button to the next thing in it. */
export function ListStart({ rows, start }: { rows: Row[]; start: string }) {
  const progress = useProgress();
  const done = rows.filter((x) => rowDone(progress, x)).length;
  const next = rows.find((x) => !rowDone(progress, x));
  const text = `${done} of ${rows.length} done`;
  let label = start;
  if (!next) label = 'Do it again';
  else if (done) label = 'Continue';
  return (
    <div className="max-w-sm">
      <Progress value={(done / rows.length) * 100} aria-label={text} />
      <p className="mt-2 text-sm text-muted-foreground tabular-nums">{text}</p>
      <Button asChild size="lg" className="mt-5">
        <Link href={rowHref(next ?? rows[0])}>
          {label}
          <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}

/** Goes to the first of our problems that is not solved yet. */
export function SolveButton({ order }: { order: QuestionLink[] }) {
  const { solved } = useProgress();
  const next = order.find((q) => !solved[q.id]);
  const begun = order.some((q) => solved[q.id]);
  return (
    <Button asChild size="lg">
      <Link href={paths.problem((next ?? order[0]).id)}>
        {begun ? 'Solve your next question' : 'Solve your first question'}
        <ArrowRight />
      </Link>
    </Button>
  );
}
