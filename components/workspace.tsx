'use client';

import { ArrowRight, Check, Play, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useEffectEvent, useState, type CSSProperties, type ReactNode } from 'react';
import { Editor, SqlBlock } from '@/components/editor';
import { Busy, EmptyMessage, ErrorMessage, Message } from '@/components/message';
import { ResultGrid } from '@/components/result-grid';
import { Md } from '@/components/text';
import { Button } from '@/components/ui/button';
import { check, run } from '@/lib/engine';
import { getProgress, mark, saveRun, setDraft, useDraft, useProgress } from '@/lib/progress';
import type { QuestionLink } from '@/lib/problems';
import { paths } from '@/lib/site';
import { isBlank } from '@/lib/text';
import type { Exercise, FollowUp, Result, TableInfo, Verdict } from '@/lib/types';
import { cn } from '@/lib/utils';

type Props = {
  exercise: Exercise;
  tables: TableInfo[];
  /** Name of the saved draft. Keep existing names: people have drafts under them. */
  draftKey: string;
  /** problem: counts as solved. lesson: a "Your turn" exercise or a query to fix. mock: no hints and no reasons until the round ends. */
  mode: 'problem' | 'lesson' | 'mock';
  starter?: string;
  /** Check the starter query as soon as the page opens, without saving anything. */
  autoCheck?: boolean;
  /** The business question after a right answer, and all our questions in order, for the link to the next one. */
  followUp?: FollowUp;
  order?: QuestionLink[];
  onCheck?: (right: boolean) => void;
};

