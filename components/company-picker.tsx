'use client';

import { Check, ChevronDown, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { otherNames } from '@/lib/companies';
import type { ListedProblem } from '@/lib/types';
import { cn } from '@/lib/utils';

type Props = { problems: ListedProblem[]; loading?: boolean; value: string; onChange: (company: string) => void };

/** Plain matching: cmdk's own also finds letters that are far apart, so "goo" would bring up JD.com. */
const contains = (name: string, typed: string, also: string[] = []) =>
  [name, also.join(' ')].join(' ').toLowerCase().includes(typed.trim().toLowerCase()) ? 1 : 0;

/** A filter you type into: "goo" finds Google. The number is how many problems that company has here. */
export function CompanyPicker({ problems, loading, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const companies = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of loading ? [] : problems)
      for (const name of p.companies) counts.set(name, (counts.get(name) ?? 0) + 1);
    return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
  }, [problems, loading]);
  const pick = (name: string) => {
    onChange(name);
    setOpen(false);
  };
  const tick = (on: boolean) => <Check className={cn(!on && 'invisible')} />;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label={value ? `Company: ${value}` : 'Company'}
          className="h-10 justify-between border border-input bg-card px-3 font-normal shadow-xs dark:bg-input/30"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Search className="text-muted-foreground" />
            <span className={cn('truncate', !value && 'text-muted-foreground')}>{value || 'Search companies'}</span>
          </span>
          <ChevronDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-64 p-0">
        <Command filter={contains}>
          <CommandInput placeholder="Type a company, like Google" aria-label="Company name" />
          <CommandList>
            <CommandEmpty>{loading ? 'Loading' : 'No questions from this company yet.'}</CommandEmpty>
            {value && (
              <CommandItem value="All companies" className="min-h-10" onSelect={() => pick('')}>
                {tick(false)}
                All companies
              </CommandItem>
            )}
            {companies.map(([name, count]) => (
              <CommandItem
                key={name}
                value={name}
                keywords={otherNames(name).split(' ')}
                className="min-h-10"
                onSelect={() => pick(name)}
              >
                {tick(name === value)}
                <span className="flex-1">{name}</span>
                <span className="text-muted-foreground tabular-nums">{count}</span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
