# nulls | NULL, and the queries it breaks | 8 | not-managers,never-bought,guest-revenue,quiet-months | Spot the NULL traps interviewers like
You know that NULL means unknown. Now see how it quietly changes answers.
## Three answers, not two
A test in SQL can be true, false or **unknown**. `WHERE` keeps only true.
```run company
SELECT COUNT(*) AS everyone,
       SUM(CASE WHEN department_id = 2 THEN 1 ELSE 0 END) AS in_dept_2,
       SUM(CASE WHEN department_id <> 2 THEN 1 ELSE 0 END) AS not_in_dept_2,
       SUM(CASE WHEN department_id IS NULL THEN 1 ELSE 0 END) AS no_department
FROM employees;
```
"In department 2" plus "not in department 2" does not add up to everyone. The two people with no department are in neither.
## NOT IN with a NULL returns nothing
Who does not manage anyone? This looks right:
```run company
SELECT name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees);
```
No rows. One `manager_id` is NULL, so SQL asks "is this person different from an unknown?" and can never say yes. Use `NOT EXISTS`, which has no such problem:
```run company
SELECT e.name
FROM employees e
WHERE NOT EXISTS (
  SELECT 1
  FROM employees r
  WHERE r.manager_id = e.employee_id
);
```
## Averages: skipped or zero?
`AVG(col)` leaves NULLs out. `AVG(COALESCE(col, 0))` counts them as zero and gives a lower number.
```run company
SELECT AVG(bonus) AS skip_missing,
       AVG(COALESCE(bonus, 0)) AS missing_is_zero
FROM (SELECT 100.0 AS bonus UNION ALL SELECT 200.0 UNION ALL SELECT NULL) b;
```
Neither is wrong. Ask what a missing value means: "no bonus" or "we do not know".
## NULLs in groups and joins
- `GROUP BY` puts all NULLs into one group.
- A join never matches NULL to NULL.
- `COUNT(col)` skips NULLs and `COUNT(*)` does not.
```try company
task: Return the `name` of each department that has no employees, using `NOT EXISTS`.
hint: Select `department_name AS name` from `departments d` where no employee has `department_id = d.department_id`.
SELECT d.department_name AS name
FROM departments d
WHERE NOT EXISTS (
  SELECT 1 FROM employees e WHERE e.department_id = d.department_id
);
```
? `WHERE id NOT IN (1, 2, NULL)`. What comes back?
- Every id except 1 and 2
* Nothing
- Only NULL ids
= "Is 5 different from unknown?" is unknown, so no row passes.
? Scores are 4, 2 and NULL (did not answer). The survey average should be:
* 3, because a missing answer is not a zero
- 2, because three people were asked
- NULL
= A blank answer is not a score of 0. Say which one you chose and why.
!say "This column can be NULL, so I will use NOT EXISTS instead of NOT IN."
+ Tests can be true, false or unknown.
+ Prefer `NOT EXISTS` to `NOT IN` with a subquery.
+ Decide whether missing means zero before you average.

