/* ---------- content ---------- */
export type SqlType = 'sqlite' | 'my' | 'pg' | 'ms';
export type Role = 'da' | 'ba';
export type Level = 1 | 2 | 3;
export type StageId = 'start' | 'easy' | 'medium' | 'build' | 'hard' | 'ba';
export type TopicId =
  | 'select'
  | 'groupby'
  | 'having'
  | 'joins'
  | 'fanout'
  | 'nulls'
  | 'case'
  | 'text'
  | 'dates'
  | 'setops'
  | 'subqueries'
  | 'ranking'
  | 'windows'
  | 'selfjoin'
  | 'cleaning'
  | 'cohorts'
  | 'metricdrop';

export type DatasetId = 'retail' | 'web' | 'company';
/** Where a query runs: a dataset, a writable copy of the company tables, or the visitor's own files. */
export type DatabaseId = DatasetId | 'lab' | 'mine';

export type TableInfo = { name: string; cols: [name: string, meaning: string][] };

export type Dataset = {
  name: string;
  real: boolean;
  size: string;
  span: string;
  about: string;
  tables: Record<string, { file: string; cols: [string, string][] }>;
  start: string;
  changes?: string;
  credit?: string;
  link?: string;
  brief?: { title: string; goal: string; steps: string[] };
};

export type Trap = { sql: string; why: string; when?: string };
export type FollowUp = { q: string; options: string[]; a: number; why: string };

/** What the SQL workspace needs to run and check an answer. */
export type Exercise = {
  id: string;
  title: string;
  db: DatabaseId;
  sql: string;
  hint: string;
  ordered?: boolean;
  traps: Trap[];
  why?: string;
};
export type Question = Exercise & {
  level: Level;
  topic: TopicId;
  db: DatasetId;
  role: Role[];
  ask: string;
  why: string;
  so: FollowUp;
};

/** A broken query to repair. The right answer is that of the question with the same id. */
export type Fix = { id: string; title: string; text: string; sql: string; hint: string; why: string };

type QueryResult = { sql: string; rows?: number; value?: number };
export type ListGroup = {
  title: string;
  text: string;
  /** 'lesson:joins', 'problem:aov', 'fix:aov' or 'spoken:say-no' */
  items: string[];
  mistake?: { wrong: QueryResult; right: QueryResult; tip: string };
  link?: { href: string; text: string };
};
/** A hand-picked order through our lessons and questions, on a page of its own. */
export type PracticeList = {
  id: string;
  title: string;
  short: string;
  lead: string;
  seoTitle: string;
  seoText: string;
  /** The words on the button before anything is done. */
  start: string;
  about: string[];
  groups: ListGroup[];
  /** What to read after it. */
  more: string[];
};

export type SpokenQuestion = {
  id: string;
  role: Role[];
  kind: string;
  q: string;
  points: string[];
  sample: string;
  miss: string;
};

/** Other ways to write the same example, by type of SQL. */
export type Variants = Partial<Record<SqlType, string>>;
export type QuizBlock = { type: 'quiz'; q: string; options: string[]; answer: number; why: string };
export type RunBlock = { type: 'run' | 'fail'; db: DatabaseId; sql: string; variants?: Variants };
export type CodeBlock = { type: 'code'; sql: string; variants?: Variants };
export type TryBlock = { type: 'try'; db: DatabaseId; task: string; hint: string; sql: string; ordered: boolean };
export type Block =
  | { type: 'p' | 'h' | 'trap' | 'db' | 'say'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; rows: string[][] }
  | QuizBlock
  | RunBlock
  | CodeBlock
  | TryBlock;

export type LessonInfo = { id: string; track: 'sql' | 'ba'; stage: StageId; title: string; mins: number };
export type Lesson = LessonInfo & {
  goal: string;
  body: Block[];
  recap: string[];
  questions: string[];
  spoken: string[];
};
export type Stage = { id: StageId; title: string; text: string };

/* ---------- problems on other sites ---------- */
export type SiteId = 'lc' | 'dl' | 'hr' | 'nc';
export type Site = { name: string; url: (slug: string) => string; home: string; about: string };
export type OutsideRow = [slug: string, title: string, level: Level, topic: TopicId, company?: string];

/** One row of the problem table, ours or another site's. */
export type Problem = {
  id: string;
  site: SiteId | 'us';
  title: string;
  level: Level;
  topic: TopicId;
  /** Every company it is linked to. */
  companies: string[];
  /** Needs LeetCode Premium. Then href is the free question to open instead, when there is one. */
  premium?: boolean;
  /** What the question on the other site asks, in our own words. Set for NowCoder and LintCode. */
  hint?: string;
  /** The question behind href is written in Chinese. */
  chinese?: boolean;
  /** A close match in English, where href is a Chinese one. */
  english?: string;
  href: string;
  words: string;
};

/** A LeetCode problem that is not SQL, in the DSA list. */
export type DsaProblem = Pick<Problem, 'id' | 'title' | 'level' | 'companies' | 'premium' | 'href'> & {
  site: 'lc';
  /** From the most particular topic to the most general one. */
  groups: string[];
  /** For a Premium one, the free question that href opens. same: it asks for the same thing. */
  free?: { site: 'LintCode' | 'LeetCode'; title: string; same: boolean };
};
export type ListedProblem = Problem | DsaProblem;

/* ---------- running SQL ---------- */
export type Cell = string | number | null;
export type Result = { cols: string[]; rows: Cell[][]; more?: boolean; ms?: number };
/** slip: which of the question's traps it was */
export type Verdict =
  { ok: true; res: Result } | { ok: false; res: Result; ref: Result; why: string; trap: boolean; slip?: number };

/** One heading in the search box, with what is under it. */
export type SearchGroup = { name: string; items: { text: string; href: string; note: string }[] };
