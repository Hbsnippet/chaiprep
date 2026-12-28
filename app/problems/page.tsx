import { ProblemBrowser } from '@/components/problem-browser';
import { ProblemDots, ProblemTotals } from '@/components/problem-table';
import { SITES } from '@/content/other-sites';
import { PROBLEMS } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'SQL interview problems',
  description: `${PROBLEMS.length} SQL interview problems in one list: ours on real data, and picks from LeetCode, DataLemur and HackerRank. Filter by topic and level, and track what you solved.`,
  path: paths.problems,
});

export default function ProblemsPage() {
  const counted = PROBLEMS.map(({ id, site, level }) => ({ id, site, level }));
  return (
    <>
      <section className="band top">
        <h1>Problems</h1>
        <p className="lead">
          Solve ours here. The rest open on their own site, then you tick them off. Tap a star to save a problem for
          later.
        </p>
        <ProblemTotals problems={counted} />
        <ProblemDots problems={counted} />
      </section>
      <section className="band sheet">
        <ProblemBrowser problems={PROBLEMS} />
        <div className="three sites">
          {Object.values(SITES).map((site) => (
            <div key={site.name}>
              <h2 className="sm">{site.name}</h2>
              <p>{site.about}</p>
              <a href={site.home} target="_blank" rel="noopener">
                Open {site.name}
              </a>
            </div>
          ))}
        </div>
        <p className="foot">
          Sqlprep is not connected to these sites and cannot see your account there. Topics are our own labels.
        </p>
      </section>
    </>
  );
}
