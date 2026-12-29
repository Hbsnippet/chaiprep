# calc | Numbers: maths, rounding and types | 7 | cancel-rate | Avoid the division mistake and round correctly
SQL uses `+`, `-`, `*` and `/`. Division has a catch.
```run company
SELECT 7 / 2 AS whole_numbers,
       7 / 2.0 AS with_a_decimal;
```
```my
SELECT 7 DIV 2 AS whole_numbers,
       7 / 2.0 AS with_a_decimal;
```
When both numbers are whole, SQLite, PostgreSQL and SQL Server give a whole answer and throw the rest away. MySQL's `/` keeps the decimals.
This breaks percentages. Multiply by `100.0` first, not `100`:
```run web
SELECT SUM(purchased) AS buyers,
       COUNT(*) AS visits,
       SUM(purchased) / COUNT(*) AS wrong_rate,
       100.0 * SUM(purchased) / COUNT(*) AS right_rate
FROM sessions;
```
```my
SELECT SUM(purchased) AS buyers,
       COUNT(*) AS visits,
       SUM(purchased) DIV COUNT(*) AS wrong_rate,
       100.0 * SUM(purchased) / COUNT(*) AS right_rate
FROM sessions;
```
## Rounding
`ROUND(x, 2)` keeps two decimals. Round once, at the end, so small errors do not add up.
```run company
SELECT ROUND(1234.5678, 2) AS two_decimals,
       ROUND(1234.5678, 0) AS no_decimals,
       ABS(-15) AS without_sign;
```
## Remainder
`%` gives what is left after dividing. It is handy for finding even numbers or every tenth row.
```run company
SELECT employee_id, name
FROM employees
WHERE employee_id % 2 = 0;
```
## Change a type with CAST
Data from files often arrives as text. `CAST` turns it into a number you can add up.
```run company
SELECT '10' AS as_text,
       CAST('10' AS INTEGER) + 5 AS as_number;
```
```my
SELECT '10' AS as_text,
       CAST('10' AS SIGNED) + 5 AS as_number;
```
## Divide safely
Dividing by zero gives NULL in SQLite and MySQL, and stops the whole query in PostgreSQL and SQL Server. `NULLIF(x, 0)` turns a zero into NULL, so the answer is NULL everywhere.
```run company
SELECT 50 / NULLIF(0, 0) AS safe;
```
```try web
task: What percentage of weekend visits (`is_weekend = 1`) ended in a purchase? Return one column called `rate`, rounded to 1 decimal.
hint: `ROUND(100.0 * SUM(purchased) / COUNT(*), 1)`, with a `WHERE`.
SELECT ROUND(100.0 * SUM(purchased) / COUNT(*), 1) AS rate
FROM sessions
WHERE is_weekend = 1;
```
? In PostgreSQL, what is `1 / 4`?
* 0
- 0.25
- An error
= Both numbers are whole, so the answer is whole. `1 / 4.0` gives 0.25.
? Why use `NULLIF(visits, 0)` under a division?
- To make it faster
* To avoid dividing by zero
- To round the answer
= When `visits` is 0 it becomes NULL, and the answer is NULL instead of an error.
+ Whole divided by whole gives whole in most databases. Start with `100.0 *`.
+ Round once, at the end.
+ Protect a division with `NULLIF(x, 0)`.