# fanout | When a join inflates your totals | 8 | aov | Spot and fix double counting
Join one order to its 20 product lines and you get 20 rows, each repeating the order. Anything you add up from the `orders` side is now counted 20 times. This is called **fan-out**, and it is the most expensive mistake in analytics.
```run retail
SELECT COUNT(*) AS rows_after_join,
       COUNT(DISTINCT o.invoice) AS real_orders
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 0;
```
## See the damage
What is the average order worth? Here is the wrong way and the right way side by side.
```run retail
SELECT ROUND(AVG(i.quantity * i.unit_price), 2) AS average_line_not_order,
       ROUND(SUM(i.quantity * i.unit_price) / COUNT(DISTINCT o.invoice), 2) AS average_order
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 0;
```
## The fix: total first, then join
Bring the bigger side down to one row per order **before** you join or average.
```run retail
WITH order_totals AS (
  SELECT invoice, SUM(quantity * unit_price) AS total
  FROM order_items
  GROUP BY invoice
)
SELECT COUNT(*) AS orders,
       ROUND(AVG(t.total), 2) AS average_order
FROM orders o
JOIN order_totals t ON t.invoice = o.invoice
WHERE o.is_cancelled = 0;
```
`WITH` names a small result so you can use it like a table. It has its own lesson later in this stage.
!trap `SELECT DISTINCT` hides the repeated rows but does not fix a sum. Two orders with the same total would also be merged into one.
## A habit that saves you
Count rows before and after each join. If the number went up and you did not expect it, stop.
```try retail
task: How many invoices that are not cancelled contain more than 50 product lines? Return one number called `big_orders`.
hint: First group `order_items` by `invoice` with `HAVING COUNT(*) > 50`. Then join that to `orders` and count.
WITH big AS (
  SELECT invoice
  FROM order_items
  GROUP BY invoice
  HAVING COUNT(*) > 50
)
SELECT COUNT(*) AS big_orders
FROM big b
JOIN orders o ON o.invoice = b.invoice
WHERE o.is_cancelled = 0;
```
? A customer row has `credit_limit = 1000`. You join it to their 5 orders and sum `credit_limit`. What do you get?
- 1000
* 5000
- 200
= The customer row is repeated once per order.
? What fixes it best?
- Add `DISTINCT` to the query
* Total the orders per customer first, then join
- Use `LEFT JOIN`
= One row per customer on both sides means nothing repeats.
!say "Before I sum, let me check that the row count has not changed after the join."
+ A join to a table with many matches repeats your rows.
+ Bring the many side down to one row per key first.
+ Count rows before and after a join.

# selfjoin | Join a table to itself | 6 | beats-manager,basket-pairs | Compare rows in the same table
Sometimes both things you want are in one table. A manager is also an employee. Join the table to itself and give each copy its own short name.
```run company
SELECT e.name AS employee,
       m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.employee_id = e.manager_id;
```
Think of `e` as the list of people and `m` as a second printout of the same list, used to look up managers.
## Compare the two sides
How far is each person's pay from their manager's?
```run company
SELECT e.name AS employee,
       m.name AS manager,
       m.salary - e.salary AS manager_earns_more_by
FROM employees e
JOIN employees m ON m.employee_id = e.manager_id
ORDER BY manager_earns_more_by;
```
A number below zero means the person earns more than their manager. Interviewers love that question, and it is one of the practice problems.
## Make pairs
Find people who earn exactly the same.
```run company
SELECT a.name AS person_1, b.name AS person_2, a.salary
FROM employees a
JOIN employees b ON b.salary = a.salary
                AND b.employee_id > a.employee_id;
```
!trap Use `>` and not `<>` between the ids. With `<>` you get each pair twice, as A with B and B with A. With neither, people pair up with themselves.
```try company
task: Return each manager's name as `manager` and how many people report to them as `reports`. Leave out people who manage nobody.
hint: Join `employees m` to `employees e` on `e.manager_id = m.employee_id`, then group by the manager.
SELECT m.name AS manager, COUNT(*) AS reports
FROM employees m
JOIN employees e ON e.manager_id = m.employee_id
GROUP BY m.name;
```
? Why use `LEFT JOIN` to list everyone with their manager?
* The top person has no manager and would disappear
- It is faster
- Self joins only work with `LEFT JOIN`
= `JOIN` drops anyone whose `manager_id` is NULL.
? 4 people share the same salary. How many different pairs are there?
- 4
* 6
- 12
= With `b.id > a.id`, each pair is counted once: 3 + 2 + 1.
+ Give each copy of the table its own short name.
+ Use `>` between ids to get each pair once.

