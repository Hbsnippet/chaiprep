import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Rows } from '@/components/lists';
import type { Row } from '@/lib/rows';
import { Example, LessonEnd, LessonMenu, Quiz } from '@/components/lesson-parts';
import { Schema } from '@/components/schema';
import { SqlTypePicker } from '@/components/sql-type-picker';
import { Md } from '@/components/text';
import { Workspace } from '@/components/workspace';
import { INTERVIEW } from '@/content/interview';
import { QUESTIONS } from '@/content/questions';
import { STAGES } from '@/content/topics';
import { getLesson, getLessons, lessonInfo } from '@/lib/course';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import { tablesFor } from '@/lib/tables';
import type { Block, DatasetId, Lesson, TryBlock } from '@/lib/types';

export const dynamicParams = false;
export const generateStaticParams = () => getLessons().map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<'/lessons/[id]'>) {
  const lesson = getLesson((await params).id);
  if (!lesson) return {};
  const intro = lesson.body.find((b) => b.type === 'p');
  return pageMeta({
    title: lesson.title,
    description: `${lesson.goal}. ${intro && 'text' in intro ? intro.text : ''}`,
    path: paths.lesson(lesson.id),
  });
}

export default async function LessonPage({ params }: PageProps<'/lessons/[id]'>) {
  const lesson = getLesson((await params).id);
  if (!lesson) notFound();

  const track = getLessons().filter((l) => l.track === lesson.track).map(lessonInfo); // prettier-ignore
  const at = track.findIndex((l) => l.id === lesson.id);
  const inStage = track.filter((l) => l.stage === lesson.stage);
  const stage = STAGES.find((s) => s.id === lesson.stage)!;
  const practice: Row[] = [
    ...lesson.questions.map((id): Row => {
      const q = QUESTIONS.find((x) => x.id === id)!;
      return { type: 'problem', id, title: q.title, level: q.level };
    }),
    ...lesson.spoken.map((id): Row => {
      const q = INTERVIEW.find((x) => x.id === id)!;
      return { type: 'spoken', id, title: q.q, kind: q.kind };
    }),
  ];

  return (
    <div className="course">
      <LessonMenu
        stages={STAGES.filter((s) => track.some((l) => l.stage === s.id))}
        lessons={track}
        current={lesson.id}
      />
      <article className="read">
        <p className="back">
          <Link href={paths.lessons}>{stage.title}</Link>, lesson {inStage.findIndex((l) => l.id === lesson.id) + 1} of{' '}
          {inStage.length}
        </p>
        <h1>{lesson.title}</h1>
        <p className="lead">
          {lesson.goal}. About {lesson.mins} minutes.
        </p>
        {lesson.body.some((b) => b.type === 'run' || b.type === 'code') && <SqlTypePicker />}
        {lesson.body.map((_, i) => (
          <LessonBlock key={i} lesson={lesson} index={i} />
        ))}
        <div className="recap">
          <h2>Remember</h2>
          <ul className="plain">
            {lesson.recap.map((x) => (
              <li key={x}>
                <Md>{x}</Md>
              </li>
            ))}
          </ul>
        </div>
        {practice.length > 0 && (
          <>
            <h2>Practise it</h2>
            <div className="table">
              <ul className="list">
                <Rows rows={practice} />
              </ul>
            </div>
          </>
        )}
        <LessonEnd id={lesson.id} previous={track[at - 1] ?? null} next={track[at + 1] ?? null} />
      </article>
    </div>
  );
}

const BOXES = { trap: ['trap', 'Trap'], db: ['dbs', 'SQL types'], say: ['', 'Say it in the interview'] } as const;

/** The number of a block is part of the saved draft's name, so it has to stay the position in the lesson. */
function LessonBlock({ lesson, index }: { lesson: Lesson; index: number }) {
  const block: Block = lesson.body[index];
  switch (block.type) {
    case 'p':
      return (
        <p>
          <Md>{block.text}</Md>
        </p>
      );
    case 'h':
      return (
        <h2>
          <Md>{block.text}</Md>
        </h2>
      );
    case 'list':
      return (
        <ul className="plain">
          {block.items.map((x) => (
            <li key={x}>
              <Md>{x}</Md>
            </li>
          ))}
        </ul>
      );
    case 'table':
      return <TextTable rows={block.rows} />;
    case 'trap':
    case 'db':
    case 'say': {
      const [name, title] = BOXES[block.type];
      return (
        <div className={`box ${name}`}>
          <b>{title}</b>
          <p>
            <Md>{block.text}</Md>
          </p>
        </div>
      );
    }
    case 'quiz':
      return (
        <>
          {lesson.body[index - 1]?.type !== 'quiz' && <h2>Quick check</h2>}
          <Quiz quiz={block} />
        </>
      );
    case 'try':
      return <YourTurn lesson={lesson} index={index} block={block} />;
    default:
      return <Example block={block} draftKey={`les-${lesson.id}-${index}`} />;
  }
}

function TextTable({ rows: [head, ...rows] }: { rows: string[][] }) {
  return (
    <div className="scroll grid tbl" tabIndex={0} role="region" aria-label="Table">
      <table>
        <thead>
          <tr>
            {head.map((x, i) => (
              <th key={i}>
                <Md>{x}</Md>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, y) => (
            <tr key={y}>
              {r.map((x, i) => (
                <td key={i}>
                  <Md>{x}</Md>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function YourTurn({ lesson, index, block }: { lesson: Lesson; index: number; block: TryBlock }) {
  const tables = tablesFor(block.db as DatasetId | 'lab');
  const { db, sql, hint, ordered } = block;
  return (
    <section className="try">
      <h2>Your turn</h2>
      <p className="ask">
        <Md>{block.task}</Md>
      </p>
      <details className="tabs">
        <summary>Tables and columns</summary>
        <Schema tables={tables} open />
      </details>
      <Workspace
        exercise={{ id: `${lesson.id}-${index}`, title: lesson.title, db, sql, hint, ordered, traps: [] }}
        tables={tables}
        draftKey={`ex-${lesson.id}-${index}`}
        mode="lesson"
      />
    </section>
  );
}
