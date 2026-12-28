import { LoadError, SlowQueryError } from '@/lib/engine';

/* Turns SQLite's messages into something a learner can act on. */

const STARTERS =
  /^(SELECT|WITH|VALUES|EXPLAIN|INSERT|UPDATE|DELETE|REPLACE|CREATE|DROP|ALTER|BEGIN|COMMIT|ROLLBACK|PRAGMA|ANALYZE|SAVEPOINT|RELEASE|END)$/;

const RULES: [RegExp, (x: string) => string][] = [
  [
    /no such column: (.+)/,
    (x) =>
      `There is no column called ${x}. Check the spelling in the table list, and that its table is in FROM or JOIN. Text values need single quotes.`,
  ],
  [/no such table: (.+)/, (x) => `There is no table called ${x} here. The table list shows the names you can use.`],
  [
    /ambiguous column name: (.+)/,
    (x) => `${x} is in more than one table. Say which one you mean, such as o.${x.split('.').pop()}.`,
  ],
  [
    /near "(.*)": syntax error/,
    (x) =>
      `SQL stopped understanding at "${x}". The mistake is usually just before it: a comma too many or too few, or a missing bracket or keyword.`,
  ],
  [/incomplete input/, () => 'The query stops too early. Look for an unclosed bracket or quote.'],
  [/misuse of aggregate/, () => 'COUNT, SUM and AVG cannot go in WHERE. Use HAVING, after GROUP BY.'],
  [/misuse of window/, () => 'A window function cannot go in WHERE. Put it in a CTE, then filter outside.'],
  [/readonly|read-only/, () => 'The practice tables are read-only. Use SELECT.'],
  [
    /no such function: (.+)/,
    (x) =>
      `${x} does not exist in SQLite, which runs here. Look up the SQLite version on the SQL types page, under Lessons.`,
  ],
  [
    /UNIQUE constraint failed: (.+)/,
    (x) => `The database refused this row. ${x} must be unique, and that value is already there.`,
  ],
  [/CHECK constraint failed: (.+)/, (x) => `The database refused this row. It breaks the rule: ${x}.`],
  [/NOT NULL constraint failed: (.+)/, (x) => `The database refused this row. ${x} needs a value.`],
  [
    /FOREIGN KEY constraint failed/,
    () => 'The database refused this. The foreign key points to a row that does not exist.',
  ],
];

function friendly(message: string, sql: string) {
  const bare = sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const first = (bare.match(/[a-z]+/i)?.[0] ?? '').toUpperCase();
  if (/syntax error/.test(message) && first && !STARTERS.test(first))
    return `A query starts with SELECT, or WITH for a CTE. Yours starts with ${first}.`;
  for (const [pattern, say] of RULES) {
    const m = message.match(pattern);
    if (m) return say(m[1]);
  }
  return message;
}

/** The line with the word SQLite complained about, when that word is in the query only once. */
function locate(message: string, sql: string) {
  const word = (message.match(/near "(.+)": syntax error/) ||
    message.match(/no such (?:column|table|function): (.+)/))?.[1];
  if (!word) return null;
  const letter = (c: string | undefined) => /\w/.test(c ?? '');
  const hits = sql.split('\n').flatMap((line, i) => {
    const found = [];
    for (let j = line.indexOf(word); j >= 0; j = line.indexOf(word, j + word.length)) {
      const whole = !letter(word[0]) || (!letter(line[j - 1]) && !letter(line[j + word.length]));
      if (whole)
        found.push({ line: i + 1, before: line.slice(0, j).trimStart(), word, after: line.slice(j + word.length) });
    }
    return found;
  });
  return hits.length === 1 ? hits[0] : null;
}

export type Explained = {
  kind: 'error' | 'warn';
  title: string;
  text: string;
  at: { line: number; before: string; word: string; after: string } | null;
};
export function explain(e: unknown, sql: string): Explained {
  const message = e instanceof Error ? e.message : String(e);
  const warn = (title: string): Explained => ({ kind: 'warn', title, text: message, at: null });
  if (e instanceof SlowQueryError) return warn('Your query took too long');
  if (e instanceof LoadError) return warn('The data did not load');
  if (message.startsWith('Nothing to show')) return warn('There is no result to show');
  return { kind: 'error', title: 'Your query has an error', text: friendly(message, sql), at: locate(message, sql) };
}
