'use client';

import Link from 'next/link';
import { Star, Tick } from '@/components/marks';
import { LEVELS, TOPICS } from '@/content/topics';
import { flag, isStarred, problemDone, useProgress, type Progress } from '@/lib/progress';
import type { Problem } from '@/lib/types';

export const SITE_NAMES = { us: 'Sqlprep', lc: 'LeetCode', dl: 'DataLemur', hr: 'HackerRank' };

/** The table of problems. Ours are marked by solving them; the rest are ticked by hand. */
export function ProblemTable({ problems, empty }: { problems: Problem[]; empty?: string }) {
  const progress = useProgress();
  return (
    <div className="table">
      <div className="thead" aria-hidden="true">
        <span>Done</span>
        <span>Title</span>
        <span>Source</span>
        <span>Topic</span>
        <span>Level</span>
        <span>Save</span>
      </div>
      <ul className="list probs">
        {problems.map((p) => (
          <ProblemRow key={p.id} problem={p} progress={progress} />
        ))}
        {!problems.length && <li className="none">{empty}</li>}
      </ul>
    </div>
  );
}

function ProblemRow({ problem: p, progress }: { problem: Problem; progress: Progress }) {
  const done = problemDone(progress, p);
  const starred = isStarred(progress, p.id);
  const text = (
    <>
      <span className="t">{p.title}</span>
      <span className="m">{SITE_NAMES[p.site] + (p.company ? ', ' + p.company : '')}</span>
    </>
  );
  return (
    <li>
      {p.site === 'us' ? (
        <Tick done={done} tried={!!progress.tries[p.id]} />
      ) : (
        <button
          type="button"
          className="tk"
          aria-pressed={done}
          aria-label={`Mark ${p.title} as done`}
          title="Mark as done"
          onClick={() => flag('ext', p.id, !done)}
        >
          <Tick done={done} decorative />
        </button>
      )}
      {p.site === 'us' ? (
        <Link href={p.href}>{text}</Link>
      ) : (
        <a href={p.href} target="_blank" rel="noopener">
          {text}
        </a>
      )}
      <span className="m tp">{TOPICS[p.topic]}</span>
      <span className={`pill lv${p.level}`}>{LEVELS[p.level]}</span>
      <button
        type="button"
        className="st"
        aria-pressed={starred}
        aria-label={`Save ${p.title} for later`}
        title="Save for later"
        onClick={() => flag('star', p.id, !starred)}
      >
        <Star />
      </button>
    </li>
  );
}

type Counted = Pick<Problem, 'id' | 'site' | 'level'>;
/** 3/153 Done, 2/72 Easy and so on. */
export function ProblemTotals({ problems }: { problems: Counted[] }) {
  const progress = useProgress();
  return (
    <p className="counts" aria-live="polite">
      {([0, 1, 2, 3] as const).map((level) => {
        const list = problems.filter((p) => !level || p.level === level);
        return (
          <span key={level}>
            <b>{list.filter((p) => problemDone(progress, p)).length}</b>/{list.length}{' '}
            <small>{level ? LEVELS[level] : 'Done'}</small>
          </span>
        );
      })}
    </p>
  );
}

/** One dot for each problem, green when done. */
export function ProblemDots({ problems }: { problems: Counted[] }) {
  const progress = useProgress();
  const cols = 40;
  const path = (done: boolean) =>
    problems
      .map((p, i) => (problemDone(progress, p) === done ? `M${(i % cols) + 0.5} ${Math.floor(i / cols) + 0.5}h0` : ''))
      .join('');
  return (
    <div className="matrix">
      <svg
        className="dots"
        viewBox={`0 0 ${Math.min(problems.length, cols)} ${Math.ceil(problems.length / cols)}`}
        role="img"
        aria-label={`${problems.filter((p) => problemDone(progress, p)).length} of ${problems.length} done`}
      >
        <path className="e0" d={path(false)} />
        <path className="h0" d={path(true)} />
      </svg>
    </div>
  );
}
