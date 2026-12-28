'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Sql } from '@/components/text';
import { cx } from '@/lib/text';
import type { TableInfo } from '@/lib/types';

const KEYS = ['SELECT ', 'FROM ', 'WHERE ', 'GROUP BY ', 'ORDER BY ', 'JOIN ', ' ON ', 'COUNT(*)', 'SUM(', '(', ')', "'", ', ', '= ']; // prettier-ignore

function useBriefly(ms = 1500) {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => setText(''), ms);
    return () => clearTimeout(t);
  }, [text, ms]);
  return [text, setText] as const;
}

function Frame({
  file,
  engine,
  actions,
  children,
  miss,
}: {
  file: string;
  engine?: string;
  actions: ReactNode;
  children: ReactNode;
  miss?: boolean;
}) {
  return (
    <div className={cx('ide', miss && 'miss')}>
      <div className="bar">
        <span className="file">{file}</span>
        <span className="eng">{engine}</span>
        {actions}
      </div>
      {children}
    </div>
  );
}

type Props = {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  label: string;
  id: string;
  /** What the Reset button puts back. */
  reset: string;
  placeholder?: string;
  /** Shows buttons below that insert SQL words and these table and column names. Useful on phones. */
  tables?: TableInfo[];
  /** Counts up each time the person tries to run an empty editor: it is then outlined and focused. */
  nudge?: number;
};

/* A plain textarea with coloured text drawn behind it. It keeps the browser's own typing, undo and spelling of keys. */
export function Editor({ value, onChange, onRun, label, id, reset, placeholder, tables, nudge = 0 }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const tabLeaves = useRef(false); // after Escape, Tab moves to the next control again
  const [copied, setCopied] = useBriefly();

  useEffect(() => {
    if (nudge && matchMedia('(pointer: fine)').matches) ref.current!.focus();
  }, [nudge]);

  /** Replaces a range. insertText keeps the browser's undo history, and fires onChange like typing does. */
  const put = (text: string, from?: number, to?: number) => {
    const ta = ref.current!;
    const a = from ?? ta.selectionStart;
    const b = to ?? ta.selectionEnd;
    ta.focus({ preventScroll: true });
    ta.setSelectionRange(a, b);
    if (!document.execCommand(text ? 'insertText' : 'delete', false, text)) {
      ta.setRangeText(text, a, b, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };
  const insert = (word: string) => {
    const ta = ref.current!;
    const touching = /\w/.test(ta.value[ta.selectionStart - 1] || '') && /^\w/.test(word);
    put((touching ? ' ' : '') + word);
  };
  /** Changes every selected line, for indenting and comments. */
  const changeLines = (change: (lines: string[]) => string[]) => {
    const ta = ref.current!;
    const v = ta.value;
    const from = v.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    const end = Math.max(ta.selectionEnd - (ta.selectionEnd > ta.selectionStart ? 1 : 0), from);
    const next = v.indexOf('\n', end);
    const to = next < 0 ? v.length : next;
    const text = change(v.slice(from, to).split('\n')).join('\n');
    put(text, from, to);
    ta.setSelectionRange(from, from + text.length);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    const ta = e.currentTarget;
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'Enter' && mod) {
      e.preventDefault();
      onRun();
    } else if (e.key === 'Escape') {
      tabLeaves.current = true;
    } else if (e.key === 'Tab' && !tabLeaves.current && !mod) {
      e.preventDefault();
      const manyLines = ta.value.slice(ta.selectionStart, ta.selectionEnd).includes('\n');
      if (e.shiftKey) changeLines((l) => l.map((x) => x.replace(/^ {1,2}/, '')));
      else if (manyLines) changeLines((l) => l.map((x) => '  ' + x));
      else put('  ');
    } else if (e.key === '/' && mod) {
      e.preventDefault();
      changeLines((l) =>
        l.every((x) => /^\s*--/.test(x)) ? l.map((x) => x.replace(/-- ?/, '')) : l.map((x) => '-- ' + x),
      );
    } else if (e.key === 'Enter' && !e.shiftKey) {
      // keep the indent of this line, and go one deeper after a bracket
      const at = ta.selectionStart;
      const line = ta.value.slice(ta.value.lastIndexOf('\n', at - 1) + 1, at);
      const indent = line.match(/^ */)![0] + (line.endsWith('(') ? '  ' : '');
      if (indent) {
        e.preventDefault();
        put('\n' + indent);
      }
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied('Copied');
    } catch {
      ref.current!.focus();
      ref.current!.select();
      setCopied('Selected');
    }
  };
  const names = tables && [...new Set(tables.flatMap((t) => [t.name, ...t.cols.map((c) => c[0])]))];

  return (
    <div className="edbox">
      <Frame
        file="query.sql"
        engine="SQLite"
        miss={nudge > 0}
        actions={
          <>
            <button type="button" onClick={() => put(reset, 0, value.length)}>
              Reset
            </button>
            <button type="button" onClick={copy}>
              {copied || 'Copy'}
            </button>
          </>
        }
      >
        <div className="ed" onClick={(e) => e.target !== ref.current && ref.current!.focus()}>
          <div className="gut" aria-hidden="true">
            {value.split('\n').map((_, i) => (
              <i key={i}>{i + 1}</i>
            ))}
          </div>
          <div className="code">
            <pre aria-hidden="true">
              {/* never starts with a line break: the browser would drop it from the HTML */}
              <Sql>{value || ' '}</Sql>
              {'\n'}
            </pre>
            <textarea
              ref={ref}
              id={id}
              value={value}
              placeholder={placeholder}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={onKeyDown}
              onBlur={() => (tabLeaves.current = false)}
              aria-label={`${label}. Tab indents. Press Escape, then Tab, to leave.`}
              wrap="off"
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
            />
          </div>
        </div>
      </Frame>
      {names && (
        <div className="keys scroll" role="group" aria-label="Insert into the query">
          {KEYS.map((k) => (
            <button key={k} type="button" onClick={() => insert(k)}>
              {k.trim()}
            </button>
          ))}
          {names.map((k) => (
            <button key={k} type="button" className="w" onClick={() => insert(k)}>
              {k}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** SQL that is only for reading, such as the MySQL version of an example. */
export function ReadOnlySql({ title, children }: { title: string; children: string }) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useBriefly();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setCopied('Copied');
    } catch {
      getSelection()?.selectAllChildren(ref.current!);
      setCopied('Selected');
    }
  };
  return (
    <div className="edbox">
      <Frame
        file={title}
        actions={
          <button type="button" onClick={copy}>
            {copied || 'Copy'}
          </button>
        }
      >
        <pre className="ro scroll" tabIndex={0} ref={ref}>
          <Sql>{children}</Sql>
        </pre>
      </Frame>
    </div>
  );
}
