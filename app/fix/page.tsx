import { Container, PageHeader } from '@/components/layout';
import { Rows } from '@/components/lists';
import { ListStart } from '@/components/practice-lists';
import { FIXES } from '@/content/fixes';
import { QUESTIONS } from '@/content/questions';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Fix the query: SQL debugging practice',
  description: `${FIXES.length} SQL queries that run without an error and still give a wrong answer. Find the bug and fix it in your browser.`,
  path: paths.fixes,
});

export default function FixesPage() {
  const rows = FIXES.map(({ id, title }) => ({
    type: 'fix' as const,
    id,
    title,
    level: QUESTIONS.find((q) => q.id === id)!.level,
  })).sort((a, b) => a.level - b.level);
  return (
    <>
      <PageHeader
        title="Fix the query"
        lead="Each query runs without an error and still gives a wrong answer. Find the bug before it reaches a report."
        back={{ href: paths.problems, text: 'Problems' }}
      >
        <ListStart rows={rows} start="Fix your first query" />
      </PageHeader>
      <Container className="py-8">
        <Rows rows={rows} className="max-w-3xl overflow-hidden panel" />
      </Container>
    </>
  );
}
