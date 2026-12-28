import { Container, PageHeader } from '@/components/layout';
import { SqlTypePicker } from '@/components/sql-type-picker';
import { TypeTable } from '@/components/type-table';
import { SQL_TYPES } from '@/content/sql-types';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'SQLite, MySQL, PostgreSQL and SQL Server compared',
  description:
    'How the types of SQL differ: dates, text, limits, upserts and more, with the same job written for SQLite, MySQL, PostgreSQL and SQL Server.',
  path: paths.sqlTypes,
});

export default function SqlTypesPage() {
  return (
    <>
      <PageHeader
        title="How the types of SQL differ"
        lead="Most of SQL is the same everywhere. These are the parts that change."
        back={{ href: paths.lessons, text: 'Lessons' }}
      >
        <SqlTypePicker />
      </PageHeader>
      <Container className="space-y-10 py-10">
        {SQL_TYPES.map(([group, rows]) => (
          <section key={group}>
            <h2 className="mb-4 text-xl">{group}</h2>
            <TypeTable rows={rows} />
          </section>
        ))}
        <p className="text-sm text-muted-foreground">
          SQLite, MySQL 8 and PostgreSQL 16 entries were run on those databases. SQL Server entries follow its
          documentation and were not run.
        </p>
      </Container>
    </>
  );
}
