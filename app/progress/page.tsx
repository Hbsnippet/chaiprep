import { Account } from '@/components/account';
import { Activity, Badges } from '@/components/activity';
import { Container, PageHeader } from '@/components/layout';
import { Mistakes, NextStep, ProgressFigures, TopicBars } from '@/components/progress-view';
import { INTERVIEW } from '@/content/interview';
import { QUESTIONS } from '@/content/questions';
import { TOPICS } from '@/content/topics';
import { getLessons } from '@/lib/course';
import { DSA_COUNTS } from '@/lib/dsa';
import { LIST_CARDS } from '@/lib/practice-lists';
import { PROBLEMS } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import type { TopicId } from '@/lib/types';

export const metadata = {
  ...pageMeta({ title: 'Your progress', description: 'What you have solved and read so far.', path: paths.progress }),
  robots: { index: false }, // different for each person
};

export default function ProgressPage() {
  const topics = (Object.entries(TOPICS) as [TopicId, string][]).map(([id, name]) => ({
    id,
    name,
    questions: QUESTIONS.filter((q) => q.topic === id).map((q) => q.id),
  }));
  return (
    <>
      <PageHeader title="Your progress">
        <NextStep topics={topics} />
      </PageHeader>
      <Container className="space-y-12 py-10">
        <ProgressFigures
          lessons={getLessons().map(({ id }) => ({ id }))}
          outside={PROBLEMS.filter((p) => p.site !== 'us').map(({ id, site }) => ({ id, site }))}
          dsaCount={DSA_COUNTS.all}
          questionCount={QUESTIONS.length}
          spokenCount={INTERVIEW.length}
        />
        <Activity />
        <Badges
          hard={QUESTIONS.filter((q) => q.level === 3).map((q) => q.id)}
          lists={LIST_CARDS}
          stage={getLessons()
            .filter((l) => l.stage === 'start')
            .map((l) => l.id)}
        />
        <Mistakes problems={QUESTIONS.map(({ id, title, traps }) => ({ id, title, traps: traps.map((t) => t.why) }))} />
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <section>
            <h2 className="mb-4 text-xl">SQL problems by topic</h2>
            <TopicBars topics={topics} />
          </section>
          <Account />
        </div>
      </Container>
    </>
  );
}
