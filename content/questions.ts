/* SQL practice questions.
   sql     = reference answer, run in the browser to check the learner's result
   ordered = row order matters
   traps   = common wrong queries; when a learner's result matches one, "why" is shown
   when    = optional pattern (a regular expression, any case) the learner's SQL must match for that trap (used when two traps give the same rows)
   so      = the business follow-up asked after the query is right */
import type { Question } from '@/lib/types';

export const QUESTIONS: Question[] = [
/* ---------- company: warm-up set ---------- */
{id:'payroll-list',title:'Who earns 150,000 or more?',level:1,topic:'select',db:'company',role:['da','ba'],
 ask:'HR wants everyone earning 150,000 or more. Return `name` and `salary`, highest salary first.',
 hint:'Filter rows with `WHERE`, then sort with `ORDER BY ... DESC`.',
 sql:`SELECT name, salary
FROM employees
WHERE salary >= 150000
ORDER BY salary DESC;`,ordered:true,
 traps:[{sql:'SELECT name, salary FROM employees WHERE salary > 150000 ORDER BY salary DESC',why:'"150,000 or more" includes 150,000 itself. `>` drops Farah Khan, who earns exactly that. Use `>=`.'},
 {sql:'SELECT name, salary FROM employees WHERE salary >= 150000 ORDER BY salary',why:'The rows are right but the order is lowest first. Add `DESC`.'}],
 why:'Boundary words matter. "Or more", "at least" and "from" include the edge value; "more than" and "above" do not. Say which one you picked out loud in an interview.',
 so:{q:'HR now asks for "senior staff". What do you do first?',options:['Reuse the 150,000 cut-off','Ask how HR defines senior staff','Sort by hire date instead'],a:1,why:'"Senior" could mean pay, title, tenure or level. Agree the definition before writing the query.'}},
{id:'dept-headcount',title:'Headcount in every department',level:1,topic:'joins',db:'company',role:['da','ba'],
 ask:'Return `department_name` and the number of employees, for **every** department, including any with nobody in it.',
 hint:'Start from `departments` and keep all of its rows. Think about what `COUNT` should count.',
 sql:`SELECT d.department_name, COUNT(e.employee_id) AS headcount
FROM departments d
LEFT JOIN employees e ON e.department_id = d.department_id
GROUP BY d.department_id, d.department_name;`,
 traps:[{sql:'SELECT d.department_name, COUNT(*) FROM departments d JOIN employees e ON e.department_id=d.department_id GROUP BY 1',why:'An inner `JOIN` only keeps departments that have an employee, so Legal vanished. Use `LEFT JOIN` from `departments`.'},
 {sql:'SELECT d.department_name, COUNT(*) FROM departments d LEFT JOIN employees e ON e.department_id=d.department_id GROUP BY 1',why:'Legal shows 1 but it has nobody. `COUNT(*)` counts the empty row that `LEFT JOIN` made. Count a column from the right table, such as `COUNT(e.employee_id)`.'}],
 why:'`LEFT JOIN` keeps every department. `COUNT(column)` skips NULLs, so an unmatched department counts as 0.',
 so:{q:'Your total across departments is 16, but the company has 18 employees. Why?',options:['The join duplicated rows','Two employees have no department','COUNT ignores high salaries'],a:1,why:'Asha Rao and Nikhil Bose have a NULL department. A total that does not reconcile is worth a sentence in your answer.'}},
{id:'second-salary',title:'Second highest salary',level:2,topic:'subqueries',db:'company',role:['da'],
 ask:'Return the second highest **distinct** salary in the company as one value.',
 hint:'What is the highest salary among those below the maximum?',
 sql:`SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
 traps:[{sql:'SELECT MAX(salary) FROM employees',why:'That is the highest salary. You need the highest one below it.'}],
 why:'This version returns NULL when there is no second salary, which many interviewers ask about next. `DENSE_RANK()` also works and extends to the Nth salary. `LIMIT 1 OFFSET 1` is only safe with `SELECT DISTINCT`: if two people shared the top salary, it would return the top salary again.',
 so:{q:'Which approach is easiest to change to the 5th highest salary?',options:['Nested MAX subqueries','DENSE_RANK in a CTE, then filter','Sorting in a spreadsheet'],a:1,why:'With `DENSE_RANK` you only change the number in the filter.'}},
{id:'beats-manager',title:'Employees paid more than their manager',level:2,topic:'selfjoin',db:'company',role:['da'],
 ask:'Return the `name` of each employee who earns more than their own manager, with the manager\'s name.',
 hint:'Join `employees` to itself: one copy is the employee, the other is the manager.',
 sql:`SELECT e.name, m.name AS manager
FROM employees e
JOIN employees m ON m.employee_id = e.manager_id
WHERE e.salary > m.salary;`,
 traps:[{sql:'SELECT e.name, m.name FROM employees e JOIN employees m ON e.employee_id=m.manager_id WHERE e.salary>m.salary',why:'The join is the wrong way round, so you found managers who earn more than their reports. Match `m.employee_id` to `e.manager_id`.'}],
 why:'Give the two copies names that say their role, such as `e` and `m`. The inner join drops Asha Rao, who has no manager.',
 so:{q:'What is the most careful way to report this?',options:['These people are overpaid','These managers are underpaid','These pairs need a look at role and level first'],a:2,why:'Specialists often out-earn their managers. The query finds cases to review, not mistakes.'}},
{id:'top-paid-dept',title:'Top three salaries in each department',level:3,topic:'ranking',db:'company',role:['da'],
 ask:'For each `department_id`, return everyone whose salary is among the top **three distinct** salaries. Return `department_id`, `name`, `salary`. Skip employees with no department.',
 hint:'People can tie. Which ranking function gives ties the same number and leaves no gap?',
 sql:`WITH ranked AS (
  SELECT department_id, name, salary,
         DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk
  FROM employees
  WHERE department_id IS NOT NULL
)
SELECT department_id, name, salary
FROM ranked
WHERE rnk <= 3;`,
 traps:[{when:'row_number',sql:'SELECT department_id,name,salary FROM (SELECT *,ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC, employee_id) r FROM employees WHERE department_id IS NOT NULL) WHERE r<=3',why:'`ROW_NUMBER` forces ties apart. In Sales, Rohan and Sneha both earn 95,000 but got numbers 2 and 3, so Imran, who has the third salary, was dropped. Use `DENSE_RANK`.'},
 {when:'(^|[^_])rank\\s*\\(',sql:'SELECT department_id,name,salary FROM (SELECT *,RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) r FROM employees WHERE department_id IS NOT NULL) WHERE r<=3',why:'`RANK` leaves a gap after a tie. In Sales, Rohan and Sneha share place 2, so Imran gets 4 and was dropped, though his is the third distinct salary. Use `DENSE_RANK`.'},
 {sql:'SELECT department_id,name,salary FROM (SELECT *,DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) r FROM employees) WHERE r<=3',why:'You kept the employees whose department is NULL. The question asked to skip them.'}],
 why:'`ROW_NUMBER` gives 1, 2, 3. `RANK` gives 1, 2, 2, 4. `DENSE_RANK` gives 1, 2, 2, 3. "Top N distinct values" means `DENSE_RANK`.',
 so:{q:'The bonus budget covers exactly three people per department. What now?',options:['Use DENSE_RANK and pay everyone returned','Agree a tie-break rule, then use ROW_NUMBER','Use RANK'],a:1,why:'A fixed number of slots needs a tie-break the business agrees to, such as tenure. Then `ROW_NUMBER` is right.'}},
{id:'not-managers',title:'Employees who manage nobody',level:2,topic:'nulls',db:'company',role:['da'],
 ask:'Return the `name` of every employee who is not anyone\'s manager.',
 hint:'If you try `NOT IN`, check whether `manager_id` contains a NULL.',
 sql:`SELECT e.name
FROM employees e
WHERE NOT EXISTS (
  SELECT 1 FROM employees r WHERE r.manager_id = e.employee_id
);`,
 traps:[{sql:'SELECT name FROM employees WHERE employee_id NOT IN (SELECT manager_id FROM employees)',why:'You got no rows because `manager_id` holds a NULL. `x NOT IN (1, NULL)` is never true, since SQL cannot rule the NULL out. Use `NOT EXISTS`, or add `WHERE manager_id IS NOT NULL` inside.'},
 {sql:'SELECT name FROM employees WHERE manager_id IS NULL',why:'That finds people who **have** no manager. The question asks who **is** not a manager.'}],
 why:'`NOT EXISTS` is safe with NULLs, so it is the better habit for "has no match" questions.',
 so:{q:'Why is the empty `NOT IN` result dangerous at work?',options:['It is slow','It fails with an error','It looks like a valid "nobody" answer'],a:2,why:'No error appears. Someone could report that no such people exist.'}},
{id:'dept-share',title:'Share of the salary bill',level:2,topic:'windows',db:'company',role:['da','ba'],
 ask:'Return `department_id`, its total salary, and its percentage of the salary of all employees **who have a department**, rounded to 1 decimal.',
 hint:'`SUM(SUM(salary)) OVER ()` gives the grand total beside each group.',
 sql:`SELECT department_id,
       SUM(salary) AS dept_salary,
       ROUND(100.0 * SUM(salary) / SUM(SUM(salary)) OVER (), 1) AS pct
FROM employees
WHERE department_id IS NOT NULL
GROUP BY department_id;`,
 traps:[{sql:'SELECT department_id,SUM(salary),ROUND(100.0*SUM(salary)/(SELECT SUM(salary) FROM employees),1) FROM employees WHERE department_id IS NOT NULL GROUP BY 1',why:'Your total includes the two people with no department, so the shares do not add up to 100. Filter the total the same way as the parts.'},
 {sql:'SELECT department_id,SUM(salary),ROUND(100*SUM(salary)/SUM(SUM(salary)) OVER (),1) FROM employees WHERE department_id IS NOT NULL GROUP BY 1',why:'Whole number divided by whole number drops the decimals here. Multiply by `100.0`, not `100`.'}],
 why:'Window functions run after `GROUP BY`, so you can total the groups without a second query.',
 so:{q:'Engineering has the largest share. Is it the best paid department?',options:['Yes','Not necessarily, it also has the most people','No, it must be the worst paid'],a:1,why:'A share mixes headcount and pay. Compare the average or median salary for "best paid". Here Engineering does have the highest average, about 161,000, but the share alone cannot tell you that.'}},

/* ---------- retail ---------- */
{id:'recent-cancels',title:'Latest cancelled orders',level:1,topic:'select',db:'retail',role:['da','ba'],
 ask:'Customer support wants the 10 most recent cancelled orders. Return `invoice`, `customer_id` and `order_date`, newest first.',
 hint:'`is_cancelled` is 1 for cancelled orders.',
 sql:`SELECT invoice, customer_id, order_date
FROM orders
WHERE is_cancelled = 1
ORDER BY order_date DESC
LIMIT 10;`,ordered:true,
 traps:[{sql:'SELECT invoice, customer_id, order_date FROM orders ORDER BY order_date DESC LIMIT 10',why:'These are the latest orders of any kind. Add `WHERE is_cancelled = 1`.'},
 {sql:'SELECT invoice, customer_id, order_date FROM orders WHERE is_cancelled=1 ORDER BY order_date LIMIT 10',why:'These are the oldest cancellations. Add `DESC`.'}],
 why:'`LIMIT` runs last, after sorting. In SQL Server you would write `SELECT TOP 10`.',
 so:{q:'Support asks "why were these cancelled?" What can this data tell you?',options:['The reason for each one','What was cancelled and when, but not why','Nothing useful'],a:1,why:'There is no reason column. Naming what the data cannot answer is part of the job.'}},
{id:'cancel-rate',title:'Cancellation rate',level:1,topic:'case',db:'retail',role:['da','ba'],
 ask:'What percentage of all invoices are cancellations? Return one number rounded to 1 decimal.',
 hint:'The average of a 0/1 column is the share of 1s.',
 sql:`SELECT ROUND(100.0 * AVG(is_cancelled), 1) AS cancel_pct
FROM orders;`,
 traps:[{sql:'SELECT ROUND(100.0*SUM(is_cancelled)/SUM(1-is_cancelled),1) FROM orders',why:'You divided cancelled by completed. A rate needs **all** invoices underneath.'},
 {sql:'SELECT ROUND(100*SUM(is_cancelled)/COUNT(*),1) FROM orders',why:'Whole number division dropped the decimals. Multiply by `100.0`.'}],
 why:'`AVG` of a 0/1 flag is the quickest way to write any rate.',
 so:{q:'In this store a return creates its own "C" invoice. What does that do to your rate?',options:['Nothing','It is cancellation invoices per invoice, not the share of orders that were cancelled','It makes the rate always 50%'],a:1,why:'One order can lead to several cancellation invoices, and the original stays as completed. Name the metric for what it measures.'}},
{id:'monthly-revenue',title:'Monthly revenue in 2011',level:1,topic:'dates',db:'retail',role:['da','ba'],
 ask:'Return each month of 2011 as `YYYY-MM` with revenue (`quantity * unit_price`) from orders that are **not cancelled**, rounded to a whole number, in month order.',
 hint:'`strftime(\'%Y-%m\', order_date)` turns a date into a month.',
 sql:`SELECT strftime('%Y-%m', o.order_date) AS month,
       ROUND(SUM(i.quantity * i.unit_price)) AS revenue
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 0
  AND o.order_date >= '2011-01-01'
  AND o.order_date <  '2012-01-01'
GROUP BY month
ORDER BY month;`,ordered:true,
 traps:[{sql:"SELECT strftime('%Y-%m',order_date) m,ROUND(SUM(quantity*unit_price)) FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE order_date>='2011-01-01' GROUP BY 1 ORDER BY 1",why:'You included cancelled invoices, whose quantities are negative, so this is net of cancellations. The question asked for orders that are not cancelled.'},
 {sql:"SELECT strftime('%m',order_date) m,ROUND(SUM(quantity*unit_price)) FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 GROUP BY 1 ORDER BY 1",why:'You grouped by month number only, which mixes 2009, 2010 and 2011 together.'}],
 why:'Filter dates with `>=` the start and `<` the day after the end. It is safe with times and lets the database use an index.',
 so:{q:'December 2011 looks like a crash. What is the likely reason?',options:['Demand collapsed','The data stops on 9 December','Prices fell'],a:1,why:'The last order is on 9 December 2011. Always check for a partial period before raising an alarm.'}},
{id:'countries-big',title:'Countries with at least 4 customers',level:1,topic:'having',db:'retail',role:['da','ba'],
 ask:'Return each `country` that has at least 4 customers, with the customer count, largest first. If two countries have the same count, put them in alphabetical order.',
 hint:'The filter is on a count, so it cannot go in `WHERE`.',
 sql:`SELECT country, COUNT(*) AS customers
FROM customers
GROUP BY country
HAVING COUNT(*) >= 4
ORDER BY customers DESC, country;`,ordered:true,
 traps:[{sql:'SELECT country, COUNT(*) FROM customers GROUP BY country HAVING COUNT(*)>4 ORDER BY 2 DESC, 1',why:'"At least 4" includes 4. Use `>=`.'}],
 why:'`WHERE` filters rows before grouping. `HAVING` filters groups after. A second column in `ORDER BY` settles ties, so the list comes out the same every time.',
 so:{q:'Can you use this count to say where the retailer\'s customers live?',options:['Yes, it is the customers table','No, this practice sample took extra customers from outside the UK','Only for Europe'],a:1,why:'See the dataset notes: 240 UK and 60 other customers were sampled on purpose. How data was sampled limits what it can say.'}},
{id:'top-products',title:'Top 5 products by revenue',level:2,topic:'joins',db:'retail',role:['da','ba'],
 ask:'Return `description` and revenue (2 decimals) for the 5 best products in completed orders. Leave out charges that are not products: stock codes `POST`, `DOT` and `M`. Highest first.',
 hint:'You need three tables: `orders` for the cancelled flag, `order_items` for money, `products` for names.',
 sql:`SELECT p.description,
       ROUND(SUM(i.quantity * i.unit_price), 2) AS revenue
FROM order_items i
JOIN orders o   ON o.invoice = i.invoice
JOIN products p ON p.stock_code = i.stock_code
WHERE o.is_cancelled = 0
  AND i.stock_code NOT IN ('POST', 'DOT', 'M')
GROUP BY p.stock_code, p.description
ORDER BY revenue DESC
LIMIT 5;`,ordered:true,
 traps:[{sql:"SELECT p.description,ROUND(SUM(i.quantity*i.unit_price),2) r FROM order_items i JOIN orders o ON o.invoice=i.invoice JOIN products p ON p.stock_code=i.stock_code WHERE o.is_cancelled=0 GROUP BY p.stock_code ORDER BY r DESC LIMIT 5",why:'"Manual" and postage are in your list. They are charges typed in by staff, not products. Filter out `POST`, `DOT` and `M`.'},
 {sql:"SELECT p.description,SUM(i.quantity) r FROM order_items i JOIN orders o ON o.invoice=i.invoice JOIN products p ON p.stock_code=i.stock_code WHERE o.is_cancelled=0 AND i.stock_code NOT IN ('POST','DOT','M') GROUP BY p.stock_code ORDER BY r DESC LIMIT 5",why:'You ranked by units sold. Revenue is `quantity * unit_price`.'},
 {sql:"SELECT p.description,ROUND(SUM(i.quantity*i.unit_price),2) r FROM order_items i JOIN products p ON p.stock_code=i.stock_code WHERE i.stock_code NOT IN ('POST','DOT','M') GROUP BY p.stock_code ORDER BY r DESC LIMIT 5",why:'Cancelled lines are still in there with negative quantities. Join `orders` and keep `is_cancelled = 0`.'}],
 why:'Real product tables contain fees, samples and test codes. Scan the top of any ranking for rows that do not belong.',
 so:{q:'Which extra number would most help a buyer decide what to stock more of?',options:['Profit margin per product','Length of the description','Number of countries in the table'],a:0,why:'Revenue ignores cost. A high revenue item can earn very little.'}},
{id:'never-bought',title:'Customers with no completed order',level:2,topic:'nulls',db:'retail',role:['da'],
 ask:'Find every customer who has **no completed order** (they may have only cancellations). Return `customer_id` and `country`.',
 hint:'With a `LEFT JOIN`, the condition on `is_cancelled` must go in the `ON` clause.',
 sql:`SELECT c.customer_id, c.country
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id
 AND o.is_cancelled = 0
WHERE o.invoice IS NULL;`,
 traps:[{when:'left\\s+join',sql:'SELECT c.customer_id,c.country FROM customers c LEFT JOIN orders o ON o.customer_id=c.customer_id WHERE o.is_cancelled=0 AND o.invoice IS NULL',why:'You got no rows. `WHERE o.is_cancelled = 0` removes the unmatched rows that `LEFT JOIN` kept, because their value is NULL. Move that condition into `ON`.'},
 {when:'not\\s+in',sql:'SELECT customer_id,country FROM customers WHERE customer_id NOT IN (SELECT customer_id FROM orders WHERE is_cancelled=0)',why:'You got no rows because guest orders have a NULL `customer_id`, and `NOT IN` with a NULL is never true. Use `NOT EXISTS` or `LEFT JOIN ... IS NULL`.'}],
 why:'A filter on the right table in `WHERE` quietly turns a `LEFT JOIN` into an inner join. This is one of the most common interview traps.',
 so:{q:'How can someone have a cancellation but no completed order?',options:['It is impossible, so the data is wrong','The original order was probably before the data starts','They were given free goods'],a:1,why:'The data begins in December 2009. Items ordered earlier can still be returned later. Check the window before calling it an error.'}},
{id:'aov',title:'Average order value',level:2,topic:'fanout',db:'retail',role:['da','ba'],
 ask:'Return the average value of a completed order, rounded to 2 decimals. One order has many item lines.',
 hint:'Total each order first, then average the totals. Or divide total revenue by the number of distinct orders.',
 sql:`WITH order_totals AS (
  SELECT o.invoice, SUM(i.quantity * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.invoice = o.invoice
  WHERE o.is_cancelled = 0
  GROUP BY o.invoice
)
SELECT ROUND(AVG(total), 2) AS avg_order_value
FROM order_totals;`,
 traps:[{sql:'SELECT ROUND(AVG(i.quantity*i.unit_price),2) FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE o.is_cancelled=0',why:'That is the average value of an item **line**. After the join there is one row per item, not per order. Add up each order first.'},
 {sql:'SELECT ROUND(AVG(t),2) FROM (SELECT SUM(quantity*unit_price) t FROM order_items GROUP BY invoice)',why:'Cancelled invoices are included and pull the average down. Keep `is_cancelled = 0`.'}],
 why:'Ask "what does one row mean now?" after every join. If the answer changed from order to item, averages change too.',
 so:{q:'The average order is about 447 but the median is about 304. Which should a target be based on?',options:['Always the average','The median or a segment, because a few large trade orders lift the average','Neither, use the maximum'],a:1,why:'This wholesaler has a few very large orders. The average describes almost no real customer.'}},
{id:'guest-revenue',title:'Orders without a customer ID',level:2,topic:'nulls',db:'retail',role:['da','ba'],
 ask:'Compare completed orders with and without a customer ID. Return a label (`known` or `guest`), the number of orders, and revenue rounded to a whole number.',
 hint:'Test for a missing value with `IS NULL`, never `= NULL`. Use `COUNT(DISTINCT ...)` for orders.',
 sql:`SELECT CASE WHEN o.customer_id IS NULL THEN 'guest' ELSE 'known' END AS buyer,
       COUNT(DISTINCT o.invoice) AS orders,
       ROUND(SUM(i.quantity * i.unit_price)) AS revenue
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 0
GROUP BY buyer;`,
 traps:[{sql:"SELECT CASE WHEN o.customer_id IS NULL THEN 'guest' ELSE 'known' END b,COUNT(*),ROUND(SUM(i.quantity*i.unit_price)) FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 GROUP BY 1",why:'`COUNT(*)` counted item lines after the join. Count orders with `COUNT(DISTINCT o.invoice)`.'},
 {sql:"SELECT CASE WHEN o.customer_id = NULL THEN 'guest' ELSE 'known' END b,COUNT(DISTINCT o.invoice),ROUND(SUM(i.quantity*i.unit_price)) FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 GROUP BY 1",why:'Everything is "known" because `= NULL` is never true. Use `IS NULL`.'}],
 why:'NULL means "unknown", so SQL refuses to say whether it equals anything. `IS NULL` is the test.',
 so:{q:'What happens to a "repeat customer rate" if guests are ignored?',options:['Nothing changes','It covers known customers only, and the report must say so','It becomes exact'],a:1,why:'You cannot tell if two guest orders are the same person. State who is in the calculation.'}},
{id:'spend-bands',title:'Customers by spend band',level:2,topic:'case',db:'retail',role:['da','ba'],
 ask:'Group customers by total completed spend: `under 500`, `500 to 1999`, `2000 and over`. Return the band and how many customers are in it. Ignore guest orders.',
 hint:'First get one row per customer with their total. Then band them with `CASE`.',
 sql:`WITH spend AS (
  SELECT o.customer_id, SUM(i.quantity * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.invoice = o.invoice
  WHERE o.is_cancelled = 0 AND o.customer_id IS NOT NULL
  GROUP BY o.customer_id
)
SELECT CASE WHEN total < 500  THEN 'under 500'
            WHEN total < 2000 THEN '500 to 1999'
            ELSE '2000 and over' END AS band,
       COUNT(*) AS customers
FROM spend
GROUP BY band;`,
 traps:[{sql:"WITH s AS (SELECT o.customer_id,SUM(i.quantity*i.unit_price) t FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 GROUP BY 1) SELECT CASE WHEN t<500 THEN 'under 500' WHEN t<2000 THEN '500 to 1999' ELSE '2000 and over' END b,COUNT(*) FROM s GROUP BY 1",why:'One band has an extra "customer". All guest orders share a NULL ID, so they were grouped as one very big customer. Add `customer_id IS NOT NULL`.'}],
 why:'`CASE` checks conditions from the top and stops at the first match, so each band only needs its upper limit.',
 so:{q:'Marketing wants to reward the top band. What should you check first?',options:['How much of total revenue that band brings in','The alphabetical order of names','Whether CASE is faster than IF'],a:0,why:'If a small band brings most of the revenue, keeping it is worth more than a broad discount.'}},
{id:'repeat-rate',title:'Repeat purchase rate',level:2,topic:'subqueries',db:'retail',role:['da','ba'],
 ask:'Of known customers with at least one completed order, what percentage placed **two or more**? One number, 1 decimal.',
 hint:'Count orders per customer in a CTE, then average a 0/1 test.',
 sql:`WITH per_customer AS (
  SELECT customer_id, COUNT(*) AS orders
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
  GROUP BY customer_id
)
SELECT ROUND(100.0 * AVG(CASE WHEN orders >= 2 THEN 1 ELSE 0 END), 1) AS repeat_pct
FROM per_customer;`,
 traps:[{sql:'WITH p AS (SELECT customer_id,COUNT(*) n FROM orders WHERE customer_id IS NOT NULL GROUP BY 1) SELECT ROUND(100.0*AVG(CASE WHEN n>=2 THEN 1 ELSE 0 END),1) FROM p',why:'Cancellations were counted as orders, which makes one-time buyers look like repeat buyers. Filter `is_cancelled = 0`.'},
 {sql:'WITH p AS (SELECT customer_id,COUNT(*) n FROM orders WHERE is_cancelled=0 AND customer_id IS NOT NULL GROUP BY 1) SELECT ROUND(100.0*AVG(CASE WHEN n>2 THEN 1 ELSE 0 END),1) FROM p',why:'"Two or more" includes 2. Use `>= 2`.'}],
 why:'Any "percentage of customers who..." question has two steps: one row per customer, then the average of a yes/no.',
 so:{q:'A customer who first bought last week counts as "not repeat". What is a fairer measure?',options:['Repeat within 90 days, for customers with at least 90 days of history','Drop all new customers from the company','Use total orders instead'],a:0,why:'Everyone gets the same time to come back, so recent joiners do not drag the rate down.'}},
{id:'first-order',title:'New customers each month of 2011',level:2,topic:'dates',db:'retail',role:['da'],
 ask:'A customer is new in the month of their **first ever** completed order. Return `YYYY-MM` and the number of new customers for 2011, in month order.',
 hint:'Find each customer\'s first date with `MIN`, using all years. Filter to 2011 after that.',
 sql:`WITH first_orders AS (
  SELECT customer_id, MIN(order_date) AS first_date
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
  GROUP BY customer_id
)
SELECT strftime('%Y-%m', first_date) AS month, COUNT(*) AS new_customers
FROM first_orders
WHERE first_date >= '2011-01-01' AND first_date < '2012-01-01'
GROUP BY month
ORDER BY month;`,ordered:true,
 traps:[{sql:"WITH f AS (SELECT customer_id,MIN(order_date) d FROM orders WHERE is_cancelled=0 AND customer_id IS NOT NULL AND order_date>='2011-01-01' GROUP BY 1) SELECT strftime('%Y-%m',d) m,COUNT(*) FROM f GROUP BY 1 ORDER BY 1",why:'You filtered to 2011 before finding the first order, so customers from 2009 and 2010 look new. Find the first order over all time, then filter.'}],
 why:'The order of steps changes the meaning. "First ever" must see all history.',
 so:{q:'Why might December 2009 show many "new" customers in this data?',options:['A great campaign','It is the first month of data, so everyone looks new','Christmas'],a:1,why:'Customers from before the data starts appear new. Leave out the first months, or say so.'}},
{id:'last-order',title:'Each customer\'s latest order',level:2,topic:'ranking',db:'retail',role:['da'],
 ask:'Return one row per known customer: `customer_id`, `invoice` and `order_date` of their most recent completed order. If two share the same time, take the higher invoice.',
 hint:'Number each customer\'s orders from newest to oldest and keep number 1.',
 sql:`WITH numbered AS (
  SELECT customer_id, invoice, order_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id
                            ORDER BY order_date DESC, invoice DESC) AS rn
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
)
SELECT customer_id, invoice, order_date
FROM numbered
WHERE rn = 1;`,
 traps:[{sql:'SELECT customer_id,invoice,order_date FROM (SELECT *,ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC,invoice DESC) r FROM orders WHERE customer_id IS NOT NULL) WHERE r=1',why:'Some of these are cancellations. Filter `is_cancelled = 0` before numbering.'},
 {sql:'SELECT customer_id,invoice,order_date FROM (SELECT *,ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date,invoice) r FROM orders WHERE is_cancelled=0 AND customer_id IS NOT NULL) WHERE r=1',why:'These are the first orders. Sort `DESC` to get the latest.'}],
 why:'"The whole row for the latest X" is the classic use of `ROW_NUMBER`. `MAX(order_date)` alone cannot safely give you the invoice. `MAX(invoice)` beside it matches in this data, but only because invoice numbers go up with time: two `MAX` values can come from different rows.',
 so:{q:'You want to flag lapsed customers from this list. Which date do you compare against?',options:['Today\'s date','The last date in the data, 9 December 2011','1 January 2009'],a:1,why:'Against today, everyone lapsed long ago. Measure from the end of the data.'}},
{id:'mom-growth',title:'Month-over-month revenue change',level:3,topic:'windows',db:'retail',role:['da'],
 ask:'For each month of 2010, return `YYYY-MM`, completed revenue (whole number), and the percentage change from the previous month (1 decimal). January\'s change should be NULL.',
 hint:'Get monthly revenue in a CTE, then use `LAG`.',
 sql:`WITH monthly AS (
  SELECT strftime('%Y-%m', o.order_date) AS month,
         SUM(i.quantity * i.unit_price) AS revenue
  FROM orders o
  JOIN order_items i ON i.invoice = o.invoice
  WHERE o.is_cancelled = 0
    AND o.order_date >= '2010-01-01' AND o.order_date < '2011-01-01'
  GROUP BY month
)
SELECT month,
       ROUND(revenue) AS revenue,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
             / LAG(revenue) OVER (ORDER BY month), 1) AS change_pct
FROM monthly
ORDER BY month;`,ordered:true,
 traps:[{sql:"WITH m AS (SELECT strftime('%Y-%m',o.order_date) m,SUM(i.quantity*i.unit_price) r FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 AND order_date>='2010-01-01' AND order_date<'2011-01-01' GROUP BY 1) SELECT m,ROUND(r),ROUND(100.0*(r-LAG(r) OVER (ORDER BY m))/r,1) FROM m ORDER BY m",why:'You divided by the current month. Growth is measured against the **previous** month.'}],
 why:'Change = (now − before) ÷ before. `LAG` reads the row before in the order you give it.',
 so:{q:'October 2010 is up strongly on September. What is the best next comparison for a seasonal shop?',options:['October of the previous year','The best day of the month','The average of all years'],a:0,why:'Gift sellers climb every autumn. Year-over-year removes the season. This data has no October 2009, so say you cannot confirm it for 2010.'}},
{id:'running-total',title:'Running revenue total for 2011',level:2,topic:'windows',db:'retail',role:['da'],
 ask:'Return each 2011 month (`YYYY-MM`), its completed revenue, and the running total since January. Round both to whole numbers, but only at the end: add up the unrounded revenue. In month order.',
 hint:'`SUM(...) OVER (ORDER BY month)` adds up as it goes.',
 sql:`WITH monthly AS (
  SELECT strftime('%Y-%m', o.order_date) AS month,
         SUM(i.quantity * i.unit_price) AS revenue
  FROM orders o
  JOIN order_items i ON i.invoice = o.invoice
  WHERE o.is_cancelled = 0
    AND o.order_date >= '2011-01-01' AND o.order_date < '2012-01-01'
  GROUP BY month
)
SELECT month, ROUND(revenue) AS revenue,
       ROUND(SUM(revenue) OVER (ORDER BY month)) AS running_total
FROM monthly
ORDER BY month;`,ordered:true,
 traps:[{sql:"WITH m AS (SELECT strftime('%Y-%m',o.order_date) m,SUM(i.quantity*i.unit_price) r FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 AND order_date>='2011-01-01' GROUP BY 1) SELECT m,ROUND(r),ROUND(SUM(r) OVER ()) FROM m ORDER BY m",why:'Every row shows the same grand total. Add `ORDER BY month` inside `OVER ( )` to make it run.'},
 {sql:"WITH m AS (SELECT strftime('%Y-%m',o.order_date) m,ROUND(SUM(i.quantity*i.unit_price)) r FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 AND order_date>='2011-01-01' GROUP BY 1) SELECT m,r,SUM(r) OVER (ORDER BY m) FROM m ORDER BY m",why:'You rounded each month and then added the rounded numbers, so the total drifts by a pound or so. Keep the full numbers in the CTE and round in the last step.'}],
 why:'With `ORDER BY` inside `OVER`, the default frame is "from the start up to this row".',
 so:{q:'When is a running total more useful than monthly bars?',options:['To track progress to a yearly target','To spot one bad week','To compare products'],a:0,why:'It answers "are we on pace?". It hides month to month changes, so pair it with the bars.'}},
{id:'pareto',title:'How much do the top 10% bring in?',level:3,topic:'ranking',db:'retail',role:['da','ba'],
 ask:'Split known customers into 10 equal groups by completed spend using `NTILE(10)`, highest spenders in group 1. What percentage of all their revenue comes from group 1? One number, 1 decimal.',
 hint:'One row per customer, then `NTILE(10) OVER (ORDER BY total DESC)`, then conditional sum.',
 sql:`WITH spend AS (
  SELECT o.customer_id, SUM(i.quantity * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.invoice = o.invoice
  WHERE o.is_cancelled = 0 AND o.customer_id IS NOT NULL
  GROUP BY o.customer_id
),
grouped AS (
  SELECT total, NTILE(10) OVER (ORDER BY total DESC) AS decile FROM spend
)
SELECT ROUND(100.0 * SUM(CASE WHEN decile = 1 THEN total END) / SUM(total), 1) AS top10_pct
FROM grouped;`,
 traps:[{sql:'WITH s AS (SELECT o.customer_id,SUM(i.quantity*i.unit_price) t FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 AND customer_id IS NOT NULL GROUP BY 1),g AS (SELECT t,NTILE(10) OVER (ORDER BY t) d FROM s) SELECT ROUND(100.0*SUM(CASE WHEN d=1 THEN t END)/SUM(t),1) FROM g',why:'Group 1 is your lowest spenders. Sort `DESC` inside `NTILE`.'}],
 why:'`NTILE(n)` deals rows into n groups of near equal size. It is the quick way to do deciles and quartiles.',
 so:{q:'What is the main business risk in this result?',options:['Too many customers','Losing a handful of accounts would hurt revenue badly','Prices are too low'],a:1,why:'This is concentration risk. The next step is a named list and an account plan for them.'}},
{id:'basket-pairs',title:'Products bought together',level:3,topic:'selfjoin',db:'retail',role:['da'],
 ask:'Using completed orders from 1 July 2011 onwards, find pairs of stock codes that appear in the same order. Return both codes (the alphabetically first one first) and the number of orders, for pairs in **at least 20** orders.',
 hint:'Join `order_items` to itself on `invoice`, with `a.stock_code < b.stock_code`.',
 sql:`SELECT a.stock_code AS a, b.stock_code AS b,
       COUNT(DISTINCT a.invoice) AS orders
FROM order_items a
JOIN order_items b ON b.invoice = a.invoice
                  AND a.stock_code < b.stock_code
JOIN orders o ON o.invoice = a.invoice
WHERE o.is_cancelled = 0
  AND o.order_date >= '2011-07-01'
GROUP BY a.stock_code, b.stock_code
HAVING COUNT(DISTINCT a.invoice) >= 20;`,
 traps:[{sql:'SELECT a.stock_code,b.stock_code,COUNT(DISTINCT a.invoice) FROM order_items a JOIN order_items b ON b.invoice=a.invoice AND a.stock_code<>b.stock_code JOIN orders o ON o.invoice=a.invoice WHERE is_cancelled=0 AND order_date>=\'2011-07-01\' GROUP BY 1,2 HAVING COUNT(DISTINCT a.invoice)>=20',why:'Every pair appears twice, as A-B and B-A. Use `<` in place of `<>`.'}],
 why:'The `<` keeps each pair once and stops a product pairing with itself.',
 so:{q:'Every pair here is two colours of the same alarm clock. What does that suggest about these buyers?',options:['They are shops stocking a range, so a mixed-colour pack may sell','They buy clocks as gifts for one person','They ordered by mistake'],a:0,why:'Nobody needs four alarm clocks. It fits trade buyers, and a ready-made assortment is a cheap idea to test.'}},
{id:'month2-retention',title:'Did new customers come back next month?',level:3,topic:'cohorts',db:'retail',role:['da'],
 ask:'For customers whose first completed order was in **2010**, group by first month. Return `YYYY-MM`, the number of customers, and how many ordered again in the **next calendar month**. Month order.',
 hint:'Turn each date into a month number: year × 12 + month. The next month is +1, even across December.',
 sql:`WITH o AS (
  SELECT customer_id, strftime('%Y-%m', order_date) AS ym,
         strftime('%Y', order_date) * 12 + strftime('%m', order_date) AS mno
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
),
f AS (
  SELECT customer_id, MIN(ym) AS cohort, MIN(mno) AS m0
  FROM o GROUP BY customer_id
)
SELECT f.cohort,
       COUNT(DISTINCT f.customer_id) AS customers,
       COUNT(DISTINCT o.customer_id) AS returned
FROM f
LEFT JOIN o ON o.customer_id = f.customer_id AND o.mno = f.m0 + 1
WHERE f.cohort BETWEEN '2010-01' AND '2010-12'
GROUP BY f.cohort
ORDER BY f.cohort;`,ordered:true,
 traps:[{sql:"WITH o AS (SELECT customer_id,strftime('%Y-%m',order_date) ym,strftime('%Y',order_date)*12+strftime('%m',order_date) m FROM orders WHERE is_cancelled=0 AND customer_id IS NOT NULL),f AS (SELECT customer_id,MIN(ym) c,MIN(m) m0 FROM o GROUP BY 1) SELECT c,COUNT(DISTINCT f.customer_id),COUNT(DISTINCT o.customer_id) FROM f LEFT JOIN o ON o.customer_id=f.customer_id AND o.m>f.m0 WHERE c BETWEEN '2010-01' AND '2010-12' GROUP BY 1 ORDER BY 1",why:'You counted a return in **any** later month. The question asks for the next calendar month only, so match `+ 1`.'}],
 why:'A cohort is the group that started together. The steps are always: first month, distance from it, count distinct people.',
 so:{q:'Next-month retention is low here. Is that bad for a gift wholesaler?',options:['Yes, always','Not clearly, trade buyers may restock every few months','No, retention never matters'],a:1,why:'Match the window to how often people naturally buy. Look at 3 and 6 months before judging.'}},
{id:'yoy-drop',title:'Which countries caused the drop?',level:3,topic:'metricdrop',db:'retail',role:['da','ba'],
 ask:'Revenue from known customers fell from Jan–Jun 2010 to Jan–Jun 2011. Return `country`, completed revenue in each half year, and the change, for the **3 biggest falls**, worst first. Whole numbers, rounded at the end: work out the change before you round.',
 hint:'Two conditional sums side by side: `SUM(CASE WHEN date in period THEN value ELSE 0 END)`.',
 sql:`WITH r AS (
  SELECT c.country,
         SUM(CASE WHEN o.order_date >= '2010-01-01' AND o.order_date < '2010-07-01'
                  THEN i.quantity * i.unit_price ELSE 0 END) AS h1_2010,
         SUM(CASE WHEN o.order_date >= '2011-01-01' AND o.order_date < '2011-07-01'
                  THEN i.quantity * i.unit_price ELSE 0 END) AS h1_2011
  FROM orders o
  JOIN order_items i ON i.invoice = o.invoice
  JOIN customers c   ON c.customer_id = o.customer_id
  WHERE o.is_cancelled = 0
  GROUP BY c.country
)
SELECT country, ROUND(h1_2010) AS h1_2010, ROUND(h1_2011) AS h1_2011,
       ROUND(h1_2011 - h1_2010) AS change
FROM r
ORDER BY h1_2011 - h1_2010
LIMIT 3;`,ordered:true,
 traps:[{sql:"WITH r AS (SELECT c.country k,SUM(CASE WHEN o.order_date>='2010-01-01' AND o.order_date<'2010-07-01' THEN i.quantity*i.unit_price ELSE 0 END) a,SUM(CASE WHEN o.order_date>='2011-01-01' AND o.order_date<'2011-07-01' THEN i.quantity*i.unit_price ELSE 0 END) b FROM orders o JOIN order_items i ON i.invoice=o.invoice JOIN customers c ON c.customer_id=o.customer_id WHERE o.is_cancelled=0 GROUP BY 1) SELECT k,ROUND(a),ROUND(b),ROUND(b-a) FROM r ORDER BY b-a DESC LIMIT 3",why:'These are the biggest **rises**. A fall is a negative change, so sort from low to high.'},
 {sql:"WITH r AS (SELECT c.country k,SUM(CASE WHEN o.order_date>='2010-01-01' AND o.order_date<'2010-07-01' THEN i.quantity*i.unit_price ELSE 0 END) a,SUM(CASE WHEN o.order_date>='2011-01-01' AND o.order_date<'2011-07-01' THEN i.quantity*i.unit_price ELSE 0 END) b FROM orders o JOIN order_items i ON i.invoice=o.invoice JOIN customers c ON c.customer_id=o.customer_id WHERE o.is_cancelled=0 GROUP BY 1) SELECT k,ROUND(a),ROUND(b),ROUND(b-a) FROM r WHERE a>0 ORDER BY (b-a)/a LIMIT 3",why:'You ranked by percentage, which pushes small countries to the top. Rank by the change in pounds.'}],
 why:'To explain a drop, split it by one dimension and rank by **absolute** change. Percentages push tiny segments to the top. Norway\'s change can look 1 off beside the two rounded columns, because it was rounded last.',
 so:{q:'Norway fell from about 13,900 to 4,000. What is the next step?',options:['Tell the country manager they failed','Split Norway by customer to see if one account stopped buying','Stop selling in Norway'],a:1,why:'Try it: all 13,916 of the 2010 figure is one customer, 15760, with two identical "Manual" charges of 6,958.17. Both were cancelled the same morning, so this is a bookkeeping entry, not lost demand.'}},
{id:'price-check',title:'Suspicious zero prices',level:1,topic:'cleaning',db:'retail',role:['da','ba'],
 ask:'How many item lines have a price of 0, and how many different invoices are they on? Return both counts in one row.',
 hint:'`COUNT(*)` and `COUNT(DISTINCT invoice)` can sit side by side.',
 sql:`SELECT COUNT(*) AS zero_lines,
       COUNT(DISTINCT invoice) AS invoices
FROM order_items
WHERE unit_price = 0;`,
 traps:[{sql:'SELECT COUNT(*),COUNT(invoice) FROM order_items WHERE unit_price=0',why:'`COUNT(invoice)` counts every non-NULL value, repeats included. Add `DISTINCT`.'}],
 why:'Run checks like this before any revenue work: zero prices, negative quantities, missing IDs, duplicates and date range.',
 so:{q:'What should you do with these lines?',options:['Delete them quietly','Ask if they are free samples or errors, and note how you treated them','Set the price to the average'],a:1,why:'They do not change revenue, but they do change units and average price. Write the decision down.'}},
{id:'dup-lines',title:'Repeated lines on one invoice',level:2,topic:'cleaning',db:'retail',role:['da'],
 ask:'Find every `invoice` and `stock_code` that appears together on **3 or more** lines. Return both columns and the line count.',
 hint:'Group by both columns, then filter the groups.',
 sql:`SELECT invoice, stock_code, COUNT(*) AS line_count
FROM order_items
GROUP BY invoice, stock_code
HAVING COUNT(*) >= 3;`,
 traps:[{sql:'SELECT invoice,stock_code,COUNT(*) FROM order_items GROUP BY 1,2 HAVING COUNT(*)>1',why:'This lists pairs that appear 2 or more times. The question asks for 3 or more.'}],
 why:'`GROUP BY` the columns that should be unique, then `HAVING COUNT(*) > 1`, is the standard duplicate check.',
 so:{q:'The repeated lines have different quantities. Are they duplicates to delete?',options:['Yes','Probably not, they look like separate entries for the same product','Only if the price is high'],a:1,why:'A true duplicate matches on every column. Exact copies were already removed when this dataset was prepared.'}},
{id:'refund-value',title:'Cancelled value by year',level:2,topic:'case',db:'retail',role:['da','ba'],
 ask:'For 2010 and 2011, return the year, completed revenue, and cancelled value shown as a **positive** number. Round to whole numbers. Year order.',
 hint:'Cancelled lines have negative quantities. Use `CASE` inside `SUM`, and flip the sign.',
 sql:`SELECT strftime('%Y', o.order_date) AS year,
       ROUND(SUM(CASE WHEN o.is_cancelled = 0 THEN i.quantity * i.unit_price ELSE 0 END)) AS completed,
       ROUND(-SUM(CASE WHEN o.is_cancelled = 1 THEN i.quantity * i.unit_price ELSE 0 END)) AS cancelled
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.order_date >= '2010-01-01'
GROUP BY year
ORDER BY year;`,ordered:true,
 traps:[{sql:"SELECT strftime('%Y',o.order_date) y,ROUND(SUM(CASE WHEN is_cancelled=0 THEN quantity*unit_price ELSE 0 END)),ROUND(SUM(CASE WHEN is_cancelled=1 THEN quantity*unit_price ELSE 0 END)) FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE order_date>='2010-01-01' GROUP BY 1 ORDER BY 1",why:'The numbers are right but the cancelled value is negative. The question asked for a positive number.'}],
 why:'`SUM(CASE WHEN ...)` turns row values into columns. It is how you pivot in plain SQL.',
 so:{q:'Finance asks for "revenue". Which do you give?',options:['Completed only','Completed minus cancelled','Ask if they want gross or net, and label it'],a:2,why:'Both are valid and they differ. Unlabelled revenue is how two teams end up with two numbers.'}},

/* ---------- web sessions ---------- */
{id:'conversion',title:'Conversion rate by visitor type',level:1,topic:'groupby',db:'web',role:['da','ba'],
 ask:'Return `visitor_type`, the number of sessions, and the percentage that ended in a purchase (1 decimal).',
 hint:'`purchased` is 0 or 1, so its average is the conversion rate.',
 sql:`SELECT visitor_type,
       COUNT(*) AS sessions,
       ROUND(100.0 * AVG(purchased), 1) AS conversion_pct
FROM sessions
GROUP BY visitor_type;`,
 traps:[{sql:'SELECT visitor_type,COUNT(*),ROUND(AVG(purchased),1) FROM sessions GROUP BY 1',why:'You rounded the fraction, not the percentage. Multiply by 100 before rounding.'},
 {sql:'SELECT visitor_type,SUM(purchased),ROUND(100.0*AVG(purchased),1) FROM sessions GROUP BY 1',why:'The second column shows purchases. The question asks for the number of sessions, `COUNT(*)`.'}],
 why:'Always show the count beside a rate. "Other" has only 85 sessions, so its rate is shaky.',
 so:{q:'New visitors convert better than returning ones. A manager says "stop retargeting". Your view?',options:['Agree, the data proves it','Not yet, returning sessions include earlier research visits by people who buy later','Only target the "Other" group'],a:1,why:'This is a rate per **session**, not per person. One buyer may visit five times and buy once.'}},
{id:'month-conversion',title:'Busy months that convert badly',level:2,topic:'having',db:'web',role:['da','ba'],
 ask:'Return `month`, sessions, and conversion percentage (1 decimal) for months with **more than 1,000 sessions** and conversion **below 12%**.',
 hint:'Both conditions are on groups. Do not filter on the rounded figure.',
 sql:`SELECT month, COUNT(*) AS sessions,
       ROUND(100.0 * AVG(purchased), 1) AS conversion_pct
FROM sessions
GROUP BY month
HAVING COUNT(*) > 1000 AND AVG(purchased) < 0.12;`,
 traps:[{sql:'SELECT month,COUNT(*),ROUND(100.0*AVG(purchased),1) FROM sessions GROUP BY 1 HAVING AVG(purchased)<0.12',why:'You kept small months too. Add `COUNT(*) > 1000`.'},
 {sql:'SELECT month,COUNT(*),ROUND(100.0*AVG(purchased),1) FROM sessions GROUP BY 1 HAVING COUNT(*)>1000',why:'You kept busy months that convert well. Add the conversion condition.'}],
 why:'You can combine any number of group conditions in one `HAVING`.',
 so:{q:'May has the most sessions and a low rate. What is the most useful next split?',options:['By traffic type and visitor type','By session_id','By bounce rate decimals'],a:0,why:'A change in who arrives often explains a low rate. Check the mix before blaming the site.'}},
{id:'weekend',title:'Do weekends convert better?',level:1,topic:'case',db:'web',role:['da','ba'],
 ask:'Return a label, `weekend` or `weekday`, with sessions and conversion percentage to 2 decimals.',
 hint:'Turn `is_weekend` into words with `CASE`.',
 sql:`SELECT CASE WHEN is_weekend = 1 THEN 'weekend' ELSE 'weekday' END AS day_type,
       COUNT(*) AS sessions,
       ROUND(100.0 * AVG(purchased), 2) AS conversion_pct
FROM sessions
GROUP BY day_type;`,
 traps:[{sql:'SELECT is_weekend,COUNT(*),ROUND(100.0*AVG(purchased),2) FROM sessions GROUP BY 1',why:'The numbers are right, but the reader sees 0 and 1. Use `CASE` to return `weekend` and `weekday`.'}],
 why:'Labels are part of the answer. A chart that says "1" makes the reader guess.',
 so:{q:'Weekends convert at 17.4% against 14.9%. Can you say weekends **cause** more buying?',options:['Yes','No, different people may shop at weekends','Only if the gap is over 5 points'],a:1,why:'This is a pattern in observed data. Cause needs an experiment, or at least a check on who visits when.'}},
{id:'funnel',title:'A simple shopping funnel',level:2,topic:'metricdrop',db:'web',role:['da','ba'],
 ask:'Return three counts in one row: all sessions, sessions that viewed **at least 10** product pages, and those deep sessions that also purchased.',
 hint:'Each step is a `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`. The last step needs both conditions.',
 sql:`SELECT COUNT(*) AS sessions,
       SUM(CASE WHEN product_pages >= 10 THEN 1 ELSE 0 END) AS deep_sessions,
       SUM(CASE WHEN product_pages >= 10 AND purchased = 1 THEN 1 ELSE 0 END) AS deep_purchases
FROM sessions;`,
 traps:[{sql:'SELECT COUNT(*),SUM(product_pages>=10),SUM(purchased) FROM sessions',why:'Your last step counts every purchase, including short sessions. A funnel step must be a subset of the one before it.'},
 {sql:'SELECT COUNT(*),SUM(product_pages>10),SUM(product_pages>10 AND purchased=1) FROM sessions',why:'"At least 10" includes 10. Use `>=`.'}],
 why:'In a funnel each step contains the earlier conditions, so the numbers can only go down.',
 so:{q:'People who view more pages buy more. Should you make everyone view more pages?',options:['Yes, add more steps','No, keen buyers browse more, so page views may be a sign and not a cause','Yes, but only on mobile'],a:1,why:'Forcing more clicks could lower sales. Test it before you change the site.'}},
{id:'mix-shift',title:'Is it the visitors or the site?',level:3,topic:'metricdrop',db:'web',role:['da','ba'],
 ask:'Conversion fell from November to December. Return `visitor_type`, November conversion and December conversion (percent, 1 decimal), for `New_Visitor` and `Returning_Visitor` only.',
 hint:'`AVG(CASE WHEN month = \'Nov\' THEN purchased END)` ignores other months, because `AVG` skips NULL.',
 sql:`SELECT visitor_type,
       ROUND(100.0 * AVG(CASE WHEN month = 'Nov' THEN purchased END), 1) AS nov_pct,
       ROUND(100.0 * AVG(CASE WHEN month = 'Dec' THEN purchased END), 1) AS dec_pct
FROM sessions
WHERE visitor_type IN ('New_Visitor', 'Returning_Visitor')
GROUP BY visitor_type;`,
 traps:[{sql:"SELECT visitor_type,ROUND(100.0*AVG(CASE WHEN month='Nov' THEN purchased ELSE 0 END),1),ROUND(100.0*AVG(CASE WHEN month='Dec' THEN purchased ELSE 0 END),1) FROM sessions WHERE visitor_type IN ('New_Visitor','Returning_Visitor') GROUP BY 1",why:'`ELSE 0` counts every other month as "did not buy", so the rates are far too low. Leave `ELSE` out so `AVG` skips those rows.'}],
 why:'Inside `AVG`, no `ELSE` means "leave this row out". Inside `SUM`, `ELSE 0` is harmless. Mixing these up is a quiet bug.',
 so:{q:'Both groups fell, returning visitors far more. What does that rule out?',options:['A pure change in visitor mix','Seasonality','A website problem'],a:0,why:'If only the mix had changed, each group\'s own rate would have stayed flat. Now look at what changed for returning visitors.'}},
{id:'above-avg',title:'Traffic sources that beat the average',level:2,topic:'subqueries',db:'web',role:['da','ba'],
 ask:'Return `traffic_type`, sessions and conversion percentage (1 decimal) for sources with at least 300 sessions that convert better than the **overall** rate. Best first.',
 hint:'Compare the group average with a subquery over the whole table.',
 sql:`SELECT traffic_type, COUNT(*) AS sessions,
       ROUND(100.0 * AVG(purchased), 1) AS conversion_pct
FROM sessions
GROUP BY traffic_type
HAVING COUNT(*) >= 300
   AND AVG(purchased) > (SELECT AVG(purchased) FROM sessions)
ORDER BY AVG(purchased) DESC;`,ordered:true,
 traps:[{sql:'SELECT traffic_type,COUNT(*),ROUND(100.0*AVG(purchased),1) FROM sessions GROUP BY 1 HAVING AVG(purchased)>(SELECT AVG(purchased) FROM sessions) ORDER BY AVG(purchased) DESC',why:'Tiny sources got in. A source with a handful of sessions can show any rate by luck. Add `COUNT(*) >= 300`.'},
 {sql:'WITH s AS (SELECT traffic_type t,COUNT(*) n,AVG(purchased) r FROM sessions GROUP BY 1) SELECT t,n,ROUND(100.0*r,1) FROM s WHERE n>=300 AND r>(SELECT AVG(r) FROM s) ORDER BY r DESC',why:'You compared with the average **of the group averages**, which gives a tiny source the same weight as a huge one. Use the average over all sessions.'}],
 why:'An average of averages is only right when every group is the same size.',
 so:{q:'Which source deserves more budget?',options:['The one with the highest conversion','The one with the lowest cost per purchase','The one with the most sessions'],a:1,why:'Conversion ignores cost. This table has no spend data, so ask for it.'}},
{id:'quartile',title:'Session length and buying',level:3,topic:'ranking',db:'web',role:['da'],
 ask:'Split sessions into 4 equal groups by `product_seconds`, shortest first (break ties by `session_id`). Return the group number, its longest time, and conversion percentage (1 decimal), in group order.',
 hint:'`NTILE(4) OVER (ORDER BY product_seconds, session_id)`.',
 sql:`WITH q AS (
  SELECT product_seconds, purchased,
         NTILE(4) OVER (ORDER BY product_seconds, session_id) AS quartile
  FROM sessions
)
SELECT quartile, MAX(product_seconds) AS longest_seconds,
       ROUND(100.0 * AVG(purchased), 1) AS conversion_pct
FROM q
GROUP BY quartile
ORDER BY quartile;`,ordered:true,
 traps:[{sql:'WITH q AS (SELECT product_seconds s,purchased p,NTILE(4) OVER (ORDER BY product_seconds DESC,session_id) n FROM sessions) SELECT n,MAX(s),ROUND(100.0*AVG(p),1) FROM q GROUP BY n ORDER BY n',why:'Your group 1 is the longest sessions. The question asked for shortest first.'}],
 why:'Equal-sized groups are safer than fixed cut-offs when a few sessions are extremely long.',
 so:{q:'How would you describe the top group\'s conversion to a manager?',options:['"Quartile 4 has a mean purchased of 0.24"','"The longest quarter of visits end in a sale about 1 time in 4"','"Sessions are skewed right"'],a:1,why:'Say it in words they can repeat to someone else.'}},

/* ---------- patterns that interviews ask for often ---------- */
{id:'work-emails',title:'Build a work email from a name',level:1,topic:'text',db:'company',role:['da','ba'],
 ask:'IT needs an email for everyone. Return `name` and `email`, where Asha Rao becomes `asha.rao@example.com`: lower case, with a dot instead of the space.',
 hint:'`REPLACE` swaps the space, `LOWER` fixes the case, and `||` joins text.',
 sql:`SELECT name,
       LOWER(REPLACE(name, ' ', '.')) || '@example.com' AS email
FROM employees;`,
 traps:[{sql:"SELECT name, REPLACE(name,' ','.')||'@example.com' FROM employees",why:'The capitals are still there. Wrap the name in `LOWER( )`.'},
 {sql:"SELECT name, LOWER(name)||'@example.com' FROM employees",why:'There is still a space in the address. Swap it with `REPLACE(name, \' \', \'.\')`.'}],
 why:'Text functions nest from the inside out: replace first, then lower the result, then join.',
 so:{q:'What could go wrong when the company grows?',options:['LOWER gets slow','Two people with the same name get the same email','The dot stops working'],a:1,why:'Names are not unique. Check with `GROUP BY email HAVING COUNT(*) > 1`, and agree on a rule for repeats.'}},
{id:'mug-sales',title:'How much do mugs bring in?',level:2,topic:'text',db:'retail',role:['da','ba'],
 ask:'Put each product in the group `mugs` if its description contains the word MUG anywhere, or `other` if not. Return the group and its completed revenue as a whole number.',
 hint:'`LIKE \'%MUG%\'` finds the text anywhere. Use it inside `CASE`.',
 sql:`SELECT CASE WHEN p.description LIKE '%MUG%' THEN 'mugs' ELSE 'other' END AS product_group,
       ROUND(SUM(i.quantity * i.unit_price)) AS revenue
FROM order_items i
JOIN orders o   ON o.invoice = i.invoice
JOIN products p ON p.stock_code = i.stock_code
WHERE o.is_cancelled = 0
GROUP BY product_group;`,
 traps:[{sql:"SELECT CASE WHEN p.description LIKE '%MUG' THEN 'mugs' ELSE 'other' END g,ROUND(SUM(i.quantity*i.unit_price)) FROM order_items i JOIN orders o ON o.invoice=i.invoice JOIN products p ON p.stock_code=i.stock_code WHERE o.is_cancelled=0 GROUP BY 1",why:'`%MUG` only finds names that **end** in MUG, so "COFFEE MUG PEARS DESIGN" was missed. Put `%` on both sides.'},
 {sql:"SELECT CASE WHEN p.description LIKE '%MUG%' THEN 'mugs' ELSE 'other' END g,ROUND(SUM(i.quantity*i.unit_price)) FROM order_items i JOIN products p ON p.stock_code=i.stock_code GROUP BY 1",why:'Cancelled lines are still in there. Join `orders` and keep `is_cancelled = 0`.'}],
 why:'When there is no category column, `CASE` with `LIKE` makes one. Read some of the matches before you trust it.',
 so:{q:'You look at the matches and see "OFFICE MUG WARMER PINK". What do you do?',options:['Ignore it','Ask if accessories count as mugs, then write the rule down','Delete the product'],a:1,why:'A text match finds words, not meaning. Agree the rule with whoever uses the number.'}},
{id:'headcount-total',title:'Headcount with a total row',level:2,topic:'setops',db:'company',role:['da','ba'],
 ask:'Return `department_name` and headcount for every department, Legal included, plus one more row called `All staff` that counts **everyone** in the company.',
 hint:'Write two queries with the same columns and put `UNION ALL` between them.',
 sql:`SELECT d.department_name, COUNT(e.employee_id) AS headcount
FROM departments d
LEFT JOIN employees e ON e.department_id = d.department_id
GROUP BY d.department_id, d.department_name
UNION ALL
SELECT 'All staff', COUNT(*)
FROM employees;`,
 traps:[{sql:"SELECT d.department_name,COUNT(e.employee_id) FROM departments d LEFT JOIN employees e ON e.department_id=d.department_id GROUP BY 1 UNION ALL SELECT 'All staff',COUNT(*) FROM employees WHERE department_id IS NOT NULL",why:'Your total is 16, but 18 people work here. Two have no department. Count the whole `employees` table.'},
 {sql:"SELECT d.department_name,COUNT(*) FROM departments d JOIN employees e ON e.department_id=d.department_id GROUP BY 1 UNION ALL SELECT 'All staff',COUNT(*) FROM employees",why:'Legal is missing, because an inner `JOIN` drops departments with nobody in them. Use `LEFT JOIN`.'}],
 why:'`UNION ALL` stacks results and keeps every row. Plain `UNION` also removes repeats, which costs time and can hide rows.',
 so:{q:'The departments add up to 16 and the total says 18. How do you hand this over?',options:['Change the total to 16','Add a row or a note for the two people with no department','Say nothing unless asked'],a:1,why:'Readers add up columns. Explain the gap before they find it.'}},
{id:'lost-customers',title:'Bought in 2010, gone in 2011',level:2,topic:'setops',db:'retail',role:['da','ba'],
 ask:'Return the `customer_id` of each known customer with a completed order in 2010 and **no** completed order in 2011.',
 hint:'`EXCEPT` keeps rows from the first query that are not in the second.',
 sql:`SELECT customer_id
FROM orders
WHERE is_cancelled = 0 AND customer_id IS NOT NULL
  AND order_date >= '2010-01-01' AND order_date < '2011-01-01'
EXCEPT
SELECT customer_id
FROM orders
WHERE is_cancelled = 0
  AND order_date >= '2011-01-01' AND order_date < '2012-01-01';`,
 traps:[{sql:"SELECT customer_id FROM orders WHERE is_cancelled=0 AND customer_id IS NOT NULL AND order_date>='2011-01-01' EXCEPT SELECT customer_id FROM orders WHERE is_cancelled=0 AND order_date>='2010-01-01' AND order_date<'2011-01-01'",why:'The two halves are the wrong way round. You found people who bought in 2011 and not in 2010.'},
 {sql:"SELECT DISTINCT customer_id FROM orders WHERE is_cancelled=0 AND customer_id IS NOT NULL AND order_date>='2010-01-01' AND order_date<'2011-01-01'",why:'These are all the 2010 customers. Take away those who also bought in 2011.'}],
 why:'`EXCEPT` compares whole rows and removes repeats. `NOT EXISTS` does the same job when you need more columns.',
 so:{q:'84 of the 215 customers from 2010 did not come back. What do you look at next?',options:['How much those 84 spent in 2010','Their customer IDs in order','The number of products on sale'],a:0,why:'Losing 84 tiny buyers and losing 84 big ones are different problems. Size it first.'}},
{id:'quiet-months',title:'Show the months with no sales',level:2,topic:'nulls',db:'retail',role:['da','ba'],
 ask:'Return every month of 2010 (`YYYY-MM`) with completed revenue from the **Netherlands** as a whole number, in month order. Months with no sales must show `0`.',
 hint:'Get all 12 months from `orders` first. `LEFT JOIN` the Dutch revenue to them and turn NULL into 0 with `COALESCE`.',
 sql:`WITH months AS (
  SELECT DISTINCT strftime('%Y-%m', order_date) AS month
  FROM orders
  WHERE order_date >= '2010-01-01' AND order_date < '2011-01-01'
),
dutch AS (
  SELECT strftime('%Y-%m', o.order_date) AS month,
         SUM(i.quantity * i.unit_price) AS revenue
  FROM orders o
  JOIN order_items i ON i.invoice = o.invoice
  JOIN customers c   ON c.customer_id = o.customer_id
  WHERE o.is_cancelled = 0 AND c.country = 'Netherlands'
  GROUP BY 1
)
SELECT m.month, COALESCE(ROUND(d.revenue), 0) AS revenue
FROM months m
LEFT JOIN dutch d ON d.month = m.month
ORDER BY m.month;`,ordered:true,
 traps:[{sql:"SELECT strftime('%Y-%m',o.order_date) m,ROUND(SUM(i.quantity*i.unit_price)) FROM orders o JOIN order_items i ON i.invoice=o.invoice JOIN customers c ON c.customer_id=o.customer_id WHERE o.is_cancelled=0 AND c.country='Netherlands' AND o.order_date>='2010-01-01' AND o.order_date<'2011-01-01' GROUP BY 1 ORDER BY 1",why:'The quiet months are missing. `GROUP BY` can only show months that have rows. Start from a list of all 12 months.'},
 {sql:"WITH m AS (SELECT DISTINCT strftime('%Y-%m',order_date) m FROM orders WHERE order_date>='2010-01-01' AND order_date<'2011-01-01'),d AS (SELECT strftime('%Y-%m',o.order_date) m,SUM(i.quantity*i.unit_price) r FROM orders o JOIN order_items i ON i.invoice=o.invoice JOIN customers c ON c.customer_id=o.customer_id WHERE o.is_cancelled=0 AND c.country='Netherlands' GROUP BY 1) SELECT m.m,ROUND(r) FROM m LEFT JOIN d ON d.m=m.m ORDER BY 1",why:'The quiet months show NULL. Wrap the revenue in `COALESCE(..., 0)`.'}],
 why:'A chart built without the empty months joins the dots across them and hides the gap.',
 so:{q:'You need the average monthly revenue for 2010. What do the zeros change?',options:['Nothing, AVG ignores zeros','The average gets lower, because AVG skips NULL but counts 0','The query fails'],a:1,why:'Without the zeros you get the average of the months that had sales, which sounds much better than the year was.'}},
{id:'visitor-pivot',title:'New and returning visitors side by side',level:2,topic:'case',db:'web',role:['da','ba'],
 ask:'Return one row per `month` with two counts: sessions by `New_Visitor` and sessions by `Returning_Visitor`, in that order.',
 hint:'`SUM(CASE WHEN ... THEN 1 ELSE 0 END)`, once for each column.',
 sql:`SELECT month,
       SUM(CASE WHEN visitor_type = 'New_Visitor' THEN 1 ELSE 0 END) AS new_visitors,
       SUM(CASE WHEN visitor_type = 'Returning_Visitor' THEN 1 ELSE 0 END) AS returning_visitors
FROM sessions
GROUP BY month;`,
 traps:[{sql:"SELECT month,COUNT(CASE WHEN visitor_type='New_Visitor' THEN 1 ELSE 0 END),COUNT(CASE WHEN visitor_type='Returning_Visitor' THEN 1 ELSE 0 END) FROM sessions GROUP BY 1",why:'Both columns show all sessions. `COUNT` counts every value that is not NULL, and 0 is a value. Use `SUM`, or leave out `ELSE 0`.'},
 {sql:"SELECT month,visitor_type,COUNT(*) FROM sessions GROUP BY 1,2",why:'The counts are right but stacked in rows. The question wants one row per month, with a column for each type.'}],
 why:'This is a pivot. It works in every type of SQL, and each new column is one more line.',
 so:{q:'The two columns do not add up to all sessions in some months. Why?',options:['The query is wrong','Some sessions have the type "Other"','SUM rounds down'],a:1,why:'There are 85 sessions marked `Other`. Add a third column or a note, so the total can be checked.'}},
{id:'order-gap',title:'Days between orders',level:2,topic:'windows',db:'retail',role:['da'],
 ask:'On average, how many days pass between a known customer\'s completed order and their **next** one? Compare dates without the time. One number, 1 decimal.',
 hint:'`LEAD(order_date)` looks at the next row of the same customer. `julianday(date(x))` turns a date into a number of days.',
 sql:`WITH pairs AS (
  SELECT date(order_date) AS day,
         date(LEAD(order_date) OVER (PARTITION BY customer_id
                                     ORDER BY order_date)) AS next_day
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
)
SELECT ROUND(AVG(julianday(next_day) - julianday(day)), 1) AS avg_days
FROM pairs;`,
 traps:[{sql:'WITH p AS (SELECT julianday(date(order_date)) d,julianday(date(LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date))) n FROM orders WHERE is_cancelled=0) SELECT ROUND(AVG(n-d),1) FROM p',why:'All guest orders share a NULL ID, so they were treated as one very busy customer. Add `customer_id IS NOT NULL`.'},
 {sql:'WITH p AS (SELECT julianday(date(order_date)) d,julianday(date(LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date))) n FROM orders WHERE customer_id IS NOT NULL) SELECT ROUND(AVG(n-d),1) FROM p',why:'Cancellations were counted as orders. Filter `is_cancelled = 0` first.'},
 {sql:'WITH p AS (SELECT julianday(date(order_date)) d,julianday(date(LEAD(order_date) OVER (ORDER BY order_date))) n FROM orders WHERE is_cancelled=0 AND customer_id IS NOT NULL) SELECT ROUND(AVG(n-d),1) FROM p',why:'You compared each order with the next order in the shop, whoever placed it. Add `PARTITION BY customer_id`.'}],
 why:'`LEAD` looks forward and `LAG` looks back. The last order of each customer has no next one, so it gives NULL and `AVG` skips it.',
 so:{q:'The average is 58.5 days, and the longest gap is 628. When should a "we miss you" email go out?',options:['Exactly at day 58.5','Look at the median and the spread before choosing a day','After 628 days'],a:1,why:'A few very long gaps pull the average up. The spread shows when silence becomes unusual.'}},
{id:'moving-average',title:'Seven-day moving average',level:2,topic:'windows',db:'retail',role:['da'],
 ask:'For each day of November 2011 that had completed orders, return the day (`YYYY-MM-DD`), its revenue, and the average revenue of that day and up to **6 trading days before it** in the same month. Whole numbers, in day order.',
 hint:'Total each day first. Then use `AVG(...) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`.',
 sql:`WITH daily AS (
  SELECT date(o.order_date) AS day,
         SUM(i.quantity * i.unit_price) AS revenue
  FROM orders o
  JOIN order_items i ON i.invoice = o.invoice
  WHERE o.is_cancelled = 0
    AND o.order_date >= '2011-11-01' AND o.order_date < '2011-12-01'
  GROUP BY day
)
SELECT day, ROUND(revenue) AS revenue,
       ROUND(AVG(revenue) OVER (ORDER BY day
                                ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)) AS avg_7
FROM daily
ORDER BY day;`,ordered:true,
 traps:[{sql:"WITH d AS (SELECT date(o.order_date) d,SUM(i.quantity*i.unit_price) r FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 AND order_date>='2011-11-01' AND order_date<'2011-12-01' GROUP BY 1) SELECT d,ROUND(r),ROUND(AVG(r) OVER (ORDER BY d)) FROM d ORDER BY d",why:'With only `ORDER BY`, the window starts on the 1st and keeps growing. Limit it with `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.'},
 {sql:"WITH d AS (SELECT date(o.order_date) d,SUM(i.quantity*i.unit_price) r FROM orders o JOIN order_items i ON i.invoice=o.invoice WHERE is_cancelled=0 AND order_date>='2011-11-01' AND order_date<'2011-12-01' GROUP BY 1) SELECT d,ROUND(r),ROUND(AVG(r) OVER (ORDER BY d ROWS BETWEEN 7 PRECEDING AND CURRENT ROW)) FROM d ORDER BY d",why:'That window holds 8 days: 7 before and today. For 7 in all, use `6 PRECEDING`.'}],
 why:'`ROWS` counts rows, not calendar days. This shop has no completed orders on some days, so 7 rows can cover more than a week.',
 so:{q:'Why show the moving average beside the daily figure?',options:['It is more exact','It smooths out busy and quiet days, so the direction is easier to see','It predicts next week'],a:1,why:'It looks back only. It shows the trend up to today and forecasts nothing.'}},
{id:'median-order',title:'Median order value',level:3,topic:'windows',db:'retail',role:['da'],
 ask:'Return the **median** value of a completed order, to 2 decimals. If the number of orders is even, take the average of the two in the middle.',
 hint:'Total each order, number the totals from low to high, and count them all. Then keep the middle one or two.',
 sql:`WITH totals AS (
  SELECT o.invoice, SUM(i.quantity * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.invoice = o.invoice
  WHERE o.is_cancelled = 0
  GROUP BY o.invoice
),
numbered AS (
  SELECT total,
         ROW_NUMBER() OVER (ORDER BY total) AS rn,
         COUNT(*) OVER () AS n
  FROM totals
)
SELECT ROUND(AVG(total), 2) AS median_value
FROM numbered
WHERE rn IN ((n + 1) / 2, (n + 2) / 2);`,
 traps:[{sql:'SELECT ROUND(AVG(t),2) FROM (SELECT SUM(quantity*unit_price) t FROM order_items i JOIN orders o ON o.invoice=i.invoice WHERE is_cancelled=0 GROUP BY o.invoice)',why:'That is the average, which a few big orders pull up. The median is the value in the middle of the sorted list.'},
 {sql:'WITH n AS (SELECT quantity*unit_price t,ROW_NUMBER() OVER (ORDER BY quantity*unit_price) r,COUNT(*) OVER () c FROM order_items i JOIN orders o ON o.invoice=i.invoice WHERE is_cancelled=0) SELECT ROUND(AVG(t),2) FROM n WHERE r IN ((c+1)/2,(c+2)/2)',why:'That is the median item **line**. Add up each order first, then find the middle.'}],
 why:'`(n + 1) / 2` and `(n + 2) / 2` are the same row when `n` is odd, and the two middle rows when it is even. PostgreSQL can do this with `PERCENTILE_CONT(0.5)`.',
 so:{q:'The median is about 304 and the average about 447. What does that tell you?',options:['One of them is wrong','Most orders are smaller than the average, and a few are very large','Prices went up'],a:1,why:'When the average sits well above the median, a few large values are pulling it up.'}},
{id:'buying-streak',title:'Six months in a row',level:3,topic:'windows',db:'retail',role:['da'],
 ask:'Find known customers with completed orders in at least **6 months in a row**. Return `customer_id` and the length of their longest run of months.',
 hint:'Give each month a running number, such as year × 12 + month. Subtract `ROW_NUMBER()`: months in a row give the same result.',
 sql:`WITH months AS (
  SELECT DISTINCT customer_id,
         strftime('%Y', order_date) * 12 + strftime('%m', order_date) AS m
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
),
runs AS (
  SELECT customer_id,
         m - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY m) AS run
  FROM months
),
lengths AS (
  SELECT customer_id, run, COUNT(*) AS months_in_row
  FROM runs
  GROUP BY customer_id, run
)
SELECT customer_id, MAX(months_in_row) AS longest_run
FROM lengths
GROUP BY customer_id
HAVING MAX(months_in_row) >= 6;`,
 traps:[{sql:"SELECT customer_id,COUNT(DISTINCT strftime('%Y-%m',order_date)) FROM orders WHERE is_cancelled=0 AND customer_id IS NOT NULL GROUP BY 1 HAVING COUNT(DISTINCT strftime('%Y-%m',order_date))>=6",why:'You counted all months with an order, with gaps between them. The question wants months **in a row**.'},
 {sql:"WITH m AS (SELECT DISTINCT customer_id c,strftime('%Y',order_date)*12+strftime('%m',order_date) m FROM orders WHERE customer_id IS NOT NULL),r AS (SELECT c,m-ROW_NUMBER() OVER (PARTITION BY c ORDER BY m) g FROM m),l AS (SELECT c,g,COUNT(*) n FROM r GROUP BY 1,2) SELECT c,MAX(n) FROM l GROUP BY 1 HAVING MAX(n)>=6",why:'Months with only a cancellation were counted too. Filter `is_cancelled = 0` first.'}],
 why:'This is "gaps and islands". The number goes up by 1 and so does the row number, so their difference stays the same until a month is skipped.',
 so:{q:'One customer bought 25 months in a row. What should the account team do first?',options:['Nothing, they are happy','Find out what they buy and what losing them would cost','Raise their prices'],a:1,why:'A regular buyer is easy to take for granted. Know the value at risk before anything changes.'}},
{id:'whole-team',title:'Everyone under one manager',level:3,topic:'selfjoin',db:'company',role:['da'],
 ask:'Return the `name` of everyone who reports to **Meera Iyer**, directly or through someone else, and their `level`: 1 for direct reports, 2 for the people below them, and so on.',
 hint:'Use `WITH RECURSIVE`. Start with her direct reports, then keep joining `employees` to the rows found so far.',
 sql:`WITH RECURSIVE team AS (
  SELECT e.employee_id, e.name, 1 AS level
  FROM employees e
  JOIN employees m ON m.employee_id = e.manager_id
  WHERE m.name = 'Meera Iyer'
  UNION ALL
  SELECT e.employee_id, e.name, t.level + 1
  FROM employees e
  JOIN team t ON e.manager_id = t.employee_id
)
SELECT name, level
FROM team;`,
 traps:[{sql:"SELECT e.name,1 FROM employees e JOIN employees m ON m.employee_id=e.manager_id WHERE m.name='Meera Iyer'",why:'These are only her direct reports. Kavya Nair has a team too. A recursive CTE follows the chain down.'},
 {sql:"WITH RECURSIVE t AS (SELECT employee_id,name,0 l FROM employees WHERE name='Meera Iyer' UNION ALL SELECT e.employee_id,e.name,l+1 FROM employees e JOIN t ON e.manager_id=t.employee_id) SELECT name,l FROM t",why:'Meera Iyer is in her own team at level 0. Start from her direct reports, or filter level 0 out at the end.'}],
 why:'The first part finds level 1. The second part runs again on the newest rows until it finds nobody new.',
 so:{q:'What happens if Meera Iyer is entered as her own manager by mistake?',options:['She is left out','The query loops until it is stopped','Only her direct reports are returned'],a:1,why:'She becomes her own direct report, so every round finds the same people again. Add a limit such as `WHERE t.level < 20`. With someone lower down there is no loop, but they and their team drop out of the list. Check the data for both.'}}
];
