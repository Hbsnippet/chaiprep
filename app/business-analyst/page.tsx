import { PathStart } from '@/components/course';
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
      <section className="band top">
        <h1>Business analyst path</h1>
        <p className="lead">Requirements and stakeholders first, then the SQL most courses for this role leave out.</p>
      </section>
      <section className="band">
        <PathStart lessons={lessons} />
        <div className="two">
          <div>
            <h2>Lessons</h2>
            <ul className="list">
              <Rows rows={lessons.map(lessonRow)} />
            </ul>
          </div>
          <div>
            <h2>Spoken questions for this role</h2>
            <ul className="list">
              <Rows rows={spoken.map((q) => ({ type: 'spoken', id: q.id, title: q.q, kind: q.kind }))} />
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