# text | Working with text | 8 | work-emails,mug-sales | Clean, join and cut words
Names, codes and emails rarely arrive tidy. These functions fix most of them.
```run company
SELECT UPPER(name) AS upper_case,
       LOWER(name) AS lower_case,
       LENGTH(name) AS letters
FROM employees
LIMIT 4;
```
```ms
SELECT TOP 4
       UPPER(name) AS upper_case,
       LOWER(name) AS lower_case,
       LEN(name) AS letters
FROM employees;
```
## Join pieces of text
```run company
SELECT name || ' (' || city || ')' AS label
FROM employees e
JOIN departments d ON d.department_id = e.department_id
LIMIT 4;
```
```my
SELECT CONCAT(name, ' (', city, ')') AS label
FROM employees e
JOIN departments d ON d.department_id = e.department_id
LIMIT 4;
```
```ms
SELECT TOP 4
       CONCAT(name, ' (', city, ')') AS label
FROM employees e
JOIN departments d ON d.department_id = e.department_id;
```
!db In MySQL, `||` means OR with the usual settings, so use `CONCAT`. PostgreSQL has both. SQL Server has `CONCAT` and `+`.
## Cut out a part
`SUBSTR(text, start, length)` counts from 1, not 0.
```run retail
SELECT invoice,
       SUBSTR(invoice, 1, 1) AS first_letter,
       SUBSTR(order_date, 1, 4) AS year
FROM orders
LIMIT 4;
```
```my
SELECT invoice,
       SUBSTRING(invoice, 1, 1) AS first_letter,
       YEAR(order_date) AS year
FROM orders
LIMIT 4;
```
```pg
SELECT invoice,
       SUBSTRING(invoice, 1, 1) AS first_letter,
       EXTRACT(YEAR FROM order_date) AS year
FROM orders
LIMIT 4;
```
```ms
SELECT TOP 4
       invoice,
       SUBSTRING(invoice, 1, 1) AS first_letter,
       YEAR(order_date) AS year
FROM orders;
```
## Trim and replace
Extra spaces are a common reason why two values that look equal do not match.
```run company
SELECT TRIM('  Pune  ') AS trimmed,
       REPLACE('98-76-54', '-', '') AS no_dashes;
```
## Find a position
Get the first name by finding the space and cutting before it.
```run company
SELECT name,
       SUBSTR(name, 1, INSTR(name, ' ') - 1) AS first_name
FROM employees
LIMIT 5;
```
```pg
SELECT name,
       SPLIT_PART(name, ' ', 1) AS first_name
FROM employees
LIMIT 5;
```
```ms
SELECT TOP 5
       name,
       LEFT(name, CHARINDEX(' ', name) - 1) AS first_name
FROM employees;
```
!trap Clean both sides before you compare or join: `UPPER(TRIM(a)) = UPPER(TRIM(b))`. Otherwise `'pune '` and `'Pune'` count as two cities.
```try company
task: Return a column called `code`: the first 3 letters of each `department_name`, in capitals.
hint: Put one function inside the other: `UPPER(SUBSTR(department_name, 1, 3))`.
SELECT UPPER(SUBSTR(department_name, 1, 3)) AS code
FROM departments;
```
? What is `SUBSTR('MUMBAI', 1, 3)`?
* `MUM`
- `UMB`
- `MU`
= SQL counts from 1, so it takes characters 1, 2 and 3.
? Two cities look the same but will not match. What do you check first?
- The table name
* Extra spaces and capital letters
- The number of rows
= `TRIM` and `UPPER` on both sides fix most of these.
+ `UPPER`, `LOWER`, `TRIM` and `REPLACE` clean text.
+ `SUBSTR` counts from 1.
+ Joining text differs: `||` or `CONCAT`.

