import Link from 'next/link';
import { Container, PageHeader } from '@/components/layout';
import { CompanyNote } from '@/components/company-note';
import { TOPICS } from '@/content/topics';
import { COMPANIES } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import { plural } from '@/lib/text';

export const metadata = pageMeta({
  title: 'SQL interview questions by company',
  description: `SQL interview questions linked to ${COMPANIES.length} companies, such as ${COMPANIES.slice(0, 3)
    .map((c) => c.name)
    .join(', ')}, with practice on the same skills.`,
  path: paths.companies,
});

export default function CompaniesPage() {
  return (
    <>
      <PageHeader
        title="Questions by company"
        lead="Pick a company to see its questions, and ours that train the same skills."
        back={{ href: paths.problems, text: 'Problems' }}
      />
      <Container className="py-8">
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {COMPANIES.map((c) => (
            <li key={c.id}>
              <Link href={paths.company(c.id)} className="flex min-h-13 items-center gap-4 px-4 py-2.5 hover:bg-muted">
                <span className="min-w-0 flex-1 sm:flex-none sm:basis-48">
                  <span className="font-medium">{c.name}</span>
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground max-sm:hidden">
                  {[...new Set(c.problems.map((p) => TOPICS[p.topic]))].join(', ')}
                </span>
                <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                  {plural(c.problems.length, 'question')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <CompanyNote />
      </Container>
    </>
  );
}