/** The editor with Run and Check answer, the message and the result. */
export function Workspace({
  exercise: q,
  tables,
  draftKey,
  mode,
  starter = '',
  autoCheck,
  followUp,
  order,
  onCheck,
}: Props) {
  const sql = useDraft(draftKey, starter);
  const [note, setNote] = useState<ReactNode>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [nudge, setNudge] = useState(0);
  const [turn, setTurn] = useState(0); // a new key for each message, so a follow-up question starts fresh

  const say = (message: ReactNode) => {
    setNote(message);
    setTurn((t) => t + 1);
  };
  const edit = (value: string) => {
    setDraft(draftKey, value);
    if (nudge) {
      setNudge(0);
      setNote(null);
    }
  };

  /** Runs a job with a "Running" note if it takes a moment. */
  async function work(text: string, failNote: ReactNode, job: (tell: (t: string) => void) => Promise<void>) {
    if (busy) return;
    setBusy(true);
    const wait = setTimeout(() => say(<Busy>Running</Busy>), 250);
    try {
      await job((t) => {
        clearTimeout(wait);
        say(<Busy>{t}</Busy>);
      });
    } catch (e) {
      setResult(null);
      say(
        <ErrorMessage error={e} sql={text}>
          {failNote}
        </ErrorMessage>,
      );
    } finally {
      clearTimeout(wait);
      setBusy(false);
    }
  }

  const missing = (text: string, checking: boolean) => {
    if (!isBlank(text)) return false;
    setResult(null);
    setNudge((n) => n + 1);
    say(<EmptyMessage checking={checking} />);
    return true;
  };

  const runQuery = (text = sql) =>
    missing(text, false) ||
    work(text, null, async (tell) => {
      const r = await run(q.db, text.trim(), tell);
      setResult(r);
      say(
        r.rows.length ? (
          <p className="text-sm text-muted-foreground">
            It ran. This is your result, not a check. Press Check answer when it looks right.
          </p>
        ) : (
          <Message kind="warn" title="It ran, but no rows came back">
            <p>Take out one condition at a time to see which one removes everything.</p>
          </Message>
        ),
      );
    });

  const checkAnswer = (quiet = false) =>
    missing(sql, true) ||
    work(sql, mode === 'mock' && <p>This does not count as a wrong answer.</p>, async (tell) => {
      const verdict = await check(q, sql.trim(), tell);
      setResult(verdict.res);
      onCheck?.(verdict.ok);
      if (!quiet) save(verdict);
      say(<VerdictMessage verdict={verdict} exercise={q} mode={mode} followUp={followUp} order={order} />);
    });

  function save(verdict: Verdict) {
    const right = verdict.ok;
    if (mode === 'lesson') {
      if (right) mark('ex', draftKey, Date.now());
      return;
    }
    const s = getProgress();
    saveRun(q.id, sql.trim(), right);
    mark('tries', q.id, (s.tries[q.id] || 0) + 1);
    if (mode === 'problem' && !verdict.ok && verdict.slip !== undefined) {
      const slip = `${q.id}:${verdict.slip}`;
      mark('slips', slip, { at: Date.now(), n: (s.slips[slip]?.n || 0) + 1 });
    }
    if (right && !s.solved[q.id]) mark('solved', q.id, { at: Date.now(), help: s.seen[q.id] ? 1 : 0 });
  }

  const showAnswer = () => {
    if (mode === 'problem' && !getProgress().solved[q.id]) mark('seen', q.id, Date.now());
    say(
      <Message title="One right answer">
        <SqlBlock className="rounded-md border bg-code px-3 py-2">{q.sql}</SqlBlock>
        {q.why && (
          <p>
            <Md>{q.why}</Md>
          </p>
        )}
        <Button
          variant="outline"
          onClick={() => {
            edit(q.sql);
            void runQuery(q.sql);
          }}
        >
          Put this in the editor
        </Button>
      </Message>,
    );
  };

  const first = useEffectEvent(() => void checkAnswer(true));
  useEffect(() => {
    if (!autoCheck) return;
    const id = setTimeout(first);
    return () => clearTimeout(id);
  }, [autoCheck]);

  return (
    <div className="space-y-4">
      <Editor
        id={draftKey}
        label={'Your SQL for: ' + q.title}
        value={sql}
        onChange={edit}
        onRun={() => void runQuery()}
        reset={starter}
        tables={tables}
        nudge={nudge}
        tall
      />
      <div className="flex flex-wrap gap-2">
        <Button className="max-sm:flex-1" variant="outline" disabled={busy} onClick={() => void runQuery()}>
          <Play />
          Run
        </Button>
        <Button className="max-sm:flex-1" variant="submit" disabled={busy} onClick={() => void checkAnswer()}>
          <Check />
          Check answer
        </Button>
        {mode !== 'mock' && (
          <div className="flex gap-1 max-sm:w-full sm:ml-auto">
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() =>
                say(
                  <Message title="Hint">
                    <p>
                      <Md>{q.hint}</Md>
                    </p>
                  </Message>,
                )
              }
            >
              Hint
            </Button>
            <Button variant="ghost" disabled={busy} onClick={showAnswer}>
              Show answer
            </Button>
          </div>
        )}
      </div>
      <div aria-live="polite">
        <div key={turn}>{note}</div>
      </div>
      {result && <ResultGrid result={result} />}
    </div>
  );
}

type VerdictProps = Pick<Props, 'exercise' | 'mode' | 'followUp' | 'order'> & { verdict: Verdict };
function VerdictMessage({ verdict, exercise, mode, followUp, order }: VerdictProps) {
  if (verdict.ok) {
    return (
      <Message kind="good" title="Correct">
        {mode === 'mock' && <p>Your result matches. Go to the next question.</p>}
        {mode === 'lesson' && <p>Your result matches.</p>}
        {mode !== 'mock' && exercise.why && (
          <p>
            <Md>{exercise.why}</Md>
          </p>
        )}
        {mode === 'problem' && order && <SolvedBar id={exercise.id} total={order.length} />}
        {mode === 'problem' && followUp && (
          <FollowUpQuestion id={exercise.id} question={followUp} order={order ?? []} />
        )}
      </Message>
    );
  }
  if (mode === 'mock') {
    return (
      <Message kind="bad" title="Wrong answer">
        <p>
          Your query ran, but the result does not match. You can change it and check again. The reason comes after the
          round.
        </p>
      </Message>
    );
  }
  return (
    <Message kind={verdict.trap ? 'warn' : 'bad'} title={verdict.trap ? 'You hit a classic trap' : 'Wrong answer'}>
      <p>
        <Md>{verdict.why}</Md>
      </p>
      <details>
        <summary className="mb-2 font-medium">See the expected result</summary>
        <ResultGrid result={verdict.ref} max={10} />
      </details>
    </Message>
  );
}

