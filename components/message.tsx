import { CircleCheck, CircleX, Info, LoaderCircle, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { explain } from '@/lib/sql-errors';
import { cn } from '@/lib/utils';

const KINDS = {
  info: [Info, 'border-border bg-muted', 'text-foreground!'],
  good: [CircleCheck, 'border-good/40 bg-good-soft', 'text-good!'],
  warn: [TriangleAlert, 'border-warn/40 bg-warn-soft', 'text-warn!'],
  bad: [CircleX, 'border-bad/40 bg-bad-soft', 'text-bad!'],
} as const;
export type MessageKind = keyof typeof KINDS;

/** One box for everything the site says: grey for notes, green for right, orange for a warning, red for wrong. */
export function Message({
  kind = 'info',
  title,
  children,
}: {
  kind?: MessageKind;
  title?: string;
  children?: ReactNode;
}) {
  const [Icon, box, colour] = KINDS[kind];
  return (
    // the area around it is a live region already, so role="alert" would read it twice
    <Alert role="group" data-message={kind} className={cn('gap-x-3 text-base has-[>svg]:grid-cols-[1.25rem_1fr]', box)}>
      <Icon className={cn('size-5!', colour)} aria-hidden="true" />
      {title && <AlertTitle className="mb-1 line-clamp-none text-base font-semibold">{title}</AlertTitle>}
      <AlertDescription className="block min-w-0 space-y-3 text-base text-foreground">{children}</AlertDescription>
    </Alert>
  );
}

export function Busy({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-muted-foreground">
      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      {children}
    </p>
  );
}

export function EmptyMessage({ checking }: { checking?: boolean }) {
  return (
    <Message title={checking ? 'There is no answer to check yet' : 'There is nothing to run yet'}>
      <p>The editor is empty. Write a query that starts with SELECT, then try again.</p>
    </Message>
  );
}

export function ErrorMessage({ error, sql, children }: { error: unknown; sql: string; children?: ReactNode }) {
  const { kind, title, text, at } = explain(error, sql);
  return (
    <Message kind={kind === 'error' ? 'bad' : 'warn'} title={title}>
      <p>{text}</p>
      {at && (
        <pre className="overflow-x-auto rounded-md border bg-card px-3 py-2 font-mono text-sm">
          <span className="mr-3 text-muted-foreground">Line {at.line}</span>
          {at.before}
          <mark className="highlight rounded-xs text-foreground">{at.word}</mark>
          {at.after}
        </pre>
      )}
      {children}
    </Message>
  );
}
