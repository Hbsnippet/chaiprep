# ranking | Rank rows with window functions | 9 | last-order,top-paid-dept,pareto,quartile | Find the top rows inside each group
`GROUP BY` folds rows together. A **window function** looks at other rows and keeps every row.
```run company
SELECT name, department_id, salary,
       AVG(salary) OVER (PARTITION BY department_id) AS department_average
FROM employees
WHERE department_id IN (1, 2);
```
`OVER` makes it a window function. `PARTITION BY` splits the rows into groups. Each person stays, with their department's average beside them.
## Three ways to number rows
```run company
SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense
FROM employees
WHERE salary BETWEEN 90000 AND 165000
ORDER BY salary DESC;
```
Look at the two people on 140,000.
| Function | What it does with a tie | Use it for |
| `ROW_NUMBER` | gives each a different number | one row per group |
| `RANK` | same number, then skips | race places: 1, 2, 2, 4 |
| `DENSE_RANK` | same number, no skip | the top N different values |
## Top 2 in each department
This is one of the most common interview questions. Rank inside each group, then filter outside.
```run company
WITH ranked AS (
  SELECT name, department_id, salary,
         DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS place
  FROM employees
  WHERE department_id IS NOT NULL
)
SELECT department_id, place, name, salary
FROM ranked
WHERE place <= 2
ORDER BY department_id, place;
```
!trap You cannot use a window function in `WHERE`, because windows are worked out after it. Wrap the query in a CTE and filter outside.
!db Snowflake and BigQuery let you filter directly with `QUALIFY`. None of our four types do.
## Split into equal groups
`NTILE(4)` cuts the sorted rows into 4 groups of about the same size.
```run company
SELECT name, salary,
       NTILE(4) OVER (ORDER BY salary DESC, employee_id) AS quarter
FROM employees;
```
```try company
task: Return the `name` and `hire_date` of the first person hired in each department. Leave out people with no department.
hint: `ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY hire_date)`, then keep number 1.
WITH x AS (
  SELECT name, hire_date,
         ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY hire_date) AS n
  FROM employees
  WHERE department_id IS NOT NULL
)
SELECT name, hire_date
FROM x
WHERE n = 1;
```
? Scores are 90, 80, 80, 70. What does `RANK()` give the 70?
- 3
* 4
- 2
= Two people share place 2, so place 3 is skipped. `DENSE_RANK` would say 3.
? You need exactly one row per customer, even when there is a tie. Which one?
* `ROW_NUMBER`
- `RANK`
- `DENSE_RANK`
= The other two can give number 1 to several rows.
!say "What should happen with a tie? That decides which ranking function I use."
+ `OVER` keeps every row. `PARTITION BY` restarts for each group.
+ Rank in a CTE, filter outside it.
+ Ask about ties.

# windows | Compare with the row before: LAG and LEAD | 8 | mom-growth,dept-share,order-gap | Measure change from one period to the next
`LAG(col)` reads the row before. `LEAD(col)` reads the row after.
```run retail
WITH monthly AS (
  SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders
  FROM orders
  WHERE is_cancelled = 0 AND order_date >= '2011-01-01'
  GROUP BY strftime('%Y-%m', order_date)
)
SELECT month, orders,
       LAG(orders) OVER (ORDER BY month) AS month_before,
       orders - LAG(orders) OVER (ORDER BY month) AS change
FROM monthly
ORDER BY month;
```
```my
WITH monthly AS (
  SELECT DATE_FORMAT(order_date, '%Y-%m') AS month, COUNT(*) AS orders
  FROM orders
  WHERE is_cancelled = 0 AND order_date >= '2011-01-01'
  GROUP BY DATE_FORMAT(order_date, '%Y-%m')
)
SELECT month, orders,
       LAG(orders) OVER (ORDER BY month) AS month_before,
       orders - LAG(orders) OVER (ORDER BY month) AS `change`
FROM monthly
ORDER BY month;
```
```pg
WITH monthly AS (
  SELECT TO_CHAR(order_date, 'YYYY-MM') AS month, COUNT(*) AS orders
  FROM orders
  WHERE is_cancelled = 0 AND order_date >= '2011-01-01'
  GROUP BY TO_CHAR(order_date, 'YYYY-MM')
)
SELECT month, orders,
       LAG(orders) OVER (ORDER BY month) AS month_before,
       orders - LAG(orders) OVER (ORDER BY month) AS change
FROM monthly
ORDER BY month;
```
```ms
WITH monthly AS (
  SELECT FORMAT(order_date, 'yyyy-MM') AS month, COUNT(*) AS orders
  FROM orders
  WHERE is_cancelled = 0 AND order_date >= '2011-01-01'
  GROUP BY FORMAT(order_date, 'yyyy-MM')
)
SELECT month, orders,
       LAG(orders) OVER (ORDER BY month) AS month_before,
       orders - LAG(orders) OVER (ORDER BY month) AS change
FROM monthly
ORDER BY month;
```
The first month has nothing before it, so it is NULL.
## Growth in percent
Take the change, divide by the **earlier** value and multiply by 100.
```run company
WITH sales AS (
  SELECT 1 AS week_no, 200 AS amount
  UNION ALL SELECT 2, 250
  UNION ALL SELECT 3, 225
)
SELECT week_no, amount,
       ROUND(100.0 * (amount - LAG(amount) OVER (ORDER BY week_no))
             / LAG(amount) OVER (ORDER BY week_no), 1) AS growth_pct
FROM sales;
```
## Share of the total
An empty `OVER ()` means all rows. This gives a percentage without a second query.
```run retail
SELECT country, COUNT(*) AS customers,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS share_pct
FROM customers
GROUP BY country
ORDER BY customers DESC, country
LIMIT 5;
```
!trap `LAG` gives the row before, not the month before. If March has no sales, there is no March row, and April is compared with February. Join to a full list of months when gaps are possible.
```try company
task: Return each `name`, `hire_date` and the `hire_date` of the person hired just before them, called `previous_hire`. Use the whole company and no tie-break.
hint: `LAG(hire_date) OVER (ORDER BY hire_date) AS previous_hire`.
SELECT name, hire_date,
       LAG(hire_date) OVER (ORDER BY hire_date) AS previous_hire
FROM employees;
```
? Sales went from 200 to 250. What is the growth?
- 20%
* 25%
- 50%
= 50 divided by the earlier value, 200.
? What does `LAG` return on the first row?
* NULL
- 0
- An error
= There is no row before it. You can give a default: `LAG(x, 1, 0)`.
+ `LAG` looks back and `LEAD` looks ahead.
+ Divide by the earlier value.
+ Watch for missing months.

