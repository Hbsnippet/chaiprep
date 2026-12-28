'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Rows } from '@/components/lists';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { countLessons, lessonDone, useProgress } from '@/lib/progress';
import { lessonRow } from '@/lib/rows';
import { paths } from '@/lib/site';
import { plural } from '@/lib/text';
import type { LessonInfo, Stage } from '@/lib/types';
import { cn } from '@/lib/utils';

/** Goes to the first lesson that is not done yet. */
export function StartButton({ lessons, className }: { lessons: LessonInfo[]; className?: string }) {
  const progress = useProgress();
  const next = lessons.find((l) => !lessonDone(progress, l.id));
  let text = 'Start learning';
  if (!next) text = 'Read it again';
  else if (countLessons(progress, lessons)) text = 'Continue learning';
  return (
    <Button asChild size="lg" className={className}>
      <Link href={paths.lesson((next ?? lessons[0]).id)}>
        {text}
        <ArrowRight />
      </Link>
    </Button>
  );
}

export function LessonsDone({ lessons, className }: { lessons: LessonInfo[]; className?: string }) {
  const done = countLessons(useProgress(), lessons);
  const text = `${done} of ${plural(lessons.length, 'lesson')} done`;
  return (
    <div className={cn('max-w-sm', className)}>
      <Progress value={(done / lessons.length) * 100} aria-label={text} />
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

function StageNumber({ n, done }: { n: number; done?: boolean }) {
  return (
    <span
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-full bg-accent font-semibold text-accent-foreground',
        done && 'bg-good-soft text-good',
      )}
    >
      {n}
    </span>
  );
}

/** The five stages on the home page. */
export function CourseSteps({ stages, lessons }: { stages: Stage[]; lessons: LessonInfo[] }) {
  const progress = useProgress();
  return (
    <ol className="divide-y overflow-hidden rounded-xl border bg-card">
      {stages.map((g, i) => {
        const list = lessons.filter((l) => l.stage === g.id);
        const done = countLessons(progress, list);
        const to = list.find((l) => !lessonDone(progress, l.id)) ?? list[0];
        return (
          <li key={g.id}>
            <Link
              href={paths.lesson(to.id)}
              className="group grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 p-4 hover:bg-muted sm:grid-cols-[auto_1fr_9rem_auto] sm:gap-x-6 sm:p-5"
            >
              <StageNumber n={i + 1} done={done === list.length} />
              <div>
                <h3 className="text-lg">{g.title}</h3>
                <p className="text-muted-foreground">{g.text}</p>
              </div>
              <div className="col-start-2 max-sm:max-w-40 sm:col-start-auto">
                <Progress value={(done / list.length) * 100} aria-hidden="true" />
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {done ? `${done} of ${list.length} done` : plural(list.length, 'lesson')}
                </p>
              </div>
              <ArrowRight
                className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 max-sm:hidden"
                aria-hidden="true"
              />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** All stages with their lessons. */
export function StageList({ stages, lessons }: { stages: Stage[]; lessons: LessonInfo[] }) {
  const progress = useProgress();
  return (
    <div className="space-y-8">
      {stages.map((g, i) => {
        const list = lessons.filter((l) => l.stage === g.id);
        const done = countLessons(progress, list);
        return (
          <section key={g.id} id={g.id}>
            <Card className="gap-0 overflow-hidden py-0">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b p-4 sm:p-6">
                {g.id !== 'ba' && <StageNumber n={i + 1} done={done === list.length} />}
                <div className="min-w-0 flex-1 basis-60">
                  <h2 className="text-xl">{g.title}</h2>
                  <p className="text-muted-foreground">{g.text}</p>
                </div>
                <div className="w-40">
                  <Progress value={(done / list.length) * 100} aria-hidden="true" />
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {done} of {list.length} done
                  </p>
                </div>
              </div>
              <Rows ordered rows={list.map(lessonRow)} className="sm:px-2" />
              {done < list.length && (
                <p className="border-t bg-muted px-4 py-3 text-sm sm:px-6">
                  Know this already?{' '}
                  <Link
                    href={paths.stageTest(g.id)}
                    className="font-medium text-accent-foreground underline underline-offset-4"
                  >
                    Take an 8-question test
                  </Link>{' '}
                  and skip the stage.
                </p>
              )}
            </Card>
          </section>
        );
      })}
    </div>
  );
}
