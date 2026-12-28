import type { ReactNode } from 'react';
import { Strip } from '@/components/pictures';
import type { Sign } from '@/lib/pictures/strip';
import { explain } from '@/lib/sql-errors';

/** A card with a dotted strip and a sign: blue for empty, red for wrong, amber for a warning, green for right. */
export function Message({ kind, title, children }: { kind: Sign; title: string; children?: ReactNode }) {
  return (
    <div className={`note msg ${kind}`}>
      <Strip sign={kind} />
      <div className="mt">
        <p>
          <b>{title}</b>
        </p>
        {children}
      </div>
    </div>
  );
}

export function EmptyMessage({ checking }: { checking?: boolean }) {
  return (
    <Message kind="empty" title={checking ? 'There is no answer to check yet' : 'There is nothing to run yet'}>
      <p>The editor is empty. Write a query that starts with SELECT, then try again.</p>
    </Message>
  );
}

export function ErrorMessage({ error, sql, children }: { error: unknown; sql: string; children?: ReactNode }) {
  const { kind, title, text, at } = explain(error, sql);
  return (
    <Message kind={kind} title={title}>
      <p>{text}</p>
      {at && (
        <pre className="at scroll">
          <span>Line {at.line}</span>
          {at.before}
          <mark>{at.word}</mark>
          {at.after}
        </pre>
      )}
      {children}
    </Message>
  );
}

/** A plain box, for progress and small notes. */
export function Note({ kind = 'info', children }: { kind?: 'info' | 'good' | 'bad'; children: ReactNode }) {
  return <div className={`note ${kind}`}>{children}</div>;
}
