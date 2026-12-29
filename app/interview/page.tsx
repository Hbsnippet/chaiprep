import { Container, PageHeader } from '@/components/layout';
import { Rows } from '@/components/lists';
import { ListStart } from '@/components/practice-lists';
import { INTERVIEW } from '@/content/interview';
import type { Row } from '@/lib/rows';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import type { Role, SpokenQuestion } from '@/lib/types';

export const metadata = pageMeta({
  title: 'Data analyst and business analyst interview questions',
  description:
    'Spoken interview questions for data analysts and business analysts, with the points a strong answer covers, a sample answer and what weak answers do.',
  path: paths.interview,
});

const theory = (q: SpokenQuestion) => q.kind === 'SQL';
const only = (q: SpokenQuestion, role: Role) => !theory(q) && q.role.length === 1 && q.role[0] === role;
const ROLE_LISTS = [
  ['SQL theory', theory],
  ['Both roles', (q: SpokenQuestion) => !theory(q) && q.role.length === 2],
  ['Data analyst', (q: SpokenQuestion) => only(q, 'da')],
  ['Business analyst', (q: SpokenQuestion) => only(q, 'ba')],
] as const;

const ROWS = INTERVIEW.map((q): Row => ({ type: 'spoken', id: q.id, title: q.q }));

export default function InterviewPage() {
  return (
    <>
      <PageHeader
        title="Spoken interview questions"
        lead="Answer first, in your own words. Then tick what you covered and read a strong answer."
      >
        <ListStart rows={ROWS} start="Answer your first question" />
      </PageHeader>
      <Container className="space-y-10 py-10">
        {ROLE_LISTS.map(([name, belongs]) => (
          <section key={name}>
            <h2 className="mb-4 text-2xl">{name}</h2>
            <Rows
              rows={INTERVIEW.filter(belongs).map((q) => ({ type: 'spoken', id: q.id, title: q.q, kind: q.kind }))}
              className="overflow-hidden panel"
            />
          </section>
        ))}
      </Container>
    </>
  );
}
