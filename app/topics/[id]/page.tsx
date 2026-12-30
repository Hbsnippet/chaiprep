import { notFound } from 'next/navigation';
import { Container, PageHeader } from '@/components/layout';
import { Rows } from '@/components/lists';
import { SolveButton } from '@/components/practice-lists';
import { ProblemTable } from '@/components/problem-table';
import { Md } from '@/components/text';
import { TopicChips } from '@/components/topic-chips';
import { FIXES } from '@/content/fixes';
import { QUESTIONS } from '@/content/questions';
import { TOPIC_NAMES, TOPICS } from '@/content/topics';
import { getLesson } from '@/lib/course';
import { toRow } from '@/lib/practice-lists';
import { PROBLEMS, QUESTION_ORDER } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import { plural } from '@/lib/text';
import type { TopicId } from '@/lib/types';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(TOPICS).map((id) => ({ id }));

const about = (id: TopicId) => {
  const problems = PROBLEMS.filter((p) => p.topic === id).sort((a, b) => a.level - b.level);
  return { problems, ours: problems.filter((p) => p.site === 'us'), others: problems.filter((p) => p.site !== 'us') };
};

export async function generateMetadata({ params }: PageProps<'/topics/[id]'>) {
  const { id } = (await params) as { id: TopicId };
  if (!TOPICS[id]) return {};
  const { problems } = about(id);
  return pageMeta({
    title: `${TOPIC_NAMES[id]} interview questions`,
    description: `${plural(problems.length, TOPIC_NAMES[id] + ' interview question')} from easy to hard, with a short lesson and the mistakes to avoid. Solve them in your browser, free.`,
    path: paths.topic(id),
  });
}

export default async function TopicPage({ params }: PageProps<'/topics/[id]'>) {
  const { id } = (await params) as { id: TopicId };
  if (!TOPICS[id]) notFound();
  const { ours, others } = about(id);
  const lesson = getLesson(id)!;
  const fixes = FIXES.filter((f) => QUESTIONS.find((q) => q.id === f.id)!.topic === id);
  return (
    <>
      <PageHeader
        title={`${TOPIC_NAMES[id]} questions`}
        lead={`${lesson.goal}. ${plural(ours.length, 'problem')} to solve here${others.length ? `, and ${others.length} picked from other sites` : ''}.`}
        back={{ href: paths.problems, text: 'SQL questions' }}
      >
        <SolveButton order={QUESTION_ORDER.filter((q) => ours.some((p) => p.id === q.id))} />
      </PageHeader>
      <Container className="space-y-12 py-8">
        <ProblemTable problems={ours} />
        <section className="grid gap-x-12 gap-y-6 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 text-xl">Learn it first</h2>
            <Rows
              rows={[toRow('lesson:' + id), ...fixes.map((f) => toRow('fix:' + f.id))]}
              className="overflow-hidden panel"
            />
          </div>
          <div>
            <h2 className="mb-4 text-xl">What to remember</h2>
            <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
              {lesson.recap.map((x) => (
                <li key={x}>
                  <Md>{x}</Md>
                </li>
              ))}
            </ul>
          </div>
        </section>
        {others.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl">More practice on other sites</h2>
            <ProblemTable problems={others} />
          </section>
        )}
        <section>
          <h2 className="mb-4 text-xl">Other topics</h2>
          <TopicChips not={id} />
        </section>
      </Container>
    </>
  );
}
