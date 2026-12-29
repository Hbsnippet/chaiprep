'use client';

import { Check, Copy, RotateCcw, X } from 'lucide-react';
import type { EditorView } from '@codemirror/view';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { Sql } from '@/components/text';
import { Button } from '@/components/ui/button';
import type { TableInfo } from '@/lib/types';
import { cn } from '@/lib/utils';

function Frame({
  title,
  mark,
  actions,
  children,
  miss,
}: {
  title: string;
  mark?: 'right' | 'wrong';
  actions: ReactNode;
  children: ReactNode;
  miss?: boolean;
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border bg-code focus-within:border-foreground/60',
        miss && 'border-bad focus-within:border-bad',
      )}
    >
      <div className="flex min-h-11 items-center justify-between gap-2 border-b bg-card pr-1.5 pl-4 text-sm">
        <span
          className={cn(
            'flex min-w-0 items-center gap-2 text-muted-foreground',
            mark === 'right' && 'text-good',
            mark === 'wrong' && 'text-bad',
          )}
        >
          {mark === 'right' && <Check className="size-4 shrink-0" aria-hidden="true" />}
          {mark === 'wrong' && <X className="size-4 shrink-0" aria-hidden="true" />}
          {title}
        </span>
        <span className="flex shrink-0">{actions}</span>
      </div>
      {children}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);
  const copy = () => navigator.clipboard?.writeText(text).then(
    () => setCopied(true),
    () => {},
  ); // prettier-ignore
  return (
    <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={copy}>
      {copied ? <Check /> : <Copy />}
      {copied ? 'Copied' : 'Copy'}
    </Button>
  );
}

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  /** What the Reset button puts back. */
  reset: string;
  /** For suggestions while typing, and for the row of words to tap on phones. */
  tables?: TableInfo[];
  /** Counts up each time the person tries to run an empty editor: it is then outlined and focused. */
  nudge?: number;
  tall?: boolean;
};

const WORDS = [
  'SELECT ',
  'FROM ',
  'WHERE ',
  'GROUP BY ',
  'ORDER BY ',
  'JOIN ',
  'ON ',
  'COUNT(*)',
  '(',
  ')',
  "'",
  ', ',
  '= ',
];
const NO_TABLES: TableInfo[] = [];

/** The SQL editor. The text is in the page from the start; typing works once CodeMirror has loaded. */
export function Editor({ id, label, value, onChange, onRun, reset, tables = NO_TABLES, nudge = 0, tall }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const [ready, setReady] = useState(false);
  const changed = useEffectEvent(onChange);
  const runNow = useEffectEvent(onRun);
  const first = useEffectEvent(() => ({ doc: value, label }));
  const latest = useEffectEvent(() => value);

  useEffect(() => {
    let gone = false;
    void import('@/lib/codemirror').then(({ createEditor }) => {
      if (gone) return;
      view.current = createEditor({
        parent: box.current!,
        ...first(),
        hint: 'SELECT ...',
        tables,
        onChange: (v) => changed(v),
        onRun: () => runNow(),
      });
      setReady(true);
    });
    return () => {
      gone = true;
      view.current?.destroy();
      view.current = null;
      setReady(false);
    };
  }, [tables]);

  // the draft can also change from outside: Reset, "Put this in the editor", or a saved draft that has just been read
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: latest() } });
    }
  }, [value, ready]);

  useEffect(() => {
    if (nudge && matchMedia('(pointer: fine)').matches) view.current?.focus();
  }, [nudge]);

  const insert = (word: string) => {
    const v = view.current;
    if (!v) return;
    const { from } = v.state.selection.main;
    const touching = /\w/.test(v.state.sliceDoc(Math.max(0, from - 1), from)) && /^\w/.test(word);
    v.dispatch(v.state.replaceSelection((touching ? ' ' : '') + word), { scrollIntoView: true });
    v.focus();
  };

  return (
    <div data-editor={id}>
      <Frame
        title="SQL editor"
        miss={nudge > 0}
        actions={
          <>
            <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => onChange(reset)}>
              <RotateCcw />
              Reset
            </Button>
            <CopyButton text={value} />
          </>
        }
      >
        <div
          ref={box}
          className={cn('cursor-text', tall ? 'min-h-48' : 'min-h-24')}
          onClick={(e) => e.target === e.currentTarget && view.current?.focus()}
        >
          {!ready && (
            <pre className="flex overflow-hidden py-3 font-mono text-sm leading-6">
              <span className="w-10 shrink-0 pr-1 text-right text-muted-foreground" aria-hidden="true">
                {value.split('\n').map((_, i) => i + 1 + '\n')}
              </span>
              <span className="pl-3">
                <Sql>{value || ' '}</Sql>
              </span>
            </pre>
          )}
        </div>
      </Frame>
      {tables.length > 0 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1 md:hidden" role="group" aria-label="Insert into the query">
          {[...WORDS, ...new Set(tables.flatMap((t) => [t.name, ...t.cols.map(([name]) => name)]))].map((word) => (
            <Button key={word} variant="outline" size="sm" className="font-mono text-xs" onClick={() => insert(word)}>
              {word.trim()}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

/** SQL that is only for reading, such as the MySQL version of an example. */
type ReadOnlyProps = { title: string; mark?: 'right' | 'wrong'; children: string };
export function ReadOnlySql({ title, mark, children }: ReadOnlyProps) {
  return (
    <Frame title={title} mark={mark} actions={<CopyButton text={children} />}>
      <SqlBlock className="px-4 py-3">{children}</SqlBlock>
    </Frame>
  );
}

export function SqlBlock({ children, className }: { children: string; className?: string }) {
  return (
    <pre className={cn('overflow-x-auto font-mono text-sm leading-6', className)} tabIndex={0}>
      <Sql>{children}</Sql>
    </pre>
  );
}
