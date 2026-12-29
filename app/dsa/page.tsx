import Link from 'next/link';
import { DsaBrowser } from '@/components/dsa-browser';
import { NextQuestion } from '@/components/next-question';
import { DsaNote } from '@/components/dsa-note';
import { Container, PageHeader } from '@/components/layout';
import { ListSwitch } from '@/components/list-switch';
import { DSA_START } from '@/content/dsa-start';
import { DSA, DSA_COMPANIES, DSA_COUNTS, DSA_DATA, DSA_FIRST } from '@/lib/dsa';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

const count = DSA_COUNTS.all.toLocaleString('en');

export const metadata = pageMeta({
  title: 'LeetCode DSA questions by company and topic',
  description: `${count} LeetCode questions in one list, with ${DSA_COUNTS.companies} companies. Filter by company, topic, level, free or Premium, and tick off what you solved.`,
  path: paths.dsa,
});

export default function DsaPage() {
  const start = DSA_START.map((slug) => DSA.find((p) => p.id === `lc:${slug}`)!);
  return (
    <>
      <PageHeader title="DSA interview problems" above={<ListSwitch here="DSA" />}>
        <NextQuestion questions={start} />
      </PageHeader>
      <Container className="py-8">
        <h2 className="mb-4 text-xl">Or pick a question or a company</h2>
        <DsaBrowser first={DSA.slice(0, DSA_FIRST)} total={DSA.length} topics={DSA_DATA.topics} />
        <DsaNote counts={DSA_COUNTS} />
        <section className="mt-10">
          <h2 className="mb-4 text-xl">DSA questions by company</h2>
          <ul className="flex flex-wrap gap-2">
            {DSA_COMPANIES.slice(0, 40).map((c) => (
              <li key={c.id}>
                <Link
                  href={paths.dsaCompany(c.id)}
                  className="flex min-h-10 items-center gap-2 rounded-md bg-secondary px-3 text-sm font-medium hover:bg-accent"
                >
                  {c.name}
                  <span className="font-normal text-muted-foreground tabular-nums">{c.problems.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
