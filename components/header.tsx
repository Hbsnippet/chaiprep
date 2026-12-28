'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Logo } from '@/components/icons';
import { startLogin } from '@/lib/account';
import { theme, useMedia } from '@/lib/browser';
import { countDone, useProgress, useSaveStatus } from '@/lib/progress';
import { paths } from '@/lib/site';

const NAV: { href: string; text: string; also?: string[] }[] = [
  { href: paths.problems, text: 'Problems' },
  { href: paths.lessons, text: 'Lessons', also: [paths.baPath, paths.sqlTypes, '/test/'] },
  { href: paths.datasets, text: 'Datasets' },
  { href: paths.interview, text: 'Spoken' },
  { href: paths.mock, text: 'Mock' },
];

export function Header() {
  const path = usePathname();
  const status = useSaveStatus();
  const done = countDone(useProgress());
  useEffect(() => void startLogin(), []);
  return (
    <header>
      <Link className="brand" href={paths.home}>
        <Logo />
        Sqlprep
      </Link>
      <nav aria-label="Main">
        {NAV.map(({ href, text, also = [] }) => {
          const here = [href, ...also].some((p) => path.startsWith(p));
          return (
            <Link key={href} href={href} aria-current={here ? 'page' : undefined}>
              {text}
            </Link>
          );
        })}
      </nav>
      <div className="right">
        <ThemeButton />
        <Link className="badge" href={paths.progress}>
          {status === 'account' ? 'Signed in' : 'Guest'}, {done} done
        </Link>
      </div>
    </header>
  );
}

function ThemeButton() {
  const chosen = theme.use();
  const deviceDark = useMedia('(prefers-color-scheme: dark)');
  const dark = chosen === 'auto' ? deviceDark : chosen === 'dark';
  const change = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    theme.set(next);
  };
  return (
    <button type="button" className="theme" aria-label={dark ? 'Use light mode' : 'Use dark mode'} onClick={change}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" strokeLinejoin="round" />
        )}
      </svg>
    </button>
  );
}
