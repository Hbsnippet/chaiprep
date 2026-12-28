'use client';

import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Sql } from '@/components/text';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

/* The real result of the "Headcount in every department" problem, for both kinds of join. */
const ROWS: [department: string, employees: number][] = [
  ['Engineering', 6],
  ['Sales', 4],
  ['Finance', 3],
  ['Marketing', 3],
  ['Legal', 0],
];

/** The home page picture: change one word of a query and see which row it was hiding. */
export function JoinDemo() {
  const [join, setJoin] = useState('JOIN');
  const [touched, setTouched] = useState(false);
  // shows the difference once by itself, unless someone tries it first
  useEffect(() => {
    if (touched || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => setJoin('LEFT JOIN'), 3000);
    return () => clearTimeout(id);
  }, [touched]);
  const all = join === 'LEFT JOIN';
  return (
    <div className="overflow-hidden rounded-xl border bg-background text-foreground shadow-lg shadow-black/5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-5">
        <p className="font-medium">People in each department</p>
        <ToggleGroup
          type="single"
          spacing={1}
          className="rounded-lg bg-secondary p-1"
          aria-label="Kind of join"
          value={join}
          onValueChange={(v) => {
            setTouched(true);
            if (v) setJoin(v);
          }}
        >
          {['JOIN', 'LEFT JOIN'].map((v) => (
            <ToggleGroupItem key={v} value={v} className="h-9 font-mono data-[state=on]:bg-card">
              {v}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <pre className="overflow-x-auto border-b bg-muted px-4 py-3 font-mono text-[0.8rem] leading-6 sm:px-5 sm:text-sm">
        <Sql>{'SELECT department_name,\n       COUNT(employee_id) AS employees\nFROM departments\n'}</Sql>
        <span key={join} className="highlight rounded-sm px-1 py-0.5 font-semibold text-foreground">
          {join}
        </span>
        <Sql>{' employees USING (department_id)\nGROUP BY department_name'}</Sql>
      </pre>
      <Table className="tabular-nums">
        <TableHeader>
          <TableRow>
            <TableHead className="px-4 sm:px-5">department_name</TableHead>
            <TableHead className="px-4 text-right sm:px-5">employees</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map(([name, n]) => {
            const missing = !all && n === 0;
            return (
              <TableRow
                key={name}
                className={cn(n === 0 && all && 'highlight', missing && 'text-transparent')}
                aria-hidden={missing || undefined}
              >
                <TableCell className="px-4 sm:px-5">{name}</TableCell>
                <TableCell className="px-4 text-right sm:px-5">{n}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <p
        className={cn(
          'flex min-h-16 items-center gap-3 border-t px-4 py-3 sm:px-5',
          all ? 'bg-good-soft' : 'bg-warn-soft',
        )}
        aria-live="polite"
      >
        {all ? (
          <CircleCheck className="size-5 shrink-0 text-good" aria-hidden="true" />
        ) : (
          <TriangleAlert className="size-5 shrink-0 text-warn" aria-hidden="true" />
        )}
        {all
          ? 'LEFT JOIN keeps Legal, which has nobody in it.'
          : 'There are 5 departments, but only 4 rows. Try LEFT JOIN.'}
      </p>
    </div>
  );
}
