'use client';

import { Search as SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { asset } from '@/lib/site';
import type { SearchGroup } from '@/lib/types';

/** Finds any lesson, problem or page. Opens with the button, Ctrl K or Cmd K. */
export function Search() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState<SearchGroup[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      setOpen((x) => !x);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open || groups) return;
    fetch(asset('search.json'))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))))
      .then(setGroups)
      .catch(() => setFailed(true));
  }, [open, groups]);

  const go = (href: string) => {
    setOpen(false);
    if (href.startsWith('http')) window.open(href, '_blank', 'noopener');
    else router.push(href);
  };
  const change = (now: boolean) => {
    setFailed(false);
    setOpen(now);
  };

  let empty = 'Loading';
  if (failed) empty = 'Search did not load. Check your connection and open it again.';
  else if (groups) empty = 'Nothing found. Try a topic such as joins, or look for DSA questions on the DSA page.';

  return (
    <>
      <Button
        variant="outline"
        aria-label="Search"
        className="rounded-full text-muted-foreground max-sm:bg-transparent! max-sm:px-2.5 max-sm:text-foreground xl:w-44 xl:justify-start"
        onClick={() => setOpen(true)}
      >
        <SearchIcon />
        <span className="max-xl:hidden">Search</span>
        <kbd className="ml-auto rounded-sm bg-card px-1.5 font-mono text-xs max-xl:hidden">Ctrl K</kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={change}
        title="Search"
        description="Find a lesson, a problem or a page"
        showCloseButton={false}
        className="top-[12vh] translate-y-0"
      >
        <CommandInput placeholder="Find a lesson, problem or page" />
        <CommandList className="max-h-[min(26rem,60vh)]">
          <CommandEmpty>{empty}</CommandEmpty>
          {groups?.map((g) => (
            <CommandGroup key={g.name} heading={g.name}>
              {g.items.map((x) => (
                <CommandItem
                  key={x.text + x.note + x.href}
                  value={`${x.text} ${x.note} ${x.href}`}
                  onSelect={() => go(x.href)}
                >
                  <span className="min-w-0 flex-1">{x.text}</span>
                  <span className="shrink-0 text-sm text-muted-foreground max-sm:hidden">{x.note}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
