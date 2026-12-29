'use client';

import { CircleUserRound, Menu, Moon, Sun } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FaGithub } from 'react-icons/fa6';
import { Container } from '@/components/layout';
import { Logo } from '@/components/logo';
import { Search } from '@/components/search';
import { AccountButton } from '@/components/sign-in';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { loginOn, startLogin } from '@/lib/account';
import { theme, useMedia } from '@/lib/browser';
import { countDone, useProgress, useSaveStatus } from '@/lib/progress';
import { paths, REPO_URL } from '@/lib/site';
import { cn } from '@/lib/utils';

const NAV: { href: string; text: string; also?: string[] }[] = [
  { href: paths.lessons, text: 'Learn', also: [paths.baPath, paths.sqlTypes, '/test/'] },
  { href: paths.problems, text: 'Problems', also: [paths.fixes, paths.companies] },
  { href: paths.lists, text: 'Lists' },
  { href: paths.datasets, text: 'Datasets' },
  { href: paths.interview, text: 'Interview questions' },
  { href: paths.mock, text: 'Mock round' },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const stars = useStars();
  useEffect(() => void startLogin(), []);

  const links = (className: string, onClick?: () => void) =>
    NAV.map(({ href, text, also = [] }) => {
      const here = [href, ...also].some((p) => path.startsWith(p));
      return (
        <Link
          key={href}
          href={href}
          onClick={onClick}
          aria-current={here ? 'page' : undefined}
          className={cn(
            'rounded-md font-medium whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground',
            className,
            here && 'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          {text}
        </Link>
      );
    });

  return (
    <header className="sticky top-0 z-30 border-b bg-card">
      <Container className="flex h-16 items-center gap-2">
        <Link
          href={paths.home}
          className="flex items-center gap-2.5 text-lg font-semibold tracking-tight sm:mr-2 xl:mr-4"
        >
          <Logo />
          Sqlprep
        </Link>
        <nav aria-label="Main" className="hidden gap-1 text-[0.95rem] lg:flex">
          {links('px-2 py-2')}
        </nav>
        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <Search />
          <StarLink stars={stars} />
          <ThemeButton />
          <ProgressLink />
          <AccountButton />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent className="gap-0" aria-describedby={undefined}>
              <SheetHeader className="border-b">
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Main" className="flex flex-col gap-1 p-3 text-lg">
                {links('px-3 py-3', () => setOpen(false))}
                <Link
                  href={paths.progress}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-3 font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  Your progress
                </Link>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener"
                  className="flex items-center gap-2 rounded-md px-3 py-3 font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <FaGithub className="size-5" aria-hidden="true" />
                  Star us on GitHub
                  <span className="ml-auto tabular-nums">{stars}</span>
                </a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}

/** The number of GitHub stars right now, such as 12 or 1.2K. Empty until it loads, or if GitHub does not answer. */
function useStars() {
  const [stars, setStars] = useState('');
  useEffect(() => {
    fetch(REPO_URL.replace('https://github.com/', 'https://api.github.com/repos/'))
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((repo) => setStars(Intl.NumberFormat('en', { notation: 'compact' }).format(repo.stargazers_count)))
      .catch(() => {}); // the logo and link still work without the number
  }, []);
  return stars;
}

/** Opens the repository, where people can star it. On phones it is in the menu instead. */
function StarLink({ stars }: { stars: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild variant="ghost" className="rounded-full max-sm:hidden dark:hover:bg-accent">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener"
            aria-label={stars ? `Star Sqlprep on GitHub, stars: ${stars}` : 'Star Sqlprep on GitHub'}
          >
            <FaGithub className="size-5" aria-hidden="true" />
            {stars && <span className="tabular-nums">{stars}</span>}
          </a>
        </Button>
      </TooltipTrigger>
      <TooltipContent>Star on GitHub</TooltipContent>
    </Tooltip>
  );
}

function ProgressLink() {
  const signedIn = useSaveStatus() === 'account';
  const done = countDone(useProgress());
  return (
    // On phones the account button takes this place, and the menu has a link to the progress page
    <Button asChild variant="ghost" data-badge="" className={cn('max-sm:px-2.5', loginOn && 'max-sm:hidden')}>
      <Link href={paths.progress} title={signedIn ? 'Signed in' : 'Guest: progress is saved in this browser'}>
        <CircleUserRound className="size-5" />
        <span>
          <span className="sr-only">{signedIn ? 'Signed in' : 'Guest'}, </span>
          {done}
          <span className="max-sm:sr-only lg:sr-only"> done</span>
        </span>
      </Link>
    </Button>
  );
}

function ThemeButton() {
  const chosen = theme.use();
  const deviceDark = useMedia('(prefers-color-scheme: dark)');
  const dark = chosen === 'auto' ? deviceDark : chosen === 'dark';
  useEffect(() => {
    // Reads the choice itself: while the page starts up, `chosen` is still what the server rendered.
    // Until someone presses the button, follow the device, also when it changes at sunset.
    const device = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const now = theme.get();
      document.documentElement.dataset.theme = now === 'auto' ? (device.matches ? 'dark' : 'light') : now;
    };
    apply();
    device.addEventListener('change', apply);
    return () => device.removeEventListener('change', apply);
  }, [chosen]);
  const change = () => theme.set(dark ? 'light' : 'dark');
  return (
    <Button variant="ghost" size="icon" aria-label={dark ? 'Use light mode' : 'Use dark mode'} onClick={change}>
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </Button>
  );
}
