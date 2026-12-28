import { LessonsDone, StartButton } from '@/components/course';
import { Container, PageHeader } from '@/components/layout';
import { Rows } from '@/components/lists';
import { lessonRow } from '@/lib/rows';
import { INTERVIEW } from '@/content/interview';
import { getBaPath } from '@/lib/course';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Business analyst path',
  description:
    'Interview preparation for business analysts: requirements, user stories, stakeholders and metrics, then the SQL that most courses for this role leave out.',
  path: paths.baPath,
});

export default function BusinessAnalystPage() {
  const lessons = getBaPath();
  const spoken = INTERVIEW.filter((q) => q.role.includes('ba'));
  return (
    <>
      <PageHeader
        title="Business analyst path"
        lead="Requirements and stakeholders first, then the SQL most courses for this role leave out."
      >
        <LessonsDone lessons={lessons} className="mb-6" />
        <StartButton lessons={lessons} />
      </PageHeader>
      <Container className="grid items-start gap-10 py-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 text-2xl">Lessons</h2>
          <Rows ordered rows={lessons.map(lessonRow)} className="overflow-hidden rounded-xl border bg-card" />
        </section>
        <section>
          <h2 className="mb-4 text-2xl">Spoken questions for this role</h2>
          <Rows
            rows={spoken.map((q) => ({ type: 'spoken', id: q.id, title: q.q }))}
            className="overflow-hidden rounded-xl border bg-card"
          />
        </section>
      </Container>
    </>
  );
}
