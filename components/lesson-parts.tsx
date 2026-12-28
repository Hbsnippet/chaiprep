'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Editor, ReadOnlySql } from '@/components/editor';
import { Tick } from '@/components/marks';
import { EmptyMessage, ErrorMessage, Note } from '@/components/message';
import { ResultGrid } from '@/components/result-grid';
import { Md } from '@/components/text';
import { Choices } from '@/components/workspace';
import { SQL_TYPE_IDS, SQL_TYPE_NAMES } from '@/content/topics';
import { sqlType, useMedia } from '@/lib/browser';
import { run } from '@/lib/engine';
import { countLessons, flag, lessonDone, setDraft, useDraft, useProgress } from '@/lib/progress';
import { paths } from '@/lib/site';
import { isBlank } from '@/lib/text';
import type { CodeBlock, DatabaseId, LessonInfo, QuizBlock, RunBlock, SqlType, Stage } from '@/lib/types';

/* ---------- an example, with one tab for each spelling ---------- */
export function Example({ block, draftKey }: { block: RunBlock | CodeBlock; draftKey: string }) {
  // types that write it the same way share a tab
  const tabs: { sql: string; types: SqlType[] }[] = [];
  for (const type of SQL_TYPE_IDS) {
    const sql = block.variants?.[type] || block.sql;
    const same = tabs.find((t) => t.sql === sql);
    if (same) same.types.push(type);
    else tabs.push({ sql, types: [type] });
  }
  // the tab follows the chosen type of SQL until the person taps another tab
  const type = sqlType.use();
  const [picked, setPicked] = useState<{ tab: number; type: SqlType } | null>(null);
  const on = picked?.type === type ? picked.tab : tabs.findIndex((t) => t.types.includes(type));
  const names = (types: SqlType[]) => types.map((t) => SQL_TYPE_NAMES[t]).join(', ');
  const here = tabs[on];

  return (
    <div className="snip">
      {tabs.length > 1 && (
        <div className="vers" role="group" aria-label="Type of SQL">
          {tabs.map((t, i) => (
            <button key={i} type="button" aria-pressed={i === on} onClick={() => setPicked({ tab: i, type })}>
              {names(t.types)}
            </button>
          ))}
        </div>
      )}
      {block.type === 'code' ? (
        <ReadOnlySql title={names(here.types)}>{here.sql}</ReadOnlySql>
      ) : (
        <Runnable
          key={on}
          db={block.db}
          sql={block.sql}
          draftKey={draftKey}
          fails={block.type === 'fail'}
          shown={here.sql === block.sql ? null : <ReadOnlySql title={names(here.types)}>{here.sql}</ReadOnlySql>}
        />
      )}
    </div>
  );
}

type RunnableProps = { db: DatabaseId; sql: string; draftKey: string; fails: boolean; shown: ReactNode };
/** shown: another type's version. It is for reading, and Run then uses the SQLite one. */
function Runnable({ db, sql, draftKey, fails, shown }: RunnableProps) {
  const draft = useDraft(draftKey, sql);
  const [out, setOut] = useState<ReactNode>(null);
  const [nudge, setNudge] = useState(0);
  const go = async () => {
    const text = shown ? sql : draft;
    if (isBlank(text)) {
      setNudge((n) => n + 1);
      return setOut(<EmptyMessage key={nudge} />);
    }
    try {
      const result = await run(db, text, (t) => setOut(<Note>{t}</Note>));
      setOut(<ResultGrid result={result} max={30} />);
    } catch (e) {
      setOut(<ErrorMessage key={Date.now()} error={e} sql={text} />);
    }
  };
  const edit = (value: string) => {
    setDraft(draftKey, value);
    if (nudge) {
      setNudge(0);
      setOut(null);
    }
  };
  let hint = 'Change it and run it again.';
  if (shown) hint = 'Your browser runs the SQLite version.';
  else if (fails) hint = 'This one fails on purpose.';
  else if (db === 'lab') hint = 'Runs on a practice copy. It resets each time.';
  return (
    <>
      {shown || (
        <Editor
          id={draftKey}
          label="Example query"
          value={draft}
          onChange={edit}
          onRun={go}
          reset={sql}
          nudge={nudge}
        />
      )}
      <div className="acts">
        <button type="button" className="btn line" onClick={go}>
          Run
        </button>
        <span className="foot">{hint}</span>
      </div>
      <div className="out" aria-live="polite">
        {out}
      </div>
    </>
  );
}

/* ---------- quick checks ---------- */
export function Quiz({ quiz, onAnswer }: { quiz: QuizBlock; onAnswer?: (right: boolean) => void }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const choose = (i: number) => {
    setChosen(i);
    onAnswer?.(i === quiz.answer);
  };
  return (
    <div className="quiz" role="group" aria-label="Quick check">
      <Choices question={quiz.q} options={quiz.options} answer={quiz.answer} chosen={chosen} onChoose={choose} />
      <div aria-live="polite">
        {chosen !== null && (
          <p className="sowhy">
            <b>{chosen === quiz.answer ? 'Right.' : 'Not quite.'}</b> <Md>{quiz.why}</Md>
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- the list of lessons beside a lesson ---------- */
export function LessonMenu({ stages, lessons, current }: { stages: Stage[]; lessons: LessonInfo[]; current: string }) {
  const progress = useProgress();
  const wide = useMedia('(min-width: 1041px)');
  const aside = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = aside.current!;
    const me = box.querySelector<HTMLElement>('[aria-current]');
    if (wide && me && box.scrollHeight > box.clientHeight) box.scrollTop = me.offsetTop - box.clientHeight / 2;
  }, [wide, current]);
  const stage = lessons.find((l) => l.id === current)!.stage;
  return (
    <aside ref={aside}>
      <details className="toc" open={wide}>
        <summary>All lessons</summary>
        <nav aria-label="Lessons">
          {stages.map((g) => {
            const list = lessons.filter((l) => l.stage === g.id);
            return (
              <details key={g.id} open={g.id === stage}>
                <summary>
                  {g.title}{' '}
                  <span>
                    {countLessons(progress, list)}/{list.length}
                  </span>
                </summary>
                <ol>
                  {list.map((l) => (
                    <li key={l.id}>
                      <Link href={paths.lesson(l.id)} aria-current={l.id === current ? 'page' : undefined}>
                        <Tick done={lessonDone(progress, l.id)} />
                        {l.title}
                      </Link>
                    </li>
                  ))}
                </ol>
              </details>
            );
          })}
        </nav>
      </details>
    </aside>
  );
}

/* ---------- the buttons at the end ---------- */
type Neighbour = { id: string; title: string } | null;
export function LessonEnd({ id, previous, next }: { id: string; previous: Neighbour; next: Neighbour }) {
  const router = useRouter();
  const done = lessonDone(useProgress(), id);
  const finish = () => {
    if (!done) flag('lessons', id, true);
    router.push(next ? paths.lesson(next.id) : paths.lessons);
  };
  let label = done ? 'All lessons' : 'Finish the course';
  if (next) label = (done ? 'Next: ' : 'Done. Next: ') + next.title;
  return (
    <div className="acts end">
      {previous && (
        <Link className="btn line" href={paths.lesson(previous.id)}>
          Back
        </Link>
      )}
      <button type="button" className="btn" onClick={finish}>
        {label}
      </button>
      {done && (
        <button type="button" className="btn text" onClick={() => flag('lessons', id, false)}>
          Mark as not done
        </button>
      )}
    </div>
  );
}
