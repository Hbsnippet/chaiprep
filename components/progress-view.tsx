'use client';

import Link from 'next/link';
import { Pips } from '@/components/marks';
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
  const followUps = Object.values(s.so);
  return (
    <div className="figs">
      <p>
        <b>{solved.length}</b> of {questionCount} SQL questions solved
        {helped > 0 && `, ${helped} after seeing the answer`}
      </p>
      <p>
        <b>{followUps.filter((x) => x.ok).length}</b> of {followUps.length || questionCount} business follow-ups right
        first time
      </p>
      <p>
        <b>{countLessons(s, lessons)}</b> of {lessons.length} lessons done
      </p>
      <p>
        <b>{Object.keys(s.said).length}</b> of {spokenCount} spoken questions tried
      </p>
      <p>
        <b>{outside.filter((p) => problemDone(s, p)).length}</b> of {outside.length} ticked on other sites
      </p>
    </div>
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
  if (!begun) {
    return (
      <p>
        <Link className="btn" href={paths.problem('payroll-list')}>
          Solve your first question
        </Link>
      </p>
    );
  }
  return (
    weakest && (
      <p>
        <Link className="btn" href={paths.lesson(weakest.id)}>
          Work on {weakest.name} next
        </Link>
      </p>
    )
  );
}

export function TopicBars({ topics }: Topics) {
  return (
    <ul className="bars">
      {useTopics(topics).map((t) => (
        <li key={t.id}>
          <Link href={paths.lesson(t.id)}>{t.name}</Link>
          <Pips done={t.questions.map((_, i) => i < t.done)} />
          <span>
            {t.done} of {t.all}
          </span>
        </li>
      ))}
    </ul>
  );
}