# frames | Running totals and moving averages | 8 | running-total,pareto,moving-average | Add up as you go with window frames
Put `ORDER BY` inside `OVER` and a sum becomes a running total.
```run company
WITH sales AS (
  SELECT 1 AS day_no, 10 AS amount
  UNION ALL SELECT 2, 20
  UNION ALL SELECT 3, 30
  UNION ALL SELECT 4, 40
)
SELECT day_no, amount,
       SUM(amount) OVER (ORDER BY day_no) AS running_total
FROM sales;
```
## Choose which rows to include
The **frame** says how far to look. "This row and the 2 before it" makes a 3-day moving average, which smooths a jumpy line.
```run company
WITH sales AS (
  SELECT 1 AS day_no, 10 AS amount
  UNION ALL SELECT 2, 20
  UNION ALL SELECT 3, 30
  UNION ALL SELECT 4, 40
)
SELECT day_no, amount,
       AVG(1.0 * amount) OVER (
         ORDER BY day_no
         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
       ) AS average_3_days
FROM sales;
```
Days 1 and 2 use fewer than three values. Say so in your answer, or leave them out.
| Frame | Which rows |
| `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` | the last 7 rows |
| `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` | everything so far |
| `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING` | one row each side |
| `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` | the whole group |
## The hidden default
When you write `ORDER BY` with no frame, SQL uses `RANGE`, which treats ties as one step.
```run company
WITH sales AS (
  SELECT 1 AS id, 'Mon' AS day_name, 1 AS day_no, 10 AS amount
  UNION ALL SELECT 2, 'Tue', 2, 20
  UNION ALL SELECT 3, 'Tue', 2, 30
)
SELECT id, day_name, amount,
       SUM(amount) OVER (ORDER BY day_no) AS default_range,
       SUM(amount) OVER (ORDER BY day_no, id
                         ROWS UNBOUNDED PRECEDING) AS with_rows
FROM sales
ORDER BY id;
```
!trap Both Tuesday rows show 60 in the default column. If you want it to grow row by row, write `ROWS` and sort by something unique.
!trap `LAST_VALUE` often surprises people for the same reason: the default frame stops at the current row, so the "last" value is the current one. Use `FIRST_VALUE` with the order reversed.
```try company
task: Return `name`, `hire_date` and a running total of salaries called `payroll_so_far`, in order of `hire_date`.
hint: `SUM(salary) OVER (ORDER BY hire_date) AS payroll_so_far`.
SELECT name, hire_date,
       SUM(salary) OVER (ORDER BY hire_date) AS payroll_so_far
FROM employees;
```
? Which frame gives a 7-day average with one row per day?
- `ROWS BETWEEN 7 PRECEDING AND CURRENT ROW`
* `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`
- `ROWS 7`
= Six before plus today makes seven.
? What turns `SUM(x) OVER ()` into a running total?
* An `ORDER BY` inside `OVER`
- A `GROUP BY`
- `DISTINCT`
= The order tells SQL what "so far" means.
+ `ORDER BY` inside `OVER` makes a running total.
+ `ROWS BETWEEN n PRECEDING AND CURRENT ROW` makes a moving average.
+ Write the frame yourself when there are ties.

# dedupe | Keep the latest row per group | 6 | last-order,dup-lines | Remove duplicates and find the newest record
Source systems often send the same customer many times. You want the newest version of each. Number the rows from newest to oldest and keep number 1.
```run retail
WITH numbered AS (
  SELECT customer_id, invoice, order_date,
         ROW_NUMBER() OVER (
           PARTITION BY customer_id
           ORDER BY order_date DESC, invoice DESC
         ) AS n
  FROM orders
  WHERE customer_id IS NOT NULL
)
SELECT customer_id, invoice, order_date
FROM numbered
WHERE n = 1
ORDER BY customer_id
LIMIT 5;
```
- `PARTITION BY` is what should be unique.
- `ORDER BY` says which copy to keep.
- The second sort column breaks ties, so you get the same answer each time.
!trap `GROUP BY customer_id` with `MAX(order_date)` gives you the latest date, but not the invoice that goes with it. You would need a second join.
!db PostgreSQL has a shortcut: `SELECT DISTINCT ON (customer_id) * FROM orders ORDER BY customer_id, order_date DESC`.
## Delete the extra copies
Look first, then delete.
```run lab
CREATE TABLE signups (id INTEGER PRIMARY KEY, email VARCHAR(50));
INSERT INTO signups VALUES
  (1, 'asha@example.com'), (2, 'ravi@example.com'), (3, 'asha@example.com');

DELETE FROM signups
WHERE id NOT IN (SELECT MIN(id) FROM signups GROUP BY email);

SELECT * FROM signups;
```
```my
CREATE TABLE signups (id INTEGER PRIMARY KEY, email VARCHAR(50));
INSERT INTO signups VALUES
  (1, 'asha@example.com'), (2, 'ravi@example.com'), (3, 'asha@example.com');

DELETE a
FROM signups a
JOIN signups b ON b.email = a.email AND b.id < a.id;

SELECT * FROM signups;
```
Then add a `UNIQUE` rule on `email` so it cannot happen again.
```try company
task: Return the `name` and `department_id` of the most recently hired person in each department. Leave out people with no department.
hint: Partition by `department_id` and order by `hire_date DESC`. Keep number 1.
WITH x AS (
  SELECT name, department_id,
         ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY hire_date DESC) AS n
  FROM employees
  WHERE department_id IS NOT NULL
)
SELECT name, department_id
FROM x
WHERE n = 1;
```
? What goes in `PARTITION BY` when you keep one row per email?
* `email`
- `created_at`
- `id`
= Partition by the thing that should be unique.
? Two rows have the same latest time. What should you do?
- Nothing, SQL will ask you
* Add a second sort column
- Use `RANK`
= Without a tie-break, you may get a different row on another run.
+ Number the rows, keep number 1.
+ Always add a tie-break.
+ After a clean-up, add a `UNIQUE` rule.

