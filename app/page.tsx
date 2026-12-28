import Link from 'next/link';
import { CourseRoad, LessonsDone, StartButton } from '@/components/course';
import { DotIcon, type IconName } from '@/components/icons';
import { Legend } from '@/components/marks';
import { Crocodile } from '@/components/pictures';
import { ProblemTable, ProblemTotals } from '@/components/problem-table';
import { Schema } from '@/components/schema';
import { Md } from '@/components/text';
import { Workspace } from '@/components/workspace';
import { INTERVIEW } from '@/content/interview';
import { QUESTIONS } from '@/content/questions';
import { STAGES } from '@/content/topics';
import { getBaPath, getSqlPath } from '@/lib/course';
import { oldLinksScript } from '@/lib/old-links';
import { PROBLEMS, QUESTION_ORDER } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import { tablesFor } from '@/lib/tables';
import { plural } from '@/lib/text';

export const metadata = {
  ...pageMeta({
    title: 'Sqlprep: learn SQL and pass the analyst interview',
    description:
      'Free SQL course from zero to advanced, and interview practice for data analysts and business analysts on real data. No login needed.',
    path: paths.home,
  }),
  title: { absolute: 'Sqlprep: learn SQL and pass the analyst interview' },
};

const FAQ = [
  ['Do I need an account?', 'No. Everything works as a guest and your progress stays in this browser. Signing in only keeps it for your other devices.'],
  ['Is the data real?', 'The store orders and website visits are real, published for research and reused under an open licence. The small company used for warm-up questions is invented, and it says so.'],
  ['Which SQL does it use?', 'You choose: SQLite, MySQL, PostgreSQL or SQL Server. The lessons show commands in the type you pick. Queries here run on SQLite, inside your browser, and most work unchanged in the others.'],
  ['Can you see what I solve on LeetCode?', 'No. Those problems open on their own site. Come back and tick them here to keep one list.'],
  ['Where does my own CSV go?', 'Nowhere. The file is read on your device and is gone when you close the page.'],
]; // prettier-ignore

/** Ten problems for the home page: a spread of ours, then a few from each other site. */
function pickProblems() {
  const from = (site: string) => PROBLEMS.filter((p) => p.site === site);
  const ours = from('us').sort((a, b) => a.level - b.level).filter((_, i) => i % 6 === 0); // prettier-ignore
  return [...ours, ...from('lc').slice(0, 2), ...from('dl').slice(0, 2), ...from('hr').slice(0, 1)].slice(0, 10);
}

const STARTER = `SELECT d.department_name,
       COUNT(*) AS employees
FROM departments d
JOIN employees e
  ON e.department_id = d.department_id
GROUP BY d.department_name;`;

export default function Home() {
  const lessons = getSqlPath();
  const stages = STAGES.filter((g) => g.id !== 'ba');
  const question = QUESTIONS.find((q) => q.id === 'dept-headcount')!;
  const tables = tablesFor(question.db);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: oldLinksScript }} />
      <section className="band hero">
        <div className="ask2">
          <div>
            <h1>Learn SQL and pass the analyst interview</h1>
            <p className="lead">
              Start from zero with {lessons.length} short lessons. Then solve {QUESTIONS.length} problems on real store
              and website data, and see which mistake you made when an answer is wrong.
            </p>
            <p className="acts">
              <StartButton lessons={lessons} short />
              <Link className="btn line" href={paths.problems}>
                Solve problems
              </Link>
            </p>
            <p className="foot">Free, no login needed. For data analyst and business analyst roles.</p>
          </div>
          <figure className="scene">
            <Crocodile />
            <figcaption>An INNER JOIN eating the department with no employees. Try it below.</figcaption>
          </figure>
        </div>
      </section>

      <section className="band course5">
        <div className="headline">
          <h2 className="big">SQL from zero to advanced</h2>
          <LessonsDone lessons={lessons} />
        </div>
        <CourseRoad stages={stages} lessons={lessons} />
        <p className="acts">
          <Link className="btn line" href={paths.lessons}>
            See all lessons
          </Link>
        </p>
      </section>

      <section className="band alt sheet">
        <div className="headline">
          <h2 className="big">Problems</h2>
          <ProblemTotals problems={PROBLEMS.map(({ id, site, level }) => ({ id, site, level }))} />
        </div>
        <ProblemTable problems={pickProblems()} />
        <div className="over">
          <Link className="btn line" href={paths.problems}>
            See all {PROBLEMS.length} problems
          </Link>
          <Legend />
        </div>
      </section>

      <section className="band">
        <h2 className="big">See why an answer is wrong</h2>
        <p className="lead">This query runs, but it loses a department. Fix it and check again.</p>
        <div className="win">
          <div className="side">
            <h3>{question.title}</h3>
            <p>
              <Md>{question.ask}</Md>
            </p>
            <Schema tables={tables} />
          </div>
          <Workspace
            exercise={question}
            tables={tables}
            draftKey="home-join"
            mode="problem"
            starter={STARTER}
            autoCheck
            followUp={question.so}
            order={QUESTION_ORDER}
          />
        </div>
      </section>

      <section className="band alt">
        <h2 className="big">Study plans and practice</h2>
        <div className="three">
          <Plan icon="bars" href={paths.sqlTypes} title="Compare SQL types" tag="Four types">
            The same job in SQLite, MySQL, PostgreSQL and SQL Server.
          </Plan>
          <Plan
            icon="flow"
            href={paths.baPath}
            title="Business analyst path"
            tag={plural(getBaPath().length, 'lesson')}
          >
            Requirements, stakeholders and the SQL most courses skip.
          </Plan>
          <Plan icon="time" href={paths.mock} title="Mock round" tag="40 minutes">
            Five questions against the clock, no hints.
          </Plan>
          <Plan icon="talk" href={paths.interview} title="Spoken questions" tag={plural(INTERVIEW.length, 'question')}>
            Answer out loud, then tick what you covered.
          </Plan>
          <Plan icon="list" href={paths.datasets} title="Real datasets" tag="With project briefs">
            Two years of store orders and 12,330 website visits.
          </Plan>
          <Plan icon="file" href={paths.ownCsv} title="Your own CSV" tag="CSV, TSV">
            Open a Kaggle file here. It never leaves your device.
          </Plan>
        </div>
      </section>

      <section className="band">
        <h2 className="big">Questions</h2>
        <div className="faq">
          {FAQ.map(([q, a]) => (
            <details key={q} name="faq">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

function Plan({
  icon,
  href,
  title,
  tag,
  children,
}: {
  icon: IconName;
  href: string;
  title: string;
  tag: string;
  children: string;
}) {
  return (
    <Link className="plan" href={href}>
      <span className="ic">
        <DotIcon name={icon} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
      <span className="m">{tag}</span>
    </Link>
  );
}
