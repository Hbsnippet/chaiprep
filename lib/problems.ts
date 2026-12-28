import 'server-only';
import { ELSEWHERE, SITES } from '@/content/other-sites';
import { QUESTIONS } from '@/content/questions';
import { paths } from '@/lib/site';
import type { Problem, SiteId } from '@/lib/types';

/* One list of problems: ours and the ones we link to on other sites. */
export const PROBLEMS: Problem[] = [
  ...QUESTIONS.map((q): Problem => ({
    id: q.id,
    site: 'us',
    title: q.title,
    level: q.level,
    topic: q.topic,
    href: paths.problem(q.id),
    words: q.ask,
  })),
  ...(Object.keys(ELSEWHERE) as SiteId[]).flatMap((site) =>
    ELSEWHERE[site].map(([slug, title, level, topic, company]): Problem => ({
      id: `${site}:${slug}`,
      site,
      title,
      level,
      topic,
      company,
      href: SITES[site].url(slug),
      words: '',
    })),
  ),
];

/** Our own questions from easy to hard, for "Next question" links. */
export type QuestionLink = { id: string; title: string };
export const QUESTION_ORDER: QuestionLink[] = [...QUESTIONS]
  .sort((a, b) => a.level - b.level)
  .map(({ id, title }) => ({ id, title }));
