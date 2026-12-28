import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Spoken } from '@/components/spoken';
import { INTERVIEW } from '@/content/interview';
import { ROLES } from '@/content/topics';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => INTERVIEW.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<'/interview/[id]'>) {
  const { id } = await params;
  const q = INTERVIEW.find((x) => x.id === id);
  if (!q) return {};
  return pageMeta({
    title: q.q,
    description: `How to answer this analyst interview question. ${q.points.join('. ')}.`,
    path: paths.spoken(id),
  });
}

export default async function SpokenPage({ params }: PageProps<'/interview/[id]'>) {
  const { id } = await params;
  const at = INTERVIEW.findIndex((x) => x.id === id);
  if (at < 0) notFound();
  const q = INTERVIEW[at];
  const next = INTERVIEW[(at + 1) % INTERVIEW.length];
  return (
    <section className="band read">
      <p className="back">
        <Link href={paths.interview}>All spoken questions</Link>
      </p>
      <h1 className="sm">{q.q}</h1>
      <p className="foot">
        {q.kind}, {q.role.map((r) => ROLES[r].toLowerCase()).join(' and ')}
      </p>
      <Spoken question={q} />
      <p className="acts">
        <Link className="btn line" href={paths.spoken(next.id)}>
          Next question
        </Link>
      </p>
    </section>
  );
}