# recursive | Recursive queries: trees and date lists | 8 | whole-team | Walk an org chart and fill in missing dates
Who is above whom, all the way to the top? You do not know how many levels there are, so you cannot write a fixed number of joins. A **recursive CTE** repeats until nothing new turns up.
```run company
WITH RECURSIVE org AS (
  SELECT employee_id, name, 1 AS level_no
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  SELECT e.employee_id, e.name, o.level_no + 1
  FROM employees e
  JOIN org o ON e.manager_id = o.employee_id
)
SELECT level_no, name
FROM org
ORDER BY level_no, name;
```
It has two halves joined by `UNION ALL`.
- **Start:** the first rows. Here, the person with no manager.
- **Repeat:** find people who report to the rows just found. Stop when there are none.
!db SQL Server uses plain `WITH`, without the word `RECURSIVE`.
## Make a list of numbers
```run company
WITH RECURSIVE n AS (
  SELECT 1 AS x
  UNION ALL
  SELECT x + 1 FROM n WHERE x < 5
)
SELECT x FROM n;
```
## Make a list of dates
This is the fix for missing days in a report.
```run company
WITH RECURSIVE days AS (
  SELECT '2024-01-01' AS d
  UNION ALL
  SELECT date(d, '+1 day') FROM days WHERE d < '2024-01-07'
)
SELECT d FROM days;
```
```my
WITH RECURSIVE days AS (
  SELECT CAST('2024-01-01' AS DATE) AS d
  UNION ALL
  SELECT d + INTERVAL 1 DAY FROM days WHERE d < '2024-01-07'
)
SELECT d FROM days;
```
```pg
SELECT d::date
FROM generate_series('2024-01-01'::date, '2024-01-07', '1 day') AS d;
```
```ms
WITH days AS (
  SELECT CAST('2024-01-01' AS DATE) AS d
  UNION ALL
  SELECT DATEADD(day, 1, d) FROM days WHERE d < '2024-01-07'
)
SELECT d FROM days;
```
`LEFT JOIN` your orders to this list, and days with no orders show up as zero.
!trap Forget the `WHERE` in the second half and it never ends. MySQL stops after 1,000 rounds and SQL Server after 100. Here, we stop it for you after 10 seconds.
```try company
task: Return the `name` of everyone below employee 3, at any level. Do not include employee 3.
hint: Start with the people whose `manager_id = 3`. Repeat by joining `employees` to what you have found.
WITH RECURSIVE team AS (
  SELECT employee_id, name FROM employees WHERE manager_id = 3
  UNION ALL
  SELECT e.employee_id, e.name
  FROM employees e JOIN team t ON e.manager_id = t.employee_id
)
SELECT name FROM team;
```
? When do you need recursion instead of a self join?
* When you do not know how many levels there are
- When the table is large
- When there are NULLs
= One self join goes up exactly one level.
? What stops a recursive query?
- `LIMIT` is always needed
* The repeating half returns no new rows
- It stops after 10 rounds
= So the repeating half needs a condition that ends.
+ A start, `UNION ALL`, and a repeating half.
+ Use it for trees, number lists and date lists.

# gaps | Streaks: gaps and islands | 8 | buying-streak | Find runs of days in a row
"What is each user's longest streak of daily logins?" This is a favourite hard question. There is one trick to learn.
Number the days. In a streak, the date and the number both go up by one, so **the date minus the number stays the same**.
```run company
WITH logins AS (
  SELECT '2024-01-01' AS d UNION ALL SELECT '2024-01-02' UNION ALL SELECT '2024-01-03'
  UNION ALL SELECT '2024-01-06' UNION ALL SELECT '2024-01-07'
)
SELECT d,
       ROW_NUMBER() OVER (ORDER BY d) AS n,
       date(d, '-' || ROW_NUMBER() OVER (ORDER BY d) || ' days') AS streak_id
FROM logins;
```
```my
WITH logins AS (
  SELECT DATE '2024-01-01' AS d UNION ALL SELECT DATE '2024-01-02' UNION ALL SELECT DATE '2024-01-03'
  UNION ALL SELECT DATE '2024-01-06' UNION ALL SELECT DATE '2024-01-07'
)
SELECT d,
       ROW_NUMBER() OVER (ORDER BY d) AS n,
       DATE_SUB(d, INTERVAL ROW_NUMBER() OVER (ORDER BY d) DAY) AS streak_id
FROM logins;
```
```pg
WITH logins AS (
  SELECT DATE '2024-01-01' AS d UNION ALL SELECT DATE '2024-01-02' UNION ALL SELECT DATE '2024-01-03'
  UNION ALL SELECT DATE '2024-01-06' UNION ALL SELECT DATE '2024-01-07'
)
SELECT d,
       ROW_NUMBER() OVER (ORDER BY d) AS n,
       d - CAST(ROW_NUMBER() OVER (ORDER BY d) AS INTEGER) AS streak_id
FROM logins;
```
```ms
WITH logins AS (
  SELECT CAST('2024-01-01' AS DATE) AS d UNION ALL SELECT '2024-01-02' UNION ALL SELECT '2024-01-03'
  UNION ALL SELECT '2024-01-06' UNION ALL SELECT '2024-01-07'
)
SELECT d,
       ROW_NUMBER() OVER (ORDER BY d) AS n,
       DATEADD(day, -ROW_NUMBER() OVER (ORDER BY d), d) AS streak_id
FROM logins;
```
The first three days share one `streak_id` and the last two share another. Now group by it. With plain numbers it works the same way everywhere:
```run company
WITH logins AS (
  SELECT 1 AS day_no UNION ALL SELECT 2 UNION ALL SELECT 3
  UNION ALL SELECT 6 UNION ALL SELECT 7
),
marked AS (
  SELECT day_no,
         day_no - ROW_NUMBER() OVER (ORDER BY day_no) AS streak_id
  FROM logins
)
SELECT MIN(day_no) AS first_day, MAX(day_no) AS last_day, COUNT(*) AS days_in_a_row
FROM marked
GROUP BY streak_id
ORDER BY days_in_a_row DESC;
```
!trap Use `DISTINCT` days first. If someone logs in twice on one day, the row number moves on and the date does not, and the trick breaks.
## Find the gaps
Use `LEAD` to see the next day and keep the jumps.
```run company
WITH logins AS (
  SELECT 1 AS day_no UNION ALL SELECT 2 UNION ALL SELECT 3
  UNION ALL SELECT 6 UNION ALL SELECT 7
),
x AS (
  SELECT day_no, LEAD(day_no) OVER (ORDER BY day_no) AS next_day
  FROM logins
)
SELECT day_no + 1 AS gap_starts, next_day - 1 AS gap_ends
FROM x
WHERE next_day - day_no > 1;
```
For many users, add `PARTITION BY user_id` to the window and `user_id` to the `GROUP BY`.
? A user logs in on days 4, 5 and 6, numbered 1, 2 and 3. What is the day minus the number?
* 3 each time
- 1, 2, 3
- 4, 5, 6
= The same value means the same streak.
? Why remove repeated days first?
- To make it faster
* Two rows on one day break the date minus number trick
- `ROW_NUMBER` does not allow repeats
= The number would go up while the date stays still.
!say "The date minus the row number is constant inside a streak, so I can group by it."
+ Date minus row number names the streak.
+ `LEAD` finds the gaps.
+ Remove repeats first.

