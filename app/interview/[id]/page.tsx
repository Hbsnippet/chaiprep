import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { InLists } from '@/components/in-lists';
import { Container, Crumbs } from '@/components/layout';
import { Spoken } from '@/components/spoken';
import { Button } from '@/components/ui/button';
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
    <Container className="py-8 *:max-w-3xl">
      <Crumbs back={{ href: paths.interview, text: 'Interview questions' }} here={q.kind} />
      <h1 className="text-3xl">{q.q}</h1>
      <p className="mt-3 mb-8 text-muted-foreground">{q.role.map((r) => ROLES[r]).join(', ')}</p>
      <Spoken question={q} />
      <div className="mt-6">
        <InLists item={`spoken:${id}`} />
      </div>
      <div className="mt-10 border-t pt-6">
        <Button asChild variant="outline" size="lg">
          <Link href={paths.spoken(next.id)}>
            Next question
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </Container>
  );
}
