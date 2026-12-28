import { cx, plural } from '@/lib/text';
import type { Cell, Result } from '@/lib/types';

const show = (v: Cell) => (typeof v === 'number' && !Number.isInteger(v) ? String(+v.toFixed(4)) : String(v));

export function ResultGrid({ result, max = 100 }: { result: Result; max?: number }) {
  const { cols, rows, more } = result;
  const isNumber = cols.map((_, i) => rows.some((r) => typeof r[i] === 'number'));
  const align = (i: number) => (isNumber[i] ? 'r' : undefined);
  return (
    <>
      <div className="scroll grid" tabIndex={0} role="region" aria-label="Query result">
        <table>
          <thead>
            <tr>
              {cols.map((c, i) => (
                <th key={i} className={align(i)}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, max).map((r, y) => (
              <tr key={y}>
                {r.map((v, i) => (
                  <td key={i} className={cx(v === null && 'null', align(i)) || undefined}>
                    {v === null ? 'NULL' : show(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="foot">
        {more ? 'First 20,000 rows' : plural(rows.length, 'row')}
        {rows.length > max && `, showing ${max}`}
      </p>
    </>
  );
}
