import { paths } from '@/lib/site';
import type { LessonInfo, Level } from '@/lib/types';

/** One line in a list: a lesson, one of our problems or a spoken question. */
export type Row =
  | { type: 'lesson'; id: string; title: string; mins: number }
  | { type: 'problem'; id: string; title: string; level: Level }
  | { type: 'fix'; id: string; title: string; level: Level }
  | { type: 'spoken'; id: string; title: string; kind?: string };

export const lessonRow = (l: LessonInfo): Row => ({ type: 'lesson', id: l.id, title: l.title, mins: l.mins });

export function rowHref({ type, id }: Row) {
  const page = { lesson: paths.lesson, problem: paths.problem, fix: paths.fix, spoken: paths.spoken };
  return page[type](id);
}
