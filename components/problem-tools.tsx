'use client';

import { ChevronLeft, ChevronRight, Flag, Link2, Pause, Play, RotateCcw, Shuffle, Star, Timer } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { SqlBlock } from '@/components/editor';
import { Mark } from '@/components/marks';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import type { QuestionLink } from '@/lib/problems';
import { flag, getProgress, isStarred, mark, runsOf, setDraft, useProgress } from '@/lib/progress';
import { paths, REPO_URL } from '@/lib/site';
import { cn } from '@/lib/utils';

/** One of our problems that is not solved yet, or any other when all are. */
export function pickRandom(order: QuestionLink[], not?: string) {
  const { solved } = getProgress();
  const others = order.filter((q) => q.id !== not);
  const open = others.filter((q) => !solved[q.id]);
  const from = open.length ? open : others;
  return from[Math.floor(Math.random() * from.length)].id;
}

export function RandomButton({ order }: { order: QuestionLink[] }) {
  const router = useRouter();
  return (
    <Button size="lg" variant="outline" onClick={() => router.push(paths.problem(pickRandom(order)))}>
      <Shuffle />
      Pick one for me
    </Button>
  );
}

/** The bar above a problem: the one before and after, a random one, a stopwatch, save and share. */
export function ProblemBar({ id, order }: { id: string; order: QuestionLink[] }) {
  const router = useRouter();
  const starred = isStarred(useProgress(), id);
  const [copied, setCopied] = useState(false);
  const at = order.findIndex((q) => q.id === id);
  const before = order[at - 1];
  const after = order[at + 1];
  const share = async () => {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches)
        await navigator.share({ title: document.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {} // closed without sharing
  };
  const step = (q: QuestionLink | undefined, name: string, icon: ReactNode) =>
    q ? (
      <Button asChild variant="ghost" size="icon">
        <Link href={paths.problem(q.id)} aria-label={`${name}: ${q.title}`} title={`${name}: ${q.title}`}>
          {icon}
        </Link>
      </Button>
    ) : (
      <Button variant="ghost" size="icon" disabled aria-label={name}>
        {icon}
      </Button>
    );
  return (
    <div className="mb-4 flex flex-wrap items-center gap-y-2">
      <div className="-ml-2.5 flex items-center">
        {step(before, 'Previous problem', <ChevronLeft className="size-5" />)}
        {step(after, 'Next problem', <ChevronRight className="size-5" />)}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Random problem"
          title="Random problem"
          onClick={() => router.push(paths.problem(pickRandom(order, id)))}
        >
          <Shuffle />
        </Button>
        <span className="ml-2 text-sm text-muted-foreground tabular-nums max-sm:hidden">
          Problem {at + 1} of {order.length}
        </span>
      </div>
      <div className="-mr-2.5 ml-auto flex items-center">
        <Stopwatch key={id} />
        <Button
          variant="ghost"
          size="icon"
          aria-pressed={starred}
          aria-label="Save for later"
          title="Save for later"
          onClick={() => flag('star', id, !starred)}
        >
          <Star className={cn('size-4.5', starred && 'fill-star text-star')} />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Share this problem" title="Share this problem" onClick={share}>
          <Link2 className="size-4.5" />
        </Button>
        <span className={cn('text-sm text-muted-foreground', !copied && 'sr-only')} aria-live="polite">
          {copied && 'Link copied'}
        </span>
      </div>
    </div>
  );
}

/** Counts up while someone solves, like in an interview. It never starts by itself. */
function Stopwatch() {
  const [spent, setSpent] = useState(0); // milliseconds before the last start
  const [since, setSince] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (since === null) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [since]);
  const total = Math.floor((spent + (since === null ? 0 : Math.max(0, now - since))) / 1000);
  const text = `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  const toggle = () => {
    const t = Date.now();
    if (since === null) {
      setNow(t);
      setSince(t);
    } else {
      setSpent(spent + t - since);
      setSince(null);
    }
  };
  const used = since !== null || spent > 0;
  return (
    <>
      <Button
        variant="ghost"
        className="px-2.5 tabular-nums"
        aria-label={since === null ? 'Start the stopwatch' : 'Pause the stopwatch'}
        title="Stopwatch"
        onClick={toggle}
      >
        {!used ? <Timer className="size-4.5" /> : since === null ? <Play /> : <Pause />}
        {used && text}
      </Button>
      {used && since === null && (
        <Button variant="ghost" size="icon" aria-label="Reset the stopwatch" title="Reset" onClick={() => setSpent(0)}>
          <RotateCcw />
        </Button>
      )}
    </>
  );
}

/** Description, solution, submissions and notes. The first two come from the server, so search engines can read them. */
export function ProblemTabs({
  id,
  title,
  description,
  solution,
}: {
  id: string;
  title: string;
  description: ReactNode;
  solution: ReactNode;
}) {
  const [tab, setTab] = useState('description');
  const progress = useProgress();
  const runs = runsOf(progress, id);
  const solved = !!progress.solved[id];
  const [shown, setShown] = useState(false);
  const change = (to: string) => setTab(to);
  const show = () => {
    setShown(true);
    if (!progress.solved[id]) mark('seen', id, Date.now()); // the same as Show answer: it counts as solved with help
  };
  const open = solved || shown;
  return (
    <Tabs value={tab} onValueChange={change} className="overflow-hidden panel">
      <TabsList className="border-b bg-muted px-1.5">
        <TabsTrigger value="description">Description</TabsTrigger>
        <TabsTrigger value="solution">Solution</TabsTrigger>
        <TabsTrigger value="submissions">
          Submissions
          {runs.length > 0 && <span className="text-muted-foreground tabular-nums">{runs.length}</span>}
        </TabsTrigger>
        <TabsTrigger value="notes">Notes</TabsTrigger>
      </TabsList>
      <TabsContent value="description" forceMount className="space-y-5 p-4 data-[state=inactive]:hidden sm:p-5">
        {description}
        <p>
          <a
            href={`${REPO_URL}/issues/new?title=${encodeURIComponent(`Problem "${title}": `)}&body=${encodeURIComponent(`What is wrong or unclear?\n\n\nProblem: ${id}`)}`}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:underline"
          >
            <Flag className="size-3.5" aria-hidden="true" />
            Report a mistake
          </a>
        </p>
      </TabsContent>
      <TabsContent value="solution" forceMount className="p-4 data-[state=inactive]:hidden sm:p-5">
        {!open && (
          <div className="space-y-3">
            <p>Try it first. If you open the solution now, the problem counts as solved with help.</p>
            <Button variant="outline" onClick={show}>
              Show the solution
            </Button>
          </div>
        )}
        <div className={cn('space-y-5', !open && 'hidden')}>{solution}</div>
      </TabsContent>
      <TabsContent value="submissions" className="p-4 sm:p-5">
        {!runs.length && <p className="text-muted-foreground">Each answer you check is kept here.</p>}
        <ul className="-my-2 divide-y">
          {runs.map((run) => (
            <li key={run.at}>
              <details className="py-1">
                <summary className="flex min-h-10 list-none items-center gap-2.5 text-sm">
                  <Mark kind={run.ok ? 'done' : 'wrong'} decorative />
                  <span className={cn('font-medium', run.ok ? 'text-good' : 'text-bad')}>
                    {run.ok ? 'Correct' : 'Wrong'}
                  </span>
                  <span className="ml-auto text-muted-foreground tabular-nums">
                    {new Date(run.at).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                </summary>
                <SqlBlock className="mb-2 rounded-md border bg-code px-3 py-2">{run.sql}</SqlBlock>
                <Button size="sm" variant="outline" className="mb-2" onClick={() => setDraft(id, run.sql)}>
                  Put this in the editor
                </Button>
              </details>
            </li>
          ))}
        </ul>
      </TabsContent>
      <TabsContent value="notes" className="p-4 sm:p-5">
        <Notes key={id} id={id} saved={progress.notes[id]?.text ?? ''} />
      </TabsContent>
    </Tabs>
  );
}

function Notes({ id, saved }: { id: string; saved: string }) {
  const [text, setText] = useState(saved);
  return (
    <>
      <label htmlFor="notes" className="mb-2 block text-sm text-muted-foreground">
        For yourself: what tripped you up, or how you would explain it. Saved as you type.
      </label>
      <Textarea
        id="notes"
        className="min-h-40 text-base"
        maxLength={1500}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          mark('notes', id, { at: Date.now(), text: e.target.value });
        }}
      />
    </>
  );
}
