import {
  ArrowRight,
  Binary,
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
import { Container } from '@/components/layout';
import { ListCards } from '@/components/practice-lists';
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
import { DSA, DSA_COMPANIES, DSA_COUNTS } from '@/lib/dsa';
import { getBaPath, getSqlPath } from '@/lib/course';
import { oldLinksScript } from '@/lib/old-links';
import { LIST_CARDS } from '@/lib/practice-lists';
import { COMPANIES, LEETCODE_FIRST, PROBLEM_INFO, PROBLEMS, QUESTION_ORDER } from '@/lib/problems';
import { pageMeta } from '@/lib/seo';
import { paths, SITE_NAME } from '@/lib/site';
import { tablesFor } from '@/lib/tables';
import { plural } from '@/lib/text';

const SQL_LEETCODE = PROBLEMS.filter((p) => p.site === 'lc');
/** Premium SQL ones that open a free question somewhere else. */
const SQL_MATCHED = SQL_LEETCODE.filter((p) => p.premium && (p.hint || p.english)).length;
const DSA_MATCHED = DSA_COUNTS.same + DSA_COUNTS.similar;
const number = (n: number) => n.toLocaleString('en');
const ALL = number(DSA_COUNTS.all + SQL_LEETCODE.length);
const TITLE = `${SITE_NAME}: LeetCode DSA and SQL questions by company`;

export const metadata = {
  ...pageMeta({
    title: TITLE,
    description: `Every LeetCode question by company, ${ALL} in all, DSA and SQL. Free questions to solve instead of many Premium ones. Tick off what you solved. No login needed.`,
    path: paths.home,
  }),
  title: { absolute: TITLE },
};

const FAQ = [
  ['Do I need an account?', 'No. Everything works as a guest and your progress stays in this browser. Signing in only keeps it for your other devices.'],
  ['Is the data real?', 'The store orders and website visits are real, published for research and reused under an open licence. The small company used for warm-up questions is invented, and it says so.'],
  ['Which SQL does it use?', 'You choose: SQLite, MySQL, PostgreSQL or SQL Server. The lessons show commands in the type you pick. Queries here run on SQLite, inside your browser, and most work unchanged in the others.'],
  ['Do you unlock LeetCode Premium?', 'No. We only link. For many Premium questions we found the same or a similar question that is free on another site, and the list says which of the two it is.'],
  ['Can you see what I solve on LeetCode?', 'No. Those problems open on their own site. Come back and tick them here to keep one list.'],
  ['Where does my own CSV go?', 'Nowhere. The file is read on your device and is gone when you close the page.'],
]; // prettier-ignore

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
        <DotPattern className="opacity-60" />
        <Container className="relative py-8 sm:py-16 lg:py-20">
          <h1 className="max-w-3xl text-4xl leading-[1.1] font-bold sm:text-5xl">
            Every LeetCode question. Free matches for most Premium ones.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            Pick your company, solve, and tick it off. Free, no login needed.
          </p>
          <div className="mt-6 grid gap-4 sm:mt-8 md:grid-cols-2">
            <Choice
              main
              icon={Binary}
              title="DSA"
              href={paths.dsa}
              button="Open DSA questions"
              facts={[
                `${number(DSA_COUNTS.all)} questions, ${DSA_COUNTS.companies} companies`,
                `Free match for ${DSA_MATCHED} of ${DSA_COUNTS.premium} Premium ones`,
              ]}
            />
            <Choice
              icon={Database}
              title="SQL"
              href={paths.problems}
              button="Open SQL questions"
              facts={[
                `${PROBLEMS.length} questions, ${SQL_LEETCODE.length} of them from LeetCode`,
                `Free match for ${SQL_MATCHED} of ${SQL_LEETCODE.filter((p) => p.premium).length} Premium ones`,
              ]}
            />
          </div>
        </Container>
      </section>

      <Section
        title="DSA questions companies ask"
        lead="The ones linked to most companies come first."
        more={{ href: paths.dsa, text: `See all ${number(DSA_COUNTS.all)}` }}
      >
        <CompanyLinks items={DSA_COMPANIES.map((c) => ({ ...c, href: paths.dsaCompany(c.id) }))} />
        <ProblemTable problems={DSA.slice(0, 6)} />
      </Section>

      <Section
        title="SQL questions companies ask"
        lead={`Every LeetCode SQL question, then ${QUESTIONS.length} of ours that run right here on real data.`}
        more={{ href: paths.problems, text: `See all ${PROBLEMS.length}` }}
      >
        <CompanyLinks items={COMPANIES.map((c) => ({ ...c, href: paths.company(c.id) }))} />
        <ProblemTable problems={LEETCODE_FIRST.slice(0, 6)} />
      </Section>

      <Container className="pt-10">
        <DailyCard questions={PROBLEM_INFO} />
      </Container>

      <Section
        title="SQL lists to follow"
        lead="Pick a list and follow it from top to bottom."
        more={{ href: paths.lists, text: 'All lists' }}
      >
        <ListCards lists={LIST_CARDS} />
      </Section>

      <Section
        title="New to SQL? Zero to advanced, in five stages"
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

type ChoiceProps = { icon: LucideIcon; title: string; href: string; button: string; facts: string[]; main?: boolean };
/** One of the two ways into the site. main: the one with the orange button. */
function Choice({ icon: Icon, title, href, button, facts, main }: ChoiceProps) {
  return (
    <div className="relative flex flex-col gap-5 panel p-5 transition-colors hover:bg-muted sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h2 className="text-2xl">{title}</h2>
      </div>
      <ul className="space-y-1 text-muted-foreground">
        {facts.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <Button asChild size="lg" variant={main ? 'default' : 'secondary'} className="mt-auto">
        <Link href={href} className="after:absolute after:inset-0">
          {button}
          <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}

function CompanyLinks({ items }: { items: { id: string; name: string; href: string; problems: unknown[] }[] }) {
  return (
    <ul className="mb-4 flex flex-wrap gap-2">
      {items.slice(0, 8).map((c) => (
        <li key={c.id}>
          <Link
            href={c.href}
            className="flex min-h-10 items-center gap-2 rounded-md bg-secondary px-3 text-sm font-medium hover:bg-accent"
          >
            {c.name}
            <span className="font-normal text-muted-foreground tabular-nums">{c.problems.length}</span>
          </Link>
        </li>
      ))}
    </ul>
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