/** How many of our problems are solved now, growing by the one just solved. */
function SolvedBar({ id, total }: { id: string; total: number }) {
  const { solved } = useProgress();
  const count = Object.keys(solved).length;
  const [first] = useState(() => (solved[id]?.at ?? 0) > Date.now() - 5000);
  const width = (n: number) => `${(100 * n) / total}%`;
  return (
    <div className="max-w-xs">
      <div className="h-2 overflow-hidden rounded-full bg-good/20" aria-hidden="true">
        <div
          className={cn('h-full rounded-full bg-good', first && 'grow')}
          style={{ width: width(count), '--from': width(count - 1) } as CSSProperties}
        />
      </div>
      <p className="mt-1.5 text-sm">
        {count} of {total} problems solved
      </p>
    </div>
  );
}

function FollowUpQuestion({ id, question, order }: { id: string; question: FollowUp; order: QuestionLink[] }) {
  const progress = useProgress();
  const [chosen, setChosen] = useState<number | null>(null);
  const choose = (i: number) => {
    setChosen(i);
    if (!progress.so[id]) mark('so', id, { at: Date.now(), ok: i === question.a ? 1 : 0 });
  };
  const at = order.findIndex((x) => x.id === id);
  const next = [...order.slice(at + 1), ...order.slice(0, Math.max(at, 0))].find((x) => !progress.solved[x.id]);
  return (
    <div className="space-y-3 border-t border-good/30 pt-4">
      <Choices question={question.q} options={question.options} answer={question.a} chosen={chosen} onChoose={choose} />
      {chosen !== null && (
        <p>
          <strong>{chosen === question.a ? 'Yes.' : 'Not the best choice.'}</strong> <Md>{question.why}</Md>
        </p>
      )}
      {chosen !== null && next && (
        <Button asChild className="h-auto min-h-10 whitespace-normal">
          <Link href={paths.problem(next.id)}>
            Next: {next.title}
            <ArrowRight />
          </Link>
        </Button>
      )}
    </div>
  );
}

/** A multiple-choice question. After one tap it shows the right option and locks. */
export function Choices(p: {
  question: string;
  options: string[];
  answer: number;
  chosen: number | null;
  onChoose: (i: number) => void;
}) {
  return (
    <>
      <p className="font-medium">
        <Md>{p.question}</Md>
      </p>
      <div className="grid gap-2">
        {p.options.map((option, i) => {
          const right = p.chosen !== null && i === p.answer;
          const wrong = p.chosen === i && i !== p.answer;
          return (
            <button
              key={i}
              type="button"
              disabled={p.chosen !== null}
              className={cn(
                'flex min-h-12 items-center gap-3 rounded-lg border border-input bg-card px-4 py-2.5 text-left outline-none',
                'focus-visible:ring-[3px] focus-visible:ring-ring/50 enabled:hover:border-foreground/50 enabled:hover:bg-accent',
                right && 'border-good bg-good-soft',
                wrong && 'border-bad bg-bad-soft',
              )}
              onClick={() => p.onChoose(i)}
            >
              <span className="min-w-0 flex-1">
                <Md>{option}</Md>
              </span>
              {right && <Check className="size-5 shrink-0 text-good" role="img" aria-label="Right answer" />}
              {wrong && <X className="size-5 shrink-0 text-bad" role="img" aria-label="Your answer" />}
            </button>
          );
        })}
      </div>
    </>
  );
}
