import Link from 'next/link';
import { Container } from '@/components/layout';
import { Logo } from '@/components/logo';
import { LISTS } from '@/content/practice-lists';
import { paths, REPO_URL, SITE_NAME } from '@/lib/site';

const LINKS: Record<string, [text: string, href: string][]> = {
  Learn: [
    ['All lessons', paths.lessons],
    ['Business analyst path', paths.baPath],
    ['Compare SQL types', paths.sqlTypes],
  ],
  Practise: [
    ['DSA problems', paths.dsa],
    ['SQL problems', paths.problems],
    ...LISTS.map((l): [string, string] => [l.title, paths.list(l.id)]),
    ['Fix the query', paths.fixes],
    ['Questions by company', paths.companies],
    ['Datasets', paths.datasets],
    ['Interview questions', paths.interview],
    ['Mock round', paths.mock],
  ],
  More: [
    ['Your progress', paths.progress],
    ['Use your own CSV', paths.ownCsv],
    ['Source code', REPO_URL],
  ],
};

export function Footer() {
  return (
    <footer className="mt-10 border-t bg-card">
      <Container className="py-12">
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="sm:col-span-3 lg:col-span-1">
            <Link href={paths.home} className="flex w-fit items-center gap-2.5 text-lg font-semibold tracking-tight">
              <Logo />
              {SITE_NAME}
            </Link>
            <p className="mt-3 max-w-xs text-muted-foreground">
              LeetCode DSA and SQL questions by company, with free matches for most Premium ones. No account needed.
            </p>
          </div>
          {Object.entries(LINKS).map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-3 text-base">{title}</h2>
              <ul>
                {links.map(([text, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-block py-1.5 text-muted-foreground hover:text-foreground hover:underline"
                    >
                      {text}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="prose-links mt-10 space-y-2 border-t pt-6 text-sm text-muted-foreground">
          <p>
            Queries run in your browser with SQLite, through <a href="https://github.com/sql-js/sql.js">sql.js</a> (MIT
            licence).
          </p>
          <p>
            Data: Online Retail II by D. Chen and Online Shoppers Purchasing Intention by C. Sakar and Y. Kastro, from
            the UCI Machine Learning Repository, under{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, changed for practice.
          </p>
        </div>
      </Container>
    </footer>
  );
}