# aggregates | Totals: COUNT, SUM, AVG, MIN and MAX | 7 | cancel-rate | Turn many rows into one number
An **aggregate** takes many rows and returns one value.
```run company
SELECT COUNT(*) AS people,
       SUM(salary) AS total_pay,
       ROUND(AVG(salary), 0) AS average_pay,
       MIN(salary) AS lowest,
       MAX(salary) AS highest
FROM employees;
```
Eighteen rows went in and one came out.
## Three ways to count
```run retail
SELECT COUNT(*) AS all_orders,
       COUNT(customer_id) AS with_a_customer,
       COUNT(DISTINCT customer_id) AS different_customers
FROM orders;
```
- `COUNT(*)` counts rows.
- `COUNT(col)` counts rows where `col` is not NULL.
- `COUNT(DISTINCT col)` counts different values.
Interviewers ask for the difference all the time.
## Aggregates skip NULLs
`SUM`, `AVG`, `MIN` and `MAX` ignore missing values. So `AVG` divides by the rows that have a value, not by all rows.
```run company
SELECT COUNT(*) AS everyone,
       COUNT(manager_id) AS have_a_manager
FROM employees;
```
## Filter first, then total
`WHERE` runs before the total, so only the kept rows count.
```run company
SELECT COUNT(*) AS engineers,
       ROUND(AVG(salary), 0) AS average_pay
FROM employees
WHERE department_id = 2;
```
!db In SQL Server, `AVG` of whole numbers gives a whole number. Write `AVG(1.0 * salary)` to keep decimals.
!trap One very large value pulls an average up. If the question says "typical", check the median too. You will learn it in the Hard stage.
```try web
task: For visits by a `Returning_Visitor`, return the number of visits as `visits` and the most product pages seen in one visit as `most_pages`.
hint: `COUNT(*)` and `MAX(product_pages)`, with a `WHERE` on `visitor_type`.
SELECT COUNT(*) AS visits,
       MAX(product_pages) AS most_pages
FROM sessions
WHERE visitor_type = 'Returning_Visitor';
```
? A column has the values 10, 20 and NULL. What is its `AVG`?
- 10
* 15
- NULL
= The NULL is skipped: 30 divided by 2.
? Which one counts customers who placed an order, each once?
- `COUNT(*)`
- `COUNT(customer_id)`
* `COUNT(DISTINCT customer_id)`
= A customer with 5 orders appears 5 times, so you need `DISTINCT`.
+ An aggregate turns many rows into one value.
+ `COUNT(*)`, `COUNT(col)` and `COUNT(DISTINCT col)` answer different questions.
+ Aggregates skip NULLs.

# groupby | One total per group with GROUP BY | 9 | conversion,price-check | Get totals by month, city or any category
`GROUP BY` sorts rows into piles and gives you one result row for each pile.
```run company
SELECT department_id,
       COUNT(*) AS people,
       ROUND(AVG(salary), 0) AS average_pay
FROM employees
GROUP BY department_id;
```
People with no department form their own group, shown as NULL.
## The one rule
Every column in `SELECT` must be **either** in `GROUP BY` **or** inside an aggregate. Think about why: a group of six engineers has six names. Which one would SQL show?
```run web
SELECT month,
       COUNT(*) AS visits,
       SUM(purchased) AS purchases,
       ROUND(100.0 * SUM(purchased) / COUNT(*), 1) AS conversion_rate
FROM sessions
GROUP BY month
ORDER BY visits DESC;
```
!trap SQLite lets you break the rule and picks a value from any row. The result looks fine and is wrong. MySQL with its usual settings, PostgreSQL and SQL Server refuse.
## Group by two columns
You get one row for each combination.
```run web
SELECT visitor_type,
       is_weekend,
       COUNT(*) AS visits
FROM sessions
GROUP BY visitor_type, is_weekend
ORDER BY visitor_type, is_weekend;
```
## Group by a calculation
Group by the same expression you select.
```run retail
SELECT SUBSTR(order_date, 1, 4) AS year,
       COUNT(*) AS orders
FROM orders
GROUP BY SUBSTR(order_date, 1, 4)
ORDER BY year;
```
```my ms
SELECT YEAR(order_date) AS year,
       COUNT(*) AS orders
FROM orders
GROUP BY YEAR(order_date)
ORDER BY year;
```
```pg
SELECT EXTRACT(YEAR FROM order_date) AS year,
       COUNT(*) AS orders
FROM orders
GROUP BY EXTRACT(YEAR FROM order_date)
ORDER BY year;
```
```try retail
task: Return each `country` and its number of customers as `customers`, most customers first.
hint: Group `customers` by `country` and count the rows.
SELECT country, COUNT(*) AS customers
FROM customers
GROUP BY country
ORDER BY customers DESC;
```
? Why is `SELECT city, name, COUNT(*) FROM people GROUP BY city` wrong?
- `COUNT(*)` must come first
* `name` is neither grouped nor inside an aggregate
- You can only select two columns
= A city has many names, so SQL cannot choose one.
? You group 12,330 visits by `month`, and 10 different months appear. How many rows come back?
* 10
- 12
- 12,330
= One row per group. This data has no January or April.
!say "One row in my result is one month." Saying what a row means shows you know the grain of the data.
+ One group gives one row.
+ Each selected column is grouped or aggregated.
+ Two grouped columns give one row per pair.