# setops | Stack results: UNION, INTERSECT, EXCEPT | 7 | headcount-total,lost-customers | Combine or compare two lists
A join adds columns side by side. `UNION` stacks rows on top of each other. Both queries need the same number of columns, with matching types.
```run company
SELECT name AS label, 'person' AS kind
FROM employees
WHERE salary > 200000
UNION ALL
SELECT department_name, 'department'
FROM departments;
```
The column names come from the first query.
## UNION or UNION ALL?
`UNION` removes repeated rows. `UNION ALL` keeps everything.
```run company
SELECT city FROM departments
UNION
SELECT 'Mumbai';
```
!trap `UNION` has to compare all the rows, so it is slower, and it can merge two real records that happen to look alike. Use `UNION ALL` unless you want repeats removed.
## INTERSECT: in both lists
Which products sold in December 2010 and again in December 2011?
```run retail
SELECT COUNT(*) AS sold_in_both
FROM (
  SELECT i.stock_code FROM order_items i JOIN orders o ON o.invoice = i.invoice
  WHERE o.order_date >= '2010-12-01' AND o.order_date < '2011-01-01'
  INTERSECT
  SELECT i.stock_code FROM order_items i JOIN orders o ON o.invoice = i.invoice
  WHERE o.order_date >= '2011-12-01' AND o.order_date < '2012-01-01'
) both_months;
```
## EXCEPT: in the first list but not the second
```run company
SELECT department_id FROM departments
EXCEPT
SELECT department_id FROM employees;
```
!db `INTERSECT` and `EXCEPT` work in all four types, but MySQL only added them in version 8.0.31. On an older MySQL, use `EXISTS` and `NOT EXISTS`.
```try company
task: Return one column called `id` with every `employee_id` that is **not** used as a `manager_id`, using `EXCEPT`.
hint: First list `employee_id AS id`, then `EXCEPT` the `manager_id` values.
SELECT employee_id AS id FROM employees
EXCEPT
SELECT manager_id FROM employees;
```
? Two monthly tables have the same columns. You want all rows from both. Which one?
* `UNION ALL`
- `JOIN`
- `INTERSECT`
= You are stacking rows, and you want every one.
? List A has 1, 2, 3 and list B has 2, 3, 4. What is A `EXCEPT` B?
- 4
* 1
- 2, 3
= It keeps what is in A and not in B. The order of the lists matters.
+ `UNION ALL` stacks. `UNION` also removes repeats.
+ `INTERSECT` is in both. `EXCEPT` is in the first only.

# subqueries | A query inside a query | 8 | second-salary,above-avg | Use one result to filter another
Who earns more than average? You need the average first, then the filter. A **subquery** does both in one go.
```run company
SELECT name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);
```
The query in brackets runs first and gives one number. The outer query uses it.
## Where you can put one
**In WHERE, as one value**, as above. It must return a single row and column.
**In WHERE, as a list**, with `IN`:
```run company
SELECT name
FROM employees
WHERE department_id IN (
  SELECT department_id FROM departments WHERE city = 'Mumbai'
);
```
**In FROM, as a table.** You must give it a name.
```run retail
SELECT ROUND(AVG(orders), 1) AS average_orders_per_customer
FROM (
  SELECT customer_id, COUNT(*) AS orders
  FROM orders
  WHERE customer_id IS NOT NULL
  GROUP BY customer_id
) per_customer;
```
You need this whenever you want an average **of** a count. `AVG(COUNT(*))` is not allowed.
**In SELECT, as a column:**
```run company
SELECT name,
       salary,
       salary - (SELECT MAX(salary) FROM employees) AS gap_to_top
FROM employees
ORDER BY salary DESC
LIMIT 5;
```
!trap If a subquery used with `=` returns more than one row, MySQL, PostgreSQL and SQL Server stop with an error. SQLite uses the first row and says nothing. Use `IN` when there can be several.
```try company
task: Return the `name` of the person with the highest salary **in department 2**. Do not use `LIMIT`.
hint: Find the highest salary in department 2 in a subquery. The outer query also needs `department_id = 2`.
SELECT name
FROM employees
WHERE department_id = 2
  AND salary = (SELECT MAX(salary) FROM employees WHERE department_id = 2);
```
? Why does `WHERE salary > AVG(salary)` fail?
- `AVG` only works on dates
* `WHERE` checks one row at a time, before any average exists
- You need `HAVING` on every query
= Work the average out in a subquery first.
? What does a subquery in `FROM` need?
* A name
- An `ORDER BY`
- Only one column
= Give it an alias. MySQL and SQL Server insist on it, and so do older versions of PostgreSQL.
+ The inner query runs first and feeds the outer one.
+ Use `=` for one value and `IN` for a list.
+ To average a count, count in a subquery first.

