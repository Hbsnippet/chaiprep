'use client';

import { ArrowRight, Check } from 'lucide-react';
import { LevelBadge } from '@/components/marks';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { groupsOf } from '@/content/topics';
import { flag, problemDone, useProgress } from '@/lib/progress';
import type { ListedProblem } from '@/lib/types';

/** The next LeetCode question to do, already chosen. questions: free ones, in the order to do them. */
export function NextQuestion({ questions }: { questions: ListedProblem[] }) {
  const progress = useProgress();
  const done = questions.filter((q) => problemDone(progress, q)).length;
  const q = questions.find((q) => !problemDone(progress, q)) ?? questions[0];
  return (
    <section className="flex flex-col gap-5 panel p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{done ? 'Your next question' : 'Start with this one'}</p>
        <h2 className="mt-1 text-2xl leading-tight">{q.title}</h2>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
          <LevelBadge level={q.level} />
          {groupsOf(q)[0]}
        </p>
        <div className="mt-4 max-w-xs">
          {done > 0 && <Progress className="mb-1.5" value={(done / questions.length) * 100} aria-hidden="true" />}
          <p className="text-sm text-muted-foreground tabular-nums">
            {done} of {questions.length} starter questions done
          </p>
        </div>
      </div>
      <div className="grid shrink-0 gap-2">
        <Button asChild size="lg">
          <a href={q.href} target="_blank" rel="noopener">
            Solve it now
            <ArrowRight />
          </a>
        </Button>
        <Button variant="secondary" onClick={() => flag('ext', q.id, true)} disabled={done === questions.length}>
          <Check />I solved it
        </Button>
        <p className="mt-0.5 text-center text-sm text-muted-foreground">Opens on LeetCode. Free there.</p>
      </div>
    </section>
  );
}