# median | Medians and percentiles | 7 | quartile,above-avg,median-order | Describe data that averages hide
Ten people earn 50,000 and one earns 5 million. The average says 500,000. The **median**, the middle value, says 50,000. Use it for pay, prices and waiting times.
```run company
WITH numbered AS (
  SELECT salary,
         ROW_NUMBER() OVER (ORDER BY salary) AS n,
         COUNT(*) OVER () AS total
  FROM employees
)
SELECT AVG(salary) AS median_salary
FROM numbered
WHERE n BETWEEN total / 2.0 AND total / 2.0 + 1;
```
```pg
SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) AS median_salary
FROM employees;
```
```ms
SELECT DISTINCT
       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) OVER () AS median_salary
FROM employees;
```
The `BETWEEN` keeps the middle row when the count is odd, and the middle two when it is even. `AVG` then handles both cases.
Compare it with the average:
```run company
SELECT ROUND(AVG(salary), 0) AS average_salary FROM employees;
```
A few high salaries pull the average up.
## Percentiles
"The 90th percentile load time is 4 seconds" means 90 percent of visits were at least that quick. Find it by ranking.
```run web
WITH ranked AS (
  SELECT product_seconds,
         CUME_DIST() OVER (ORDER BY product_seconds) AS share_at_or_below
  FROM sessions
)
SELECT MIN(product_seconds) AS p90_seconds
FROM ranked
WHERE share_at_or_below >= 0.9;
```
!db PostgreSQL has `PERCENTILE_CONT` as a normal aggregate. SQL Server has it only as a window function. MySQL and most copies of SQLite have neither, so use the numbering method.
!trap You cannot average medians. The median of the whole company is not the average of each department's median. Go back to the rows.
? Order values are 10, 20, 30, 40. What is the median?
- 20
* 25
- 30
= With an even count, take the average of the middle two.
? Support wants a typical waiting time, and a few tickets took weeks. What do you report?
- The average
* The median, and perhaps the 90th percentile
- The maximum
= A few very long tickets would pull the average far up.
+ The median is not moved by a few extreme values.
+ Number the rows and take the middle one or two.
+ Never average medians.

# cohorts | Cohorts and retention | 9 | month2-retention | Measure how many customers come back
Retention asks: of the people who started together, how many came back later? There are always three steps.
- Find each customer's first month. That is their **cohort**.
- For each order, work out how many months after the first it was.
- Count different customers by cohort and month gap.
## Turn months into numbers
Counting months is easier if each month is one number: year × 12 + month. Then the gap is a subtraction.
```run retail
WITH o AS (
  SELECT customer_id,
         strftime('%Y', order_date) * 12 + strftime('%m', order_date) AS month_no
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
),
f AS (
  SELECT customer_id, MIN(month_no) AS first_month
  FROM o
  GROUP BY customer_id
)
SELECT o.month_no - f.first_month AS months_later,
       COUNT(DISTINCT o.customer_id) AS customers
FROM o
JOIN f ON f.customer_id = o.customer_id
GROUP BY o.month_no - f.first_month
ORDER BY months_later
LIMIT 7;
```
```my
WITH o AS (
  SELECT customer_id,
         YEAR(order_date) * 12 + MONTH(order_date) AS month_no
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
),
f AS (
  SELECT customer_id, MIN(month_no) AS first_month
  FROM o
  GROUP BY customer_id
)
SELECT o.month_no - f.first_month AS months_later,
       COUNT(DISTINCT o.customer_id) AS customers
FROM o
JOIN f ON f.customer_id = o.customer_id
GROUP BY o.month_no - f.first_month
ORDER BY months_later
LIMIT 7;
```
```pg
WITH o AS (
  SELECT customer_id,
         EXTRACT(YEAR FROM order_date) * 12 + EXTRACT(MONTH FROM order_date) AS month_no
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
),
f AS (
  SELECT customer_id, MIN(month_no) AS first_month
  FROM o
  GROUP BY customer_id
)
SELECT o.month_no - f.first_month AS months_later,
       COUNT(DISTINCT o.customer_id) AS customers
FROM o
JOIN f ON f.customer_id = o.customer_id
GROUP BY o.month_no - f.first_month
ORDER BY months_later
LIMIT 7;
```
```ms
WITH o AS (
  SELECT customer_id,
         YEAR(order_date) * 12 + MONTH(order_date) AS month_no
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
),
f AS (
  SELECT customer_id, MIN(month_no) AS first_month
  FROM o
  GROUP BY customer_id
)
SELECT TOP 7
       o.month_no - f.first_month AS months_later,
       COUNT(DISTINCT o.customer_id) AS customers
FROM o
JOIN f ON f.customer_id = o.customer_id
GROUP BY o.month_no - f.first_month
ORDER BY months_later;
```
Month 0 is everyone. Divide each later row by it to get the retention rate.
## The classic retention table
One row per cohort, one column per month gap. It is a pivot of the query above.
```run retail
WITH o AS (
  SELECT DISTINCT customer_id,
         strftime('%Y', order_date) * 12 + strftime('%m', order_date) AS month_no
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
),
f AS (
  SELECT customer_id, MIN(month_no) AS first_month
  FROM o
  GROUP BY customer_id
)
SELECT f.first_month - 2010 * 12 AS cohort_month_of_2010,
       COUNT(DISTINCT f.customer_id) AS customers,
       ROUND(100.0 * SUM(CASE WHEN o.month_no = f.first_month + 1 THEN 1 ELSE 0 END)
             / COUNT(DISTINCT f.customer_id), 1) AS month_1_pct,
       ROUND(100.0 * SUM(CASE WHEN o.month_no = f.first_month + 2 THEN 1 ELSE 0 END)
             / COUNT(DISTINCT f.customer_id), 1) AS month_2_pct
FROM f
JOIN o ON o.customer_id = f.customer_id
WHERE f.first_month BETWEEN 2010 * 12 + 1 AND 2010 * 12 + 6
GROUP BY f.first_month
ORDER BY f.first_month;
```
```my ms
WITH o AS (
  SELECT DISTINCT customer_id,
         YEAR(order_date) * 12 + MONTH(order_date) AS month_no
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
),
f AS (
  SELECT customer_id, MIN(month_no) AS first_month
  FROM o
  GROUP BY customer_id
)
SELECT f.first_month - 2010 * 12 AS cohort_month_of_2010,
       COUNT(DISTINCT f.customer_id) AS customers,
       ROUND(100.0 * SUM(CASE WHEN o.month_no = f.first_month + 1 THEN 1 ELSE 0 END)
             / COUNT(DISTINCT f.customer_id), 1) AS month_1_pct,
       ROUND(100.0 * SUM(CASE WHEN o.month_no = f.first_month + 2 THEN 1 ELSE 0 END)
             / COUNT(DISTINCT f.customer_id), 1) AS month_2_pct
FROM f
JOIN o ON o.customer_id = f.customer_id
WHERE f.first_month BETWEEN 2010 * 12 + 1 AND 2010 * 12 + 6
GROUP BY f.first_month
ORDER BY f.first_month;
```
```pg
WITH o AS (
  SELECT DISTINCT customer_id,
         EXTRACT(YEAR FROM order_date) * 12 + EXTRACT(MONTH FROM order_date) AS month_no
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
),
f AS (
  SELECT customer_id, MIN(month_no) AS first_month
  FROM o
  GROUP BY customer_id
)
SELECT f.first_month - 2010 * 12 AS cohort_month_of_2010,
       COUNT(DISTINCT f.customer_id) AS customers,
       ROUND(100.0 * SUM(CASE WHEN o.month_no = f.first_month + 1 THEN 1 ELSE 0 END)
             / COUNT(DISTINCT f.customer_id), 1) AS month_1_pct,
       ROUND(100.0 * SUM(CASE WHEN o.month_no = f.first_month + 2 THEN 1 ELSE 0 END)
             / COUNT(DISTINCT f.customer_id), 1) AS month_2_pct
FROM f
JOIN o ON o.customer_id = f.customer_id
WHERE f.first_month BETWEEN 2010 * 12 + 1 AND 2010 * 12 + 6
GROUP BY f.first_month
ORDER BY f.first_month;
```
!trap Recent cohorts have had less time to come back. An empty cell for a month that has not happened yet is not 0% retention.
!trap The first cohort in your data is often too big. It includes old customers whose real first order came before your data starts.
? What is a cohort?
- Any group of 100 customers
* People who started in the same period
- The customers who stayed
= Grouping by start date lets you compare like with like.
? 200 customers joined in May and 50 of them ordered in June. What is month 1 retention for May?
- 50%
* 25%
- 4%
= 50 out of the 200 who started.
!say "What counts as coming back: a visit, a login or a purchase?"
+ First month, months since, then count different customers.
+ Always divide by the size of the starting group.

