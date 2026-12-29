import {
  ArrowRight,
  BriefcaseBusiness,
  Database,
  FileUp,
  GitCompareArrows,
  MessagesSquare,
  Timer,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CourseSteps } from '@/components/course';
import { DailyCard } from '@/components/daily';
import { JoinDemo } from '@/components/join-demo';
import { Container } from '@/components/layout';
import { ListCards, SolveButton } from '@/components/practice-lists';
import { ProblemTable } from '@/components/problem-table';
import { Schema } from '@/components/schema';
import { Md } from '@/components/text';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { DotPattern } from '@/components/ui/dot-pattern';
import { Workspace } from '@/components/workspace';
import { INTERVIEW } from '@/content/interview';
import { QUESTIONS } from '@/content/questions';
import { STAGES } from '@/content/topics';
import { DSA_COMPANIES, DSA_COUNTS } from '@/lib/dsa';
import { getBaPath, getSqlPath } from '@/lib/course';
import { oldLinksScript } from '@/lib/old-links';
import { LIST_CARDS } from '@/lib/practice-lists';
import { PROBLEM_INFO, PROBLEMS, QUESTION_ORDER } from '@/lib/problems';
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

/** Eight problems for the home page: a spread of ours, then a few from each other site. */
function pickProblems() {
  const from = (site: string) => PROBLEMS.filter((p) => p.site === site);
  const ours = from('us').sort((a, b) => a.level - b.level).filter((_, i) => i % 9 === 0); // prettier-ignore
  return [...ours, ...from('lc').slice(0, 2), ...from('dl').slice(0, 2), ...from('hr').slice(0, 1)].slice(0, 8);
}

const STARTER = `SELECT name
FROM employees
WHERE employee_id NOT IN (
  SELECT manager_id FROM employees
);`;