# exists | EXISTS and correlated subqueries | 8 | never-bought | Check whether a matching row exists
`EXISTS` asks a yes or no question: is there at least one matching row?
```run retail
SELECT COUNT(*) AS customers_who_cancelled
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
    AND o.is_cancelled = 1
);
```
The inner query mentions `c.customer_id` from the outer one. That makes it **correlated**: think of it as running once for each customer. `SELECT 1` is a habit. What you select does not matter, only whether a row exists.
## Why not just join?
A join would repeat a customer once for each cancelled order. `EXISTS` never repeats rows.
```run retail
SELECT COUNT(*) AS repeated_by_the_join
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE o.is_cancelled = 1;
```
## NOT EXISTS: customers who never did something
```run retail
SELECT COUNT(*) AS never_cancelled
FROM customers c
WHERE NOT EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
    AND o.is_cancelled = 1
);
```
## Compare a row with its own group
Who earns more than the average of **their own** department?
```run company
SELECT e.name, e.department_id, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(x.salary)
  FROM employees x
  WHERE x.department_id = e.department_id
);
```
!trap A correlated subquery in `SELECT` can be slow on a big table, because it may run once per row. A window function often does the same job in one pass. You will learn those in the Hard stage.
```try company
task: Return the `department_name` of each department where at least one person earns 200000 or more. Use `EXISTS`.
hint: Select from `departments d` where an employee exists with the same `department_id` and `salary >= 200000`.
SELECT d.department_name
FROM departments d
WHERE EXISTS (
  SELECT 1 FROM employees e
  WHERE e.department_id = d.department_id AND e.salary >= 200000
);
```
? A customer has 3 matching orders. How many times do they appear with `EXISTS`?
* Once
- Three times
- Never
= `EXISTS` only checks that a match is there.
? What makes a subquery correlated?
- It uses `EXISTS`
* It refers to a column from the outer query
- It returns one row
= Its answer changes for each outer row.
+ `EXISTS` keeps a row if a match is there, and never repeats it.
+ `NOT EXISTS` finds what never happened, and is safe with NULLs.

# cte | Clean, step-by-step queries with WITH | 7 | repeat-rate | Break a hard question into named steps
A **CTE** (common table expression) gives a query a name so you can use it like a table. It turns a nested puzzle into a list of steps.
```run retail
WITH customer_orders AS (
  SELECT customer_id, COUNT(*) AS orders
  FROM orders
  WHERE is_cancelled = 0
    AND customer_id IS NOT NULL
  GROUP BY customer_id
)
SELECT COUNT(*) AS customers,
       SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END) AS came_back
FROM customer_orders;
```
## Several steps
Separate them with commas. Write `WITH` once. Each step can use the ones above it.
```run retail
WITH order_totals AS (          -- 1. one row per order
  SELECT invoice, SUM(quantity * unit_price) AS total
  FROM order_items
  GROUP BY invoice
),
customer_spend AS (             -- 2. one row per customer
  SELECT o.customer_id, SUM(t.total) AS spend
  FROM orders o
  JOIN order_totals t ON t.invoice = o.invoice
  WHERE o.is_cancelled = 0
    AND o.customer_id IS NOT NULL
  GROUP BY o.customer_id
)
SELECT c.country,               -- 3. the answer
       COUNT(*) AS customers,
       ROUND(AVG(s.spend), 0) AS average_spend
FROM customer_spend s
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY c.country
HAVING COUNT(*) >= 5
ORDER BY average_spend DESC;
```
Write what one row means next to each step. You will catch most mistakes yourself.
## How to build one in an interview
- Say the final answer you need in one sentence.
- Work back: what table would make that easy?
- Write that table as a step and run it alone.
- Add the next step.
!trap A CTE lasts for one query only. If you need it in several queries, make a view or a temporary table.
!db All four types support `WITH`. MySQL needs version 8 or later.
```try web
task: Work out the conversion rate per `month` in a CTE called `monthly`, then return only `month` for months where the rate is above 15 percent.
hint: In the CTE, use `100.0 * SUM(purchased) / COUNT(*) AS rate` grouped by month. Filter outside.
WITH monthly AS (
  SELECT month, 100.0 * SUM(purchased) / COUNT(*) AS rate
  FROM sessions
  GROUP BY month
)
SELECT month
FROM monthly
WHERE rate > 15;
```
? How do you write two CTEs?
- `WITH a AS (...) WITH b AS (...)`
* `WITH a AS (...), b AS (...)`
- `WITH a, b AS (...)`
= `WITH` appears once, with a comma between the steps.
? What is the main benefit of a CTE over a nested subquery?
- It is always faster
* It is easier to read and check one step at a time
- It saves the result for later
= Speed is usually about the same. Clarity is the point.
!say "I will do this in steps: one row per order, then one row per customer, then the answer."
+ `WITH name AS (...)` names a step.
+ Say what one row means at each step.
+ Run each step alone before you add the next.

