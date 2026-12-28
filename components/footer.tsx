import Link from 'next/link';
import { Logo } from '@/components/icons';
import { Wordmark } from '@/components/pictures';
import { paths } from '@/lib/site';

const LINKS: Record<string, [text: string, href: string][]> = {
  Learn: [
    ['All lessons', paths.lessons],
    ['Business analyst path', paths.baPath],
    ['Compare SQL types', paths.sqlTypes],
  ],
  Practise: [
    ['Problems', paths.problems],
    ['Datasets', paths.datasets],
    ['Spoken questions', paths.interview],
    ['Mock round', paths.mock],
  ],
  More: [
    ['Your progress', paths.progress],
    ['Use your own CSV', paths.ownCsv],
    ['Source code', 'https://github.com/Hbsnippet/sqlprep'],
  ],
};

export function Footer() {
  return (
    <footer>
      <div className="foot-in">
        <div className="foot-top">
          <div className="foot-me">
            <Link className="brand" href={paths.home}>
              <Logo />
              Sqlprep
            </Link>
            <p>Learn SQL, solve real problems and practise the interview. Free, with no account needed.</p>
          </div>
          {Object.entries(LINKS).map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2>{title}</h2>
              {links.map(([text, href]) => (
                <Link key={href} href={href}>
                  {text}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <Wordmark />
        <div className="foot-end">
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
      </div>
    </footer>
  );
}
