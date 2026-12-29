'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Mark } from '@/components/marks';
import { Md } from '@/components/text';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { countLessons, problemDone, useProgress } from '@/lib/progress';
import { paths } from '@/lib/site';
import type { TopicId } from '@/lib/types';

type Topics = { topics: { id: TopicId; name: string; questions: string[] }[] };
type FigureProps = {
  lessons: { id: string }[];
  outside: { id: string; site: string }[];
  dsaCount: number;
  questionCount: number;
  spokenCount: number;
};

export function ProgressFigures({ lessons, outside, dsaCount, questionCount, spokenCount }: FigureProps) {
  const s = useProgress();
  const solved = Object.values(s.solved);
  const helped = solved.filter((x) => x.help).length;
  const sql = new Set(outside.map((p) => p.id));
  // every other LeetCode problem that is ticked is from the DSA list
  const dsa = Object.keys(s.ext).filter((id) => id.startsWith('lc:') && !sql.has(id) && s.ext[id].on).length;
  const figures: [string, number, number, string?][] = [
    ['Lessons', countLessons(s, lessons), lessons.length],
    ['SQL problems', solved.length, questionCount, helped ? `${helped} after seeing the answer` : undefined],
    ['Spoken questions', Object.keys(s.said).length, spokenCount],
    ['SQL on other sites', outside.filter((p) => problemDone(s, p)).length, outside.length],
    ['DSA problems', dsa, dsaCount],
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
      {figures.map(([name, done, all, note]) => (
        <div key={name} className="panel p-4 last:odd:max-lg:col-span-2 sm:p-5">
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
        {begun ? `Next, work on: ${weakest.name}` : 'Solve your first question'}
        <ArrowRight />
      </Link>
    </Button>
  );
}

/** The common mistakes this person made, the most frequent first. Nothing is shown until there is one. */
export function Mistakes({ problems }: { problems: { id: string; title: string; traps: string[] }[] }) {
  const { slips, solved } = useProgress();
  const list = Object.entries(slips)
    .flatMap(([key, { n, at }]) => {
      const cut = key.lastIndexOf(':');
      const problem = problems.find((p) => p.id === key.slice(0, cut));
      const why = problem?.traps[+key.slice(cut + 1)];
      return problem && why ? [{ key, n, at, why, id: problem.id, title: problem.title }] : [];
    })
    .sort((a, b) => b.n - a.n || b.at - a.at)
    .slice(0, 6);
  if (!list.length) return null;
  return (
    <section>
      <h2 className="text-xl">Your common mistakes</h2>
      <p className="mt-1 mb-4 text-muted-foreground">Read these again before an interview.</p>
      <ul className="divide-y panel">
        {list.map((x) => (
          <li key={x.key} className="flex gap-3 p-4">
            <Mark kind={solved[x.id] ? 'done' : 'tried'} className="mt-0.5" />
            <div className="min-w-0 flex-1">
              <Link href={paths.problem(x.id)} className="font-medium hover:underline">
                {x.title}
              </Link>
              <p className="mt-1 text-muted-foreground">
                <Md>{x.why}</Md>
              </p>
            </div>
            <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
              {x.n === 1 ? 'once' : `${x.n} times`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TopicBars({ topics }: Topics) {
  return (
    <ul className="divide-y panel">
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
