/* Practice lists: a hand-picked order through lessons, problems, broken queries and spoken questions.
   items    = 'lesson:joins', 'problem:aov', 'fix:aov' or 'spoken:say-no'
   mistake  = a wrong query and its repair. `rows` or `value` is what each one returns; tests/lists.test.ts runs them. */
import type { PracticeList } from '@/lib/types';

export const LISTS: PracticeList[] = [
  {
    id: 'business-analyst-25',
    title: 'Business Analyst 25',
    short: '15 SQL problems and 10 spoken questions for business analyst interviews.',
    lead: 'The 25 questions to do first for a business analyst interview: 15 in SQL and 10 you answer out loud.',
    seoTitle: 'Business analyst interview questions: 25 to practise',
    seoText:
      '25 business analyst interview questions in order: 15 SQL problems on real store data, and 10 spoken questions with sample answers. Free, no login.',
    start: 'Solve your first question',
    about: [
      'Business analyst interviews mix two things. You write short SQL that answers a business question, and you talk through requirements, stakeholders and priorities. This list has both.',
      'Do the SQL in order, because each group builds on the last. For the spoken questions, say your answer out loud before you open ours.',
    ],
    groups: [
      {
        title: 'Read one table',
        text: 'Filter, sort and count without a join. Get these quick and clean first.',
        items: ['problem:payroll-list', 'problem:recent-cancels', 'problem:price-check', 'problem:conversion'],
      },
      {
        title: 'The numbers a manager asks for',
        text: 'Rates, monthly totals and top lists. The SQL is short, so the definition matters most.',
        items: [
          'problem:cancel-rate',
          'problem:monthly-revenue',
          'problem:countries-big',
          'problem:dept-headcount',
          'problem:top-products',
          'problem:spend-bands',
        ],
      },
      {
        title: 'Where the easy answer is wrong',
        text: 'Double counting, missing customers and drops that need a reason. These separate good answers from quick ones.',
        items: [
          'problem:guest-revenue',
          'problem:aov',
          'problem:repeat-rate',
          'problem:funnel',
          'problem:yoy-drop',
        ],
      },
      {
        title: 'Requirements and delivery',
        text: 'Turn a vague request into something that can be built and tested.',
        items: ['spoken:vague-request', 'spoken:write-story', 'spoken:process-map', 'spoken:uat-fail'],
      },
      {
        title: 'Metrics and data',
        text: 'Define a number clearly, and say what you do when the data has gaps.',
        items: ['spoken:define-active', 'spoken:two-numbers', 'spoken:missing-data'],
      },
      {
        title: 'People and priorities',
        text: 'Conflict, trade-offs and saying no with a reason.',
        items: ['spoken:stakeholder-conflict', 'spoken:prioritise', 'spoken:say-no'],
      },
    ],
    more: ['lesson:ba-requirements', 'lesson:ba-metrics', 'lesson:joins'],
  },
  {
    id: 'sql-interview-7-days',
    title: 'SQL interview in 7 days',
    short: 'A plan for one week: what to read and what to solve each day.',
    lead: 'Your interview is next week. Six days of short lessons and problems, one skill a day, then a mock interview.',
    seoTitle: 'SQL interview preparation in 7 days: a daily plan',
    seoText:
      'A free 7-day SQL interview plan. Short lessons and real problems for each day, from filters and joins to window functions, with a mock round at the end.',
    start: 'Start day 1',
    about: [
      'This plan is for someone who has seen SQL before and needs to be ready soon. If SQL is new to you, begin with the full course and come back to this list.',
      'Try each problem before you look at the hint. When an answer is wrong, read the reason and fix the query yourself. That part is what you remember in the interview.',
    ],
    groups: [
      {
        title: 'Day 1: filter and sort',
        text: 'Learn the order a query runs in. It explains most errors you will see this week.',
        items: ['lesson:select', 'problem:payroll-list', 'problem:recent-cancels', 'problem:price-check'],
      },
      {
        title: 'Day 2: groups and conditions',
        text: 'GROUP BY, HAVING and CASE are behind most business reports.',
        items: ['lesson:groupby', 'lesson:case', 'problem:conversion', 'problem:countries-big', 'problem:cancel-rate'],
      },
      {
        title: 'Day 3: joins',
        text: 'Pick the right join, then check that it did not repeat your rows.',
        items: ['lesson:joins', 'lesson:fanout', 'problem:dept-headcount', 'problem:top-products', 'problem:aov'],
      },
      {
        title: 'Day 4: NULLs and subqueries',
        text: 'The queries that look right and return nothing.',
        items: [
          'lesson:nulls',
          'lesson:subqueries',
          'problem:not-managers',
          'problem:never-bought',
          'problem:second-salary',
        ],
      },
      {
        title: 'Day 5: dates and WITH',
        text: 'Monthly reports, first orders and questions that need more than one step.',
        items: ['lesson:dates', 'lesson:cte', 'problem:monthly-revenue', 'problem:first-order', 'problem:repeat-rate'],
      },
      {
        title: 'Day 6: window functions',
        text: 'Top rows in each group, and change from month to month. Spend extra time here if you apply for data analyst roles.',
        items: [
          'lesson:ranking',
          'lesson:windows',
          'problem:last-order',
          'problem:top-paid-dept',
          'problem:mom-growth',
        ],
      },
      {
        title: 'Day 7: the interview itself',
        text: 'One business case, one question to say out loud, then five questions in 40 minutes with no hints.',
        items: ['lesson:metricdrop', 'problem:funnel', 'spoken:metric-drop'],
        link: { href: '/mock/', text: 'Take the mock round' },
      },
    ],
    more: ['lesson:intro', 'lesson:frames', 'lesson:dedupe'],
  },
  {
    id: 'join-mistakes',
    title: 'Common JOIN mistakes',
    short: 'Seven joins that run without an error and still give a wrong number.',
    lead: 'Seven joins that run without an error and still give a wrong number, each with the repaired query and a problem to practise it.',
    seoTitle: '7 common SQL JOIN mistakes, and how to fix them',
    seoText:
      'Seven SQL JOIN mistakes that give no error and a wrong result: lost rows, double counting, WHERE after a LEFT JOIN and more. Each with the fix and practice.',
    start: 'Practise the first one',
    about: [
      'A join with a mistake in it rarely fails. It returns a table that looks fine, with rows missing or counted twice. That is why it makes a good interview question.',
      'Every query here runs on the practice tables of this site, and the results are the real ones.',
    ],
    groups: [
      {
        title: '1. An inner join drops rows without telling you',
        text: '`JOIN` keeps only rows that match on both sides. The company has 18 employees, and two of them have no department. They are gone from the first result.',
        mistake: {
          wrong: {
            sql: 'SELECT e.name, d.department_name\nFROM employees e\nJOIN departments d ON d.department_id = e.department_id;',
            rows: 16,
          },
          right: {
            sql: 'SELECT e.name, d.department_name\nFROM employees e\nLEFT JOIN departments d ON d.department_id = e.department_id;',
            rows: 18,
          },
          tip: 'Words such as "every", "all" and "including" in the question mean `LEFT JOIN`.',
        },
        items: ['lesson:joins', 'problem:dept-headcount'],
      },
      {
        title: '2. COUNT(*) after a LEFT JOIN counts empty rows',
        text: 'Nobody works in Legal. The left join keeps Legal as one row full of NULLs, and `COUNT(*)` counts that row as a person.',
        mistake: {
          wrong: {
            sql: "SELECT COUNT(*) AS people_in_legal\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.department_id\nWHERE d.department_name = 'Legal';",
            value: 1,
          },
          right: {
            sql: "SELECT COUNT(e.employee_id) AS people_in_legal\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.department_id\nWHERE d.department_name = 'Legal';",
            value: 0,
          },
          tip: 'Count a column from the right-hand table. `COUNT` skips NULLs when you give it a column.',
        },
        items: ['fix:dept-headcount', 'lesson:nulls'],
      },
      {
        title: '3. A WHERE on the right-hand table cancels the LEFT JOIN',
        text: 'The store has 300 customers, and one of them never completed an order. For that customer `is_cancelled` is not 0, so the `WHERE` removes the row that the left join kept.',
        mistake: {
          wrong: {
            sql: 'SELECT c.customer_id, COUNT(o.invoice) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.is_cancelled = 0\nGROUP BY c.customer_id;',
            rows: 299,
          },
          right: {
            sql: 'SELECT c.customer_id, COUNT(o.invoice) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\n                  AND o.is_cancelled = 0\nGROUP BY c.customer_id;',
            rows: 300,
          },
          tip: 'After a `LEFT JOIN`, a condition on the right-hand table belongs in `ON`.',
        },
        items: ['problem:never-bought', 'fix:never-bought'],
      },
      {
        title: '4. A join to many rows inflates totals and averages',
        text: 'One order has many product lines. After the join each order is repeated once per line, so `AVG` gives the average line and not the average order.',
        mistake: {
          wrong: {
            sql: 'SELECT ROUND(AVG(i.quantity * i.unit_price), 2) AS average_order\nFROM orders o\nJOIN order_items i ON i.invoice = o.invoice\nWHERE o.is_cancelled = 0;',
            value: 19.95,
          },
          right: {
            sql: 'SELECT ROUND(SUM(i.quantity * i.unit_price)\n             / COUNT(DISTINCT o.invoice), 2) AS average_order\nFROM orders o\nJOIN order_items i ON i.invoice = o.invoice\nWHERE o.is_cancelled = 0;',
            value: 446.78,
          },
          tip: 'Count rows before and after each join. If the number grew and you did not expect it, stop.',
        },
        items: ['lesson:fanout', 'problem:aov', 'fix:aov'],
      },
      {
        title: '5. A missing condition pairs everything with everything',
        text: 'With a comma between the tables and no condition, 18 employees and 5 departments become 90 rows. Everyone seems to work everywhere.',
        mistake: {
          wrong: { sql: 'SELECT e.name, d.department_name\nFROM employees e, departments d;', rows: 90 },
          right: {
            sql: 'SELECT e.name, d.department_name\nFROM employees e\nLEFT JOIN departments d ON d.department_id = e.department_id;',
            rows: 18,
          },
          tip: 'Write `JOIN ... ON` and never commas. If you do want every pair, say so with `CROSS JOIN`.',
        },
        items: ['lesson:morejoins', 'problem:top-products'],
      },
      {
        title: '6. A self join pairs people with themselves',
        text: 'Four people work in Sales, which makes 6 pairs. Without a second condition you get 16 rows: each person with themselves, and each pair twice.',
        mistake: {
          wrong: {
            sql: 'SELECT a.name, b.name AS colleague\nFROM employees a\nJOIN employees b ON b.department_id = a.department_id\nWHERE a.department_id = 1;',
            rows: 16,
          },
          right: {
            sql: 'SELECT a.name, b.name AS colleague\nFROM employees a\nJOIN employees b ON b.department_id = a.department_id\n                AND a.employee_id < b.employee_id\nWHERE a.department_id = 1;',
            rows: 6,
          },
          tip: 'Use `<` and not `<>` between the ids. `<>` still lists each pair twice.',
        },
        items: ['lesson:selfjoin', 'problem:beats-manager', 'problem:basket-pairs'],
      },
      {
        title: '7. An inner join after a LEFT JOIN undoes it',
        text: 'The first join keeps the customer with no completed order. The second one is an inner join on `o.invoice`, which is NULL for that customer, so the row is lost again.',
        mistake: {
          wrong: {
            sql: 'SELECT c.customer_id, SUM(i.quantity) AS items\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\n                  AND o.is_cancelled = 0\nJOIN order_items i ON i.invoice = o.invoice\nGROUP BY c.customer_id;',
            rows: 299,
          },
          right: {
            sql: 'SELECT c.customer_id, SUM(i.quantity) AS items\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\n                  AND o.is_cancelled = 0\nLEFT JOIN order_items i ON i.invoice = o.invoice\nGROUP BY c.customer_id;',
            rows: 300,
          },
          tip: 'Once a chain has a `LEFT JOIN`, the joins that build on its right-hand table should be left joins too.',
        },
        items: ['problem:quiet-months', 'problem:guest-revenue'],
      },
    ],
    more: ['lesson:exists', 'lesson:setops', 'lesson:cte'],
  },
];
