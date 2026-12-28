'use client';

import { useEffect, useEffectEvent, useState, type ChangeEvent, type ReactNode } from 'react';
import { Editor } from '@/components/editor';
import { EmptyMessage, ErrorMessage, Note } from '@/components/message';
import { ResultGrid } from '@/components/result-grid';
import { Schema } from '@/components/schema';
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
    if (!tables.length) return setOut(<Note>Add a CSV file first.</Note>);
    if (isBlank(sql)) {
      setNudge((n) => n + 1);
      return setOut(<EmptyMessage key={nudge} />);
    }
    try {
      const result = await run(db, sql, (t) => setOut(<Note>{t}</Note>));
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
    <section className="band stageband">
      <div className="win">
        <div className="side">
          <h2 className="sm">Tables</h2>
          {tables.length ? <Schema tables={tables} /> : <p className="foot">No files yet.</p>}
        </div>
        <div>
          <Editor
            id={draftKey}
            label="Your SQL"
            value={sql}
            onChange={edit}
            onRun={go}
            reset={start}
            tables={tables}
            nudge={nudge}
          />
          <div className="acts">
            <button type="button" className="btn" onClick={go}>
              Run
            </button>
          </div>
          <div className="out" aria-live="polite">
            {out}
          </div>
        </div>
      </div>
    </section>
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
        setNote(<Note kind="bad">{f.name} is over 40 MB. Try a smaller sample.</Note>);
        continue;
      }
      setNote(<Note>Reading {f.name}</Note>);
      try {
        const name = tableName(f.name);
        const { rows } = await addCsv(name, await f.text());
        setNote(
          <Note kind="good">
            {f.name} is ready as table {name}, with {plural(rows, 'row')}.
          </Note>,
        );
        setDraft('free-mine', `SELECT *\nFROM ${name}\nLIMIT 20;`);
        setTables(ownTables());
        setLatest(name);
      } catch {
        setNote(<Note kind="bad">Could not read {f.name}. Save it as a CSV with column names in the first row.</Note>);
      }
    }
    input.value = '';
  };

  return (
    <>
      <div className="band csv">
        <p>
          <label className="btn">
            Add CSV files
            <input type="file" accept=".csv,.tsv,.txt,text/csv" multiple onChange={add} />
          </label>
        </p>
        <div aria-live="polite">{note}</div>
      </div>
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
