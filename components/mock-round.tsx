'use client';

import { Clock, Database, ListChecks, MessagesSquare } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ReadOnlySql } from '@/components/editor';
import { Container, PageHeader } from '@/components/layout';
import { Mark, type MarkKind } from '@/components/marks';
import { Schema } from '@/components/schema';
import { Spoken } from '@/components/spoken';
import { Md } from '@/components/text';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Workspace } from '@/components/workspace';
import { mockDraft, setMock, startMock, updateItem, useMock, type Mock } from '@/lib/mock';
import { getDraft } from '@/lib/progress';
import { paths } from '@/lib/site';
import { tablesFor } from '@/lib/tables';
import { isBlank } from '@/lib/text';
import type { Question, SpokenQuestion } from '@/lib/types';
import { cn } from '@/lib/utils';

type Content = { questions: Question[]; spoken: SpokenQuestion[] };

export function MockRound(content: Content) {
  const mock = useMock();
  if (!mock) return <Start {...content} />;
  if (mock.over) return <MockResult mock={mock} {...content} />;
  return <Running mock={mock} {...content} />;
}

const STEPS = [
  [Database, 'Three SQL questions', 'From easy to hard, on real tables. Run your query as often as you like.'],
  [MessagesSquare, 'Two spoken questions', 'Answer out loud, then tick what you covered.'],
  [ListChecks, 'Your result', 'What was right, what was wrong, and which answers to read.'],
] as const;

