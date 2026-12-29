import 'server-only';
import { LEETCODE_COMPANIES } from '@/content/leetcode-companies';
import { LEETCODE_PREMIUM } from '@/content/leetcode-premium';
import { LINTCODE, lintcodeUrl } from '@/content/lintcode';
import { NOWCODER, NOWCODER_BASICS, nowcoderUrl } from '@/content/nowcoder';
import { ELSEWHERE, SITES } from '@/content/other-sites';
import { QUESTIONS } from '@/content/questions';
import { TOPICS } from '@/content/topics';
import { companiesOf, companyId } from '@/lib/companies';
import { paths } from '@/lib/site';
import type { Level, Problem, SiteId } from '@/lib/types';

const NC = [
  ...NOWCODER.map(([key, id, , , , , hint]) => ({ key, id, hint })),
  ...NOWCODER_BASICS.map(([key, id, , hint]) => ({ key, id, hint })),
];
const SIMILAR = new Map<string, { hint: string; href: string; chinese: boolean }>([
  ...NC.map(({ key, id, hint }) => [key, { hint, href: nowcoderUrl(id), chinese: true }] as const),
  ...LINTCODE.map(([id, , hint]) => [`lint:${id}`, { hint, href: lintcodeUrl(id), chinese: false }] as const),
]);
const HINTS = new Map(NC.map(({ id, hint }) => [id, hint]));

/* One list of problems: ours and the ones we link to on other sites. LeetCode's Premium ones come last. */
export const PROBLEMS: Problem[] = [
  ...QUESTIONS.map((q): Problem => ({
    id: q.id,
    site: 'us',
    title: q.title,
    level: q.level,
    topic: q.topic,
    companies: [],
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
      companies: site === 'lc' ? (LEETCODE_COMPANIES[slug] ?? []) : companiesOf(company),
      hint: HINTS.get(slug),
      chinese: site === 'nc',
      href: SITES[site].url(slug),
      words: '',
    })),
  ),
  ...LEETCODE_PREMIUM.map(([slug, title, level, topic, key, datalemur]): Problem => {
    const similar = SIMILAR.get(key);
    const english = datalemur && SITES.dl.url(datalemur);
    return {
      id: `lc:${slug}`,
      site: 'lc',
      title,
      level,
      topic,
      companies: LEETCODE_COMPANIES[slug] ?? [],
      premium: true,
      english,
      href: similar?.href ?? english ?? SITES.lc.url(slug),
      hint: similar?.hint,
      chinese: similar?.chinese,
      words: '',
    };
  }),
];

/** The order of the SQL list: LeetCode's, linked to most companies first, then ours and the other sites from easy to hard. */
export const LEETCODE_FIRST = [...PROBLEMS].sort(
  (a, b) =>
    +(b.site === 'lc') - +(a.site === 'lc') ||
    (a.site === 'lc' ? b.companies.length - a.companies.length : 0) ||
    a.level - b.level,
);

/** Every company in the list, the ones with most problems first. */
export type Company = { id: string; name: string; problems: Problem[] };
export const COMPANIES: Company[] = [...new Set(PROBLEMS.flatMap((p) => p.companies))]
  .map((name) => ({
    id: companyId(name),
    name,
    problems: PROBLEMS.filter((p) => p.companies.includes(name)).sort((a, b) => a.level - b.level),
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
