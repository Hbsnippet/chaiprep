import { Building2, Wrench } from 'lucide-react';
import Link from 'next/link';
import { Container, PageHeader } from '@/components/layout';
import { ListCards, SolveButton } from '@/components/practice-lists';
import { DailyCard } from '@/components/daily';
import { RandomButton } from '@/components/problem-tools';
import { TopicChips } from '@/components/topic-chips';
import { ProblemBrowser } from '@/components/problem-browser';
import { ProblemTotals } from '@/components/problem-table';
import { Button } from '@/components/ui/button';
import { SITES } from '@/content/other-sites';
import { LIST_CARDS } from '@/lib/practice-lists';
import { PROBLEM_INFO, PROBLEMS, QUESTION_ORDER } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'SQL interview questions to practise online',
  description: `${PROBLEMS.length} SQL interview problems in one list: ours on real data, and all of LeetCode’s, with a similar one elsewhere for many Premium ones. Filter by company, topic and level.`,
  path: paths.problems,
});

export default function ProblemsPage() {
  const counted = PROBLEMS.map(({ id, site, level }) => ({ id, site, level }));
  return (
    <>
      <PageHeader
        title="SQL interview problems"
        lead="Solve ours here. The rest open on their own site, then you tick them off. LeetCode Premium ones open a similar question on NowCoder, which is in Chinese. Tap a star to save one for later."
      >
        <ProblemTotals problems={counted} />
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <SolveButton order={QUESTION_ORDER} />
          <RandomButton order={QUESTION_ORDER} />
          <Button asChild size="lg" variant="ghost">
            <Link href={paths.companies}>
              <Building2 />
              Questions by company
            </Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href={paths.fixes}>
              <Wrench />
              Fix the query
            </Link>
          </Button>
        </div>
      </PageHeader>
      <Container className="py-8">
        <DailyCard quiet questions={PROBLEM_INFO} className="mb-10" />
        <section className="mb-10">
          <h2 className="mb-4 text-xl">Practice lists</h2>
          <ListCards lists={LIST_CARDS} />
        </section>
        <section className="mb-10">
          <h2 className="mb-4 text-xl">Topics</h2>
          <TopicChips />
        </section>
        <h2 className="mb-4 text-xl">All problems</h2>
        <ProblemBrowser problems={PROBLEMS} />
        <section className="mt-12 grid gap-8 border-t pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(SITES).map((site) => (
            <div key={site.name} className="prose-links">
              <h3 className="text-lg">{site.name}</h3>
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
