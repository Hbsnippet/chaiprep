import { DATASETS } from '@/content/datasets';
import { INTERVIEW } from '@/content/interview';
import { LISTS } from '@/content/practice-lists';
import { QUESTIONS } from '@/content/questions';
import { LEVELS, STAGES, TOPIC_NAMES, TOPICS } from '@/content/topics';
import { getLessons } from '@/lib/course';
import { paths, SITE_NAME, SITE_URL } from '@/lib/site';
import type { TopicId } from '@/lib/types';

/** A plain map of the site for AI assistants, in the format of llmstxt.org. */
export const dynamic = 'force-static';

export function GET() {
  const link = (text: string, path: string, note?: string) =>
    `- [${text}](${SITE_URL}${path})${note ? ': ' + note : ''}`;
  const lessons = getLessons();
  const text = [
    `# ${SITE_NAME}`,
    '> Free interview practice. Every LeetCode question by company, DSA and SQL, with links to free questions elsewhere that match many of the Premium ones. It also teaches SQL for data analyst and business analyst interviews. Queries run in the browser on real data, and a wrong answer comes with the reason. No account is needed.',
    'Queries run on SQLite. Lessons also show MySQL, PostgreSQL and SQL Server where the SQL differs.',
    '## Practice lists',
    ...LISTS.map((l) => link(l.title, paths.list(l.id), l.short)),
    '## Main pages',
    link(
      'Problems',
      paths.problems,
      'our problems, every LeetCode SQL problem, and picks from DataLemur, NowCoder and HackerRank',
    ),
    link('DSA problems', paths.dsa, 'every LeetCode problem that is not SQL, by company, topic and level'),
    link('Fix the query', paths.fixes, 'queries that run and still give a wrong answer'),
    link('Questions by company', paths.companies),
    link('Mock round', paths.mock, 'five questions in 40 minutes'),
    link('Compare SQL types', paths.sqlTypes, 'the same job in SQLite, MySQL, PostgreSQL and SQL Server'),
    '## Questions by topic',
    ...(Object.keys(TOPICS) as TopicId[]).map((id) => link(`${TOPIC_NAMES[id]} questions`, paths.topic(id))),
    ...STAGES.flatMap((s) => [
      `## Lessons: ${s.title}`,
      ...lessons.filter((l) => l.stage === s.id).map((l) => link(l.title, paths.lesson(l.id), l.goal)),
    ]),
    '## SQL problems',
    ...QUESTIONS.map((q) => link(q.title, paths.problem(q.id), LEVELS[q.level])),
    '## Spoken interview questions',
    ...INTERVIEW.map((q) => link(q.q, paths.spoken(q.id))),
    '## Datasets',
    ...Object.entries(DATASETS).map(([id, d]) => link(d.name, paths.dataset(id), d.size)),
  ];
  // one empty line around headings, none between the links
  const body = text
    .join('\n')
    .replace(/\n(#+ .*)/g, '\n\n$1\n')
    .replace(/^(# .*)\n/, '$1\n\n')
    .replace(/(\n>.*)\n/, '$1\n\n');
  return new Response(body + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
