'use client';

import { SQL_TYPE_IDS, SQL_TYPE_NAMES } from '@/content/topics';
import { sqlType } from '@/lib/browser';

const looksLikeCode = (s: string) => /[()=*|'"`[]|[A-Z]{3}|^\d/.test(s) && !/^(no,|yes,|drops)/.test(s);

/** The same job in each type of SQL. Rows are [task, SQLite, MySQL, PostgreSQL, SQL Server]. */
export function TypeTable({ rows }: { rows: string[][] }) {
  const type = sqlType.use();
  const mine = (id: string) => (id === type ? 'me' : undefined);
  return (
    <div className="table scroll">
      <table className="diff">
        <thead>
          <tr>
            <th>Task</th>
            {SQL_TYPE_IDS.map((id) => (
              <th key={id} className={mine(id)}>
                {SQL_TYPE_NAMES[id]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([task, ...ways]) => (
            <tr key={task}>
              <th scope="row">{task}</th>
              {SQL_TYPE_IDS.map((id, i) => (
                <td key={id} data-t={SQL_TYPE_NAMES[id]} className={mine(id)}>
                  {looksLikeCode(ways[i]) ? <code>{ways[i]}</code> : ways[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