# metricdrop | A number dropped. Find out why | 9 | funnel,mix-shift,yoy-drop | Work through a business problem in order
This is the most common case question for both roles. Follow a fixed order so you do not guess.
- **Is it real?** Look for missing days, a tracking change or a new definition.
- **Compared with what?** Last week, last year, or a holiday?
- **Which part?** Split revenue into visitors × conversion × order value.
- **Who?** Split that part by country, channel, device, new or returning.
- **Why, and what now?** Link it to an event, and suggest one action or test.
```run web
SELECT month,
       COUNT(*) AS sessions,
       ROUND(100.0 * SUM(purchased) / COUNT(*), 1) AS conversion_pct,
       SUM(purchased) AS purchases
FROM sessions
WHERE month IN ('Nov', 'Dec')
GROUP BY month
ORDER BY month DESC;
```
Purchases fell because **both** sessions and conversion fell. Next, ask who stopped converting:
```run web
SELECT visitor_type, month,
       COUNT(*) AS sessions,
       ROUND(100.0 * SUM(purchased) / COUNT(*), 1) AS conversion_pct
FROM sessions
WHERE month IN ('Nov', 'Dec')
GROUP BY visitor_type, month
ORDER BY visitor_type, month DESC;
```
## When every group improves and the total still falls
```run company
WITH visits AS (
  SELECT 'before' AS period, 'desktop' AS device, 900 AS sessions, 90 AS orders
  UNION ALL SELECT 'before', 'phone', 100, 2
  UNION ALL SELECT 'after', 'desktop', 500, 55
  UNION ALL SELECT 'after', 'phone', 500, 15
)
SELECT period,
       ROUND(100.0 * SUM(CASE WHEN device = 'desktop' THEN orders ELSE 0 END)
             / SUM(CASE WHEN device = 'desktop' THEN sessions ELSE 0 END), 1) AS desktop_pct,
       ROUND(100.0 * SUM(CASE WHEN device = 'phone' THEN orders ELSE 0 END)
             / SUM(CASE WHEN device = 'phone' THEN sessions ELSE 0 END), 1) AS phone_pct,
       ROUND(100.0 * SUM(orders) / SUM(sessions), 1) AS overall_pct
FROM visits
GROUP BY period
ORDER BY period DESC;
```
Desktop went up. Phone went up. The total went **down**, because far more visits now come from phones, which convert less. This is a **mix shift**, also known as Simpson's paradox.
!trap Always compare the mix of groups as well as the rate inside each group.
```try web
task: For November only, return each `visitor_type` with its number of `sessions` and its `conversion_pct`, rounded to 1 decimal.
hint: Filter `month = 'Nov'` and group by `visitor_type`.
SELECT visitor_type,
       COUNT(*) AS sessions,
       ROUND(100.0 * SUM(purchased) / COUNT(*), 1) AS conversion_pct
FROM sessions
WHERE month = 'Nov'
GROUP BY visitor_type;
```
? Revenue fell 30% yesterday. What do you check first?
- Which campaign to blame
* Whether yesterday's data is complete
- Next month's forecast
= Late or missing data is a very common cause of a sudden drop.
? Every country's conversion rose, but the total fell. What happened?
- The data must be wrong
* More traffic now comes from countries that convert less
- Totals always lag behind
= That is a mix shift.
!say "First I would check that the drop is real, then find which part of the formula moved."
+ Real? Compared with what? Which part? Who? Why?
+ Check the mix as well as the rates.

