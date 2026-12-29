/* "Fix the query": queries that run but give a wrong answer.
   id   = the problem in questions.ts whose answer is the right one
   text = what somebody noticed
   sql  = the broken query, which opens in the editor
   hint, why = the clue, and the reason shown after it is fixed
   tests/questions.test.ts checks that each one runs and is really wrong. */
import type { Fix } from '@/lib/types';

export const FIXES: Fix[] = [
{id:'dept-headcount',title:'Legal has a ghost employee',text:'The report says one person works in Legal. Nobody does.',
 sql:`SELECT d.department_name, COUNT(*) AS headcount
FROM departments d
LEFT JOIN employees e ON e.department_id = d.department_id
GROUP BY d.department_id, d.department_name;`,
 hint:'What does the row for Legal look like after the join, before it is counted?',
 why:'`LEFT JOIN` keeps Legal as one row full of NULLs, and `COUNT(*)` counts that row. `COUNT(e.employee_id)` skips NULLs.'},
{id:'cancel-rate',title:'A rate with no decimals',text:'Finance asked for one decimal. The result is always a whole number.',
 sql:`SELECT ROUND(100 * SUM(is_cancelled) / COUNT(*), 1) AS cancel_pct
FROM orders;`,
 hint:'What do you get when both sides of a division are whole numbers?',
 why:'A whole number divided by a whole number drops the decimals before `ROUND` sees them. Multiply by `100.0`.'},
{id:'countries-big',title:'Some countries are missing',text:'The list should have countries with at least 4 customers. Norway has exactly 4 and is not there.',
 sql:`SELECT country, COUNT(*) AS customers
FROM customers
GROUP BY country
HAVING COUNT(*) > 4
ORDER BY customers DESC, country;`,
 hint:'Read "at least" again.',
 why:'"At least 4" includes 4, so it is `>= 4`. Edge values are the first thing to test in any filter.'},
{id:'not-managers',title:'Nobody at all?',text:'This should list employees who manage nobody. It comes back empty.',
 sql:`SELECT name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees);`,
 hint:'Run the inner query on its own and look at its first value.',
 why:'The CEO has no manager, so the list holds a NULL. `NOT IN` with a NULL is never true. Use `NOT EXISTS`, or filter the NULL out.'},
{id:'aov',title:'Orders worth only 20 pounds',text:'This should be the average value of an order. The shop owner says it is far too low.',
 sql:`SELECT ROUND(AVG(i.quantity * i.unit_price), 2) AS avg_order_value
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 0;`,
 hint:'After the join, what is one row: an order or something smaller?',
 why:'After the join there is one row per item line, so this is the average line. Add up each order first, then average the orders.'},
{id:'never-bought',title:'The LEFT JOIN that finds nothing',text:'It should find customers with no completed order. There are some, but the result is empty.',
 sql:`SELECT c.customer_id, c.country
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.is_cancelled = 0
  AND o.invoice IS NULL;`,
 hint:'What is `is_cancelled` in the rows where no order matched?',
 why:'For unmatched customers `is_cancelled` is NULL, so `WHERE` throws them away. Move that condition into `ON`.'},
{id:'first-order',title:'Too many new customers',text:'January 2011 shows a wave of new customers. Sales says most of them have bought for years.',
 sql:`WITH first_orders AS (
  SELECT customer_id, MIN(order_date) AS first_date
  FROM orders
  WHERE is_cancelled = 0 AND customer_id IS NOT NULL
    AND order_date >= '2011-01-01' AND order_date < '2012-01-01'
  GROUP BY customer_id
)
SELECT strftime('%Y-%m', first_date) AS month, COUNT(*) AS new_customers
FROM first_orders
GROUP BY month
ORDER BY month;`,
 hint:'Which orders can `MIN` see?',
 why:'The filter runs before `MIN`, so it finds the first order **of 2011**. Find the first order over all years, then keep 2011.'},
{id:'running-total',title:'A running total that stands still',text:'Every month shows the same running total.',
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
       ROUND(SUM(revenue) OVER ()) AS running_total
FROM monthly
ORDER BY month;`,
 hint:'The `ORDER BY` at the end sorts the result. What tells the window about order?',
 why:'An empty `OVER ( )` adds up every row. `ORDER BY month` inside it makes the sum stop at the current month.'},
{id:'visitor-pivot',title:'Two columns, same numbers',text:'New and returning visitors are equal in every month. That cannot be right.',
 sql:`SELECT month,
       COUNT(CASE WHEN visitor_type = 'New_Visitor' THEN 1 ELSE 0 END) AS new_visitors,
       COUNT(CASE WHEN visitor_type = 'Returning_Visitor' THEN 1 ELSE 0 END) AS returning_visitors
FROM sessions
GROUP BY month;`,
 hint:'Does `COUNT` skip a 0?',
 why:'`COUNT` skips NULL only, and 0 is a value. Use `SUM`, or leave out `ELSE 0`.'},
{id:'moving-average',title:'The average that never forgets',text:'By the end of the month this "7-day" average hardly moves.',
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
       ROUND(AVG(revenue) OVER (ORDER BY day)) AS avg_7
FROM daily
ORDER BY day;`,
 hint:'How many rows does the window hold on the last day?',
 why:'Without a frame the window runs from the first row to this one. `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` keeps it at 7 rows.'},
{id:'mix-shift',title:'Conversion far too low',text:'Every rate here is under 8%. The site team sees up to 30%.',
 sql:`SELECT visitor_type,
       ROUND(100.0 * AVG(CASE WHEN month = 'Nov' THEN purchased ELSE 0 END), 1) AS nov_pct,
       ROUND(100.0 * AVG(CASE WHEN month = 'Dec' THEN purchased ELSE 0 END), 1) AS dec_pct
FROM sessions
WHERE visitor_type IN ('New_Visitor', 'Returning_Visitor')
GROUP BY visitor_type;`,
 hint:'How many sessions does each average divide by?',
 why:'`ELSE 0` puts every other month into the average as "did not buy". Without `ELSE` those rows are NULL, and `AVG` skips them.'},
{id:'above-avg',title:'An average of averages',text:'Compared with the overall conversion rate, this list of good traffic sources is wrong.',
 sql:`WITH sources AS (
  SELECT traffic_type, COUNT(*) AS sessions, AVG(purchased) AS rate
  FROM sessions
  GROUP BY traffic_type
)
SELECT traffic_type, sessions, ROUND(100.0 * rate, 1) AS conversion_pct
FROM sources
WHERE sessions >= 300
  AND rate > (SELECT AVG(rate) FROM sources)
ORDER BY rate DESC;`,
 hint:'Does a source with 3 sessions count as much as one with 3,000?',
 why:'The average of the group rates gives every source the same weight. Compare with `AVG(purchased)` over all sessions.'}
];
