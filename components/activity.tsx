'use client';

import { Award, CalendarCheck, Flame, Layers, Lock, Mountain, Rocket, type LucideIcon } from 'lucide-react';
import { useToday } from '@/components/daily';
import { activity, dayBefore, rowDone, streaks, useProgress } from '@/lib/progress';
import type { ListCardData } from '@/lib/practice-lists';
import { plural } from '@/lib/text';
import { cn } from '@/lib/utils';

const WEEKS = 53;
const SHADES = ['bg-muted', 'bg-check/35', 'bg-check/65', 'bg-check'];
const shade = (n: number) => SHADES[n > 4 ? 3 : n > 1 ? 2 : n ? 1 : 0];

/** One square for each day of the last year. On a small screen the oldest weeks are cut off. */
export function Activity() {
  const today = useToday();
  const active = activity(useProgress());
  if (!today) return <div className="h-52 panel" />;
  const { now, best } = streaks(active, today);
  const [y, m, d] = today.split('-').map(Number);
  const left = 6 - ((new Date(y, m - 1, d).getDay() + 6) % 7); // days of this week still to come
  const weeks = Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => dayBefore(today, (WEEKS - 1 - w) * 7 + 6 - i - left)),
  );
  const year = weeks.flat().filter((day) => day <= today && active[day]);
  const month = (day: string) => new Date(day + 'T12:00').toLocaleString('en', { month: 'short' });
  return (
    <section className="panel p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 className="text-xl">Your last year</h2>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground tabular-nums">
          {[
            ['Active days', year.length],
            ['Streak now', now],
            ['Best streak', best],
          ].map(([name, n]) => (
            <div key={name} className="flex gap-1.5">
              <dt>{name}</dt>
              <dd className="font-semibold text-foreground">{n}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div
        className="flex justify-end gap-[3px] overflow-hidden"
        role="img"
        aria-label={`Active on ${plural(year.length, 'day')} in the last year`}
      >
        {weeks.map((week, w) => (
          <div key={week[0]} className="relative flex w-[13px] shrink-0 flex-col gap-[3px] pb-5 lg:w-auto lg:flex-1">
            {week.map((day) => (
              <span
                key={day}
                title={day <= today ? `${day}: ${active[day] ?? 0} finished` : undefined}
                className={cn('aspect-square w-full rounded-[3px]', day <= today && shade(active[day] ?? 0))}
              />
            ))}
            {w > 0 && w < WEEKS - 2 && month(week[0]) !== month(weeks[w - 1][0]) && (
              <span className="absolute bottom-0 left-0 text-xs text-muted-foreground">{month(week[0])}</span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

type BadgeProps = { hard: string[]; lists: ListCardData[]; stage: string[] };
/** Things to reach. hard: ids of the hard problems, stage: the lessons of the first stage. */
export function Badges({ hard, lists, stage }: BadgeProps) {
  const s = useProgress();
  const today = useToday();
  const best = today ? streaks(activity(s), today).best : 0;
  const solved = Object.keys(s.solved).length;
  const inList = Math.max(...lists.map((l) => l.items.filter((x) => rowDone(s, x)).length / l.items.length));
  const badges: [icon: LucideIcon, name: string, how: string, part: number][] = [
    [Rocket, 'First answer', 'Solve one problem', solved],
    [Layers, 'Basics done', 'Finish the first stage of lessons', stage.filter((id) => s.lessons[id]?.on).length / stage.length], // prettier-ignore
    [Flame, 'One week', 'Be active 7 days in a row', best / 7],
    [Award, 'Twenty solved', 'Solve 20 problems', solved / 20],
    [Mountain, 'Hard five', 'Solve 5 hard problems', hard.filter((id) => s.solved[id]).length / 5],
    [CalendarCheck, 'List finished', 'Finish any practice list', inList],
  ];
  return (
    <section>
      <h2 className="mb-4 text-xl">Badges</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {badges.map(([Icon, name, how, part]) => {
          const got = part >= 1;
          return (
            <li key={name} className="flex flex-col items-center panel p-4 text-center">
              <span
                className={cn(
                  'mb-3 grid size-14 place-items-center rounded-full',
                  got ? 'bg-warn-soft text-star' : 'bg-muted text-muted-foreground',
                )}
              >
                {got ? <Icon className="size-7" aria-hidden="true" /> : <Lock className="size-5" aria-hidden="true" />}
              </span>
              <span className="text-sm font-semibold">{name}</span>
              <span className="mt-0.5 text-xs text-muted-foreground">
                {got ? 'Done' : how}
                {!got && part > 0 && `, ${Math.floor(part * 100)}%`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
