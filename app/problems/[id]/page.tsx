import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Container, Crumbs } from '@/components/layout';
import { LevelBadge } from '@/components/marks';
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
    <Container className="py-6 lg:py-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-5">
          <div>
            <Crumbs back={{ href: paths.problems, text: 'Problems' }} here={TOPICS[topic]} />
            <h1 className="text-2xl">{question.title}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <LevelBadge level={level} />
              {role.map((r) => ROLES[r]).join(', ')}
            </p>
          </div>
          <p className="text-lg">
            <Md>{ask}</Md>
          </p>
          <Schema tables={tables} />
          <p className="prose-links text-sm text-muted-foreground">
            Stuck? Read <Link href={paths.lesson(topic)}>{getLesson(topic)!.title}</Link>. The data is{' '}
            <Link href={paths.dataset(question.db)}>{DATASETS[question.db].name}</Link>.
          </p>
        </div>
        <div className="min-w-0">
          <Workspace
            exercise={exercise}
            tables={tables}
            draftKey={id}
            mode="problem"
            followUp={so}
            order={QUESTION_ORDER}
          />
        </div>
      </div>
      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl">More on {inSentence(TOPICS[topic])}, on other sites</h2>
          <ProblemTable problems={similar} />
        </section>
      )}
    </Container>
  );
}