# json | Read JSON inside a column | 7 | | Pull values out of semi-structured data
Apps and tracking tools often save a whole message as JSON in one column. You can read inside it.
```run company
WITH events AS (
  SELECT 1 AS id, '{"user": "asha", "device": {"os": "Android"}, "amount": 250}' AS payload
  UNION ALL
  SELECT 2, '{"user": "ravi", "device": {"os": "iOS"}, "amount": 100}'
)
SELECT id,
       json_extract(payload, '$.user') AS user_name,
       json_extract(payload, '$.device.os') AS os,
       json_extract(payload, '$.amount') AS amount
FROM events;
```
```my
WITH events AS (
  SELECT 1 AS id, '{"user": "asha", "device": {"os": "Android"}, "amount": 250}' AS payload
  UNION ALL
  SELECT 2, '{"user": "ravi", "device": {"os": "iOS"}, "amount": 100}'
)
SELECT id,
       JSON_UNQUOTE(JSON_EXTRACT(payload, '$.user')) AS user_name,
       JSON_UNQUOTE(JSON_EXTRACT(payload, '$.device.os')) AS os,
       JSON_EXTRACT(payload, '$.amount') AS amount
FROM events;
```
```pg
WITH events AS (
  SELECT 1 AS id, '{"user": "asha", "device": {"os": "Android"}, "amount": 250}'::jsonb AS payload
  UNION ALL
  SELECT 2, '{"user": "ravi", "device": {"os": "iOS"}, "amount": 100}'
)
SELECT id,
       payload ->> 'user' AS user_name,
       payload -> 'device' ->> 'os' AS os,
       (payload ->> 'amount')::int AS amount
FROM events;
```
```ms
WITH events AS (
  SELECT 1 AS id, '{"user": "asha", "device": {"os": "Android"}, "amount": 250}' AS payload
  UNION ALL
  SELECT 2, '{"user": "ravi", "device": {"os": "iOS"}, "amount": 100}'
)
SELECT id,
       JSON_VALUE(payload, '$.user') AS user_name,
       JSON_VALUE(payload, '$.device.os') AS os,
       CAST(JSON_VALUE(payload, '$.amount') AS INT) AS amount
FROM events;
```
`$` is the whole message, and each dot goes one level in.
## Turn a list into rows
A basket is stored as a list. Give each item its own row and you can group and join as usual.
```run company
WITH baskets AS (
  SELECT 1 AS order_no, '["pen", "book"]' AS items
  UNION ALL
  SELECT 2, '["pen"]'
)
SELECT b.order_no, j.value AS item
FROM baskets b, json_each(b.items) j;
```
```my
WITH baskets AS (
  SELECT 1 AS order_no, '["pen", "book"]' AS items
  UNION ALL
  SELECT 2, '["pen"]'
)
SELECT b.order_no, j.item
FROM baskets b,
     JSON_TABLE(b.items, '$[*]' COLUMNS (item VARCHAR(50) PATH '$')) j;
```
```pg
WITH baskets AS (
  SELECT 1 AS order_no, '["pen", "book"]' AS items
  UNION ALL
  SELECT 2, '["pen"]'
)
SELECT b.order_no, j.item
FROM baskets b, jsonb_array_elements_text(b.items::jsonb) AS j(item);
```
```ms
WITH baskets AS (
  SELECT 1 AS order_no, '["pen", "book"]' AS items
  UNION ALL
  SELECT 2, '["pen"]'
)
SELECT b.order_no, j.value AS item
FROM baskets b
CROSS APPLY OPENJSON(b.items) j;
```
!trap A key that is not there gives NULL, not an error. If an app renames `amount` to `price`, your report quietly shows nothing. Check for NULLs.
!db In PostgreSQL, `->` returns JSON and `->>` returns text. Use `jsonb` rather than `json`, because it can be indexed.
? What does the path `$.device.os` mean?
- A column called `device.os`
* The `os` value inside `device`
- Every device
= Each dot goes one level in.
? You filter often on one JSON value. What is a good fix?
* Copy it into a real column
- Store the JSON twice
- Add `DISTINCT`
= A real column has a type, can be indexed and is easier to read.
+ Use a path to read a value.
+ Turn a list into rows, then use normal SQL.
+ Missing keys give NULL.

# indexes | Why queries are slow: indexes | 8 | | Know what an index does and when to add one
Without help, a database reads every row to find yours. That is a **full scan**. An **index** is like the index at the back of a book: a sorted list that tells you which page to open.
## See it happen
`EXPLAIN QUERY PLAN` shows how a query will be run. Look for the word SCAN.
```run lab
EXPLAIN QUERY PLAN
SELECT * FROM employees WHERE name = 'Asha Rao';
```
```my pg
EXPLAIN
SELECT * FROM employees WHERE name = 'Asha Rao';
```
```ms
SET SHOWPLAN_TEXT ON;
GO
SELECT * FROM employees WHERE name = 'Asha Rao';
```
Add an index and look again. SCAN becomes SEARCH.
```run lab
CREATE INDEX idx_employees_name ON employees (name);

EXPLAIN QUERY PLAN
SELECT * FROM employees WHERE name = 'Asha Rao';
```
```my pg
CREATE INDEX idx_employees_name ON employees (name);

EXPLAIN
SELECT * FROM employees WHERE name = 'Asha Rao';
```
```ms
CREATE INDEX idx_employees_name ON employees (name);
```
!db Each type words its plan differently. A full scan is `SCAN` in SQLite, `ALL` in MySQL and `Seq Scan` in PostgreSQL. On a very small table, PostgreSQL may still choose a full scan, because reading 18 rows is quicker than using an index.
## The order of columns matters
An index on `(department_id, salary)` is sorted by department first, then by salary. It helps you search by department, or by department and salary. It does not help much if you search by salary alone. Think of a phone book: easy by surname, useless by first name.
## What an index costs
- It takes up space.
- Each insert, update and delete must update it too.
So index the columns you filter, join and sort by often. Do not index everything. A primary key already has one.
!trap An index is ignored when you wrap the column in a function. `WHERE YEAR(order_date) = 2011` cannot use an index on `order_date`. Write a range instead: `order_date >= '2011-01-01' AND order_date < '2012-01-01'`.
!trap `LIKE 'Ash%'` can use an index. `LIKE '%sha'` cannot, because the start is unknown.
? A table is written to all day and read once a month. How many indexes should it have?
* Few
- One on each column
- It makes no difference
= Every index slows down every write.
? Which filter can use an index on `created_at`?
- `WHERE YEAR(created_at) = 2024`
* `WHERE created_at >= '2024-01-01'`
- `WHERE created_at + 1 > '2024-01-01'`
= Leave the column alone on one side of the test.
+ An index saves reading every row, but slows writes.
+ Put the column you filter by first.
+ Do not wrap an indexed column in a function.

