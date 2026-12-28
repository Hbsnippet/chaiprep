'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Container, PageHeader } from '@/components/layout';
import { Rows } from '@/components/lists';
import { Message } from '@/components/message';
import { Button } from '@/components/ui/button';
import { lessonRow } from '@/lib/rows';
import { Quiz } from '@/components/lesson-parts';
import { flag, getProgress, lessonDone } from '@/lib/progress';
import { paths } from '@/lib/site';
import { shuffle } from '@/lib/text';
import type { LessonInfo, QuizBlock } from '@/lib/types';

export type TestLesson = LessonInfo & { quizzes: QuizBlock[] };
type Asked = { quiz: QuizBlock; lesson: LessonInfo };

const SIZE = 8;
/** One question from as many different lessons as possible. */
function pick(lessons: TestLesson[]): Asked[] {
  const each = shuffle(lessons).map((lesson) => shuffle(lesson.quizzes).map((quiz, turn) => ({ quiz, lesson, turn })));
  return each.flat().sort((a, b) => a.turn - b.turn).slice(0, SIZE); // prettier-ignore
}

export function StageTest({ title, lessons }: { title: string; lessons: TestLesson[] }) {
  const router = useRouter();
  const [asked, setAsked] = useState<Asked[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const result = useRef<HTMLDivElement>(null);

  const begin = () => {
    setAsked(pick(lessons));
    setAnswers({});
  };
  // the questions are random, so they are picked in the browser and not when the page is built
  useEffect(() => {
    const id = requestAnimationFrame(begin);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = asked?.length ?? SIZE;
  const pass = Math.ceil(total * 0.8);
  const right = Object.values(answers).filter(Boolean).length;
  const finished = !!asked && Object.keys(answers).length === total;
  const won = right >= pass;
  const missed = [...new Set((asked ?? []).filter((_, i) => answers[i] === false).map((x) => x.lesson))];
  useEffect(() => {
    if (finished) result.current!.scrollIntoView({ block: 'nearest' });
  }, [finished]);

  const skip = () => {
    const s = getProgress();
    lessons.forEach((l) => lessonDone(s, l.id) || flag('lessons', l.id, true));
    router.push(paths.lessons);
  };

  return (
    <>
      <PageHeader
        title={`${title}: quick test`}
        back={{ href: paths.lessons, text: 'Lessons' }}
        lead={`${total} questions. Get ${pass} right to skip this stage.`}
      />
      <Container className="space-y-4 py-10 *:max-w-3xl">
        {asked?.map(({ quiz }, i) => (
          <Quiz key={quiz.q} quiz={quiz} onAnswer={(ok) => setAnswers((a) => ({ ...a, [i]: ok }))} />
        ))}
        <div ref={result} aria-live="polite">
          {finished && (
            <div className="space-y-4 pt-4">
              <Message kind={won ? 'good' : 'info'} title={`${right} of ${total} right`}>
                <p>
                  {won
                    ? 'You know this stage. Mark it as done and move on.'
                    : 'Read these lessons first, then try again.'}
                </p>
              </Message>
              {missed.length > 0 && <Rows rows={missed.map(lessonRow)} className="rounded-xl border bg-card" />}
              <div className="flex flex-wrap gap-2">
                {won ? (
                  <Button size="lg" onClick={skip}>
                    Mark stage as done
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    onClick={() => {
                      begin();
                      scrollTo(0, 0);
                    }}
                  >
                    Try new questions
                  </Button>
                )}
                <Button asChild size="lg" variant="outline">
                  <Link href={paths.lessons}>All lessons</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </Container>
    </>
  );
}
