import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { plural } from '@/lib/text';
import type { Cell, Result } from '@/lib/types';
import { cn } from '@/lib/utils';

const show = (v: Cell) => (typeof v === 'number' && !Number.isInteger(v) ? String(+v.toFixed(4)) : String(v));

export function ResultGrid({ result, max = 100 }: { result: Result; max?: number }) {
  const { cols, rows, more } = result;
  const isNumber = cols.map((_, i) => rows.some((r) => typeof r[i] === 'number'));
  return (
    <div>
      <div
        className="max-h-96 overflow-auto rounded-lg border bg-card *:data-[slot=table-container]:overflow-visible"
        tabIndex={0}
        role="region"
        aria-label="Query result"
      >
        <Table className="tabular-nums">
          <TableHeader className="sticky top-0 bg-muted">
            <TableRow>
              {cols.map((c, i) => (
                <TableHead key={i} className={cn('px-4 font-semibold', isNumber[i] && 'text-right')}>
                  {c}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.slice(0, max).map((r, y) => (
              <TableRow key={y}>
                {r.map((v, i) => (
                  <TableCell
                    key={i}
                    className={cn('px-4', isNumber[i] && 'text-right', v === null && 'text-muted-foreground italic')}
                  >
                    {v === null ? 'NULL' : show(v)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {more ? 'First 20,000 rows' : plural(rows.length, 'row')}
        {rows.length > max && `, showing ${max}`}
      </p>
    </div>
  );
}
