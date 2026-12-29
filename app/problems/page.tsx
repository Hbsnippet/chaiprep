import Link from 'next/link';
import { CompanyNote } from '@/components/company-note';
import { Container, PageHeader } from '@/components/layout';
import { ListSwitch } from '@/components/list-switch';
import { NextQuestion } from '@/components/next-question';
import { ProblemBrowser } from '@/components/problem-browser';
import { COMPANIES, LEETCODE_FIRST, PROBLEMS } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'LeetCode SQL questions by company and topic',
  description: `${PROBLEMS.length} SQL interview questions in one list, every LeetCode one included, with the questions of ${COMPANIES.length} companies. Filter by company, free or Premium, topic and level.`,
  path: paths.problems,
});

export default function ProblemsPage() {
  // the free ones linked to most companies, from easy to hard
  const start = LEETCODE_FIRST.filter((p) => p.site === 'lc' && !p.premium)
    .slice(0, 40)
    .sort((a, b) => a.level - b.level);
  return (
    <>
      <PageHeader title="SQL interview problems" above={<ListSwitch here="SQL" />}>
        <NextQuestion questions={start} />
      </PageHeader>
      <Container className="py-8">
        <h2 className="mb-4 text-xl">Or pick your company</h2>
        <p className="-mt-2 mb-4 max-w-2xl text-sm text-muted-foreground">
          LeetCode questions come first. Our own run right here, with nothing to open: find them in the{' '}
          <Link href={paths.lists} className="link">
            practice lists
          </Link>
          .
        </p>
        <ProblemBrowser problems={LEETCODE_FIRST} />
        <CompanyNote />
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Problems from other sites open there, and you tick them off here. LeetCode Premium ones open a similar
          question on LintCode or NowCoder where we found one. LintCode has its questions in English, NowCoder only in
          Chinese.
        </p>
      </Container>
    </>
  );
}
