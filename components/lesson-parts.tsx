'use client';

import { ArrowLeft, ArrowRight, ChevronRight, List, Play } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Editor, ReadOnlySql } from '@/components/editor';
import { Mark } from '@/components/marks';
import { Busy, EmptyMessage, ErrorMessage } from '@/components/message';
import { ResultGrid } from '@/components/result-grid';
import { Md } from '@/components/text';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Choices } from '@/components/workspace';
import { SQL_TYPE_IDS, SQL_TYPE_NAMES } from '@/content/topics';
import { sqlType } from '@/lib/browser';
import { run } from '@/lib/engine';
import { countLessons, flag, lessonDone, setDraft, useDraft, useProgress } from '@/lib/progress';
import { paths } from '@/lib/site';
import { isBlank } from '@/lib/text';
import type { CodeBlock, DatabaseId, LessonInfo, QuizBlock, RunBlock, SqlType, Stage } from '@/lib/types';
import { cn } from '@/lib/utils';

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
    <div className="space-y-3">
      {tabs.length > 1 && (
        <ToggleGroup
          type="single"
          spacing={1}
          className="flex-wrap rounded-lg bg-secondary p-1"
          aria-label="Type of SQL"
          value={String(on)}
          onValueChange={(v) => v && setPicked({ tab: +v, type })}
        >
          {tabs.map((t, i) => (
            <ToggleGroupItem key={i} value={String(i)} className="h-8 data-[state=on]:bg-card">
              {names(t.types)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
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
      const result = await run(db, text, (t) => setOut(<Busy>{t}</Busy>));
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
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={go}>
          <Play />
          Run
        </Button>
        <span className="text-sm text-muted-foreground">{hint}</span>
      </div>
      <div aria-live="polite">{out}</div>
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
    <div data-quiz="" className="space-y-3 panel p-4 sm:p-5" role="group" aria-label="Quick check">
      <Choices question={quiz.q} options={quiz.options} answer={quiz.answer} chosen={chosen} onChoose={choose} />
      <div aria-live="polite">
        {chosen !== null && (
          <p>
            <strong>{chosen === quiz.answer ? 'Right.' : 'Not quite.'}</strong> <Md>{quiz.why}</Md>
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- the list of lessons beside a lesson ---------- */
type MenuProps = { stages: Stage[]; lessons: LessonInfo[]; current: string };
/** A column on wide screens. On smaller ones, a button that opens the same list. */
export function LessonMenu(props: MenuProps) {
  const { current } = props;
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const here = el.querySelector<HTMLElement>('[aria-current]');
    if (here && el.scrollHeight > el.clientHeight) el.scrollTop = here.offsetTop - el.clientHeight / 2;
  }, [current]);
  return (
    <>
      <div ref={box} className="sticky top-16 hidden h-[calc(100dvh-4rem)] overflow-y-auto border-r py-6 pr-4 lg:block">
        <MenuList {...props} />
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="mt-6 w-full justify-start lg:hidden">
            <List />
            All lessons
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[85%] gap-0 overflow-y-auto" aria-describedby={undefined}>
          <SheetHeader className="border-b">
            <SheetTitle>Lessons</SheetTitle>
          </SheetHeader>
          <div className="p-2">
            <MenuList {...props} onPick={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function MenuList({ stages, lessons, current, onPick }: MenuProps & { onPick?: () => void }) {
  const progress = useProgress();
  const stage = lessons.find((l) => l.id === current)!.stage;
  return (
    <nav aria-label="Lessons" className="space-y-1 text-sm">
      {stages.map((g) => {
        const list = lessons.filter((l) => l.stage === g.id);
        return (
          <details key={g.id} open={g.id === stage} className="group">
            <summary className="flex min-h-10 list-none items-center gap-2 rounded-md px-2 font-semibold hover:bg-muted">
              <ChevronRight className="size-4 text-muted-foreground group-open:rotate-90" aria-hidden="true" />
              {g.title}
              <span className="ml-auto font-normal text-muted-foreground tabular-nums">
                {countLessons(progress, list)}/{list.length}
              </span>
            </summary>
            <ol className="mb-2">
              {list.map((l) => (
                <li key={l.id}>
                  <Link
                    href={paths.lesson(l.id)}
                    aria-current={l.id === current ? 'page' : undefined}
                    onClick={onPick}
                    className={cn(
                      'flex min-h-10 items-center gap-2.5 rounded-md px-2 py-1.5 leading-snug text-muted-foreground hover:bg-muted hover:text-foreground',
                      l.id === current && 'bg-accent font-medium text-accent-foreground hover:bg-accent',
                    )}
                  >
                    <Mark kind={lessonDone(progress, l.id) ? 'done' : 'open'} />
                    {l.title}
                  </Link>
                </li>
              ))}
            </ol>
          </details>
        );
      })}
    </nav>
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
  if (next) label = done ? 'Next lesson' : 'Mark done and continue';
  return (
    <div className="mt-12 border-t pt-6">
      {next && (
        <p className="mb-4 text-muted-foreground">
          Next lesson:{' '}
          <Link href={paths.lesson(next.id)} className="font-medium text-link underline-offset-4 hover:underline">
            {next.title}
          </Link>
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {previous && (
          <Button asChild variant="outline" size="lg">
            <Link href={paths.lesson(previous.id)}>
              <ArrowLeft />
              Back
            </Link>
          </Button>
        )}
        <Button size="lg" onClick={finish}>
          {label}
          <ArrowRight />
        </Button>
        {done && (
          <Button variant="ghost" size="lg" onClick={() => flag('lessons', id, false)}>
            Mark as not done
          </Button>
        )}
      </div>
    </div>
  );
}
