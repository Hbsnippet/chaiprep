'use client';

import { useState } from 'react';
import { Legend } from '@/components/marks';
import { ProblemTable, SITE_NAMES } from '@/components/problem-table';
import { LEVELS, TOPICS } from '@/content/topics';
import { isStarred, problemDone, useProgress } from '@/lib/progress';
import { plural } from '@/lib/text';
import type { Problem } from '@/lib/types';

const PAGE = 40;
const NO_FILTERS = { text: '', site: '', topic: '', level: '', state: '' };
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

  const { text, site, topic, level, state } = filters;
  const search = text.trim().toLowerCase();
  const matches = (p: Problem) => {
    if (site && p.site !== site) return false;
    if (topic && p.topic !== topic) return false;
    if (level && p.level !== +level) return false;
    if (state === 'star' && !isStarred(progress, p.id)) return false;
    if (state === 'done' && !problemDone(progress, p)) return false;
    if (state === 'open' && problemDone(progress, p)) return false;
    return [p.title, TOPICS[p.topic], p.company, SITE_NAMES[p.site], p.words].join(' ').toLowerCase().includes(search);
  };
  const found = problems.filter(matches).sort((a, b) => a.level - b.level);

  const select = (name: keyof Filters, label: string, options: Record<string, string>, all: string) => (
    <label>
      {label}
      <select value={filters[name]} onChange={(e) => set({ [name]: e.target.value })}>
        <option value="">{all}</option>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <div className="filters">
        <label>
          Search
          <input
            type="search"
            value={text}
            placeholder="Title, topic or company"
            onChange={(e) => set({ text: e.target.value })}
          />
        </label>
        {select('site', 'Site', SITE_NAMES, 'All sites')}
        {select('topic', 'Topic', TOPICS, 'All topics')}
        {select('level', 'Level', LEVELS, 'All levels')}
        {select('state', 'Status', { open: 'Not done', done: 'Done', star: 'Saved for later' }, 'All')}
      </div>
      <div className="over">
        <p className="foot" aria-live="polite">
          {plural(found.length, 'problem')}, {found.filter((p) => problemDone(progress, p)).length} done
        </p>
        <Legend />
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
        <p className="mid">
          <button type="button" className="btn line" onClick={() => setShow(show + PAGE)}>
            Show 40 more
          </button>
        </p>
      )}
    </>
  );
}
