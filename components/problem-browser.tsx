'use client';

import { Search } from 'lucide-react';
import { useState } from 'react';
import { ProblemTable, SITE_NAMES } from '@/components/problem-table';
import { CompanyPicker } from '@/components/company-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { LEVELS, TOPICS } from '@/content/topics';
import { companiesOf, otherNames } from '@/lib/companies';
import { isStarred, problemDone, useProgress } from '@/lib/progress';
import { plural } from '@/lib/text';
import type { Problem } from '@/lib/types';

const PAGE = 40;
const NO_FILTERS = { text: '', company: '', site: '', topic: '', level: '', state: '' };
type Filters = typeof NO_FILTERS;
let remembered = NO_FILTERS; // kept while moving between pages

/** The problem table with search and filters. */
export function ProblemBrowser({ problems }: { problems: Problem[] }) {
  const progress = useProgress();
  const [filters, setFilters] = useState(remembered);
  const [show, setShow] = useState(PAGE);
  const set = (change: Partial<Filters>) => {
    remembered = { ...filters, ...change };
    setFilters(remembered);
    setShow(PAGE);
  };

  const { text, company, site, topic, level, state } = filters;
  const search = text.trim().toLowerCase();
  const matches = (p: Problem) => {
    if (company && !companiesOf(p).includes(company)) return false;
    if (site === 'premium' ? !p.premium : site && p.site !== site) return false;
    if (topic && p.topic !== topic) return false;
    if (level && p.level !== +level) return false;
    if (state === 'star' && !isStarred(progress, p.id)) return false;
    if (state === 'done' && !problemDone(progress, p)) return false;
    if (state === 'open' && problemDone(progress, p)) return false;
    return [p.title, TOPICS[p.topic], ...companiesOf(p).flatMap((c) => [c, otherNames(c)]), SITE_NAMES[p.site], p.words]
      .join(' ')
      .toLowerCase()
      .includes(search);
  };
  const found = problems.filter(matches).sort((a, b) => a.level - b.level);

  const select = (name: keyof Filters, label: string, options: Record<string, string>, all: string) => (
    <NativeSelect
      aria-label={label}
      className="bg-card"
      value={filters[name]}
      onChange={(e) => set({ [name]: e.target.value })}
    >
      <NativeSelectOption value="">{all}</NativeSelectOption>
      {Object.entries(options).map(([value, text]) => (
        <NativeSelectOption key={value} value={value}>
          {text}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 *:w-full sm:flex sm:flex-wrap sm:*:w-auto">
        <div className="relative col-span-2 sm:min-w-64 sm:flex-1">
          <Search className="absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            aria-label="Search problems"
            className="bg-card pl-9"
            value={text}
            placeholder="Title or topic"
            onChange={(e) => set({ text: e.target.value })}
          />
        </div>
        <CompanyPicker problems={problems} value={company} onChange={(company) => set({ company })} />
        {select('site', 'Site', { ...SITE_NAMES, premium: 'LeetCode Premium' }, 'All sites')}
        {select('topic', 'Topic', TOPICS, 'All topics')}
        {select('level', 'Level', LEVELS, 'All levels')}
        {select('state', 'Status', { open: 'Not done', done: 'Done', star: 'Saved for later' }, 'Any status')}
      </div>
      <p className="my-4 text-sm text-muted-foreground" aria-live="polite">
        {plural(found.length, 'problem')}, {found.filter((p) => problemDone(progress, p)).length} done
      </p>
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
