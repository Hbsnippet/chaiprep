import 'server-only';
import { FIXES } from '@/content/fixes';
import { INTERVIEW } from '@/content/interview';
import { LISTS } from '@/content/practice-lists';
import { QUESTIONS } from '@/content/questions';
import { getLesson } from '@/lib/course';
import { lessonRow, type Row } from '@/lib/rows';
import type { PracticeList } from '@/lib/types';

/** 'problem:aov' as a line in a list. A name that does not exist stops the build. */
export function toRow(item: string): Row {
  const [type, id] = item.split(':');
  const question = QUESTIONS.find((q) => q.id === id);
  if (type === 'lesson') return lessonRow(getLesson(id)!);
  if (type === 'problem') return { type, id, title: question!.title, level: question!.level };
  if (type === 'fix') return { type, id, title: FIXES.find((f) => f.id === id)!.title, level: question!.level };
  const spoken = INTERVIEW.find((q) => q.id === id)!;
  return { type: 'spoken', id, title: spoken.q, kind: spoken.kind };
}

export const listRows = (list: PracticeList) => list.groups.flatMap((g) => g.items.map(toRow));

/** What a list card needs in the browser. */
export type ListCardData = Pick<PracticeList, 'id' | 'title' | 'short'> & { items: Pick<Row, 'type' | 'id'>[] };
export const LIST_CARDS: ListCardData[] = LISTS.map((l) => ({
  id: l.id,
  title: l.title,
  short: l.short,
  items: listRows(l).map(({ type, id }) => ({ type, id })),
}));

/** The lists that a lesson or question is in. */
export const listsWith = (item: string) => LISTS.filter((l) => l.groups.some((g) => g.items.includes(item)));
