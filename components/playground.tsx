'use client';

import { FileUp, Play } from 'lucide-react';
import { useEffect, useEffectEvent, useState, type ChangeEvent, type ReactNode } from 'react';
import { Editor } from '@/components/editor';
import { Container } from '@/components/layout';
import { Busy, EmptyMessage, ErrorMessage, Message } from '@/components/message';
import { ResultGrid } from '@/components/result-grid';
import { Schema } from '@/components/schema';
import { Button } from '@/components/ui/button';
import { DATASETS } from '@/content/datasets';
import { addCsv, ownTables, run } from '@/lib/engine';
import { setDraft, useDraft } from '@/lib/progress';
import { isBlank, plural } from '@/lib/text';
import type { DatabaseId, TableInfo } from '@/lib/types';

/** Table list, editor and result, side by side. */
export function Playground({
  db,
  tables,
  start,
  runNow,
}: {
  db: DatabaseId;
  tables: TableInfo[];
  start: string;
  runNow?: boolean;
}) {
  const draftKey = 'free-' + db;
  const sql = useDraft(draftKey, start);
  const [out, setOut] = useState<ReactNode>(null);
  const [nudge, setNudge] = useState(0);

  const go = async () => {
    if (!tables.length) return setOut(<Message title="Add a CSV file first" />);
    if (isBlank(sql)) {
      setNudge((n) => n + 1);
      return setOut(<EmptyMessage key={nudge} />);
    }
    try {
      const result = await run(db, sql, (t) => setOut(<Busy>{t}</Busy>));
      setOut(<ResultGrid result={result} max={200} />);
    } catch (e) {
      setOut(<ErrorMessage key={Date.now()} error={e} sql={sql} />);
    }
  };
  const edit = (value: string) => {
    setDraft(draftKey, value);
    if (nudge) {
      setNudge(0);
      setOut(null);
    }
  };
  const first = useEffectEvent(() => void go());
  useEffect(() => {
    if (!runNow) return;
    const id = setTimeout(first);
    return () => clearTimeout(id);
  }, [runNow]);

  return (
    <Container className="grid gap-6 py-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div>
        <h2 className="mb-3 text-lg">Tables</h2>
        {tables.length ? (
          <Schema tables={tables} />
        ) : (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Your files show up here as tables.
          </p>
        )}
      </div>
      <div className="min-w-0 space-y-4">
        <Editor
          id={draftKey}
          label="Your SQL"
          value={sql}
          onChange={edit}
          onRun={go}
          reset={start}
          tables={tables}
          nudge={nudge}
          tall
        />
        <Button onClick={go}>
          <Play />
          Run
        </Button>
        <div aria-live="polite">{out}</div>
      </div>
    </Container>
  );
}

const TAKEN = new Set(Object.values(DATASETS).flatMap((d) => Object.keys(d.tables)));
/** my sales 2024.csv becomes my_sales_2024 */
function tableName(file: string) {
  let name = file.replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '') || 'data'; // prettier-ignore
  if (/^\d/.test(name)) name = 't_' + name;
  return TAKEN.has(name) ? 'my_' + name : name;
}

/** The visitor's own CSV files. They are read here in the browser and never uploaded. */
export function OwnCsv() {
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [latest, setLatest] = useState('');
  const [note, setNote] = useState<ReactNode>(null);

  // files stay loaded while moving between pages
  useEffect(() => {
    const had = ownTables();
    if (!had.length) return;
    const id = requestAnimationFrame(() => {
      setTables(had);
      setLatest(had[had.length - 1].name);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const add = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    for (const f of [...(input.files ?? [])]) {
      if (f.size > 40e6) {
        setNote(<Message kind="bad">{f.name} is over 40 MB. Try a smaller sample.</Message>);
        continue;
      }
      setNote(<Busy>Reading {f.name}</Busy>);
      try {
        const name = tableName(f.name);
        const { rows } = await addCsv(name, await f.text());
        setNote(
          <Message kind="good">
            {f.name} is ready as table {name}, with {plural(rows, 'row')}.
          </Message>,
        );
        setDraft('free-mine', `SELECT *\nFROM ${name}\nLIMIT 20;`);
        setTables(ownTables());
        setLatest(name);
      } catch {
        setNote(
          <Message kind="bad">Could not read {f.name}. Save it as a CSV with column names in the first row.</Message>,
        );
      }
    }
    input.value = '';
  };

  return (
    <>
      <Container className="pt-8">
        <Button asChild size="lg">
          <label className="cursor-pointer focus-within:ring-[3px] focus-within:ring-ring/50">
            <FileUp />
            Add CSV files
            <input type="file" className="sr-only" accept=".csv,.tsv,.txt,text/csv" multiple onChange={add} />
          </label>
        </Button>
        <div className="mt-4" aria-live="polite">
          {note}
        </div>
      </Container>
      <Playground
        key={latest}
        db="mine"
        tables={tables}
        start={latest && `SELECT *\nFROM ${latest}\nLIMIT 20;`}
        runNow={!!latest}
      />
    </>
  );
}
