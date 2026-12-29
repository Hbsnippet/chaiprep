'use client';

import { X } from 'lucide-react';
import { useState } from 'react';
import { CompanyPicker } from '@/components/company-picker';
import { ProblemTable } from '@/components/problem-table';
import { Button } from '@/components/ui/button';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { LEVELS, TOPIC_GROUPS, topicGroup } from '@/content/topics';
import { isStarred, problemDone, useProgress } from '@/lib/progress';
import { plural } from '@/lib/text';
import type { Problem } from '@/lib/types';

const PAGE = 40;
const NO_FILTERS = { company: '', access: '', topic: '', level: '', state: '' };
type Filters = typeof NO_FILTERS;
let remembered = NO_FILTERS; // kept while moving between pages

/** The problem table with its five filters. Titles are found with the search in the header. */
export function ProblemBrowser({ problems }: { problems: Problem[] }) {
  const progress = useProgress();
  const [filters, setFilters] = useState(remembered);
  const [show, setShow] = useState(PAGE);
  const set = (change: Partial<Filters>) => {
    remembered = { ...filters, ...change };
    setFilters(remembered);
    setShow(PAGE);
  };

  const { company, access, topic, level, state } = filters;
  const matches = (p: Problem) => {
    if (company && !p.companies.includes(company)) return false;
    if (access && (access === 'premium') !== !!p.premium) return false;
    if (topic && topicGroup(p.topic) !== topic) return false;
    if (level && p.level !== +level) return false;
    if (state === 'star' && !isStarred(progress, p.id)) return false;
    if (state === 'done' && !problemDone(progress, p)) return false;
    if (state === 'open' && problemDone(progress, p)) return false;
    return true;
  };
  const found = problems.filter(matches).sort((a, b) => a.level - b.level);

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
      <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
        <CompanyPicker problems={problems} value={company} onChange={(company) => set({ company })} />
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
            TOPIC_GROUPS.map((g) => [g.name, g.name]),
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
          {plural(found.length, 'problem')}, {found.filter((p) => problemDone(progress, p)).length} done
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
          state === 'star'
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
