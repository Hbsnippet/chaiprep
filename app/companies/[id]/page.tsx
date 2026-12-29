import { notFound } from 'next/navigation';
import { CompanyNote } from '@/components/company-note';
import { Container, PageHeader } from '@/components/layout';
import { ProblemTable } from '@/components/problem-table';
import { SITES } from '@/content/other-sites';
import { COMPANIES, PROBLEMS } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import { plural } from '@/lib/text';

export const dynamicParams = false;
export const generateStaticParams = () => COMPANIES.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<'/companies/[id]'>) {
  const { id } = await params;
  const company = COMPANIES.find((c) => c.id === id);
  if (!company) return {};
  return pageMeta({
    title: `${company.name} SQL interview questions`,
    description: `${plural(company.problems.length, 'SQL question')} linked to ${company.name}, and practice problems on the same skills that you can solve in your browser.`,
    path: paths.company(id),
  });
}

export default async function CompanyPage({ params }: PageProps<'/companies/[id]'>) {
  const { id } = await params;
  const company = COMPANIES.find((c) => c.id === id);
  if (!company) notFound();
  const sites = [...new Set(company.problems.map((p) => p.site))].flatMap((s) => (s === 'us' ? [] : SITES[s].name));
  const topics = new Set(company.problems.map((p) => p.topic));
  const ours = PROBLEMS.filter((p) => p.site === 'us' && topics.has(p.topic))
    .sort((a, b) => a.level - b.level)
    .slice(0, 8);
  return (
    <>
      <PageHeader
        title={`${company.name} SQL questions`}
        lead={`${plural(company.problems.length, 'question')} on ${sites.join(' and ')}${sites.includes('NowCoder') ? ', which is in Chinese' : ''}. Solve them there, then tick them off here.`}
        back={{ href: paths.companies, text: 'Companies' }}
      />
      <Container className="space-y-10 py-8">
        <ProblemTable problems={company.problems} />
        {ours.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl">Train the same skills here</h2>
            <ProblemTable problems={ours} />
          </section>
        )}
        <CompanyNote />
      </Container>
    </>
  );
}
