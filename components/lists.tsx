'use client';

import Link from 'next/link';
import { Tick } from '@/components/marks';
import { LEVELS } from '@/content/topics';
import { lessonDone, useProgress, type Progress } from '@/lib/progress';
import type { Row } from '@/lib/rows';
import { paths } from '@/lib/site';

function parts(row: Row, s: Progress) {
  switch (row.type) {
    case 'lesson':
      return {
        href: paths.lesson(row.id),
        done: lessonDone(s, row.id),
        tried: false,
        note: `${row.mins} min`,
        noteClass: 'm',
      };
    case 'problem':
      return {
        href: paths.problem(row.id), done: !!s.solved[row.id], tried: !!s.tries[row.id],
        note: LEVELS[row.level], noteClass: `m lv${row.level}`,
      }; // prettier-ignore
    case 'spoken':
      return { href: paths.spoken(row.id), done: !!s.said[row.id], tried: false, note: row.kind, noteClass: 'm' };
  }
}

/** Rows with a done mark, for use inside ul or ol. */
export function Rows({ rows }: { rows: Row[] }) {
  const progress = useProgress();
  return rows.map((row) => {
    const { href, done, tried, note, noteClass } = parts(row, progress);
    return (
      <li key={row.type + row.id}>
        <Link href={href}>
          <Tick done={done} tried={tried} />
          <span className="t">{row.title}</span>
          {note && <span className={noteClass}>{note}</span>}
        </Link>
      </li>
    );
  });
}
