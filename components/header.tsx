'use client';

import { CircleUserRound, Menu, Moon, Sun } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Container } from '@/components/layout';
import { Logo } from '@/components/logo';
import { Search } from '@/components/search';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { startLogin } from '@/lib/account';
import { theme, useMedia } from '@/lib/browser';
import { countDone, useProgress, useSaveStatus } from '@/lib/progress';
import { paths } from '@/lib/site';
import { cn } from '@/lib/utils';

const NAV: { href: string; text: string; also?: string[] }[] = [
  { href: paths.lessons, text: 'Learn', also: [paths.baPath, paths.sqlTypes, '/test/'] },
  { href: paths.problems, text: 'Problems' },
  { href: paths.datasets, text: 'Datasets' },
  { href: paths.interview, text: 'Interview questions' },
  { href: paths.mock, text: 'Mock round' },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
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
            'rounded-md font-medium text-muted-foreground hover:bg-muted hover:text-foreground',
            className,
            here && 'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          {text}
        </Link>
      );
    });

  return (
    <header className="sticky top-0 z-30 border-b bg-background">
      <Container className="flex h-16 items-center gap-2">
        <Link href={paths.home} className="mr-4 flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <Logo />
          Sqlprep
        </Link>
        <nav aria-label="Main" className="hidden gap-1 text-[0.95rem] lg:flex">
          {links('px-3 py-2')}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Search />
          <ThemeButton />
          <ProgressLink />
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
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}

function ProgressLink() {
  const signedIn = useSaveStatus() === 'account';
  const done = countDone(useProgress());
  return (
    <Button asChild variant="ghost" data-badge="">
      <Link href={paths.progress} title={signedIn ? 'Signed in' : 'Guest: progress is saved in this browser'}>
        <CircleUserRound className="size-5" />
        <span>
          <span className="max-sm:sr-only">{signedIn ? 'Signed in' : 'Guest'}, </span>
          {done} done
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
