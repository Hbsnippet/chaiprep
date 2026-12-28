import { Container, PageHeader } from '@/components/layout';
import { Rows } from '@/components/lists';
import { INTERVIEW } from '@/content/interview';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import type { SpokenQuestion } from '@/lib/types';

export const metadata = pageMeta({
  title: 'Data analyst and business analyst interview questions',
  description:
    'Spoken interview questions for data analysts and business analysts, with the points a strong answer covers, a sample answer and what weak answers do.',
  path: paths.interview,
});

const ROLE_LISTS = [
  ['Both roles', (q: SpokenQuestion) => q.role.length === 2],
  ['Data analyst', (q: SpokenQuestion) => q.role.length === 1 && q.role[0] === 'da'],
  ['Business analyst', (q: SpokenQuestion) => q.role.length === 1 && q.role[0] === 'ba'],
] as const;

export default function InterviewPage() {
  return (
    <>
      <PageHeader
        title="Spoken interview questions"
        lead="Answer first, in your own words. Then tick what you covered and read a strong answer."
      />
      <Container className="space-y-10 py-10">
        {ROLE_LISTS.map(([name, belongs]) => (
          <section key={name}>
            <h2 className="mb-4 text-2xl">{name}</h2>
            <Rows
              rows={INTERVIEW.filter(belongs).map((q) => ({ type: 'spoken', id: q.id, title: q.q, kind: q.kind }))}
              className="overflow-hidden rounded-xl border bg-card"
            />
          </section>
        ))}
      </Container>
    </>
  );
}
