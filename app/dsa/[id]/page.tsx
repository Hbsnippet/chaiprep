import { notFound } from 'next/navigation';
import { DsaBrowser } from '@/components/dsa-browser';
import { DsaNote } from '@/components/dsa-note';
import { Container, PageHeader } from '@/components/layout';
import { DSA_COMPANIES, DSA_COUNTS, DSA_DATA, DSA_FIRST } from '@/lib/dsa';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import { plural } from '@/lib/text';

export const dynamicParams = false;
export const generateStaticParams = () => DSA_COMPANIES.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<'/dsa/[id]'>) {
  const { id } = await params;
  const company = DSA_COMPANIES.find((c) => c.id === id);
  if (!company) return {};
  return pageMeta({
    title: `${company.name} DSA interview questions`,
    description: `${plural(company.problems.length, 'LeetCode DSA question')} linked to ${company.name}, by topic and level, with free matches for many Premium ones. Tick off what you solved.`,
    path: paths.dsaCompany(id),
  });
}

export default async function DsaCompanyPage({ params }: PageProps<'/dsa/[id]'>) {
  const { id } = await params;
  const company = DSA_COMPANIES.find((c) => c.id === id);
  if (!company) notFound();
  return (
    <>
      <PageHeader
        title={`${company.name} DSA questions`}
        lead={`${plural(company.problems.length, 'question')} linked to ${company.name}, the most widely asked first.`}
        back={{ href: paths.dsa, text: 'DSA questions' }}
      />
      <Container className="py-8">
        <DsaBrowser
          first={company.problems.slice(0, DSA_FIRST)}
          total={company.problems.length}
          topics={DSA_DATA.topics}
          company={company.name}
        />
        <DsaNote counts={DSA_COUNTS} />
      </Container>
    </>
  );
}