# having | Filter groups with HAVING | 6 | countries-big,month-conversion | Know when to use WHERE and when to use HAVING
`WHERE` removes **rows** before they are grouped. `HAVING` removes **groups** after they are totalled.
```run web
SELECT traffic_type,
       COUNT(*) AS visits
FROM sessions
GROUP BY traffic_type
HAVING COUNT(*) >= 500
ORDER BY visits DESC;
```
You cannot do that with `WHERE`, because the count does not exist until the rows are grouped.
## Use both together
```run web
SELECT traffic_type,
       COUNT(*) AS visits,
       ROUND(100.0 * SUM(purchased) / COUNT(*), 1) AS conversion_rate
FROM sessions
WHERE visitor_type = 'Returning_Visitor'  -- rows
GROUP BY traffic_type
HAVING COUNT(*) >= 500                    -- groups
ORDER BY conversion_rate DESC;
```
Read it aloud: take returning visitors, group them by source, keep sources with at least 500 visits.
## The full running order
FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. Learn this line. Many interview questions are about it.
!trap Moving a condition can change the numbers, not only the speed. `WHERE purchased = 1` before grouping makes every conversion rate 100%.
```try company
task: Return each `department_id` with 4 or more people, and the number as `people`.
hint: Group by `department_id`, then use `HAVING`. Leave out people with no department with a `WHERE`.
SELECT department_id, COUNT(*) AS people
FROM employees
WHERE department_id IS NOT NULL
GROUP BY department_id
HAVING COUNT(*) >= 4;
```
? "Countries with more than 10 orders since 2011." Where does each condition go?
- Both in `HAVING`
* The date in `WHERE`, the count in `HAVING`
- The count in `WHERE`, the date in `HAVING`
= The date belongs to each row. The count belongs to the group.
? A condition would work in either place. Which should you use?
* `WHERE`, because fewer rows are left to group
- `HAVING`, because it runs later
- It makes no difference
= Dropping rows early means less work.
+ `WHERE` filters rows. `HAVING` filters groups.
+ If the condition has an aggregate, it goes in `HAVING`.

