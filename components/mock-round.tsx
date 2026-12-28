'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Mark, type MarkKind } from '@/components/marks';
import { Message } from '@/components/message';
import { Hourglass, SandClock } from '@/components/pictures';
import { Schema } from '@/components/schema';
import { Spoken } from '@/components/spoken';
import { Md, Sql } from '@/components/text';
import { Workspace } from '@/components/workspace';
import { mockDraft, ROUND, setMock, startMock, updateItem, useMock, type Mock } from '@/lib/mock';
import { getDraft } from '@/lib/progress';
import { paths } from '@/lib/site';
import { tablesFor } from '@/lib/tables';
import { cx, isBlank } from '@/lib/text';
import type { Question, SpokenQuestion } from '@/lib/types';

type Content = { questions: Question[]; spoken: SpokenQuestion[] };

export function MockRound(content: Content) {
  const mock = useMock();
  if (!mock) return <Start {...content} />;
  if (mock.over) return <MockResult mock={mock} {...content} />;
  return <Running mock={mock} {...content} />;
}

function Start({ questions, spoken }: Content) {
  return (
    <section className="band hero">
      <div className="ask2">
        <div>
          <h1>Mock round</h1>
          <p className="lead">
            Three SQL questions and two spoken ones, in 40 minutes. No hints until the end. Questions you have not
            solved come first.
          </p>
          <p className="acts">
            <button type="button" className="btn" onClick={() => startMock('da', questions, spoken)}>
              Start as data analyst
            </button>
            <button type="button" className="btn line" onClick={() => startMock('ba', questions, spoken)}>
              Start as business analyst
            </button>
          </p>
        </div>
        <Hourglass />
      </div>
    </section>
  );
}

