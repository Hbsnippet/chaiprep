import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Container, Crumbs } from '@/components/layout';
import { LevelBadge } from '@/components/marks';
import { SqlBlock } from '@/components/editor';
import { InLists } from '@/components/in-lists';
import { Rows } from '@/components/lists';
import { ProblemBar, ProblemTabs } from '@/components/problem-tools';
import { ProblemTable } from '@/components/problem-table';
import { Schema } from '@/components/schema';
import { Md } from '@/components/text';
import { Workspace } from '@/components/workspace';
import { DATASETS } from '@/content/datasets';
import { FIXES } from '@/content/fixes';
import { QUESTIONS } from '@/content/questions';
import { LEVELS, ROLES, TOPICS } from '@/content/topics';
import { getLesson, getLessons } from '@/lib/course';
import { PROBLEMS, QUESTION_ORDER } from '@/lib/problems';
import { toRow } from '@/lib/practice-lists';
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
    title: `${q.title}: SQL interview question`,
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
  // the lesson, the broken version of this query if there is one, and our problems from the same lessons
  const near = getLessons().filter((l) => l.id === topic || l.questions.includes(id));
  const ids = new Set([
    ...QUESTIONS.filter((q) => q.topic === topic).map((q) => q.id),
    ...near.flatMap((l) => l.questions),
  ]);
  const sameSkill = [
    ...near.slice(0, 2).map((l) => toRow('lesson:' + l.id)),
    ...FIXES.filter((f) => f.id === id).map((f) => toRow('fix:' + f.id)),
    ...[...ids].filter((x) => x !== id).slice(0, 4).map((x) => toRow('problem:' + x)), // prettier-ignore
  ];
  const similar = PROBLEMS.filter((p) => p.site !== 'us' && p.site !== 'nc' && !p.premium && p.topic === topic)
    .sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level))
    .slice(0, 4);
  return (
    <Container className="py-4 lg:py-6">
      <ProblemBar id={id} order={QUESTION_ORDER} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ProblemTabs
          key={id}
          id={id}
          title={question.title}
          description={
            <>
              <div>
                <Crumbs back={{ href: paths.topic(topic), text: TOPICS[topic] }} here={question.title} />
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
              <InLists item={`problem:${id}`} />
            </>
          }
          solution={
            <>
              <div>
                <h2 className="mb-3 text-lg">One right answer</h2>
                <SqlBlock className="rounded-lg border bg-code px-4 py-3">{question.sql}</SqlBlock>
                <p className="mt-3">
                  <Md>{question.why}</Md>
                </p>
              </div>
              {question.traps.length > 0 && (
                <div>
                  <h2 className="mb-3 text-lg">Common mistakes</h2>
                  <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
                    {question.traps.map((trap) => (
                      <li key={trap.sql}>
                        <Md>{trap.why}</Md>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          }
        />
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
      {sameSkill.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl">Practise the same skill</h2>
          <Rows rows={sameSkill} className="overflow-hidden panel" />
        </section>
      )}
      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl">More on {inSentence(TOPICS[topic])}, on other sites</h2>
          <ProblemTable problems={similar} />
        </section>
      )}
    </Container>
  );
}
