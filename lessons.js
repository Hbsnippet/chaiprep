/* Lessons. Body blocks: ['p',text] ['run',dataset,sql] ['trap',text] ['db',text] (dialect note) ['list',[..]] ['say',text] (interview line)
   `code` and **bold** are the only markup. qs = practice question ids. */
window.LESSONS = [
{id:'select',track:'sql',title:'Reading rows: SELECT, WHERE, ORDER BY',mins:6,qs:['payroll-list','recent-cancels'],body:[
 ['p','Every query answers "which columns, from which table, for which rows, in what order?". Write it in that order and you will rarely get lost.'],
 ['run','retail',"SELECT invoice, order_date, customer_id\nFROM orders\nWHERE is_cancelled = 0\n  AND order_date >= '2011-12-01'\nORDER BY order_date\nLIMIT 8;"],
 ['p','The database does not run it in the order you wrote it. It runs `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, then `LIMIT`. This is why standard SQL will not let you use a column alias from `SELECT` inside `WHERE`: the alias does not exist yet.'],
 ['trap','`WHERE a = 1 OR b = 2 AND c = 3` means `a = 1 OR (b = 2 AND c = 3)`. Put brackets around `OR` conditions every time.'],
 ['db','`LIMIT 10` works in SQLite, MySQL and PostgreSQL. SQL Server uses `SELECT TOP 10`. Oracle uses `FETCH FIRST 10 ROWS ONLY`.']]},
{id:'groupby',track:'sql',title:'Totals with GROUP BY',mins:7,qs:['conversion','price-check'],body:[
 ['p','`GROUP BY` folds many rows into one row per group. After that, each column you select must be either a group column or an aggregate such as `COUNT`, `SUM`, `AVG`, `MIN` or `MAX`.'],
 ['run','web',"SELECT month,\n       COUNT(*) AS sessions,\n       SUM(purchased) AS purchases,\n       ROUND(AVG(product_pages), 1) AS avg_pages\nFROM sessions\nGROUP BY month\nORDER BY sessions DESC;"],
 ['p','The three counts are different questions. `COUNT(*)` counts rows. `COUNT(col)` counts rows where `col` is not NULL. `COUNT(DISTINCT col)` counts different values.'],
 ['run','retail',"SELECT COUNT(*) AS all_orders,\n       COUNT(customer_id) AS with_customer,\n       COUNT(DISTINCT customer_id) AS customers\nFROM orders;"],
 ['trap','SQLite and old MySQL settings let you select a column that is neither grouped nor aggregated, and return a value from any row. It looks fine and is wrong. PostgreSQL and SQL Server refuse it.'],
 ['say','"One row in my result is one month." Saying what a row means shows you know the grain of the data.']]},
{id:'having',track:'sql',title:'WHERE or HAVING?',mins:5,qs:['countries-big','month-conversion'],body:[
 ['p','`WHERE` removes rows before they are grouped. `HAVING` removes groups after they are built. If the condition contains an aggregate, it belongs in `HAVING`.'],
 ['run','web',"SELECT traffic_type, COUNT(*) AS sessions,\n       ROUND(100.0 * AVG(purchased), 1) AS conversion_pct\nFROM sessions\nWHERE visitor_type = 'Returning_Visitor'  -- rows\nGROUP BY traffic_type\nHAVING COUNT(*) >= 500                    -- groups\nORDER BY conversion_pct DESC;"],
 ['trap','Moving a condition can change the numbers, not only the speed. `WHERE purchased = 1` before grouping makes every conversion rate 100%.'],
 ['p','When a condition could go in either place, use `WHERE`. The database then has fewer rows to group.']]},
{id:'joins',track:'sql',title:'INNER JOIN and LEFT JOIN',mins:8,qs:['dept-headcount','top-products'],body:[
 ['p','A join matches rows from two tables. `JOIN` keeps only matches. `LEFT JOIN` keeps every row from the first table and fills the second with NULL when nothing matches.'],
 ['run','company',"SELECT d.department_name, e.name\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.department_id\nORDER BY d.department_name;"],
 ['p','Legal has nobody, so it appears once with a NULL name. Change `LEFT JOIN` to `JOIN` and run it again. Legal disappears, and nothing warns you.'],
 ['trap','A `WHERE` condition on the second table undoes a `LEFT JOIN`, because NULL fails the condition. Put it in `ON` when you need to keep unmatched rows.'],
 ['say','"I am using a left join because the question says every department, including empty ones."']]},
{id:'fanout',track:'sql',title:'When a join inflates your totals',mins:7,qs:['aov'],body:[
 ['p','Join one order to its 20 item lines and you get 20 rows, each repeating the order. Anything you sum or average from the `orders` side is now counted 20 times. This is called fan-out.'],
 ['run','retail',"SELECT COUNT(*) AS rows_after_join,\n       COUNT(DISTINCT o.invoice) AS real_orders\nFROM orders o\nJOIN order_items i ON i.invoice = o.invoice\nWHERE o.is_cancelled = 0;"],
 ['p','The fix is to collapse the many side to one row per order **before** you average or join anything else.'],
 ['run','retail',"WITH order_totals AS (\n  SELECT invoice, SUM(quantity * unit_price) AS total\n  FROM order_items\n  GROUP BY invoice\n)\nSELECT COUNT(*) AS orders, ROUND(MAX(total), 2) AS biggest_order\nFROM orders o\nJOIN order_totals t ON t.invoice = o.invoice\nWHERE o.is_cancelled = 0;"],
 ['trap','`SELECT DISTINCT` hides the repeated rows but does not fix the sum. Two orders with the same total would also be merged into one.'],
 ['say','"Before I sum, let me check the row count has not changed after the join."']]},
{id:'nulls',track:'sql',title:'NULL, and the queries it breaks',mins:7,qs:['not-managers','never-bought','guest-revenue'],body:[
 ['p','NULL means "unknown". Comparing anything with unknown gives unknown, not true or false, and `WHERE` keeps only true.'],
 ['run','company',"SELECT COUNT(*) AS everyone,\n       SUM(CASE WHEN department_id = 2 THEN 1 ELSE 0 END) AS in_dept_2,\n       SUM(CASE WHEN department_id <> 2 THEN 1 ELSE 0 END) AS not_in_dept_2,\n       SUM(CASE WHEN department_id IS NULL THEN 1 ELSE 0 END) AS no_dept\nFROM employees;"],
 ['p','"In department 2" plus "not in department 2" does not add up to everyone. The two people with no department are in neither.'],
 ['trap','`NOT IN` with a list that contains one NULL returns no rows at all. Use `NOT EXISTS`.'],
 ['p','`COALESCE(col, 0)` swaps NULL for a value. Be careful: `AVG(col)` skips NULLs, but `AVG(COALESCE(col, 0))` counts them as zeros and gives a lower answer. Decide which one the question means.']]},
{id:'case',track:'sql',title:'CASE: labels, bands and pivots',mins:6,qs:['cancel-rate','spend-bands','weekend','refund-value'],body:[
 ['p','`CASE` is SQL\'s if-then. Use it to label rows, to make bands, and inside `SUM` or `AVG` to turn rows into columns.'],
 ['run','web',"SELECT visitor_type,\n       SUM(CASE WHEN month = 'Nov' THEN 1 ELSE 0 END) AS nov_sessions,\n       SUM(CASE WHEN month = 'Dec' THEN 1 ELSE 0 END) AS dec_sessions\nFROM sessions\nGROUP BY visitor_type;"],
 ['p','For any rate, average a 0/1 value: `AVG(CASE WHEN condition THEN 1.0 ELSE 0 END)`. The `1.0` keeps the decimals in databases that average whole numbers to a whole number, such as SQL Server.'],
 ['trap','Conditions are tested from the top. Put `total < 2000` above `total < 500` and nobody ever reaches the lower band.']]},
{id:'dates',track:'sql',title:'Grouping and filtering dates',mins:6,qs:['monthly-revenue','first-order'],body:[
 ['p','Two jobs come up again and again: cut a date down to its month, and filter a range without losing the last day.'],
 ['run','retail',"SELECT strftime('%Y-%m', order_date) AS month,\n       COUNT(*) AS orders\nFROM orders\nWHERE order_date >= '2010-10-01'\n  AND order_date <  '2011-01-01'\nGROUP BY month;"],
 ['trap',"`BETWEEN '2010-10-01' AND '2010-12-31'` drops almost all of 31 December when the column has a time, because the end is read as midnight. Use `<` the next day."],
 ['db',"Month of a date: SQLite `strftime('%Y-%m', d)`, MySQL `DATE_FORMAT(d, '%Y-%m')`, PostgreSQL `DATE_TRUNC('month', d)`, SQL Server `FORMAT(d, 'yyyy-MM')`. Days between two dates: SQLite `julianday(b) - julianday(a)`, MySQL `DATEDIFF(b, a)`, PostgreSQL `b - a`."],
 ['p','Always look at the first and last date in a table before you compare periods. This store\'s data ends on 9 December 2011, so that month is only a third full.']]},
{id:'subqueries',track:'sql',title:'Subqueries and CTEs',mins:7,qs:['second-salary','repeat-rate','above-avg'],body:[
 ['p','Hard questions become easy when you split them. A CTE (`WITH name AS (...)`) gives a step a name, so the next step can read from it like a table.'],
 ['run','retail',"WITH per_customer AS (          -- step 1: one row per customer\n  SELECT customer_id, COUNT(*) AS orders\n  FROM orders\n  WHERE is_cancelled = 0 AND customer_id IS NOT NULL\n  GROUP BY customer_id\n)\nSELECT orders, COUNT(*) AS customers   -- step 2: how common is each count?\nFROM per_customer\nGROUP BY orders\nORDER BY orders\nLIMIT 10;"],
 ['p','A subquery in brackets that returns one value can sit anywhere a number can: `WHERE salary > (SELECT AVG(salary) FROM employees)`.'],
 ['trap','An average of group averages is not the overall average, unless all groups are the same size.'],
 ['say','"I will do this in two steps: first one row per customer, then the summary." Saying the plan first earns credit even if you make a typo.']]},
{id:'ranking',track:'sql',title:'ROW_NUMBER, RANK and DENSE_RANK',mins:8,qs:['last-order','top-paid-dept','pareto','quartile'],body:[
 ['p','A window function looks at other rows without folding them together. `PARTITION BY` restarts the count for each group and `ORDER BY` sets the order inside it.'],
 ['run','company',"SELECT name, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,\n       RANK()       OVER (ORDER BY salary DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense\nFROM employees\nWHERE salary BETWEEN 90000 AND 165000\nORDER BY salary DESC;"],
 ['p','Look at the two people on 140,000 and the two on 95,000. `ROW_NUMBER` separates them, `RANK` ties them and skips a number, `DENSE_RANK` ties them and does not skip.'],
 ['list',['One row per group, such as the latest order: `ROW_NUMBER`','Competition places, where two golds mean no silver: `RANK`','Top N distinct values: `DENSE_RANK`']],
 ['trap','You cannot filter a window function in `WHERE`, because windows run later. Wrap it in a CTE and filter outside. Snowflake and BigQuery also have `QUALIFY`.']]},
{id:'windows',track:'sql',title:'LAG, running totals and moving averages',mins:8,qs:['dept-share','running-total','mom-growth'],body:[
 ['p','`LAG(col)` reads the previous row and `LEAD(col)` the next. `SUM(col) OVER (ORDER BY ...)` adds up as it goes.'],
 ['run','retail',"WITH monthly AS (\n  SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders\n  FROM orders\n  WHERE is_cancelled = 0 AND order_date LIKE '2011%'\n  GROUP BY month\n)\nSELECT month, orders,\n       orders - LAG(orders) OVER (ORDER BY month) AS change,\n       SUM(orders) OVER (ORDER BY month) AS running,\n       ROUND(AVG(orders) OVER (ORDER BY month\n             ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS avg_3_months\nFROM monthly;"],
 ['trap','`LAG` gives the previous **row**, not the previous month. If a month has no orders, it is missing and the comparison silently skips over it. Join to a list of all months when gaps are possible.'],
 ['p','The first rows of a 3-month average use fewer than 3 months. Say so, or leave them out.']]},
{id:'selfjoin',track:'sql',title:'Joining a table to itself',mins:5,qs:['beats-manager','basket-pairs'],body:[
 ['p','When rows in one table refer to each other, such as employee and manager, use the table twice under two names.'],
 ['run','company',"SELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.employee_id = e.manager_id\nORDER BY m.name;"],
 ['p','The same idea finds pairs: products in the same basket, or two bookings that overlap. Use `a.id < b.id` so each pair shows once.'],
 ['trap','`a.id <> b.id` returns every pair twice, A-B and B-A.']]},
{id:'cleaning',track:'sql',title:'Checking data before you trust it',mins:6,qs:['dup-lines','price-check'],body:[
 ['p','Real data is messy. Spend two minutes on five checks: date range, missing keys, impossible values, duplicates, and test or fee rows.'],
 ['run','retail',"SELECT MIN(order_date) AS first_date,\n       MAX(order_date) AS last_date,\n       SUM(CASE WHEN customer_id IS NULL THEN 1 ELSE 0 END) AS no_customer,\n       COUNT(*) - COUNT(DISTINCT invoice) AS duplicate_invoices\nFROM orders;"],
 ['run','retail',"SELECT p.stock_code, p.description, COUNT(*) AS line_count\nFROM order_items i\nJOIN products p ON p.stock_code = i.stock_code\nWHERE LENGTH(p.stock_code) < 5\nGROUP BY p.stock_code, p.description\nORDER BY line_count DESC;"],
 ['p','The short codes are postage, manual charges and discounts, not products. Nobody tells you this in advance.'],
 ['say','"I found 60 orders with no customer ID. I will leave them in revenue and out of customer counts. Is that how you treat them?"']]},
{id:'cohorts',track:'sql',title:'Cohorts and retention',mins:9,qs:['month2-retention'],body:[
 ['p','Retention asks: of the people who started together, how many came back later? There are always three steps.'],
 ['list',['Find each customer\'s first month. That is their cohort.','For every order, work out how many months after the first it was.','Count distinct customers by cohort and month gap.']],
 ['run','retail',"WITH o AS (\n  SELECT customer_id,\n         strftime('%Y', order_date) * 12 + strftime('%m', order_date) AS mno\n  FROM orders\n  WHERE is_cancelled = 0 AND customer_id IS NOT NULL\n),\nf AS (SELECT customer_id, MIN(mno) AS m0 FROM o GROUP BY customer_id)\nSELECT o.mno - f.m0 AS months_later,\n       COUNT(DISTINCT o.customer_id) AS customers\nFROM o JOIN f ON f.customer_id = o.customer_id\nGROUP BY months_later\nORDER BY months_later\nLIMIT 7;"],
 ['trap','Recent cohorts have had less time to return. An empty cell for the future is not 0% retention.']]},
{id:'metricdrop',track:'sql',title:'A metric dropped. Find out why',mins:9,qs:['funnel','mix-shift','yoy-drop'],body:[
 ['p','This is the most common case question for both roles. Work through it in a fixed order so you do not guess.'],
 ['list',['**Is it real?** Check for missing days, a tracking change or a new definition.','**Compared with what?** Last week, last year, or a holiday?','**Which part?** Split revenue into visitors × conversion × order value.','**Who?** Split that part by country, channel, device, new or returning.','**Why, and what now?** Link it to an event, and suggest one action or test.']],
 ['run','web',"SELECT month,\n       COUNT(*) AS sessions,\n       ROUND(100.0 * AVG(purchased), 1) AS conversion_pct,\n       SUM(purchased) AS purchases\nFROM sessions\nWHERE month IN ('Nov', 'Dec')\nGROUP BY month\nORDER BY month DESC;"],
 ['p','Purchases fell because **both** sessions and conversion fell. The next split is who stopped converting.'],
 ['trap','An overall rate can fall while every group\'s rate rises, if more of the traffic now comes from a low-rate group. This is Simpson\'s paradox. Always compare the mix as well as the rates.']]},
/* ---------- business analyst ---------- */
{id:'ba-requirements',track:'ba',title:'Getting to the real requirement',mins:7,iqs:['vague-request','stakeholder-conflict'],body:[
 ['p','Stakeholders usually ask for a solution: "I need a dashboard." Your job is to find the decision behind it.'],
 ['list',['What decision will you make with this?','What do you do today, and where does it go wrong?','Who else uses it, and do they agree on the definitions?','What would make you say this worked?','What happens if we do nothing?']],
 ['p','Sort what you hear. **Business** requirements say why. **Functional** requirements say what the system does. **Non-functional** ones cover speed, security and access. **Constraints** are the budget, the date and the law.'],
 ['trap','Writing down everything a person says is note-taking, not analysis. Read each requirement back and ask "how would we test this?". If nobody can answer, it is not ready.'],
 ['say','"Before I agree to a dashboard, I would ask which decision it changes, and who makes it."']]},
{id:'ba-stories',track:'ba',title:'User stories and acceptance criteria',mins:7,iqs:['write-story','uat-fail'],body:[
 ['p','A user story says who, what and why: "As a **support agent**, I want to **see a customer\'s last five orders**, so that **I can answer without switching screens**."'],
 ['p','Acceptance criteria make it testable. The usual form is Given, When, Then.'],
 ['list',['**Given** the customer has 8 orders, **when** the agent opens the profile, **then** the 5 newest show, newest first.','**Given** the customer has no orders, **when** the agent opens the profile, **then** the page says "No orders yet".','**Given** an order was cancelled, **when** it appears in the list, **then** it is marked as cancelled.']],
 ['p','You can check the first rule against real data before anyone builds it:'],
 ['run','retail',"SELECT invoice, order_date, is_cancelled\nFROM orders\nWHERE customer_id = 13081\nORDER BY order_date DESC\nLIMIT 5;"],
 ['trap','The happy path alone is not enough. Interviewers look for the empty case, the error case and the permission case.']]},
{id:'ba-metrics',track:'ba',title:'Defining a metric nobody can argue with',mins:6,qs:['cancel-rate','repeat-rate'],iqs:['define-active','two-numbers'],body:[
 ['p','A good metric definition answers five things: what is counted, what it is divided by, over what period, who is left out, and which table it comes from.'],
 ['p','"Repeat rate" sounds clear. Here are two honest versions from the same store:'],
 ['run','retail',"WITH p AS (\n  SELECT customer_id,\n         SUM(CASE WHEN is_cancelled = 0 THEN 1 ELSE 0 END) AS completed,\n         COUNT(*) AS all_invoices\n  FROM orders\n  WHERE customer_id IS NOT NULL\n  GROUP BY customer_id\n  HAVING SUM(1 - is_cancelled) >= 1\n)\nSELECT ROUND(100.0 * AVG(CASE WHEN completed >= 2 THEN 1 ELSE 0 END), 1) AS completed_only,\n       ROUND(100.0 * AVG(CASE WHEN all_invoices >= 2 THEN 1 ELSE 0 END), 1) AS counting_cancellations\nFROM p;"],
 ['trap','Pair each target with a guardrail. If support is measured on tickets closed per hour, also track tickets reopened, or people will close them too early.']]},
{id:'ba-process',track:'ba',title:'Mapping a process and its gaps',mins:6,iqs:['process-map','missing-data'],body:[
 ['p','Map the process as it is today before you design the new one. Follow one real case from start to finish and write down who does each step, which tool they use, and where it waits.'],
 ['list',['**As-is:** what happens now, including the workarounds.','**To-be:** what should happen.','**Gap:** what must change in people, process, data or system.']],
 ['p','Use data to find the steps worth fixing. For returns in this store, start with how often and how much:'],
 ['run','retail',"SELECT strftime('%Y', o.order_date) AS year,\n       COUNT(DISTINCT o.invoice) AS cancellations,\n       ROUND(-SUM(i.quantity * i.unit_price)) AS value\nFROM orders o\nJOIN order_items i ON i.invoice = o.invoice\nWHERE o.is_cancelled = 1\nGROUP BY year;"],
 ['trap','A manager describes the process as designed. The person doing the work knows how it really goes. Talk to both.']]},
{id:'ba-priorities',track:'ba',title:'Choosing what comes first',mins:6,iqs:['prioritise','say-no'],body:[
 ['p','**MoSCoW** sorts requirements into Must, Should, Could and Won\'t this time. It works only if "Must" means the release fails without it.'],
 ['p','**RICE** scores ideas: reach × impact × confidence ÷ effort. Use it to compare options, not to end the discussion.'],
 ['p','Reach can come from data. If two teams want a fix for different visitors, count them:'],
 ['run','web',"SELECT visitor_type, COUNT(*) AS sessions,\n       COUNT(*) - SUM(purchased) AS left_without_buying\nFROM sessions\nGROUP BY visitor_type\nORDER BY sessions DESC;"],
 ['trap','If everything is a Must, nothing is prioritised. Ask "if we could ship only one of these on Friday, which one?"']]}
];
window.TOPICS = {select:'Select and filter',groupby:'Group by',having:'Having',joins:'Joins',fanout:'Join traps',nulls:'NULLs',case:'Case',dates:'Dates',subqueries:'Subqueries and CTEs',ranking:'Ranking',windows:'Windows',selfjoin:'Self joins',cleaning:'Data checks',cohorts:'Cohorts',metricdrop:'Metric drops'};
