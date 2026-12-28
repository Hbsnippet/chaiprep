import { DATASETS } from '@/content/datasets';
import type { DatabaseId, TableInfo } from '@/lib/types';

/** Tables and columns of a practice database. "lab" is a writable copy of the company tables. */
export function tablesFor(db: Exclude<DatabaseId, 'mine'>): TableInfo[] {
  const { tables } = DATASETS[db === 'lab' ? 'company' : db];
  return Object.entries(tables).map(([name, t]) => ({ name, cols: t.cols }));
}
