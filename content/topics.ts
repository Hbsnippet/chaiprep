import type { Level, ListedProblem, Role, SqlType, Stage, TopicId } from '@/lib/types';

/* The course stages, in order. Each one is a file in content/course. */
export const STAGES: (Stage & { file: string })[] = [
  { file: '1-start', id: 'start', title: 'Start here', text: 'No experience needed. Read tables, pick columns and filter rows.' },
  { file: '2-easy', id: 'easy', title: 'Easy', text: 'Totals, groups, joins and dates. This covers most daily analyst work.' },
  { file: '3-medium', id: 'medium', title: 'Medium', text: 'Subqueries, CTEs and the mistakes interviewers look for.' },
  { file: '4-build', id: 'build', title: 'Build and change data', text: 'Create tables, add and change rows, and keep data safe.' },
  { file: '5-hard', id: 'hard', title: 'Hard', text: 'Window functions, retention, slow queries and warehouse design.' },
  { file: '6-ba', id: 'ba', title: 'Business analyst skills', text: 'Requirements, user stories, metrics and priorities. No coding needed.' },
];

/* Each topic has the same id as the lesson that teaches it. */
export const TOPICS: Record<TopicId, string> = {
  select: 'Select and filter',
  groupby: 'Group by',
  having: 'Having',
  joins: 'Joins',
  fanout: 'Join traps',
  nulls: 'NULLs',
  case: 'Case',
  text: 'Text',
  dates: 'Dates',
  setops: 'Union and except',
  subqueries: 'Subqueries and CTEs',
  ranking: 'Ranking',
  windows: 'Windows',
  selfjoin: 'Self joins',
  cleaning: 'Data checks',
  cohorts: 'Cohorts',
  metricdrop: 'Metric drops',
};

/* Topics that belong together. The problem list filters by these, so there are few to choose from. */
export const TOPIC_GROUPS: { name: string; topics: TopicId[] }[] = [
  { name: 'Select and filter', topics: ['select', 'nulls'] },
  { name: 'Group by', topics: ['groupby', 'having'] },
  { name: 'Joins', topics: ['joins', 'fanout', 'selfjoin'] },
  { name: 'Subqueries', topics: ['subqueries', 'setops'] },
  { name: 'Window functions', topics: ['ranking', 'windows'] },
  { name: 'Case when', topics: ['case', 'metricdrop'] },
  { name: 'Dates and retention', topics: ['dates', 'cohorts'] },
  { name: 'Text and data checks', topics: ['text', 'cleaning'] },
];
export const topicGroup = (id: TopicId) => TOPIC_GROUPS.find((g) => g.topics.includes(id))!.name;
export const groupsOf = (p: ListedProblem) => ('groups' in p ? p.groups : [topicGroup(p.topic)]);

/* The longer name, for the page of a topic and for search engines. */
export const TOPIC_NAMES: Record<TopicId, string> = {
  select: 'SQL SELECT and WHERE',
  groupby: 'SQL GROUP BY',
  having: 'SQL HAVING',
  joins: 'SQL JOIN',
  fanout: 'SQL join and double counting',
  nulls: 'SQL NULL',
  case: 'SQL CASE WHEN',
  text: 'SQL text function',
  dates: 'SQL date',
  setops: 'SQL UNION and EXCEPT',
  subqueries: 'SQL subquery and CTE',
  ranking: 'SQL ranking',
  windows: 'SQL window function',
  selfjoin: 'SQL self join',
  cleaning: 'SQL data cleaning',
  cohorts: 'SQL cohort and retention',
  metricdrop: 'SQL metric drop',
};

export const LEVELS: Record<Level, string> = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
export const ROLES: Record<Role, string> = { da: 'Data analyst', ba: 'Business analyst' };
export const SQL_TYPE_NAMES: Record<SqlType, string> = { sqlite: 'SQLite', my: 'MySQL', pg: 'PostgreSQL', ms: 'SQL Server' };
export const SQL_TYPE_IDS = Object.keys(SQL_TYPE_NAMES) as SqlType[];

/* SQL lessons that also belong to the business analyst path. */
export const BA_EXTRA_LESSONS = ['first', 'where', 'select', 'groupby', 'joins', 'case', 'metricdrop'];