# case | If-then logic with CASE | 8 | cancel-rate,spend-bands,weekend,refund-value | Make labels, bands and counts by condition
`CASE` is how SQL says "if this, then that".
```run company
SELECT name,
       salary,
       CASE
         WHEN salary >= 200000 THEN 'High'
         WHEN salary >= 100000 THEN 'Middle'
         ELSE 'Low'
       END AS band
FROM employees
ORDER BY salary DESC;
```
SQL reads from the top and stops at the first line that is true. So put the strictest test first.
!trap Without `ELSE`, rows that match nothing become NULL. Always write an `ELSE`, even if it only says `'Other'`. It shows you when you missed a case.
## Group by the label
```run company
SELECT CASE WHEN salary >= 150000 THEN '150k or more' ELSE 'Under 150k' END AS band,
       COUNT(*) AS people
FROM employees
GROUP BY CASE WHEN salary >= 150000 THEN '150k or more' ELSE 'Under 150k' END;
```
!db SQLite, MySQL and PostgreSQL let you write `GROUP BY band`. SQL Server makes you repeat the expression.
## Count only some rows
Put `CASE` inside `SUM` to count rows that match. You will use this in almost every analyst interview.
```run retail
SELECT COUNT(*) AS invoices,
       SUM(CASE WHEN is_cancelled = 1 THEN 1 ELSE 0 END) AS cancelled,
       ROUND(100.0 * SUM(CASE WHEN is_cancelled = 1 THEN 1 ELSE 0 END) / COUNT(*), 1) AS cancelled_pct
FROM orders;
```
One pass over the table gives you the part, the whole and the percentage.
!db MySQL also has `IF(test, a, b)`. SQLite and SQL Server have `IIF(test, a, b)`. `CASE` works everywhere, so learn that one.
```try web
task: Return the number of weekday visits as `weekday` and weekend visits as `weekend`, in one row.
hint: Two `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` columns, using `is_weekend`.
SELECT SUM(CASE WHEN is_weekend = 0 THEN 1 ELSE 0 END) AS weekday,
       SUM(CASE WHEN is_weekend = 1 THEN 1 ELSE 0 END) AS weekend
FROM sessions;
```
? In the band example, what label would 250000 get if `salary >= 100000` came first?
- High
* Middle
- Both
= `CASE` stops at the first true line, so the strictest test must come first.
? What does `SUM(CASE WHEN paid = 1 THEN amount ELSE 0 END)` give you?
- The number of paid rows
* The total amount of paid rows
- The average paid amount
= It adds `amount` for paid rows and 0 for the rest.
+ `CASE` stops at the first match.
+ Always write `ELSE`.
+ `SUM(CASE ...)` counts or adds only the rows you choose.

# joins | Join two tables | 10 | dept-headcount,top-products | Combine tables with INNER and LEFT JOIN
Employee names are in one table and department names in another. A **join** puts matching rows side by side.
```run company
SELECT e.name, d.department_name, d.city
FROM employees e
JOIN departments d ON d.department_id = e.department_id;
```
- `e` and `d` are short names for the tables.
- `ON` says which columns must match.
- `e.name` means "the name column from employees".
## Who went missing?
There are 18 employees, but 16 rows came back. `JOIN`, also written `INNER JOIN`, keeps only rows that match on both sides. Two people have no department, so they were dropped without a warning.
## LEFT JOIN keeps everyone on the left
```run company
SELECT e.name, d.department_name
FROM employees e
LEFT JOIN departments d ON d.department_id = e.department_id;
```
All 18 are here now. Where nothing matched, the department is NULL.
| You want | Use |
| Only rows with a match | `JOIN` |
| Every row from the first table | `LEFT JOIN` |
## Find what has no match
Keep the left join and look for NULL on the right side. This finds departments with nobody in them.
```run company
SELECT d.department_name
FROM departments d
LEFT JOIN employees e ON e.department_id = d.department_id
WHERE e.employee_id IS NULL;
```
## Join, then group
```run company
SELECT d.department_name,
       COUNT(e.employee_id) AS people
FROM departments d
LEFT JOIN employees e ON e.department_id = d.department_id
GROUP BY d.department_name
ORDER BY people DESC;
```
Use `COUNT(e.employee_id)`, not `COUNT(*)`. Legal has one row full of NULLs, and `COUNT(*)` would count it as one person.
!trap A `WHERE` on the right-hand table undoes a `LEFT JOIN`, because NULL fails the test. Put that condition in `ON` when you need to keep the unmatched rows.
```try company
task: Return every employee's `name` with their `department_name`, keeping people who have no department. Show `None` for them.
hint: `LEFT JOIN`, with `COALESCE(d.department_name, 'None')`.
SELECT e.name, COALESCE(d.department_name, 'None') AS department_name
FROM employees e
LEFT JOIN departments d ON d.department_id = e.department_id;
```
? "Show every product, including those never sold." Which join do you start with?
- `orders JOIN products`
* `products LEFT JOIN order_items`
- `products JOIN order_items`
= The word "every" tells you which table goes on the left.
? You forget the `ON` line and join 100 rows to 50 rows. What can happen?
- You always get 100 rows
* You get 5,000 rows, every row paired with every other
- You get 50 rows
= SQLite and MySQL allow it and pair everything. PostgreSQL and SQL Server stop with an error.
!say "I am using a left join because the question says every department, including empty ones."
+ `JOIN` keeps matches. `LEFT JOIN` also keeps every row on the left.
+ `LEFT JOIN` plus `IS NULL` finds what is missing.
+ Count a column from the right-hand table, not `*`.

