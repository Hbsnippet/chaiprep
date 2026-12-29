import { notFound } from 'next/navigation';
import { Container } from '@/components/layout';
import { InLists } from '@/components/in-lists';
import { Rows } from '@/components/lists';
import type { Row } from '@/lib/rows';
import { Example, LessonEnd, LessonMenu, Quiz } from '@/components/lesson-parts';
import { Message } from '@/components/message';
import { Schema } from '@/components/schema';
import { SqlTypePicker } from '@/components/sql-type-picker';
import { Md } from '@/components/text';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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
    title: `${lesson.title}: ${lesson.track === 'ba' ? 'business analyst' : 'SQL'} lesson`,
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
    <Container className="grid gap-x-12 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <LessonMenu
        stages={STAGES.filter((s) => track.some((l) => l.stage === s.id))}
        lessons={track}
        current={lesson.id}
      />
      <article className="w-full max-w-3xl min-w-0 py-8 lg:py-10">
        <p className="text-sm font-medium text-muted-foreground">
          {stage.title}, lesson {inStage.findIndex((l) => l.id === lesson.id) + 1} of {inStage.length}
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl">{lesson.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {lesson.goal}. About {lesson.mins} minutes.
        </p>
        {/* only where the choice changes an example */}
        {lesson.body.some((b) => 'variants' in b && b.variants) && (
          <div className="mt-6 border-b pb-8">
            <SqlTypePicker />
          </div>
        )}
        <div className="mt-8 space-y-5 text-[1.0625rem] leading-7 [&_h2]:pt-6 [&_h2]:text-2xl">
          {lesson.body.map((_, i) => (
            <LessonBlock key={i} lesson={lesson} index={i} />
          ))}
          <section className="panel p-5 sm:p-6">
            <h2 className="mb-3 pt-0! text-xl!">Remember</h2>
            <Bullets items={lesson.recap} />
          </section>
          {practice.length > 0 && (
            <section>
              <h2 className="mb-4">Practise it</h2>
              <Rows rows={practice} className="overflow-hidden panel text-base" />
            </section>
          )}
          <InLists item={`lesson:${lesson.id}`} />
        </div>
        <LessonEnd id={lesson.id} previous={track[at - 1] ?? null} next={track[at + 1] ?? null} />
      </article>
    </Container>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
      {items.map((x) => (
        <li key={x}>
          <Md>{x}</Md>
        </li>
      ))}
    </ul>
  );
}

const BOXES = { trap: ['warn', 'Trap'], db: ['info', 'SQL types'], say: ['info', 'Say it in the interview'] } as const;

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
      return <Bullets items={block.items} />;
    case 'table':
      return <TextTable rows={block.rows} />;
    case 'trap':
    case 'db':
    case 'say': {
      const [kind, title] = BOXES[block.type];
      return (
        <Message kind={kind} title={title}>
          <p>
            <Md>{block.text}</Md>
          </p>
        </Message>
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
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader className="bg-muted">
          <TableRow>
            {head.map((x, i) => (
              <TableHead key={i} className="px-4">
                <Md>{x}</Md>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, y) => (
            <TableRow key={y}>
              {r.map((x, i) => (
                <TableCell key={i} className="px-4 py-3 align-top whitespace-normal">
                  <Md>{x}</Md>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function YourTurn({ lesson, index, block }: { lesson: Lesson; index: number; block: TryBlock }) {
  const tables = tablesFor(block.db as DatasetId | 'lab');
  const { db, sql, hint, ordered } = block;
  return (
    <section className="space-y-4 panel p-4 sm:p-6">
      <h2 className="pt-0!">Your turn</h2>
      <p>
        <Md>{block.task}</Md>
      </p>
      <details>
        <summary className="mb-2 text-base font-medium">Tables and columns</summary>
        <Schema tables={tables} />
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
