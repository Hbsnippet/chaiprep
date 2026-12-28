import { Rows } from '@/components/lists';
import { INTERVIEW } from '@/content/interview';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Data analyst and business analyst interview questions',
  description:
    'Spoken interview questions for data analysts and business analysts, with the points a strong answer covers, a sample answer and what weak answers do.',
  path: paths.interview,
});

export default function InterviewPage() {
  const kinds = [...new Set(INTERVIEW.map((q) => q.kind))];
  return (
    <>
      <section className="band top">
        <h1>Spoken questions</h1>
        <p className="lead">Answer first, in your own words. Then tick what you covered and read a strong answer.</p>
      </section>
      <section className="band">
        <div className="masonry">
          {kinds.map((kind) => (
            <div key={kind}>
              <h2>{kind}</h2>
              <ul className="list">
                <Rows
                  rows={INTERVIEW.filter((q) => q.kind === kind).map((q) => ({
                    type: 'spoken',
                    id: q.id,
                    title: q.q,
                  }))}
                />
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
