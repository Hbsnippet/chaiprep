'use client';

import { ArrowRight, Check, Flame } from 'lucide-react';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { LevelBadge } from '@/components/marks';
import { Button } from '@/components/ui/button';
import { daily } from '@/lib/daily';
import { activity, dayOf, runsOf, streaks, useProgress, type Progress } from '@/lib/progress';
import type { ProblemInfo } from '@/lib/problems';
import { paths } from '@/lib/site';
import { plural } from '@/lib/text';
import { cn } from '@/lib/utils';

const eachMinute = (f: () => void) => {
  const id = setInterval(f, 60_000); // a page left open changes to the next day by itself
  return () => clearInterval(id);
};
/** Today where the person is, or '' while the page starts up: the server does not know it. */
export const useToday = () =>
  useSyncExternalStore(
    eachMinute,
    () => dayOf(Date.now()),
    () => '',
  );

const solvedOn = (s: Progress, id: string, day: string) =>
  dayOf(s.solved[id]?.at ?? 0) === day || runsOf(s, id).some((r) => r.ok && dayOf(r.at) === day);

/** quiet: a grey button, where the page already has an orange one. */
type DailyProps = { questions: ProblemInfo[]; quiet?: boolean; className?: string };
/** The question of the day with its button, the streak, and this month's days. */
export function DailyCard({ questions, quiet, className }: DailyProps) {
  const progress = useProgress();
  const today = useToday();
  const active = activity(progress);
  const streak = today ? streaks(active, today).now : 0;
  const q = today ? daily(questions, today) : null;
  const done = !!q && solvedOn(progress, q.id, today);
  return (
    <section className={cn('grid gap-x-10 gap-y-6 panel p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_17rem]', className)}>
      <div className="flex flex-col items-start">
        <h2 className="text-base text-muted-foreground">Question of the day</h2>
        {/* room is kept while the date is not known yet, so nothing jumps */}
        <p className="mt-2 min-h-8 text-2xl leading-tight font-[650] tracking-tight">{q?.title}</p>
        <p className="mt-2 flex min-h-6 flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
          {q && <LevelBadge level={q.level} />}
          {q?.topic}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-auto">
          <Button asChild size="lg" variant={done || quiet ? 'outline' : 'default'}>
            <Link href={q ? paths.problem(q.id) : paths.problems}>
              {done ? (
                <>
                  <Check className="text-good" />
                  Solved today
                </>
              ) : (
                <>
                  Solve today&apos;s question
                  <ArrowRight />
                </>
              )}
            </Link>
          </Button>
          <p className="flex items-center gap-2 text-sm">
            <Flame className={cn('size-5', streak ? 'fill-star text-star' : 'text-input')} aria-hidden="true" />
            {streak ? `${plural(streak, 'day')} in a row` : 'Finish anything today to start a streak'}
          </p>
        </div>
      </div>
      <Month today={today} active={active} />
    </section>
  );
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
/** This month, with the days that something was finished on filled in. */
function Month({ today, active }: { today: string; active: Record<string, number> }) {
  const [y, m, d] = (today || '2026-01-01').split('-').map(Number);
  const first = (new Date(y, m - 1, 1).getDay() + 6) % 7; // 0 is Monday
  const count = new Date(y, m, 0).getDate();
  const name = new Date(y, m - 1, 1).toLocaleString('en', { month: 'long', year: 'numeric' });
  const days = Array.from({ length: count }, (_, i) => ({ n: i + 1, day: today.slice(0, 8) + String(i + 1).padStart(2, '0') })); // prettier-ignore
  const filled = today ? days.filter((x) => active[x.day]).length : 0;
  return (
    <div className={cn(!today && 'invisible')} role="img" aria-label={`${name}: active on ${plural(filled, 'day')}`}>
      <p className="mb-2 text-sm font-medium">{name}</p>
      <div className="grid grid-cols-7 justify-items-center gap-y-0.5 text-xs text-muted-foreground tabular-nums">
        {WEEKDAYS.map((x) => (
          <span key={x} className="grid h-6 place-items-center">
            {x[0]}
          </span>
        ))}
        {days.map(({ n, day }) => (
          <span
            key={n}
            style={n === 1 ? { gridColumnStart: first + 1 } : undefined}
            className={cn(
              'grid size-7 place-items-center rounded-full',
              n > d && 'opacity-50',
              n === d && 'font-semibold text-foreground ring-1 ring-primary',
              active[day] && 'bg-check font-semibold text-[#1a1a1a]',
            )}
          >
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}
