'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { countLessons, problemDone, useProgress } from '@/lib/progress';
import { paths } from '@/lib/site';
import type { TopicId } from '@/lib/types';

type Topics = { topics: { id: TopicId; name: string; questions: string[] }[] };
type FigureProps = {
  lessons: { id: string }[];
  outside: { id: string; site: string }[];
  questionCount: number;
  spokenCount: number;
};

export function ProgressFigures({ lessons, outside, questionCount, spokenCount }: FigureProps) {
  const s = useProgress();
  const solved = Object.values(s.solved);
  const helped = solved.filter((x) => x.help).length;
  const figures: [string, number, number, string?][] = [
    ['Lessons', countLessons(s, lessons), lessons.length],
    ['SQL problems', solved.length, questionCount, helped ? `${helped} after seeing the answer` : undefined],
    ['Spoken questions', Object.keys(s.said).length, spokenCount],
    ['On other sites', outside.filter((p) => problemDone(s, p)).length, outside.length],
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {figures.map(([name, done, all, note]) => (
        <div key={name} className="rounded-xl border bg-card p-4 sm:p-5">
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="mt-1">
            <span className="text-2xl font-semibold tabular-nums">{done}</span>
            <span className="text-muted-foreground"> of {all}</span>
            <Progress className="mt-3" value={(done / all) * 100} aria-hidden="true" />
            {note && <p className="mt-2 text-sm text-muted-foreground">{note}</p>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const useTopics = (topics: Topics['topics']) => {
  const { solved } = useProgress();
  return topics.map((t) => ({ ...t, done: t.questions.filter((id) => solved[id]).length, all: t.questions.length }));
};

/** The topic with the smallest share solved. */
export function NextStep({ topics }: Topics) {
  const begun = Object.keys(useProgress().solved).length > 0;
  const weakest = useTopics(topics)
    .filter((t) => t.done < t.all)
    .sort((a, b) => a.done / a.all - b.done / b.all)[0];
  if (begun && !weakest) return null;
  return (
    <Button asChild size="lg">
      <Link href={begun ? paths.lesson(weakest.id) : paths.problem('payroll-list')}>
        {begun ? `Next, work on: ${weakest.name}` : 'Solve your first problem'}
        <ArrowRight />
      </Link>
    </Button>
  );
}

export function TopicBars({ topics }: Topics) {
  return (
    <ul className="divide-y rounded-xl border bg-card">
      {useTopics(topics).map((t) => (
        <li key={t.id}>
          <Link
            href={paths.lesson(t.id)}
            className="grid min-h-12 grid-cols-[1fr_6rem_3.5rem] items-center gap-4 px-4 py-2 hover:bg-muted sm:grid-cols-[1fr_10rem_3.5rem]"
          >
            <span className="font-medium">{t.name}</span>
            <Progress value={(t.done / t.all) * 100} aria-hidden="true" />
            <span className="text-right text-sm text-muted-foreground tabular-nums">
              {t.done} of {t.all}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