# morejoins | Three tables, RIGHT, FULL and CROSS joins | 8 | top-products,aov | Join more tables and know the other join types
## Join three tables
Add one join at a time. Start at the table in the middle and follow the keys.
```run retail
SELECT o.invoice,
       c.country,
       p.description,
       i.quantity,
       i.unit_price
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
JOIN order_items i ON i.invoice = o.invoice
JOIN products p ON p.stock_code = i.stock_code
WHERE o.invoice = '489450';
```
After each join, ask whether one row still means what you think. It started as one order. Now it is one product line.
## RIGHT JOIN
It is a `LEFT JOIN` with the tables the other way round. Most people rewrite it as a `LEFT JOIN`, because it is easier to read.
## FULL JOIN
It keeps unmatched rows from **both** sides. Use it to compare two lists, such as this year's customers and last year's.
```run company
SELECT e.name, d.department_name
FROM employees e
FULL JOIN departments d ON d.department_id = e.department_id
WHERE e.employee_id IS NULL
   OR d.department_id IS NULL;
```
```my
SELECT e.name, d.department_name
FROM employees e
LEFT JOIN departments d ON d.department_id = e.department_id
WHERE d.department_id IS NULL
UNION ALL
SELECT e.name, d.department_name
FROM departments d
LEFT JOIN employees e ON e.department_id = d.department_id
WHERE e.employee_id IS NULL;
```
You see two people with no department, and one department with no people.
!db MySQL has no `FULL JOIN`. Join two left joins with `UNION ALL`, as in the MySQL version.
## CROSS JOIN
It pairs every row with every row. Use it to build a full grid, for example every department for every quarter, so that empty combinations still appear.
```run company
SELECT d.department_name, q.quarter_no
FROM departments d
CROSS JOIN (SELECT 1 AS quarter_no UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) q
ORDER BY d.department_name, q.quarter_no;
```
Five departments times four quarters gives 20 rows.
```try retail
task: Return each `country` and its total sales as `sales` (the sum of `quantity * unit_price`), leaving out cancelled orders. You need three tables.
hint: Join `customers` to `orders` to `order_items`, filter `is_cancelled = 0`, then group by `country`.
SELECT c.country, SUM(i.quantity * i.unit_price) AS sales
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 0
GROUP BY c.country;
```
? Which join shows unmatched rows from both tables?
- `LEFT JOIN`
- `CROSS JOIN`
* `FULL JOIN`
= `FULL JOIN` keeps everything from both sides and fills the gaps with NULL.
? A table of 7 days is cross joined to a table of 10 shops. How many rows?
- 17
* 70
- 10
= Every day is paired with every shop.
+ Add one join at a time and re-check what one row means.
+ `FULL JOIN` compares two lists. MySQL needs a workaround.
+ `CROSS JOIN` builds every combination.

