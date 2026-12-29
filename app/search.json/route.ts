import { DATASETS } from '@/content/datasets';
import { FIXES } from '@/content/fixes';
import { INTERVIEW } from '@/content/interview';
import { LISTS } from '@/content/practice-lists';
import { SITES } from '@/content/other-sites';
import { STAGES, TOPIC_NAMES, TOPICS } from '@/content/topics';
import { getLessons } from '@/lib/course';
import { COMPANIES, PROBLEMS } from '@/lib/problems';
import { DSA_COMPANIES } from '@/lib/dsa';
import { paths } from '@/lib/site';
import type { SearchGroup, SiteId, TopicId } from '@/lib/types';

/** Everything the search box can find. It is fetched when someone first opens the search. */
export const dynamic = 'force-static';

export function GET() {
  const stage = Object.fromEntries(STAGES.map((g) => [g.id, g.title]));
  const groups: SearchGroup[] = [
    {
      name: 'Lessons',
      items: getLessons().map((l) => ({ text: l.title, href: paths.lesson(l.id), note: stage[l.stage] })),
    },
    {
      name: 'Problems',
      items: PROBLEMS.filter((p) => p.site === 'us').map((p) => ({
        text: p.title,
        href: p.href,
        note: TOPICS[p.topic],
      })),
    },
    {
      name: 'On other sites',
      items: PROBLEMS.filter((p) => p.site !== 'us').map((p) => ({
        text: p.title,
        href: p.href,
        note: p.premium ? 'LeetCode Premium' : SITES[p.site as SiteId].name,
      })),
    },
    {
      name: 'Topics',
      items: (Object.keys(TOPICS) as TopicId[]).map((id) => ({
        text: `${TOPIC_NAMES[id]} questions`,
        href: paths.topic(id),
        note: 'Topic',
      })),
    },
    {
      name: 'Practice lists',
      items: LISTS.map((l) => ({ text: l.title, href: paths.list(l.id), note: '' })),
    },
    {
      name: 'Fix the query',
      items: FIXES.map((f) => ({ text: f.title, href: paths.fix(f.id), note: '' })),
    },
    {
      name: 'Companies',
      items: [
        ...COMPANIES.map((c) => ({ text: `${c.name} SQL questions`, href: paths.company(c.id), note: 'SQL' })),
        ...DSA_COMPANIES.map((c) => ({ text: `${c.name} DSA questions`, href: paths.dsaCompany(c.id), note: 'DSA' })),
      ],
    },
    {
      name: 'Interview questions',
      items: INTERVIEW.map((q) => ({ text: q.q, href: paths.spoken(q.id), note: q.kind })),
    },
    {
      name: 'Datasets and tools',
      items: [
        ...Object.entries(DATASETS).map(([id, d]) => ({ text: d.name, href: paths.dataset(id), note: 'Dataset' })),
        { text: 'Your own CSV', href: paths.ownCsv, note: 'Dataset' },
        { text: 'DSA problems', href: paths.dsa, note: 'LeetCode list' },
        { text: 'Mock round', href: paths.mock, note: '40 minutes' },
        { text: 'Compare SQL types', href: paths.sqlTypes, note: 'Table' },
        { text: 'Business analyst path', href: paths.baPath, note: 'Lessons' },
        { text: 'Your progress', href: paths.progress, note: '' },
      ],
    },
  ];
  return Response.json(groups);
}
