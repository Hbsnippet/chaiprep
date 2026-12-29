'use client';

import { useEffect, useState } from 'react';
import { ProblemBrowser } from '@/components/problem-browser';
import { readDsa } from '@/lib/dsa-rows';
import { asset } from '@/lib/site';
import type { DsaProblem } from '@/lib/types';

let whole: DsaProblem[] | null = null; // kept while moving between pages

type Props = { first: DsaProblem[]; total: number; topics: string[]; company?: string };

/** The DSA list. first: the rows that are in the page already, so there is something to read at once. */
export function DsaBrowser({ first, total, topics, company = '' }: Props) {
  const [all, setAll] = useState(whole);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (whole) return;
    fetch(asset('dsa.json'))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))))
      .then((data) => setAll((whole = readDsa(data))))
      .catch(() => setFailed(true));
  }, []);
  return (
    <ProblemBrowser
      problems={all ?? first}
      list={'dsa' + company}
      topics={topics}
      company={company}
      named
      loading={all ? undefined : { total, failed }}
    />
  );
}