# dates | Dates: filter, group and measure | 9 | monthly-revenue,first-order | Work with months, ranges and gaps between dates
Dates are where the types of SQL differ most. The ideas are the same. Only the function names change.
## Filter a period
Include the start and stop before the next start. This works in every database, with or without times.
```run retail
SELECT COUNT(*) AS orders
FROM orders
WHERE order_date >= '2011-01-01'
  AND order_date <  '2012-01-01';
```
## Group by month
```run retail
SELECT strftime('%Y-%m', order_date) AS month,
       COUNT(*) AS orders
FROM orders
WHERE is_cancelled = 0
GROUP BY strftime('%Y-%m', order_date)
ORDER BY month;
```
```my
SELECT DATE_FORMAT(order_date, '%Y-%m') AS month,
       COUNT(*) AS orders
FROM orders
WHERE is_cancelled = 0
GROUP BY DATE_FORMAT(order_date, '%Y-%m')
ORDER BY month;
```
```pg
SELECT TO_CHAR(order_date, 'YYYY-MM') AS month,
       COUNT(*) AS orders
FROM orders
WHERE is_cancelled = 0
GROUP BY TO_CHAR(order_date, 'YYYY-MM')
ORDER BY month;
```
```ms
SELECT FORMAT(order_date, 'yyyy-MM') AS month,
       COUNT(*) AS orders
FROM orders
WHERE is_cancelled = 0
GROUP BY FORMAT(order_date, 'yyyy-MM')
ORDER BY month;
```
!trap Group by year **and** month. Grouping by month number alone adds December 2009, December 2010 and December 2011 together.
## Days between two dates
```run company
SELECT name,
       hire_date,
       CAST(julianday('2024-01-01') - julianday(hire_date) AS INTEGER) AS days_employed
FROM employees
LIMIT 4;
```
```my
SELECT name,
       hire_date,
       DATEDIFF('2024-01-01', hire_date) AS days_employed
FROM employees
LIMIT 4;
```
```pg
SELECT name,
       hire_date,
       DATE '2024-01-01' - hire_date AS days_employed
FROM employees
LIMIT 4;
```
```ms
SELECT TOP 4
       name,
       hire_date,
       DATEDIFF(day, hire_date, '2024-01-01') AS days_employed
FROM employees;
```
## Move a date
```run company
SELECT date('2024-01-31', '+7 days') AS next_week,
       date('2024-03-15', 'start of month') AS month_start;
```
```my
SELECT DATE_ADD('2024-01-31', INTERVAL 7 DAY) AS next_week,
       DATE_FORMAT('2024-03-15', '%Y-%m-01') AS month_start;
```
```pg
SELECT DATE '2024-01-31' + 7 AS next_week,
       DATE_TRUNC('month', DATE '2024-03-15')::date AS month_start;
```
```ms
SELECT DATEADD(day, 7, CAST('2024-01-31' AS DATE)) AS next_week,
       DATEFROMPARTS(YEAR('2024-03-15'), MONTH('2024-03-15'), 1) AS month_start;
```
## Today
```code
SELECT date('now');
```
```my
SELECT CURDATE();
```
```pg
SELECT CURRENT_DATE;
```
```ms
SELECT CAST(GETDATE() AS DATE);
```
!trap The last month in your data is usually not finished. This store's data ends on 9 December 2011, so December looks like a crash. Say so before you draw a conclusion.
```try retail
task: Count the orders placed in March 2011 as `orders`. Include cancelled ones.
hint: `>= '2011-03-01'` and `< '2011-04-01'`.
SELECT COUNT(*) AS orders
FROM orders
WHERE order_date >= '2011-03-01'
  AND order_date <  '2011-04-01';
```
? Which filter safely gets all of June 2024, including the evening of the 30th?
- `BETWEEN '2024-06-01' AND '2024-06-30'`
* `>= '2024-06-01' AND < '2024-07-01'`
- `LIKE '2024-06'`
= The first one stops at midnight at the start of 30 June when the column holds times.
? A chart shows a sharp fall in the last month. What do you check first?
- The colour of the chart
* Whether the month is complete
- The number of products
= A part-finished month always looks like a fall.
+ Use `>=` the start and `<` the next start.
+ Group by year and month together.
+ Function names differ by database. The idea does not.
