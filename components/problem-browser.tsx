'use client';

import { X } from 'lucide-react';
import { useState } from 'react';
import { CompanyPicker } from '@/components/company-picker';
import { ProblemTable } from '@/components/problem-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { groupsOf, LEVELS, TOPIC_GROUPS } from '@/content/topics';
import { isStarred, problemDone, useProgress } from '@/lib/progress';
import { plural } from '@/lib/text';
import type { ListedProblem } from '@/lib/types';

const PAGE = 40;
const NO_FILTERS = { name: '', company: '', access: '', topic: '', level: '', state: '' };
type Filters = typeof NO_FILTERS;
const remembered: Record<string, Filters> = {}; // for each list, kept while moving between pages
const SQL_TOPICS = TOPIC_GROUPS.map((g) => g.name);

type Props = {
  problems: ListedProblem[];
  /** The key its filters are remembered by. */
  list?: string;
  topics?: string[];
  /** Picked when the page opens. */
  company?: string;
  /** Adds a box to find a problem by its name, and keeps the order the problems came in. */
  named?: boolean;
  /** Set while only the first problems are here: how many there will be. */
  loading?: { total: number; failed: boolean };
};

/** The problem table with its five filters. SQL titles are found with the search in the header. */
export function ProblemBrowser({
  problems,
  list = 'sql',
  topics = SQL_TOPICS,
  company: opensWith = '',
  named,
  loading,
}: Props) {
  const progress = useProgress();
  const [filters, setFilters] = useState(remembered[list] ?? { ...NO_FILTERS, company: opensWith });
  const [show, setShow] = useState(PAGE);
  const set = (change: Partial<Filters>) => {
    const next = { ...filters, ...change };
    remembered[list] = next;
    setFilters(next);
    setShow(PAGE);
  };

  const { name, company, access, topic, level, state } = filters;
  const typed = name.trim().toLowerCase();
  const matches = (p: ListedProblem) => {
    if (typed && !p.title.toLowerCase().includes(typed)) return false;
    if (company && !p.companies.includes(company)) return false;
    if (access && (access === 'premium') !== !!p.premium) return false;
    if (topic && !groupsOf(p).includes(topic)) return false;
    if (level && p.level !== +level) return false;
    if (state === 'star' && !isStarred(progress, p.id)) return false;
    if (state === 'done' && !problemDone(progress, p)) return false;
    if (state === 'open' && problemDone(progress, p)) return false;
    return true;
  };
  // before the whole list is here, a filter would find too little
  const waiting = !!loading && Object.values(filters).some((x) => x && x !== opensWith);
  const found = waiting ? [] : problems.filter(matches);
  if (!named) found.sort((a, b) => a.level - b.level);

  const select = (name: 'level' | 'topic' | 'state', label: string, options: [value: string, text: string][]) => (
    <NativeSelect
      aria-label={label}
      className="bg-card"
      value={filters[name]}
      onChange={(e) => set({ [name]: e.target.value })}
    >
      <NativeSelectOption value="">{label}</NativeSelectOption>
      {options.map(([value, text]) => (
        <NativeSelectOption key={value} value={value}>
          {text}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );

  return (
    <div>
      {named && (
        <Input
          type="search"
          aria-label="Problem name or number"
          placeholder="Problem name or number, like Two Sum"
          className="mb-2 bg-card"
          value={name}
          onChange={(e) => set({ name: e.target.value })}
        />
      )}
      <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
        <CompanyPicker
          problems={problems}
          loading={!!loading}
          value={company}
          onChange={(company) => set({ company })}
        />
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          aria-label="Free or Premium"
          className="w-full bg-card *:flex-1 lg:w-auto lg:*:flex-none"
          value={access || 'all'}
          onValueChange={(x) => x && set({ access: x === 'all' ? '' : x })}
        >
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          <ToggleGroupItem value="free">Free</ToggleGroupItem>
          <ToggleGroupItem value="premium">Premium</ToggleGroupItem>
        </ToggleGroup>
        <div className="grid grid-cols-3 gap-2 *:w-full lg:flex lg:*:w-auto">
          {select('level', 'Level', Object.entries(LEVELS))}
          {select(
            'topic',
            'Topic',
            topics.map((t) => [t, t]),
          )}
          {select('state', 'Status', [
            ['open', 'Not done'],
            ['done', 'Done'],
            ['star', 'Saved'],
          ])}
        </div>
      </div>
      <div className="my-2 flex min-h-10 items-center justify-between gap-4 text-sm text-muted-foreground">
        <p aria-live="polite">
          {plural(loading && !waiting ? loading.total : found.length, 'problem')},{' '}
          {found.filter((p) => problemDone(progress, p)).length} done
        </p>
        {Object.values(filters).some(Boolean) && (
          <Button variant="ghost" onClick={() => set(NO_FILTERS)}>
            <X />
            Clear filters
          </Button>
        )}
      </div>
      <ProblemTable
        problems={found.slice(0, show)}
        empty={
          waiting
            ? loading.failed
              ? 'The full list did not load. Check your connection and reload the page.'
              : 'Loading the full list'
            : state === 'star'
              ? 'Nothing saved yet. Tap the star on a problem to keep it here.'
              : 'No problems match. Clear a filter to see more.'
        }
      />
      {found.length > show && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={() => setShow(show + PAGE)}>
            Show 40 more
          </Button>
        </div>
      )}
    </div>
  );
}
