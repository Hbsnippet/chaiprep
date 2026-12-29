import { CompanyNote } from '@/components/company-note';
import { Container, PageHeader } from '@/components/layout';
import { ListSwitch } from '@/components/list-switch';
import { NextUp } from '@/components/next-up';
import { ProblemBrowser } from '@/components/problem-browser';
import { COMPANIES, PROBLEM_INFO, PROBLEMS } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'SQL interview questions to practise online',
  description: `${PROBLEMS.length} SQL interview problems in one list, with the questions of ${COMPANIES.length} companies. Filter by company, free or Premium, topic and level.`,
  path: paths.problems,
});

export default function ProblemsPage() {
  const inOrder = [...PROBLEM_INFO].sort((a, b) => a.level - b.level);
  return (
    <>
      <PageHeader title="SQL interview problems" above={<ListSwitch here="SQL" />}>
        <NextUp questions={inOrder} />
      </PageHeader>
      <Container className="py-8">
        <h2 className="mb-4 text-xl">Or pick your company</h2>
        <ProblemBrowser problems={PROBLEMS} />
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
