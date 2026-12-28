import { DATASETS } from '@/content/datasets';
import type { DatabaseId, DatasetId, TableInfo } from '@/lib/types';

const TABLES = Object.fromEntries(
  Object.entries(DATASETS).map(([id, { tables }]) => [
    id,
    Object.entries(tables).map(([name, t]): TableInfo => ({ name, cols: t.cols })),
  ]),
) as Record<DatasetId, TableInfo[]>;

/** Tables and columns of a practice database. "lab" is a writable copy of the company tables. */
export const tablesFor = (db: Exclude<DatabaseId, 'mine'>) => TABLES[db === 'lab' ? 'company' : db];
