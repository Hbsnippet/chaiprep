import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Container, Crumbs } from '@/components/layout';
import { LevelBadge } from '@/components/marks';
import { Message } from '@/components/message';
import { Schema } from '@/components/schema';
import { Md } from '@/components/text';
import { Button } from '@/components/ui/button';
import { Workspace } from '@/components/workspace';
import { FIXES } from '@/content/fixes';
import { QUESTIONS } from '@/content/questions';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import { tablesFor } from '@/lib/tables';

export const dynamicParams = false;
export const generateStaticParams = () => FIXES.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<'/fix/[id]'>) {
  const { id } = await params;
  const fix = FIXES.find((x) => x.id === id);
  if (!fix) return {};
  return pageMeta({
    title: `${fix.title} (fix the SQL query)`,
    description: `${fix.text} Find the bug in this SQL query and fix it.`,
    path: paths.fix(id),
  });
}

export default async function FixPage({ params }: PageProps<'/fix/[id]'>) {
  const { id } = await params;
  const at = FIXES.findIndex((x) => x.id === id);
  if (at < 0) notFound();
  const fix = FIXES[at];
  const next = FIXES[(at + 1) % FIXES.length];
  const { ask, db, level, ordered, sql } = QUESTIONS.find((q) => q.id === id)!;
  const tables = tablesFor(db);
  return (
    <Container className="py-6 lg:py-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-5">
          <div>
            <Crumbs back={{ href: paths.fixes, text: 'Fix the query' }} here={fix.title} />
            <h1 className="mb-3 text-2xl">{fix.title}</h1>
            <LevelBadge level={level} />
          </div>
          <Message kind="warn" title="What went wrong">
            <p>
              <Md>{fix.text}</Md>
            </p>
          </Message>
          <div>
            <h2 className="mb-1 text-base">What it should do</h2>
            <p>
              <Md>{ask}</Md>
            </p>
          </div>
          <Schema tables={tables} />
        </div>
        <div className="min-w-0 space-y-6">
          {/* no traps here: their text would give the bug away */}
          <Workspace
            exercise={{ id: 'fix-' + id, title: fix.title, db, sql, ordered, hint: fix.hint, why: fix.why, traps: [] }}
            tables={tables}
            draftKey={'fix-' + id}
            starter={fix.sql}
            mode="lesson"
          />
          <Button asChild variant="ghost" className="-ml-4">
            <Link href={paths.fix(next.id)}>
              Next: {next.title}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}
