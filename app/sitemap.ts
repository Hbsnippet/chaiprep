import type { MetadataRoute } from 'next';
import { DATASETS } from '@/content/datasets';
import { FIXES } from '@/content/fixes';
import { INTERVIEW } from '@/content/interview';
import { LISTS } from '@/content/practice-lists';
import { QUESTIONS } from '@/content/questions';
import { TOPICS } from '@/content/topics';
import { getLessons } from '@/lib/course';
import { COMPANIES } from '@/lib/problems';
import { DSA_COMPANIES } from '@/lib/dsa';
import { paths, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    paths.home,
    paths.lessons,
    paths.baPath,
    paths.sqlTypes,
    paths.problems,
    paths.dsa,
    ...DSA_COMPANIES.map((c) => paths.dsaCompany(c.id)),
    paths.lists,
    ...Object.keys(TOPICS).map(paths.topic),
    ...LISTS.map((l) => paths.list(l.id)),
    paths.fixes,
    paths.companies,
    paths.interview,
    paths.datasets,
    paths.ownCsv,
    paths.mock,
    ...getLessons().map((l) => paths.lesson(l.id)),
    ...QUESTIONS.map((q) => paths.problem(q.id)),
    ...FIXES.map((f) => paths.fix(f.id)),
    ...COMPANIES.map((c) => paths.company(c.id)),
    ...INTERVIEW.map((q) => paths.spoken(q.id)),
    ...Object.keys(DATASETS).map(paths.dataset),
  ].map((path) => ({ url: SITE_URL + path }));
}
