import 'server-only';
import { ELSEWHERE, SITES } from '@/content/other-sites';
import { QUESTIONS } from '@/content/questions';
import { TOPICS } from '@/content/topics';
import { paths } from '@/lib/site';
import type { Level, Problem, SiteId } from '@/lib/types';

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

/** Companies that DataLemur names, the ones with most problems first. "FAANG" is its label for several big ones at once. */
export type Company = { id: string; name: string; problems: Problem[] };
export const COMPANIES: Company[] = [...new Set(PROBLEMS.flatMap((p) => p.company ?? []))]
  .map((name) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    problems: PROBLEMS.filter((p) => p.company === name).sort((a, b) => a.level - b.level),
  }))
  .sort((a, b) => b.problems.length - a.problems.length || a.name.localeCompare(b.name));

/** Our own questions for the question of the day. */
export type ProblemInfo = QuestionLink & { level: Level; topic: string };
export const PROBLEM_INFO: ProblemInfo[] = QUESTIONS.map(({ id, title, level, topic }) => ({
  id,
  title,
  level,
  topic: TOPICS[topic],
}));

/** Our own questions from easy to hard, for "Next question" links. */
export type QuestionLink = { id: string; title: string };
export const QUESTION_ORDER: QuestionLink[] = [...QUESTIONS]
  .sort((a, b) => a.level - b.level)
  .map(({ id, title }) => ({ id, title }));
