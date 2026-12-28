import { ChevronRight, Table2 } from 'lucide-react';
import type { TableInfo } from '@/lib/types';

/** Tables and their columns. */
export function Schema({ tables, open = true }: { tables: TableInfo[]; open?: boolean }) {
  return (
    <div className="divide-y overflow-hidden rounded-lg border bg-card">
      {tables.map((t) => (
        <details key={t.name} open={open} className="group">
          <summary className="flex min-h-11 list-none items-center gap-2 px-3 font-mono text-sm font-medium hover:bg-muted">
            <Table2 className="size-4 text-muted-foreground" aria-hidden="true" />
            {t.name}
            <ChevronRight
              className="ml-auto size-4 text-muted-foreground transition-transform group-open:rotate-90"
              aria-hidden="true"
            />
          </summary>
          <ul className="space-y-1.5 px-3 pb-3 pl-9 text-sm">
            {t.cols.map(([name, meaning]) => (
              <li key={name} className="flex flex-wrap gap-x-3">
                <span className="font-mono">{name}</span>
                {meaning && <span className="text-muted-foreground">{meaning}</span>}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