# pivot | Turn rows into columns | 7 | cancel-rate,weekend,visitor-pivot | Build a report table with one column per category
Reports often want months down the side and categories across the top. This is a **pivot**. The method that works in every database is one `SUM(CASE ...)` per column.
```run web
SELECT month,
       SUM(CASE WHEN visitor_type = 'New_Visitor' THEN 1 ELSE 0 END) AS new_visits,
       SUM(CASE WHEN visitor_type = 'Returning_Visitor' THEN 1 ELSE 0 END) AS returning_visits,
       COUNT(*) AS total
FROM sessions
GROUP BY month
ORDER BY total DESC;
```
Read a column as: for each month, add 1 when the visitor is new.
## Pivot a rate
Put the condition in both the top and the bottom of the division.
```run web
SELECT is_weekend,
       ROUND(100.0 * SUM(CASE WHEN visitor_type = 'New_Visitor' THEN purchased ELSE 0 END)
             / SUM(CASE WHEN visitor_type = 'New_Visitor' THEN 1 ELSE 0 END), 1) AS new_rate,
       ROUND(100.0 * SUM(CASE WHEN visitor_type = 'Returning_Visitor' THEN purchased ELSE 0 END)
             / SUM(CASE WHEN visitor_type = 'Returning_Visitor' THEN 1 ELSE 0 END), 1) AS returning_rate
FROM sessions
GROUP BY is_weekend;
```
!db PostgreSQL and SQLite have a shorter form: `COUNT(*) FILTER (WHERE visitor_type = 'New_Visitor')`. SQL Server has a `PIVOT` command. `CASE` works in all four.
## Turn columns back into rows
Going the other way is called an **unpivot**. Stack one small query for each column.
```run company
WITH report AS (
  SELECT 'North' AS region, 10 AS q1, 20 AS q2
  UNION ALL
  SELECT 'South', 30, 40
)
SELECT region, 'q1' AS quarter_name, q1 AS sales FROM report
UNION ALL
SELECT region, 'q2', q2 FROM report;
```
## Put many values in one cell
```run company
SELECT department_id,
       GROUP_CONCAT(name, ', ') AS people
FROM employees
WHERE department_id IS NOT NULL
GROUP BY department_id;
```
```my
SELECT department_id,
       GROUP_CONCAT(name ORDER BY employee_id SEPARATOR ', ') AS people
FROM employees
WHERE department_id IS NOT NULL
GROUP BY department_id;
```
```pg
SELECT department_id,
       STRING_AGG(name, ', ' ORDER BY employee_id) AS people
FROM employees
WHERE department_id IS NOT NULL
GROUP BY department_id;
```
```ms
SELECT department_id,
       STRING_AGG(name, ', ') WITHIN GROUP (ORDER BY employee_id) AS people
FROM employees
WHERE department_id IS NOT NULL
GROUP BY department_id;
```
!trap You must know the column values before you write a pivot. If a new category appears next month, the query will not show it. Keep a `total` column so you can see when the parts stop adding up.
```try web
task: Return one row for each `visitor_type` with `weekday` and `weekend` visit counts.
hint: Group by `visitor_type` and use two `SUM(CASE ...)` columns on `is_weekend`.
SELECT visitor_type,
       SUM(CASE WHEN is_weekend = 0 THEN 1 ELSE 0 END) AS weekday,
       SUM(CASE WHEN is_weekend = 1 THEN 1 ELSE 0 END) AS weekend
FROM sessions
GROUP BY visitor_type;
```
? What does a pivot do?
* Turns values from one column into several columns
- Sorts the table by two columns
- Joins a table to itself
= Each category gets its own column.
? Why keep a `total` column in a pivot?
- Pivots need one to work
* To notice when a category is missing from your columns
- To make it run faster
= If the parts do not add up to the total, a value has no column.
+ One `SUM(CASE ...)` for each output column.
+ For rates, put the condition on both sides of the division.

