'use client';

import Link from 'next/link';
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { Editor } from '@/components/editor';
import { EmptyMessage, ErrorMessage, Message, Note } from '@/components/message';
import { Feast } from '@/components/pictures';
import { ResultGrid } from '@/components/result-grid';
import { Md, Sql } from '@/components/text';
import { check, run } from '@/lib/engine';
import { getProgress, mark, setDraft, useDraft, useProgress } from '@/lib/progress';
import type { QuestionLink } from '@/lib/problems';
import { paths } from '@/lib/site';
import { cx, isBlank } from '@/lib/text';
import type { Exercise, FollowUp, Result, TableInfo, Verdict } from '@/lib/types';

type Props = {
  exercise: Exercise;
  tables: TableInfo[];
  /** Name of the saved draft. Keep existing names: people have drafts under them. */
  draftKey: string;
  /** problem: counts as solved. lesson: a "Your turn" exercise. mock: no hints and no reasons until the round ends. */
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
  const [turn, setTurn] = useState(0); // a new key for each message, so its dots settle again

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
    const wait = setTimeout(() => say(<Note>Running</Note>), 250);
    try {
      await job((t) => {
        clearTimeout(wait);
        say(<Note>{t}</Note>);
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
          <p className="note ran">It ran. This is your result, not a check. Press Check answer when it looks right.</p>
        ) : (
          <Message kind="warn" title="It ran, but no rows came back">
            <p>Take out one condition at a time to see which one removes everything.</p>
          </Message>
        ),
      );
    });

  const checkAnswer = (quiet = false) =>
    missing(sql, true) ||
    work(sql, mode === 'mock' && <p className="foot">This does not count as a wrong answer.</p>, async (tell) => {
      const verdict = await check(q, sql.trim(), tell);
      setResult(verdict.res);
      onCheck?.(verdict.ok);
      if (!quiet) save(verdict.ok);
      say(<VerdictMessage verdict={verdict} exercise={q} mode={mode} followUp={followUp} order={order} />);
    });

  function save(right: boolean) {
    if (mode === 'lesson') {
      if (right) mark('ex', draftKey, Date.now());
      return;
    }
    const s = getProgress();
    mark('tries', q.id, (s.tries[q.id] || 0) + 1);
    if (right && !s.solved[q.id]) mark('solved', q.id, { at: Date.now(), help: s.seen[q.id] ? 1 : 0 });
  }

  const showAnswer = () => {
    if (mode === 'problem' && !getProgress().solved[q.id]) mark('seen', q.id, Date.now());
    say(
      <Note>
        <pre className="sol scroll">
          <Sql>{q.sql}</Sql>
        </pre>
        {q.why && (
          <p>
            <Md>{q.why}</Md>
          </p>
        )}
        <button
          type="button"
          className="btn line"
          onClick={() => {
            edit(q.sql);
            void runQuery(q.sql);
          }}
        >
          Put this in the editor
        </button>
      </Note>,
    );
  };

  const first = useEffectEvent(() => void checkAnswer(true));
  useEffect(() => {
    if (!autoCheck) return;
    const id = setTimeout(first);
    return () => clearTimeout(id);
  }, [autoCheck]);

  return (
    <div>
      <Editor
        id={'sql-' + draftKey}
        label={'Your SQL for: ' + q.title}
        value={sql}
        onChange={edit}
        onRun={() => void runQuery()}
        reset={starter}
        placeholder="SELECT ..."
        tables={tables}
        nudge={nudge}
      />
      <div className="acts ws">
        <button type="button" className="btn line" disabled={busy} onClick={() => void runQuery()}>
          Run
        </button>
        <button type="button" className="btn" disabled={busy} onClick={() => void checkAnswer()}>
          Check answer
        </button>
        {mode !== 'mock' && (
          <>
            <button
              type="button"
              className="btn text"
              disabled={busy}
              onClick={() =>
                say(
                  <Note>
                    <Md>{q.hint}</Md>
                  </Note>,
                )
              }
            >
              Hint
            </button>
            <button type="button" className="btn text" disabled={busy} onClick={showAnswer}>
              Show answer
            </button>
          </>
        )}
      </div>
      <div aria-live="polite">
        <div key={turn}>{note}</div>
      </div>
      <div className="out">{result && <ResultGrid result={result} />}</div>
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
        {mode === 'problem' && exercise.why && (
          <p>
            <Md>{exercise.why}</Md>
          </p>
        )}
        {mode !== 'mock' && <Feast />}
        {mode === 'problem' && followUp && (
          <FollowUpQuestion id={exercise.id} question={followUp} order={order ?? []} />
        )}
      </Message>
    );
  }
  if (mode === 'mock') {
    return (
      <Message kind="error" title="Wrong answer">
        <p>
          Your query ran, but the result does not match. You can change it and check again. The reason comes after the
          round.
        </p>
      </Message>
    );
  }
  return (
    <Message kind={verdict.trap ? 'warn' : 'error'} title={verdict.trap ? 'You hit a classic trap' : 'Wrong answer'}>
      <p>
        <Md>{verdict.why}</Md>
      </p>
      <details>
        <summary>See the expected result</summary>
        <ResultGrid result={verdict.ref} max={10} />
      </details>
    </Message>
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
    <div className="so">
      <Choices question={question.q} options={question.options} answer={question.a} chosen={chosen} onChoose={choose} />
      {chosen !== null && (
        <p className="sowhy">
          <b>{chosen === question.a ? 'Yes.' : 'Not the best choice.'}</b> <Md>{question.why}</Md>
        </p>
      )}
      {chosen !== null && next && (
        <Link className="btn go" href={paths.problem(next.id)}>
          Next: {next.title}
        </Link>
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
      <p className="soq">
        <Md>{p.question}</Md>
      </p>
      {p.options.map((option, i) => (
        <button
          key={i}
          type="button"
          disabled={p.chosen !== null}
          className={cx('opt', p.chosen !== null && i === p.answer && 'yes', p.chosen === i && i !== p.answer && 'no')}
          onClick={() => p.onChoose(i)}
        >
          <Md>{option}</Md>
        </button>
      ))}
    </>
  );
}
