'use client';

import { useMedia } from '@/lib/browser';
import type { TableInfo } from '@/lib/types';

/** Tables and their columns. Open on wide screens unless told otherwise. */
export function Schema({ tables, open }: { tables: TableInfo[]; open?: boolean }) {
  const wide = useMedia('(min-width: 861px)');
  return (
    <div className="schema">
      {tables.map((t) => (
        <details key={t.name} open={open ?? wide}>
          <summary>{t.name}</summary>
          <ul>
            {t.cols.map(([name, meaning]) => (
              <li key={name}>
                <code>{name}</code>
                {meaning && <span> {meaning}</span>}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
