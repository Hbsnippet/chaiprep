'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { SQL_TYPE_IDS, SQL_TYPE_NAMES } from '@/content/topics';
import { sqlType } from '@/lib/browser';
import { cn } from '@/lib/utils';

const looksLikeCode = (s: string) => /[()=*|'"`[]|[A-Z]{3}|^\d/.test(s) && !/^(no,|yes,|drops)/.test(s);

/** The same job in each type of SQL. Rows are [task, SQLite, MySQL, PostgreSQL, SQL Server]. */
export function TypeTable({ rows }: { rows: string[][] }) {
  const type = sqlType.use();
  return (
    <>
      {/* wide screens: all four side by side */}
      <div className="hidden overflow-hidden rounded-xl border bg-card md:block">
        <Table className="table-fixed">
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="w-1/5 px-4">Task</TableHead>
              {SQL_TYPE_IDS.map((id) => (
                <TableHead key={id} className={cn('px-4', id === type && 'bg-accent text-accent-foreground')}>
                  {SQL_TYPE_NAMES[id]}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([task, ...ways]) => (
              <TableRow key={task} className="align-top">
                <th scope="row" className="px-4 py-3 text-left font-medium">
                  {task}
                </th>
                {SQL_TYPE_IDS.map((id, i) => (
                  <TableCell key={id} className={cn('px-4 py-3 whitespace-normal', id === type && 'bg-accent/50')}>
                    <Way text={ways[i]} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {/* phones: a card for each task, with the chosen type first */}
      <ul className="space-y-3 md:hidden">
        {rows.map(([task, ...ways]) => (
          <li key={task} className="rounded-xl border bg-card p-4">
            <h3 className="mb-3 text-base">{task}</h3>
            <dl className="flex flex-col gap-2 text-sm">
              {SQL_TYPE_IDS.map((id, i) => (
                <div
                  key={id}
                  className={cn(
                    'grid grid-cols-[6.5rem_1fr] gap-2',
                    id === type && '-order-1 -mx-2 rounded-md bg-accent p-2',
                  )}
                >
                  <dt className="text-muted-foreground">{SQL_TYPE_NAMES[id]}</dt>
                  <dd>
                    <Way text={ways[i]} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

function Way({ text }: { text: string }) {
  if (!looksLikeCode(text)) return text;
  return <span className="font-mono text-[0.92em] break-words">{text}</span>;
}