export default function Home() {
  const lessons = getSqlPath();
  const question = QUESTIONS.find((q) => q.id === 'not-managers')!;
  const tables = tablesFor(question.db).filter((t) => t.name === 'employees');
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: oldLinksScript }} />
      <section className="relative overflow-hidden">
        {/* fainter behind the words, so they stay easy to read */}
        <DotPattern className="max-lg:opacity-60 lg:[mask-image:linear-gradient(to_left,#000_50%,rgb(0_0_0/0.45)_70%)]" />
        <Container className="relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:py-20">
          <div>
            <h1 className="text-4xl leading-[1.1] font-bold sm:text-5xl">Learn SQL and pass the analyst interview</h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Start from zero with {lessons.length} short lessons. Then solve problems on real data, and find out
              exactly why an answer is wrong.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <SolveButton order={QUESTION_ORDER} />
              <Button asChild size="lg" variant="outline">
                <Link href={paths.lessons}>Learn SQL from zero</Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Free, no login needed. For data analyst and business analyst roles.
            </p>
          </div>
          <JoinDemo />
        </Container>
      </section>

      <Container className="pt-10">
        <DailyCard questions={PROBLEM_INFO} />
      </Container>

      <Section
        title="Know what to practise"
        lead="Pick a list and follow it from top to bottom."
        more={{ href: paths.lists, text: 'All lists' }}
      >
        <ListCards lists={LIST_CARDS} />
      </Section>

      <Section
        title="Zero to advanced, in five stages"
        lead="Each lesson takes 5 to 10 minutes. You read a little, run a real query, then check yourself."
        more={{ href: paths.lessons, text: 'See all lessons' }}
      >
        <CourseSteps stages={STAGES.filter((g) => g.id !== 'ba')} lessons={lessons} />
      </Section>

      <Section
        title="This query looks right. It returns nobody."
        lead="Press Check answer to see why, then fix it. Every problem explains its classic mistakes like this."
      >
        <div className="grid gap-6 panel p-4 sm:p-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
          <div className="space-y-4">
            <h3 className="text-xl">{question.title}</h3>
            <p>
              <Md>{question.ask}</Md>
            </p>
            <Schema tables={tables} />
          </div>
          <div className="min-w-0">
            <Workspace
              exercise={question}
              tables={tables}
              draftKey="home-nulls"
              mode="problem"
              starter={STARTER}
              followUp={question.so}
              order={QUESTION_ORDER}
            />
          </div>
        </div>
      </Section>

      <Section
        title={`${PROBLEMS.length} SQL interview problems in one list`}
        lead={`${QUESTIONS.length} of ours on real data, plus every LeetCode SQL problem and picks from DataLemur, NowCoder and HackerRank. Tick them off in one place.`}
        more={{ href: paths.problems, text: 'See all problems' }}
      >
        <ProblemTable problems={pickProblems()} />
      </Section>

      <Section
        title="Coding round too? Every LeetCode DSA question"
        lead={`${DSA_COUNTS.all.toLocaleString('en')} questions by company, topic and level. For ${DSA_COUNTS.same + DSA_COUNTS.similar} of the ${DSA_COUNTS.premium} Premium ones we send you to a free question instead.`}
        more={{ href: paths.dsa, text: 'See all DSA problems' }}
      >
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {DSA_COMPANIES.slice(0, 8).map((c) => (
            <li key={c.id} className="relative panel p-4 hover:bg-muted">
              <Link href={paths.dsaCompany(c.id)} className="font-medium after:absolute after:inset-0">
                {c.name}
              </Link>
              <p className="text-sm text-muted-foreground tabular-nums">{plural(c.problems.length, 'question')}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Then get ready for the interview itself">
        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={Timer} href={paths.mock} title="Mock round">
            Five questions in 40 minutes, with no hints until the end.
          </Feature>
          <Feature icon={MessagesSquare} href={paths.interview} title="Spoken questions">
            {plural(INTERVIEW.length, 'question')} with a strong answer and what weak ones do.
          </Feature>
          <Feature icon={BriefcaseBusiness} href={paths.baPath} title="Business analyst path">
            {plural(getBaPath().length, 'lesson')} on requirements, stakeholders and SQL.
          </Feature>
          <Feature icon={Database} href={paths.datasets} title="Real datasets">
            Store orders and 12,330 website visits, with project briefs.
          </Feature>
          <Feature icon={FileUp} href={paths.ownCsv} title="Your own CSV">
            Open a Kaggle file and query it. It never leaves your device.
          </Feature>
          <Feature icon={GitCompareArrows} href={paths.sqlTypes} title="Compare SQL types">
            The same job in SQLite, MySQL, PostgreSQL and SQL Server.
          </Feature>
        </div>
      </Section>

      <Section title="Questions people ask">
        <Accordion type="single" collapsible className="max-w-3xl">
          {FAQ.map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-lg">{q}</AccordionTrigger>
              <AccordionContent className="max-w-2xl text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
    </>
  );
}

type SectionProps = {
  title: string;
  lead?: string;
  more?: { href: string; text: string };
  children: ReactNode;
};
function Section({ title, lead, more, children }: SectionProps) {
  return (
    <section>
      <Container className="py-10 sm:py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl">{title}</h2>
            {lead && <p className="mt-3 text-lg text-muted-foreground">{lead}</p>}
          </div>
          {more && (
            <Button asChild variant="outline">
              <Link href={more.href}>
                {more.text}
                <ArrowRight />
              </Link>
            </Button>
          )}
        </div>
        {children}
      </Container>
    </section>
  );
}

type FeatureProps = { icon: LucideIcon; href: string; title: string; children: ReactNode };
function Feature({ icon: Icon, href, title, children }: FeatureProps) {
  return (
    <div className="group relative">
      <span className="grid size-11 place-items-center rounded-lg bg-accent text-accent-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg">
        <Link
          href={href}
          className="group-hover:underline group-hover:decoration-foreground/40 group-hover:underline-offset-4 after:absolute after:inset-0"
        >
          {title}
        </Link>
      </h3>
      <p className="mt-1 text-muted-foreground">{children}</p>
    </div>
  );
}