function Countdown({ end, onOver }: { end: number; onOver: () => void }) {
  const left = () => Math.max(0, Math.round((end - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(left);
  useEffect(() => {
    const id = setInterval(() => setSeconds(Math.max(0, Math.round((end - Date.now()) / 1000))), 1000);
    return () => clearInterval(id);
  }, [end]);
  useEffect(() => {
    if (seconds === 0) onOver();
  }, [seconds, onOver]);
  return (
    <b className={cx('left', seconds <= 300 && 'low')} role="timer">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      <i> left</i>
    </b>
  );
}

const wroteSql = (id: string) => !isBlank(getDraft(mockDraft(id)) ?? '');

function Running({ mock, questions, spoken }: Content & { mock: Mock }) {
  const [asking, setAsking] = useState(false);
  const item = mock.items[mock.i];
  const last = mock.i === mock.items.length - 1;
  const question = item.t === 'q' ? questions.find((q) => q.id === item.id) : undefined;
  const say = item.t === 'say' ? spoken.find((q) => q.id === item.id) : undefined;

  const end = useCallback(() => setMock({ ...mock, over: 1 }), [mock]);
  const over = () => {
    end();
    scrollTo(0, 0);
  };
  const move = (by: number) => {
    setAsking(false);
    setMock({ ...mock, i: mock.i + by });
    scrollTo(0, 0);
  };
  // ending is final, so first say what would be left behind
  const finish = () => (mock.items.some((x) => x.res === null) ? setAsking(true) : over());

  return (
    <section className="band stageband">
      <div className="mbar">
        <span>
          Question {mock.i + 1} of {mock.items.length}
        </span>
        <span className="clock">
          <SandClock end={mock.end} length={ROUND} />
          <Countdown end={mock.end} onOver={end} />
        </span>
        <button type="button" className="btn text" onClick={finish}>
          End round
        </button>
      </div>
      {question && (
        <div className="win" key={question.id}>
          <div className="side">
            <h1 className="sm">{question.title}</h1>
            <p className="ask">
              <Md>{question.ask}</Md>
            </p>
            <Schema tables={tablesFor(question.db)} />
          </div>
          <Workspace
            exercise={question}
            tables={tablesFor(question.db)}
            draftKey={mockDraft(question.id)}
            mode="mock"
            onCheck={(right) =>
              updateItem(question.id, (x) => (x.t === 'q' ? { ...x, res: x.res === true || right } : x))
            }
          />
        </div>
      )}
      {say && (
        <div className="win solo" key={say.id}>
          <div className="read">
            <h1 className="sm">{say.q}</h1>
            <Spoken
              question={say}
              onScore={(n, of) => updateItem(say.id, (x) => (x.t === 'say' ? { ...x, res: [n, of] } : x))}
            />
          </div>
        </div>
      )}
      <p className="acts">
        {mock.i > 0 && (
          <button type="button" className="btn line" onClick={() => move(-1)}>
            Back
          </button>
        )}
        <button type="button" className="btn" onClick={() => (last ? finish() : move(1))}>
          {last ? 'Finish round' : 'Next question'}
        </button>
      </p>
      <div aria-live="polite">{asking && <SureToEnd mock={mock} onStay={() => setAsking(false)} onEnd={over} />}</div>
    </section>
  );
}

const listOf = (numbers: number[], one: string, many: string) => {
  if (!numbers.length) return null;
  if (numbers.length === 1) return <p>{`Question ${numbers[0]} ${one}.`}</p>;
  return <p>{`Questions ${numbers.slice(0, -1).join(', ')} and ${numbers[numbers.length - 1]} ${many}.`}</p>;
};

function SureToEnd({ mock, onStay, onEnd }: { mock: Mock; onStay: () => void; onEnd: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const stay = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.current!.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    stay.current!.focus({ preventScroll: true });
  }, []);
  const open = mock.items.map((x, i) => ({ x, n: i + 1 })).filter(({ x }) => x.res === null);
  const unchecked = open.filter(({ x }) => x.t === 'q' && wroteSql(x.id));
  const empty = open.filter((o) => !unchecked.includes(o));
  return (
    <div ref={box}>
      <Message kind="warn" title="End the round now?">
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
        <p className="acts">
          <button type="button" className="btn" ref={stay} onClick={onStay}>
            Keep going
          </button>
          <button type="button" className="btn line" onClick={onEnd}>
            End round
          </button>
        </p>
      </Message>
    </div>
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
    if (x.res === true) return ['on', 'Right'];
    if (x.res === false) return ['no', 'Wrong'];
    return ['skip', isBlank(x.text) ? 'Skipped' : 'Not checked'];
  };
  const sayRow = ({ res }: (typeof says)[number]): [MarkKind, string] =>
    res ? [res[0] / res[1] >= 0.6 ? 'on' : 'tried', `${res[0]} of ${res[1]} points covered`] : ['skip', 'Skipped'];
  const row = (id: string, href: string, title: string, [kind, text]: [MarkKind, string]) => (
    <li key={id}>
      <Link href={href}>
        <Mark kind={kind} label={text} />
        <span className="t">{title}</span>
        <span className="m">{text}</span>
      </Link>
    </li>
  );

  return (
    <section className="band read result">
      <h1>Your mock round result</h1>
      <p className="lead">{summary} Open a question to see its answer and the usual mistakes.</p>
      <h2>
        SQL questions{' '}
        <span>
          {right} of {sql.length} right
        </span>
      </h2>
      <ul className="list">{sql.map((x) => row(x.id, paths.problem(x.id), x.title, sqlRow(x)))}</ul>
      <h2>
        Spoken questions{' '}
        <span>
          {answered} of {says.length} answered
        </span>
      </h2>
      <p className="foot">You score these yourself, so they are not part of the SQL score.</p>
      <ul className="list">{says.map((x) => row(x.id, paths.spoken(x.id), x.title, sayRow(x)))}</ul>
      {wrote.length > 0 && <h2>Your SQL from this round</h2>}
      {wrote.map((x) => (
        <details key={x.id}>
          <summary>{x.title}</summary>
          <pre className="sol scroll">
            <Sql>{x.text}</Sql>
          </pre>
        </details>
      ))}
      <p className="acts">
        <button
          type="button"
          className="btn"
          onClick={() => {
            setMock(null);
            scrollTo(0, 0);
          }}
        >
          Start a new round
        </button>
      </p>
    </section>
  );
}