function Start({ questions, spoken }: Content) {
  return (
    <>
      <PageHeader
        title="Mock round"
        lead="Five questions in 40 minutes, with no hints until the end. Questions you have not solved come first."
      >
        <div className="flex flex-wrap gap-3">
          <Button size="lg" onClick={() => startMock('da', questions, spoken)}>
            Start as data analyst
          </Button>
          <Button size="lg" variant="outline" onClick={() => startMock('ba', questions, spoken)}>
            Start as business analyst
          </Button>
        </div>
      </PageHeader>
      <Container className="py-10">
        <h2 className="text-2xl">What happens in a round</h2>
        <ul className="mt-6 grid gap-8 md:grid-cols-3">
          {STEPS.map(([Icon, title, text]) => (
            <li key={title}>
              <Icon className="size-6 text-muted-foreground" aria-hidden="true" />
              <h3 className="mt-3 text-lg">{title}</h3>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-muted-foreground">
          The round is saved in this browser, so you can reload the page. The clock keeps running.
        </p>
      </Container>
    </>
  );
}

function Countdown({ end, onOver }: { end: number; onOver: () => void }) {
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.round((end - Date.now()) / 1000)));
  useEffect(() => {
    const id = setInterval(() => setSeconds(Math.max(0, Math.round((end - Date.now()) / 1000))), 1000);
    return () => clearInterval(id);
  }, [end]);
  useEffect(() => {
    if (seconds === 0) onOver();
  }, [seconds, onOver]);
  const low = seconds <= 300;
  return (
    <span
      role="timer"
      className={cn(
        'inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 font-semibold tabular-nums',
        low && 'bg-bad-soft text-bad',
      )}
    >
      <Clock className="size-4" aria-hidden="true" />
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      <span className="font-normal max-sm:sr-only">left</span>
    </span>
  );
}

const wroteSql = (id: string) => !isBlank(getDraft(mockDraft(id)) ?? '');

function Running({ mock, questions, spoken }: Content & { mock: Mock }) {
  const [asking, setAsking] = useState(false);
  const item = mock.items[mock.i];
  const last = mock.i === mock.items.length - 1;
  const question = item.t === 'q' ? questions.find((q) => q.id === item.id) : undefined;
  const say = item.t === 'say' ? spoken.find((q) => q.id === item.id) : undefined;

  const tables = question ? tablesFor(question.db) : [];

  const end = useCallback(() => setMock({ ...mock, over: 1 }), [mock]);
  const over = () => {
    end();
    scrollTo(0, 0);
  };
  const move = (by: number) => {
    setMock({ ...mock, i: mock.i + by });
    scrollTo(0, 0);
  };
  // ending is final, so first say what would be left behind
  const finish = () => (mock.items.some((x) => x.res === null) ? setAsking(true) : over());

  return (
    <>
      <div className="sticky top-16 z-20 border-b bg-background">
        <Container className="flex min-h-14 items-center justify-between gap-3">
          <span className="font-medium">
            Question {mock.i + 1} of {mock.items.length}
          </span>
          <Countdown end={mock.end} onOver={end} />
          <Button variant="ghost" onClick={finish}>
            End round
          </Button>
        </Container>
        <Progress className="h-1 rounded-none" value={(100 * (mock.i + 1)) / mock.items.length} aria-hidden="true" />
      </div>
      <Container className="py-8">
        {question && (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" key={question.id}>
            <div>
              <h1 className="text-2xl">{question.title}</h1>
              <p className="mt-3 mb-6">
                <Md>{question.ask}</Md>
              </p>
              <Schema tables={tables} />
            </div>
            <div className="min-w-0">
              <Workspace
                exercise={question}
                tables={tables}
                draftKey={mockDraft(question.id)}
                mode="mock"
                onCheck={(right) =>
                  updateItem(question.id, (x) => (x.t === 'q' ? { ...x, res: x.res === true || right } : x))
                }
              />
            </div>
          </div>
        )}
        {say && (
          <div className="max-w-2xl" key={say.id}>
            <h1 className="mb-6 text-2xl">{say.q}</h1>
            <Spoken
              question={say}
              onScore={(n, of) => updateItem(say.id, (x) => (x.t === 'say' ? { ...x, res: [n, of] } : x))}
            />
          </div>
        )}
        <div className="mt-10 flex gap-2 border-t pt-6">
          {mock.i > 0 && (
            <Button size="lg" variant="outline" onClick={() => move(-1)}>
              Back
            </Button>
          )}
          <Button size="lg" onClick={() => (last ? finish() : move(1))}>
            {last ? 'Finish round' : 'Next question'}
          </Button>
        </div>
      </Container>
      <SureToEnd mock={mock} open={asking} onOpenChange={setAsking} onEnd={over} />
    </>
  );
}

const listOf = (numbers: number[], one: string, many: string) => {
  if (!numbers.length) return null;
  if (numbers.length === 1) return <p>{`Question ${numbers[0]} ${one}.`}</p>;
  return <p>{`Questions ${numbers.slice(0, -1).join(', ')} and ${numbers[numbers.length - 1]} ${many}.`}</p>;
};

type SureProps = { mock: Mock; open: boolean; onOpenChange: (open: boolean) => void; onEnd: () => void };
function SureToEnd({ mock, open, onOpenChange, onEnd }: SureProps) {
  const left = mock.items.map((x, i) => ({ x, n: i + 1 })).filter(({ x }) => x.res === null);
  const unchecked = left.filter(({ x }) => x.t === 'q' && wroteSql(x.id));
  const empty = left.filter((o) => !unchecked.includes(o));
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>End the round now?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2 text-base">
              {listOf(
                unchecked.map((o) => o.n),
                'has SQL that you did not check, so it will not count',
                'have SQL that you did not check, so they will not count',
              )}
              {listOf(
                empty.map((o) => o.n),
                'has no answer yet',
                'have no answer yet',
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="default">Keep going</AlertDialogCancel>
          <AlertDialogAction variant="outline" onClick={onEnd}>
            End round
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function MockResult({ mock, questions, spoken }: Content & { mock: Mock }) {
  const sql = mock.items.flatMap((x) => {
    const q = x.t === 'q' && questions.find((y) => y.id === x.id);
    return q ? [{ id: x.id, title: q.title, res: x.res as boolean | null, text: getDraft(mockDraft(x.id)) ?? '' }] : [];
  });
  const says = mock.items.flatMap((x) => {
    const q = x.t === 'say' && spoken.find((y) => y.id === x.id);
    return q ? [{ id: x.id, title: q.q, res: x.res as [number, number] | null }] : [];
  });
  const right = sql.filter((x) => x.res === true).length;
  const wrote = sql.filter((x) => !isBlank(x.text));
  const answered = says.filter((x) => x.res).length;

  let summary = 'See what went well and what to practise next.';
  if (right === sql.length) summary = 'Every SQL question was right.';
  else if (!wrote.length && !answered && sql.every((x) => x.res === null))
    summary = 'You ended this round without answering, so there is nothing to score yet.';

  const sqlRow = (x: (typeof sql)[number]): [MarkKind, string] => {
    if (x.res === true) return ['done', 'Right'];
    if (x.res === false) return ['wrong', 'Wrong'];
    return ['skipped', isBlank(x.text) ? 'Skipped' : 'Not checked'];
  };
  const sayRow = ({ res }: (typeof says)[number]): [MarkKind, string] =>
    res ? [res[0] / res[1] >= 0.6 ? 'done' : 'tried', `${res[0]} of ${res[1]} points covered`] : ['skipped', 'Skipped'];
  const row = (id: string, href: string, title: string, [kind, text]: [MarkKind, string]) => (
    <li key={id}>
      <Link href={href} className="flex min-h-13 items-center gap-3 px-4 py-2.5 hover:bg-muted">
        <Mark kind={kind} decorative />
        <span className="min-w-0 flex-1 font-medium">{title}</span>
        <span className="shrink-0 text-sm text-muted-foreground">{text}</span>
      </Link>
    </li>
  );

  return (
    <>
      <PageHeader
        title="Your mock round result"
        lead={`${summary} Open a question to see its answer and the usual mistakes.`}
      >
        <Button
          size="lg"
          onClick={() => {
            setMock(null);
            scrollTo(0, 0);
          }}
        >
          Start a new round
        </Button>
      </PageHeader>
      <Container className="space-y-10 py-10 *:max-w-3xl">
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="text-xl">SQL questions</h2>
            <span className="font-medium">
              {right} of {sql.length} right
            </span>
          </div>
          <ul className="divide-y overflow-hidden rounded-xl border bg-card">
            {sql.map((x) => row(x.id, paths.problem(x.id), x.title, sqlRow(x)))}
          </ul>
        </section>
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="text-xl">Spoken questions</h2>
            <span className="font-medium">
              {answered} of {says.length} answered
            </span>
          </div>
          <ul className="divide-y overflow-hidden rounded-xl border bg-card">
            {says.map((x) => row(x.id, paths.spoken(x.id), x.title, sayRow(x)))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            You score these yourself, so they are not part of the SQL score.
          </p>
        </section>
        {wrote.length > 0 && (
          <section>
            <h2 className="mb-3 text-xl">Your SQL from this round</h2>
            <div className="space-y-4">
              {wrote.map((x) => (
                <ReadOnlySql key={x.id} title={x.title}>
                  {x.text}
                </ReadOnlySql>
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
