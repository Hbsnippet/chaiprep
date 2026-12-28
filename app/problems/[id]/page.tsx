import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProblemTable } from '@/components/problem-table';
import { Schema } from '@/components/schema';
import { Md } from '@/components/text';
import { Workspace } from '@/components/workspace';
import { DATASETS } from '@/content/datasets';
import { QUESTIONS } from '@/content/questions';
import { LEVELS, ROLES, TOPICS } from '@/content/topics';
import { getLesson } from '@/lib/course';
import { PROBLEMS, QUESTION_ORDER } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import { tablesFor } from '@/lib/tables';

export const dynamicParams = false;
export const generateStaticParams = () => QUESTIONS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<'/problems/[id]'>) {
  const { id } = await params;
  const q = QUESTIONS.find((x) => x.id === id);
  if (!q) return {};
  return pageMeta({
    title: `${q.title} (SQL problem)`,
    description: `${LEVELS[q.level]} SQL interview problem. ${q.ask}`,
    path: paths.problem(id),
  });
}

/** Topic names inside a sentence: lower case, but NULLs and CTEs stay as they are. */
const inSentence = (topic: string) => topic.toLowerCase().replace('nulls', 'NULLs').replace('ctes', 'CTEs');

export default async function ProblemPage({ params }: PageProps<'/problems/[id]'>) {
  const { id } = await params;
  const question = QUESTIONS.find((x) => x.id === id);
  if (!question) notFound();
  const { so, role, ask, topic, level, ...exercise } = question;
  const tables = tablesFor(question.db);
  const similar = PROBLEMS.filter((p) => p.site !== 'us' && p.topic === topic)
    .sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level))
    .slice(0, 4);
  return (
    <>
      <section className="band stageband">
        <p className="back">
          <Link href={paths.problems}>All problems</Link>
        </p>
        <div className="win">
          <div className="side">
            <h1 className="sm">{question.title}</h1>
            <p className="foot">
              <span className={`lv${level}`}>{LEVELS[level]}</span>,{' '}
              {role.map((r) => ROLES[r].toLowerCase()).join(' and ')}
            </p>
            <p className="ask">
              <Md>{ask}</Md>
            </p>
            <p className="foot">
              Lesson: <Link href={paths.lesson(topic)}>{getLesson(topic)!.title}</Link>
              <br />
              Data: <Link href={paths.dataset(question.db)}>{DATASETS[question.db].name}</Link>
            </p>
            <Schema tables={tables} />
          </div>
          <Workspace
            exercise={exercise}
            tables={tables}
            draftKey={id}
            mode="problem"
            followUp={so}
            order={QUESTION_ORDER}
          />
        </div>
      </section>
      {similar.length > 0 && (
        <section className="band sheet">
          <h2>More on {inSentence(TOPICS[topic])}, on other sites</h2>
          <ProblemTable problems={similar} />
        </section>
      )}
    </>
  );
}