# explain | Make a slow query fast | 7 | | Read a query plan and fix the usual problems
"This report takes ten minutes. What do you do?" Look at the plan before you change anything.
```run retail
EXPLAIN QUERY PLAN
SELECT c.country, COUNT(*) AS orders
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.country;
```
```my pg
EXPLAIN
SELECT c.country, COUNT(*) AS orders
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.country;
```
```ms
SET STATISTICS IO, TIME ON;
SELECT c.country, COUNT(*) AS orders
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.country;
```
You are looking for three things: full scans of big tables, sorts of many rows, and steps where the number of rows suddenly grows.
| | How to see the plan |
| SQLite | `EXPLAIN QUERY PLAN` |
| MySQL | `EXPLAIN`, or `EXPLAIN ANALYZE` to run and time it |
| PostgreSQL | `EXPLAIN (ANALYZE, BUFFERS)` runs and times it |
| SQL Server | "Include Actual Execution Plan" in the editor |
!trap `EXPLAIN ANALYZE` really runs the query. Do not use it on an `UPDATE` or `DELETE` outside a transaction.
## Seven fixes, in the order to try them
- **Read less.** Filter early, and pick the date range you need.
- **Name your columns.** `SELECT *` carries data you throw away.
- **Leave indexed columns alone.** Use a date range, not `YEAR(date)`.
- **Add an index** on the columns you join and filter by.
- **Group before you join** when a join multiplies rows.
- **Use `UNION ALL`** when you do not need repeats removed.
- **Save heavy results** in a summary table if many reports use them.
## Before and after
Both give the same answer. The second can use an index on `order_date`.
```run retail
SELECT COUNT(*) AS orders
FROM orders
WHERE strftime('%Y', order_date) = '2011';
```
```my ms
SELECT COUNT(*) AS orders
FROM orders
WHERE YEAR(order_date) = 2011;
```
```pg
SELECT COUNT(*) AS orders
FROM orders
WHERE EXTRACT(YEAR FROM order_date) = 2011;
```
```run retail
SELECT COUNT(*) AS orders
FROM orders
WHERE order_date >= '2011-01-01'
  AND order_date < '2012-01-01';
```
!db Big data warehouses such as BigQuery and Snowflake work differently. They store each column separately and have no normal indexes. There, the big savings are fewer columns and a filter on the date the table is split by.
? What do you do first with a slow query?
- Add indexes to every column
* Look at the query plan
- Buy a bigger server
= Find the slow step before you fix anything.
? Why can `SELECT *` be slow?
* It reads and sends columns you do not need
- It sorts the table
- It removes indexes
= In a warehouse, you also pay for each column you read.
!say "I would look at the plan first, to see where the rows and the time go."
+ Plan first, then change one thing at a time.
+ Read fewer rows and fewer columns.
+ Compare the answer before and after. It must not change.

# star | Star schemas and data warehouses | 7 | | Know how reporting data is laid out
An app's database is built to **write** quickly and safely. A **data warehouse** is a separate copy built to **read** millions of rows for reports.
| | App database (OLTP) | Warehouse (OLAP) |
| Built for | many small changes | few, large reads |
| Design | each fact stored once | wide tables, repeats are fine |
| Examples | PostgreSQL, MySQL, SQL Server | Snowflake, BigQuery, Redshift |
## Facts and dimensions
- A **fact table** holds events with numbers: one row per sale, click or call. It is long and thin.
- A **dimension table** describes who, what, where and when: customer, product, date. It is short and wide.
Draw the fact table in the middle with the dimensions around it, and it looks like a star. That is a **star schema**.
Our shop is nearly one already. `order_items` is the fact, and `products` and `customers` are dimensions.
```run retail
SELECT c.country,
       COUNT(DISTINCT o.invoice) AS orders,
       ROUND(SUM(i.quantity * i.unit_price), 0) AS revenue
FROM order_items i
JOIN orders o ON o.invoice = i.invoice
JOIN customers c ON c.customer_id = o.customer_id
WHERE o.is_cancelled = 0
GROUP BY c.country
ORDER BY revenue DESC
LIMIT 5;
```
Most reports have this shape: add up a fact, group by a dimension.
## Say the grain first
The **grain** is what one row means, such as "one product on one order". Decide it first. Mixing grains is how totals get counted twice.
## When a customer moves
Asha lived in Pune last year and lives in Delhi now. Where do last year's sales belong?
- **Type 1:** overwrite the city. Simple, and history is lost.
- **Type 2:** add a new row with a start and an end date. Old sales keep the old city.
These are called **slowly changing dimensions**.
```run lab
CREATE TABLE dim_customer (
  customer_key INTEGER PRIMARY KEY,
  customer_id  INTEGER,
  name         VARCHAR(30),
  city         VARCHAR(30),
  valid_from   DATE,
  valid_to     DATE
);
INSERT INTO dim_customer VALUES
  (1, 77, 'Asha', 'Pune',  '2023-01-01', '2024-03-31'),
  (2, 77, 'Asha', 'Delhi', '2024-04-01', '9999-12-31');

SELECT city
FROM dim_customer
WHERE customer_id = 77
  AND '2023-08-15' BETWEEN valid_from AND valid_to;
```
!trap With type 2, joining on `customer_id` alone matches both rows and doubles the sales. Join on `customer_key`, or add the date range.
? Which one is a fact table?
- Products
* One row per sale
- Countries
= Facts are events you count and add up.
? What does "grain" mean?
* What one row stands for
- The size of the database
- The number of columns
= Say it before you build or join anything.
+ Facts are events. Dimensions describe them.
+ Say the grain first.
+ Type 1 overwrites. Type 2 keeps history.