# cleaning | Check data before you trust it | 8 | dup-lines,price-check,guest-revenue | Find duplicates, odd values and gaps
Good analysts look for problems first. Four checks catch most of them.
## 1. Size and range
```run retail
SELECT COUNT(*) AS row_count,
       MIN(order_date) AS first_order,
       MAX(order_date) AS last_order,
       SUM(CASE WHEN customer_id IS NULL THEN 1 ELSE 0 END) AS no_customer
FROM orders;
```
Do the dates cover what you were told? How much is missing?
## 2. Duplicates
Group by what should be unique and keep the groups with more than one row.
```run retail
SELECT invoice, stock_code, quantity, unit_price, COUNT(*) AS times
FROM order_items
GROUP BY invoice, stock_code, quantity, unit_price
HAVING COUNT(*) > 1
ORDER BY times DESC
LIMIT 5;
```
No rows here means no line is repeated exactly. Now check a looser rule: the same product twice in one order.
```run retail
SELECT invoice, stock_code, COUNT(*) AS times
FROM order_items
GROUP BY invoice, stock_code
HAVING COUNT(*) > 1
ORDER BY times DESC, invoice, stock_code
LIMIT 5;
```
Those may be real: a customer can add the same item twice. Ask before you delete.
## 3. Strange values
```run retail
SELECT MIN(quantity) AS lowest_quantity,
       MAX(quantity) AS highest_quantity,
       MIN(unit_price) AS lowest_price,
       MAX(unit_price) AS highest_price
FROM order_items;
```
Negative quantities are cancellations. A price of zero may be a gift or a mistake.
## 4. Broken links
Does every line belong to an order that exists?
```run retail
SELECT COUNT(*) AS lines_without_an_order
FROM order_items i
LEFT JOIN orders o ON o.invoice = i.invoice
WHERE o.invoice IS NULL;
```
Zero is what you want.
!trap Do not quietly delete odd rows. Report how many you left out and why. "I removed 212 lines with a zero price, 0.5% of the data" builds trust.
```try retail
task: Count the lines in `order_items` with a `unit_price` of 0 or less. Return one number called `bad_prices`.
hint: One `COUNT(*)` with a `WHERE`.
SELECT COUNT(*) AS bad_prices
FROM order_items
WHERE unit_price <= 0;
```
? How do you find repeated emails in a `users` table?
- `SELECT DISTINCT email FROM users`
* `GROUP BY email HAVING COUNT(*) > 1`
- `WHERE COUNT(email) > 1`
= `DISTINCT` hides repeats. Grouping counts them.
? You find 300 orders dated in the future. What do you do first?
- Delete them
* Ask how they got there, and report the count
- Change them to today
= They may be a wrong time zone, or real pre-orders. Find out before you change anything.
!say "Before I answer, I would like to check for duplicates and missing values."
+ Check size, duplicates, strange values and broken links.
+ Say what you removed and how much of the data it was.
