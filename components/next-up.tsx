'use client';

import { ArrowRight, Flame } from 'lucide-react';
import Link from 'next/link';
import { useToday } from '@/components/daily';
import { LevelBadge } from '@/components/marks';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { ProblemInfo } from '@/lib/problems';
import { activity, streaks, useProgress } from '@/lib/progress';
import { paths } from '@/lib/site';
import { plural } from '@/lib/text';

/** One question to do now, already chosen, with one button. questions: from easy to hard. */
export function NextUp({ questions }: { questions: ProblemInfo[] }) {
  const progress = useProgress();
  const today = useToday();
  const done = questions.filter((q) => progress.solved[q.id]).length;
  const q = questions.find((q) => !progress.solved[q.id]) ?? questions[0];
  const active = activity(progress);
  const streak = today ? streaks(active, today).now : 0;
  return (
    <section className="flex flex-col gap-5 panel p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{done ? 'Your next question' : 'Start with this one'}</p>
        <h2 className="mt-1 text-2xl leading-tight">{q.title}</h2>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
          <LevelBadge level={q.level} />
          {q.topic}
        </p>
        {done > 0 && (
          <div className="mt-4 max-w-xs">
            <Progress value={(done / questions.length) * 100} aria-hidden="true" />
            <p className="mt-1.5 text-sm text-muted-foreground tabular-nums">
              {done} of {questions.length} solved
            </p>
          </div>
        )}
      </div>
      <div className="shrink-0 sm:text-right">
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link href={paths.problem(q.id)}>
            Solve it now
            <ArrowRight />
          </Link>
        </Button>
        <p className="mt-2.5 flex items-center gap-1.5 text-sm text-muted-foreground sm:justify-end">
          {streak > 0 && <Flame className="size-4 fill-star text-star" aria-hidden="true" />}
          {streak > 0
            ? `${plural(streak, 'day')} in a row${active[today] ? '' : '. Solve one today to keep it'}`
            : 'Runs right here. No sign-up needed.'}
        </p>
      </div>
    </section>
  );
}
