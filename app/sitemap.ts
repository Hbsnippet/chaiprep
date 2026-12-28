import type { MetadataRoute } from 'next';
import { DATASETS } from '@/content/datasets';
import { FIXES } from '@/content/fixes';
import { INTERVIEW } from '@/content/interview';
import { QUESTIONS } from '@/content/questions';
import { getLessons } from '@/lib/course';
import { COMPANIES } from '@/lib/problems';
import { paths, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    paths.home,
    paths.lessons,
    paths.baPath,
    paths.sqlTypes,
    paths.problems,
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