# routines | Procedures, functions and triggers | 6 | | Read code that is stored inside a database
Databases can store small programs. Analysts rarely write them, but you will meet them in older companies, and interviewers ask what they are. SQLite does not store procedures, so the first example is for reading. Pick your SQL type at the top to see its version.
## Stored procedure
Named steps that you run with one command.
```code
-- SQLite has no stored procedures.
-- Choose MySQL, PostgreSQL or SQL Server to see one.
```
```my
CREATE PROCEDURE give_raise(IN dept INT, IN pct DECIMAL(5, 2))
UPDATE employees
SET salary = salary * (1 + pct / 100)
WHERE department_id = dept;

CALL give_raise(2, 5);
```
```pg
CREATE PROCEDURE give_raise(dept INT, pct NUMERIC)
LANGUAGE SQL
AS $$
  UPDATE employees
  SET salary = salary * (1 + pct / 100)
  WHERE department_id = dept;
$$;

CALL give_raise(2, 5);
```
```ms
CREATE PROCEDURE give_raise @dept INT, @pct DECIMAL(5, 2)
AS
UPDATE employees
SET salary = salary * (1 + @pct / 100)
WHERE department_id = @dept;
GO

EXEC give_raise @dept = 2, @pct = 5;
```
## Function
A function returns a value, so you can use it inside a `SELECT`.
```code
-- SQLite functions are added by the app, not in SQL.
-- Choose MySQL, PostgreSQL or SQL Server to see one.
```
```my
CREATE FUNCTION yearly_pay(monthly INT) RETURNS INT
DETERMINISTIC
RETURN monthly * 12;

SELECT name, yearly_pay(salary) AS yearly
FROM employees;
```
```pg
CREATE FUNCTION yearly_pay(monthly INT) RETURNS INT
LANGUAGE SQL
AS $$ SELECT monthly * 12 $$;

SELECT name, yearly_pay(salary) AS yearly
FROM employees;
```
```ms
CREATE FUNCTION dbo.yearly_pay (@monthly INT) RETURNS INT
AS
BEGIN
  RETURN @monthly * 12;
END;
GO

SELECT name, dbo.yearly_pay(salary) AS yearly
FROM employees;
```
## Trigger
A trigger runs by itself when data changes. A common use is keeping a history. SQLite does have these.
```run lab
CREATE TABLE salary_log (employee_id INTEGER, old_salary INTEGER, new_salary INTEGER);

CREATE TRIGGER log_salary
AFTER UPDATE ON employees
WHEN OLD.salary <> NEW.salary
BEGIN
  INSERT INTO salary_log VALUES (OLD.employee_id, OLD.salary, NEW.salary);
END;

UPDATE employees SET salary = salary + 1000 WHERE employee_id = 8;

SELECT * FROM salary_log;
```
```my
CREATE TABLE salary_log (employee_id INTEGER, old_salary INTEGER, new_salary INTEGER);

CREATE TRIGGER log_salary
AFTER UPDATE ON employees
FOR EACH ROW
INSERT INTO salary_log VALUES (OLD.employee_id, OLD.salary, NEW.salary);

UPDATE employees SET salary = salary + 1000 WHERE employee_id = 8;

SELECT * FROM salary_log;
```
```pg
CREATE TABLE salary_log (employee_id INTEGER, old_salary INTEGER, new_salary INTEGER);

CREATE FUNCTION log_salary() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO salary_log VALUES (OLD.employee_id, OLD.salary, NEW.salary);
  RETURN NEW;
END $$;

CREATE TRIGGER log_salary
AFTER UPDATE ON employees
FOR EACH ROW EXECUTE FUNCTION log_salary();

UPDATE employees SET salary = salary + 1000 WHERE employee_id = 8;

SELECT * FROM salary_log;
```
```ms
CREATE TABLE salary_log (employee_id INTEGER, old_salary INTEGER, new_salary INTEGER);
GO

CREATE TRIGGER log_salary ON employees
AFTER UPDATE
AS
INSERT INTO salary_log
SELECT i.employee_id, d.salary, i.salary
FROM inserted i
JOIN deleted d ON d.employee_id = i.employee_id;
GO

UPDATE employees SET salary = salary + 1000 WHERE employee_id = 8;

SELECT * FROM salary_log;
```
!trap Triggers are easy to forget. If a value changes and nobody knows why, look for a trigger.
? What is the main difference between a function and a procedure?
* A function returns a value you can use in a query
- A procedure is always faster
- A function cannot take inputs
= You `SELECT` a function and `CALL` or `EXEC` a procedure.
? What starts a trigger?
- A person clicking Run
* A change to the table's data
- The time of day
= It fires on an insert, update or delete.
+ A procedure runs steps. A function returns a value. A trigger runs by itself.

# security | Permissions and SQL injection | 6 | | Protect data and avoid the classic attack
## Who can see what
`GRANT` gives a permission and `REVOKE` takes it back. SQLite has neither, because it is just a file. The others look like this:
```code
-- SQLite has no users. Whoever can open the file can read it.
-- Choose another SQL type to see its commands.
```
```my
CREATE USER 'analyst'@'%' IDENTIFIED BY 'choose-a-long-password';
GRANT SELECT ON shop.orders TO 'analyst'@'%';
REVOKE SELECT ON shop.orders FROM 'analyst'@'%';
```
```pg
CREATE ROLE analyst LOGIN PASSWORD 'choose-a-long-password';
GRANT SELECT ON orders TO analyst;
REVOKE SELECT ON orders FROM analyst;
```
```ms
CREATE LOGIN analyst WITH PASSWORD = 'Choose-a-long-passw0rd';
CREATE USER analyst FOR LOGIN analyst;
GRANT SELECT ON orders TO analyst;
REVOKE SELECT ON orders FROM analyst;
```
Give people only what their work needs. This is called **least privilege**. An analyst usually needs to read, not to change or delete.
## Hide private columns with a view
```run lab
CREATE VIEW public_employees AS
SELECT employee_id, name, department_id
FROM employees;

SELECT * FROM public_employees
LIMIT 3;
```
Give people access to the view and not to the table. Nobody sees a salary.
## SQL injection
A login page builds its query by gluing text together:
```code
"SELECT * FROM users WHERE name = '" + typed_name + "'"
```
Someone types `' OR '1'='1` as their name. See what the query turns into:
```run company
SELECT name, salary
FROM employees
WHERE name = '' OR '1' = '1';
```
Everything comes back. The typed text became part of the command.
**The fix:** never glue text into SQL. Send it separately, as a **parameter**. Then the database treats it as plain text, whatever it contains.
```code
cursor.execute("SELECT * FROM users WHERE name = %s", (typed_name,))
```
!trap Removing quote marks yourself is not a real fix. People find ways around it. Use parameters.
!trap Be careful with real customer data in practice files, screenshots and AI tools. Remove names, emails and phone numbers first.
? What stops SQL injection?
- Hiding the page
* Sending values as parameters
- Using capital letters
= The value can never become part of the command.
? What access should a new analyst get?
* Read access to the tables they need
- Full access, to save time
- Access to everything except deleting
= Start small and add more when there is a reason.
+ Least privilege: only what the work needs.
+ Use views to hide private columns.
+ Always use parameters.
