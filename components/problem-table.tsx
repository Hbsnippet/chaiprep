'use client';

import { ExternalLink, Languages, Star } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { LevelBadge, Mark } from '@/components/marks';
import { Button } from '@/components/ui/button';
import { groupsOf } from '@/content/topics';
import { companyText } from '@/lib/companies';
import { flag, isStarred, problemDone, useProgress, type Progress as Saved } from '@/lib/progress';
import { SITE_NAME } from '@/lib/site';
import type { DsaProblem, ListedProblem, Problem } from '@/lib/types';
import { cn } from '@/lib/utils';

export const SITE_NAMES = { us: SITE_NAME, lc: 'LeetCode', dl: 'DataLemur', hr: 'HackerRank', nc: 'NowCoder' };

/** The table of problems. Ours are marked by solving them; the rest are ticked by hand. */
export function ProblemTable({ problems, empty }: { problems: ListedProblem[]; empty?: string }) {
  const progress = useProgress();
  return (
    <div className="overflow-hidden panel">
      {problems.some((p) => 'chinese' in p && p.chinese) && (
        <p className="flex gap-2 border-b px-4 py-3 text-sm text-muted-foreground">
          <Languages className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            To read a Chinese site in Chrome, open its three dots menu and choose Translate. The line under each problem
            says what it asks.
          </span>
        </p>
      )}
      <div
        aria-hidden="true"
        className="hidden grid-cols-[2.5rem_1fr_10rem_5rem_2.5rem] items-center gap-4 border-b px-4 py-3 text-sm font-medium text-muted-foreground md:grid"
      >
        <span>Done</span>
        <span>Problem</span>
        <span>Topic</span>
        <span>Level</span>
        <span>Save</span>
      </div>
      <ul data-problems="">
        {problems.map((p) => (
          <ProblemRow key={p.id} problem={p} progress={progress} />
        ))}
        {!problems.length && <li className="px-4 py-12 text-center text-muted-foreground">{empty}</li>}
      </ul>
    </div>
  );
}

function ProblemRow({ problem: p, progress }: { problem: ListedProblem; progress: Saved }) {
  const done = problemDone(progress, p);
  const starred = isStarred(progress, p.id);
  // only something ticked just now bounces, not everything that was done before
  const [ticked, setTicked] = useState(false);
  const [starTapped, setStarTapped] = useState(false);
  // the sign for another site stays on the same line as the last word
  const cut = p.title.lastIndexOf(' ') + 1;
  const [start, last] = [p.title.slice(0, cut), p.title.slice(cut)];
  const link =
    'font-medium after:absolute after:inset-0 hover:underline hover:decoration-foreground/40 hover:underline-offset-4';
  return (
    <li className="relative grid grid-cols-[2.5rem_1fr_auto_2.5rem] items-center gap-x-2 px-2 py-2.5 even:bg-muted/60 hover:bg-accent/70 sm:px-4 md:grid-cols-[2.5rem_1fr_10rem_5rem_2.5rem] md:gap-x-4">
      {p.site === 'us' ? (
        <span className="grid place-items-center">
          <Mark kind={done ? 'done' : progress.tries[p.id] ? 'tried' : 'open'} />
        </span>
      ) : (
        <Button
          variant="ghost"
          size="icon"
          className="z-10"
          aria-pressed={done}
          aria-label={`Mark ${p.title} as done`}
          title="Mark as done"
          onClick={() => {
            setTicked(true);
            flag('ext', p.id, !done);
          }}
        >
          <Mark kind={done ? 'done' : 'open'} decorative className={ticked && done ? 'pop' : undefined} />
        </Button>
      )}
      <div className="min-w-0">
        {p.site === 'us' ? (
          <Link href={p.href} className={link}>
            {p.title}
          </Link>
        ) : (
          <a href={p.href} target="_blank" rel="noopener" className={link}>
            {start}
            <span className="whitespace-nowrap">
              {last}
              <ExternalLink
                className="ml-1.5 inline size-3.5 text-muted-foreground"
                aria-label="opens the other site"
              />
            </span>
          </a>
        )}
        <Note problem={p} />
      </div>
      <span className="hidden text-sm text-muted-foreground md:block">{groupsOf(p)[0]}</span>
      <LevelBadge level={p.level} />
      <Button
        variant="ghost"
        size="icon"
        className="z-10"
        aria-pressed={starred}
        aria-label={`Save ${p.title} for later`}
        title="Save for later"
        onClick={() => {
          setStarTapped(true);
          flag('star', p.id, !starred);
        }}
      >
        <Star className={cn('size-4.5 text-input', starred && 'fill-star text-star', starTapped && starred && 'pop')} />
      </Button>
    </li>
  );
}

/** The small print under a title: the site, the companies, and what opens for a locked problem. */
function Note({ problem: p }: { problem: ListedProblem }) {
  if ('groups' in p) {
    if (p.premium) return <FreeNote problem={p} />;
    return <p className="text-sm text-muted-foreground">{companyText(p.companies) || SITE_NAMES[p.site]}</p>;
  }
  if (p.premium) return <PremiumNote problem={p} />;
  return (
    <p className="text-sm text-muted-foreground">
      {[SITE_NAMES[p.site], companyText(p.companies), p.chinese && 'Chinese site'].filter(Boolean).join(' · ')}
      {p.hint && (
        <>
          <span className="mt-1 block text-foreground/85">{p.hint}</span>
        </>
      )}
    </p>
  );
}

/** Under a Premium problem in the DSA list: the free question that opens instead. */
function FreeNote({ problem: { free, companies } }: { problem: DsaProblem }) {
  return (
    <p className="text-sm text-muted-foreground">
      {['LeetCode Premium', companyText(companies)].filter(Boolean).join(' · ')}
      <br />
      {!free && 'Locked on LeetCode'}
      {free?.same && <span className="text-foreground/85">Same question, free on {free.site}</span>}
      {free && !free.same && `Similar, free on ${free.site}: ${free.title}`}
    </p>
  );
}

/** Under a LeetCode Premium problem: which question on another site opens instead, and what it asks. */
function PremiumNote({ problem: { hint, chinese, english, companies } }: { problem: Problem }) {
  let text = 'Locked on LeetCode';
  if (chinese) text = 'Similar on NowCoder · Chinese site';
  else if (hint) text = 'Similar on LintCode · in English';
  else if (english) text = 'Opens a close match on DataLemur';
  return (
    <p className="text-sm text-muted-foreground">
      {['LeetCode Premium', companyText(companies)].filter(Boolean).join(' · ')}
      <br />
      {text}
      {hint && (
        <>
          <span className="mt-1 block text-foreground/85">{hint}</span>
        </>
      )}
      {hint && english && (
        <>
          <br />
          <a
            href={english}
            target="_blank"
            rel="noopener"
            className="relative z-10 text-link underline-offset-4 hover:underline"
          >
            Close match in English on DataLemur
          </a>
        </>
      )}
    </p>
  );
}
