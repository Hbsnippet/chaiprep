'use client';

import Link from 'next/link';
import { Pips } from '@/components/marks';
import { Rows } from '@/components/lists';
import { lessonRow } from '@/lib/rows';
import { useMedia } from '@/lib/browser';
import { countLessons, lessonDone, useProgress } from '@/lib/progress';
import { paths } from '@/lib/site';
import { cx, plural } from '@/lib/text';
import type { LessonInfo, Stage, StageId } from '@/lib/types';

/** Goes to the first lesson that is not done yet. */
export function StartButton({ lessons, short }: { lessons: LessonInfo[]; short?: boolean }) {
  const progress = useProgress();
  const next = lessons.find((l) => !lessonDone(progress, l.id));
  const begun = countLessons(progress, lessons) > 0;
  if (short) {
    return (
      <Link className="btn" href={next ? paths.lesson(next.id) : paths.lessons}>
        {begun ? 'Continue learning' : 'Start from zero'}
      </Link>
    );
  }
  return (
    <Link className="btn" href={paths.lesson((next ?? lessons[0]).id)}>
      {next ? `${begun ? 'Continue' : 'Start'}: ${next.title}` : 'All done. Read it again'}
    </Link>
  );
}

export function LessonsDone({ lessons }: { lessons: LessonInfo[] }) {
  return (
    <p className="foot">
      {countLessons(useProgress(), lessons)} of {plural(lessons.length, 'lesson')} done
    </p>
  );
}

const IN_SHORT: Partial<Record<StageId, string>> = {
  start: 'SELECT, WHERE and NULL',
  easy: 'GROUP BY, CASE and joins',
  medium: 'Subqueries, CTEs and pivots',
  build: 'Create, insert and update',
  hard: 'Window functions and tuning',
};
/** The five stage cards on the home page. */
export function CourseRoad({ stages, lessons }: { stages: Stage[]; lessons: LessonInfo[] }) {
  const progress = useProgress();
  const next = lessons.find((l) => !lessonDone(progress, l.id));
  return (
    <ol className="road">
      {stages.map((g, i) => {
        const list = lessons.filter((l) => l.stage === g.id);
        const done = countLessons(progress, list);
        const to = list.find((l) => !lessonDone(progress, l.id)) ?? list[0];
        return (
          <li key={g.id}>
            <Link href={paths.lesson(to.id)} className={cx(next?.stage === g.id && 'now') || undefined}>
              <span className="sn">{i + 1}</span>
              <b>{g.title}</b>
              <span className="d">{IN_SHORT[g.id]}</span>
              <Pips done={list.map((l) => lessonDone(progress, l.id))} />
              <span className="m">{done ? `${done} of ${list.length} done` : plural(list.length, 'lesson')}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** All stages with their lessons. On phones only the current stage is open. */
export function StageList({ stages, lessons }: { stages: Stage[]; lessons: LessonInfo[] }) {
  const progress = useProgress();
  const wide = useMedia('(min-width: 861px)', true);
  const current = lessons.find((l) => l.track === 'sql' && !lessonDone(progress, l.id))?.stage ?? stages[0].id;
  return (
    <div className="stages">
      {stages.map((g, i) => {
        const list = lessons.filter((l) => l.stage === g.id);
        const done = countLessons(progress, list);
        return (
          <details key={g.id} className="stage" open={wide || g.id === current}>
            <summary>
              {g.id !== 'ba' && <span className="sn">{i + 1}</span>}
              <span className="st1">
                <b>{g.title}</b>
                <span>{g.text}</span>
              </span>
              <span className="pr">
                <Pips done={list.map((l) => lessonDone(progress, l.id))} />
                <span>
                  {done} of {list.length}
                </span>
              </span>
            </summary>
            <ol className="lessons">
              <Rows rows={list.map(lessonRow)} />
            </ol>
            {done < list.length && (
              <p className="know">
                Know this already? <Link href={paths.stageTest(g.id)}>Take an 8-question test</Link> and skip the stage.
              </p>
            )}
          </details>
        );
      })}
    </div>
  );
}

export function PathStart({ lessons }: { lessons: LessonInfo[] }) {
  const progress = useProgress();
  const done = countLessons(progress, lessons);
  const next = lessons.find((l) => !lessonDone(progress, l.id));
  return (
    <>
      <p>
        {done} of {plural(lessons.length, 'lesson')} done
      </p>
      <p>
        {next ? (
          <Link className="btn go" href={paths.lesson(next.id)}>
            {done ? 'Continue' : 'Start'}: {next.title}
          </Link>
        ) : (
          <Link className="btn" href={paths.mock}>
            All lessons done. Try a mock round
          </Link>
        )}
      </p>
    </>
  );
}
