'use client';

import { ExternalLink, Star } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { LevelBadge, Mark } from '@/components/marks';
import { Button } from '@/components/ui/button';
import { topicGroup } from '@/content/topics';
import { companyText } from '@/lib/companies';
import { flag, isStarred, problemDone, useProgress, type Progress as Saved } from '@/lib/progress';
import type { Problem } from '@/lib/types';
import { cn } from '@/lib/utils';

export const SITE_NAMES = { us: 'Sqlprep', lc: 'LeetCode', dl: 'DataLemur', hr: 'HackerRank', nc: 'NowCoder' };

/** The table of problems. Ours are marked by solving them; the rest are ticked by hand. */
export function ProblemTable({ problems, empty }: { problems: Problem[]; empty?: string }) {
  const progress = useProgress();
  return (
    <div className="overflow-hidden panel">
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

function ProblemRow({ problem: p, progress }: { problem: Problem; progress: Saved }) {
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
        {p.premium ? (
          <PremiumNote problem={p} />
        ) : (
          <p className="text-sm text-muted-foreground">
            {[SITE_NAMES[p.site], companyText(p.companies)].filter(Boolean).join(' · ')}
          </p>
        )}
      </div>
      <span className="hidden text-sm text-muted-foreground md:block">{topicGroup(p.topic)}</span>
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

/** Under a LeetCode Premium problem: which question on another site opens instead. */
function PremiumNote({ problem: { similar, english, companies } }: { problem: Problem }) {
  let text = 'Locked on LeetCode';
  if (similar) text = `Similar on NowCoder: ${similar.title}`;
  else if (english) text = 'Opens a close match on DataLemur';
  return (
    <p className="text-sm text-muted-foreground">
      {['LeetCode Premium', companyText(companies)].filter(Boolean).join(' · ')}
      <br />
      {text}
      {similar && english && (
        <>
          {'. '}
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
