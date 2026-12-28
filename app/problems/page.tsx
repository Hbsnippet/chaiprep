import { Building2, Wrench } from 'lucide-react';
import Link from 'next/link';
import { Container, PageHeader } from '@/components/layout';
import { ProblemBrowser } from '@/components/problem-browser';
import { ProblemTotals } from '@/components/problem-table';
import { Button } from '@/components/ui/button';
import { SITES } from '@/content/other-sites';
import { PROBLEMS } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'SQL interview problems',
  description: `${PROBLEMS.length} SQL interview problems in one list: ours on real data, and picks from LeetCode, DataLemur and HackerRank. Filter by topic and level, and track what you solved.`,
  path: paths.problems,
});

export default function ProblemsPage() {
  const counted = PROBLEMS.map(({ id, site, level }) => ({ id, site, level }));
  return (
    <>
      <PageHeader
        title="Problems"
        lead="Solve ours here. The rest open on their own site, then you tick them off. Tap a star to save one for later."
      >
        <ProblemTotals problems={counted} />
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href={paths.companies}>
              <Building2 />
              Questions by company
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={paths.fixes}>
              <Wrench />
              Fix the query
            </Link>
          </Button>
        </div>
      </PageHeader>
      <Container className="py-8">
        <ProblemBrowser problems={PROBLEMS} />
        <section className="mt-12 grid gap-8 border-t pt-8 sm:grid-cols-3">
          {Object.values(SITES).map((site) => (
            <div key={site.name} className="prose-links">
              <h2 className="text-lg">{site.name}</h2>
              <p className="mt-1 mb-2 text-muted-foreground">{site.about}</p>
              <a href={site.home} target="_blank" rel="noopener">
                Open {site.name}
              </a>
            </div>
          ))}
        </section>
        <p className="mt-8 text-sm text-muted-foreground">
          Sqlprep is not connected to these sites and cannot see your account there. Topics are our own labels.
        </p>
      </Container>
    </>
  );
}
