import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { BA_EXTRA_LESSONS, STAGES } from '@/content/topics';
import type { Block, DatabaseId, Lesson, LessonInfo, StageId, Variants } from '@/lib/types';

/* Reads the lessons in content/course/*.md. README.md explains the format. A mistake in a file stops the build and names the line. */

/** SQL Server spelling for examples that have no hand-written version. */
function toSqlServer(sql: string) {
  let s = sql
    .replace(/\bWITH RECURSIVE\b/g, 'WITH')
    .replace(/\bAVG\(((?:[a-z]\.)?[a-z_]+)\)/g, 'AVG(1.0 * $1)')
    .replace(/\bLENGTH\(/g, 'LEN(')
    .replace(/\bSUBSTR\(/g, 'SUBSTRING(')
    .replace(/\bAS INTEGER\)/g, 'AS INT)');
  const limit = /\n?[ ]*LIMIT (\d+)(?: OFFSET (\d+))?(;?)\s*$/.exec(s);
  if (limit) {
    const [, count, offset, end] = limit;
    const head = s.slice(0, limit.index);
    const lastSelect = head.slice(head.lastIndexOf('\nSELECT') + 1);
    if (/\nORDER BY/.test(lastSelect)) {
      s = `${head}\nOFFSET ${offset || 0} ROWS FETCH NEXT ${count} ROWS ONLY${end}`;
    } else {
      const i = head.lastIndexOf('SELECT');
      s = head.slice(0, i) + 'SELECT TOP ' + count + head.slice(i + 6) + end;
    }
  }
  if (/^CREATE VIEW/m.test(s)) s = s.replace(/(^CREATE VIEW[\s\S]*?;)\n/m, '$1\nGO\n');
  return s;
}

const split = (s: string, by: string) => s.split(by).map((x) => x.trim());

function parse(text: string, stage: StageId): Lesson[] {
  const lessons: Lesson[] = [];
  const lines = text.split('\n');
  let last: Block | null = null; // the block that the next line may still add to

  for (let i = 0; i < lines.length; i++) {
    const s = lines[i];
    const bad = (why: string): never => {
      throw new Error(`${stage}, line ${i + 1}: ${why}: ${s}`);
    };
    if (!s.trim()) {
      last = null;
      continue;
    }

    if (s.startsWith('# ')) {
      const [id, title, mins, practice, goal] = split(s.slice(2), '|');
      if (!goal) bad('a lesson line needs 5 parts');
      const [questions, spoken = []] = split(practice, ';').map((x) => split(x, ',').filter(Boolean));
      lessons.push({
        id,
        track: stage === 'ba' ? 'ba' : 'sql',
        stage,
        title,
        mins: +mins,
        goal,
        body: [],
        recap: [],
        questions,
        spoken,
      });
      last = null;
      continue;
    }

    const lesson = lessons[lessons.length - 1];
    if (!lesson) bad('text before the first lesson');
    const add = (block: Block) => {
      lesson.body.push(block);
      last = block;
    };

    if (s.startsWith('```')) {
      const [kind, ...args] = s.slice(3).trim().split(/\s+/);
      const code: string[] = [];
      while (lines[++i] !== '```') {
        if (i >= lines.length) bad('code block not closed');
        code.push(lines[i]);
      }
      const sql = code.join('\n');
      const db = args[0] as DatabaseId;
      if (/^(my|pg|ms)$/.test(kind)) {
        const example = lesson.body[lesson.body.length - 1];
        if (!example || (example.type !== 'run' && example.type !== 'code')) bad('a variant needs an example above it');
        else for (const k of [kind, ...args]) (example.variants ??= {})[k as keyof Variants] = sql;
      } else if (kind === 'run' || kind === 'fail') add({ type: kind, db, sql });
      else if (kind === 'code') add({ type: 'code', sql });
      else if (kind === 'try') {
        if (!code[0]?.startsWith('task: ') || !code[1]?.startsWith('hint: '))
          bad('an exercise needs a task and a hint');
        add({
          type: 'try',
          db,
          task: code[0].slice(6),
          hint: code[1].slice(6),
          sql: code.slice(2).join('\n'),
          ordered: args[1] === 'ordered',
        });
      } else bad('unknown block');
      last = null;
      continue;
    }

    const open = last as Block | null;
    const note = /^!(db|trap|say) (.*)$/.exec(s);
    if (s.startsWith('## ')) add({ type: 'h', text: s.slice(3) });
    else if (s.startsWith('? ')) add({ type: 'quiz', q: s.slice(2), options: [], answer: -1, why: '' });
    else if (open?.type === 'quiz' && /^[-*] /.test(s)) {
      if (s[0] === '*') open.answer = open.options.length;
      open.options.push(s.slice(2));
    } else if (open?.type === 'quiz' && s.startsWith('= ')) open.why = s.slice(2);
    else if (s.startsWith('+ ')) lesson.recap.push(s.slice(2));
    else if (s.startsWith('| ')) {
      const row = split(s.replace(/^\||\|\s*$/g, ''), '|');
      if (open?.type === 'table') open.rows.push(row);
      else add({ type: 'table', rows: [row] });
    } else if (s.startsWith('- ')) {
      if (open?.type === 'list') open.items.push(s.slice(2));
      else add({ type: 'list', items: [s.slice(2)] });
    } else if (note) add({ type: note[1] as 'db' | 'trap' | 'say', text: note[2] });
    else if (/^[!`*]/.test(s) && !/^(`[^`]|\*\*)/.test(s)) bad('unknown line');
    else add({ type: 'p', text: s });
  }

  for (const lesson of lessons) {
    for (const b of lesson.body) {
      if (b.type === 'quiz' && (b.answer < 0 || b.options.length < 2 || !b.why))
        throw new Error(`${lesson.id}: incomplete quiz: ${b.q}`);
      if (b.type === 'table' && b.rows.some((r) => r.length !== b.rows[0].length))
        throw new Error(`${lesson.id}: uneven table`);
      if (b.type === 'run' && !b.variants?.ms) {
        const ms = toSqlServer(b.sql);
        if (ms !== b.sql) (b.variants ??= {}).ms = ms;
      }
    }
  }
  return lessons;
}

export const getLessons = cache((): Lesson[] => {
  const dir = path.join(process.cwd(), 'content', 'course');
  const lessons = STAGES.flatMap((s) => parse(readFileSync(path.join(dir, s.file + '.md'), 'utf8'), s.id));
  const ids = lessons.map((l) => l.id);
  const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (twice.length) throw new Error('Repeated lesson ids: ' + twice);
  return lessons;
});

export const getLesson = (id: string) => getLessons().find((l) => l.id === id);

/** Title, length and stage only. Safe to send to the browser for menus and lists. */
export const lessonInfo = ({ id, track, stage, title, mins }: Lesson): LessonInfo => ({
  id,
  track,
  stage,
  title,
  mins,
});
export const getSqlPath = () =>
  getLessons()
    .filter((l) => l.track === 'sql')
    .map(lessonInfo);
export const getBaPath = () =>
  [...getLessons().filter((l) => l.track === 'ba'), ...BA_EXTRA_LESSONS.map((id) => getLesson(id)!)].map(lessonInfo);
