import Link from 'next/link';
import { Fragment } from 'react';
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
      <section className="band top">
        <p className="back">
          <Link href={paths.lessons}>All lessons</Link>
        </p>
        <h1>How the types of SQL differ</h1>
        <p className="lead">Most of SQL is the same everywhere. These are the parts that change.</p>
        <SqlTypePicker />
      </section>
      <section className="band sheet">
        <div className="diffs">
          {SQL_TYPES.map(([group, rows]) => (
            <Fragment key={group}>
              <h2>{group}</h2>
              <TypeTable rows={rows} />
            </Fragment>
          ))}
        </div>
        <p className="foot">
          SQLite, MySQL 8 and PostgreSQL 16 entries were run on those databases. SQL Server entries follow its
          documentation and were not run.
        </p>
      </section>
    </>
  );
}
