# intro | What SQL is, and what a database is | 6 | | Know what SQL does and run your first query
SQL is the language you use to ask a database questions. You say **what** you want, such as "the names of everyone in Sales". The database works out how to find it.
A database is a set of tables kept in one place. An online store has a table of customers, a table of orders and a table of products. An app writes to those tables all day. Analysts read from them.
## Run a query now
This is a real database running in your browser. Press Run.
```run company
SELECT name, salary
FROM employees;
```
Read it like a sentence: **select** the name and salary **from** the employees table. You got one row for each of the 18 people.
Now change `salary` to `hire_date` and run it again. You cannot break anything here. Every lesson has examples you can edit.
## Where analysts use it
- **Data analyst:** pull numbers for a report, find why sales fell, check whether a test worked.
- **Business analyst:** check a claim before a meeting, size a problem, test that a new feature stored the right data.
- **Interviews:** most analyst interviews include a SQL round, often live.
## Which SQL?
Several companies make databases, and each has its own version of SQL. The four you will meet most are **SQLite**, **MySQL**, **PostgreSQL** and **SQL Server**. Most of what you write is the same in all of them.
Choose your type at the top of the page. When a command is written differently, the lesson shows your version.
? What does SQL let you do?
- Draw charts from numbers
* Ask a database for exactly the data you want
- Design the screens of an app
= SQL reads and changes data in tables. Charts and screens are made with other tools, often using data that SQL pulled.
? In `SELECT name FROM employees`, what is `employees`?
- A column
- A database
* A table
= `FROM` is followed by a table. `name` is one of its columns.
+ A database holds tables. SQL is how you ask it questions.
+ `SELECT` picks columns and `FROM` picks the table.
+ The main types of SQL are nearly the same.

# tables | Tables, rows, columns and keys | 7 | | Read a table's structure and see how tables connect
A table looks like a sheet in Excel, with stricter rules. Each **column** holds one kind of fact, such as a salary. Each **row** is one thing, such as one employee.
```run company
SELECT *
FROM departments;
```
The `*` means "all columns". One row here is one department.
## Always ask: what is one row?
This is the most useful question in SQL. In `orders`, one row is one order. In `order_items`, one row is one product line inside an order. If you mix those up, your totals come out wrong.
```run retail
SELECT *
FROM order_items
WHERE invoice = '489450';
```
That is one order, spread over several rows.
## Primary keys
A **primary key** is the column that identifies each row. It is never repeated and never empty. In `employees` it is `employee_id`. Two people can both be called Asha Rao, but they cannot both be employee 1.
## Foreign keys
A **foreign key** is a column that points to the primary key of another table. In `employees`, `department_id` points to `departments`. That is how you know which department someone works in without repeating its name and city on every row.
```run company
SELECT employee_id, name, department_id, manager_id
FROM employees;
```
Look at `manager_id`. It points back to `employee_id` in the same table, because a manager is also an employee.
## Data types
Each column has a type. The common ones are whole numbers (`INTEGER`), exact decimals for money (`DECIMAL`), text (`VARCHAR`) and dates (`DATE`). The type decides what you can do with a value. You can add two numbers, but not two names.
!db SQLite is relaxed about types and stores dates as text, such as `2019-05-13`. MySQL, PostgreSQL and SQL Server have real date types and refuse a value that does not fit.
? Which column is the best primary key for a table of customers?
- `first_name`, because everyone has one
* `customer_id`, because it is unique and never empty
- `city`, because it is short
= A key must identify exactly one row. Names and cities repeat.
? `orders.customer_id` points to `customers.customer_id`. What is it called?
* A foreign key
- A primary key
- A data type
= It is a foreign key in `orders`, pointing at the primary key of `customers`.
+ Before you write anything, say what one row means.
+ A primary key identifies a row. A foreign key points to a row in another table.
+ Types decide what you can do with a value.

# first | Choose columns with SELECT | 7 | payroll-list | Pick, rename and calculate columns
`SELECT` lists the columns you want, separated by commas, in the order you want to see them.
```run company
SELECT name, hire_date, salary
FROM employees;
```
## Avoid SELECT * in real work
`SELECT *` is fine for a first look. In real work, name your columns. The query runs faster, others can see what you need, and it will not change when someone adds a column.
## Rename a column with AS
A name you give a column in the result is called an **alias**.
```run company
SELECT name AS employee,
       salary AS monthly_salary
FROM employees;
```
## Calculate a new column
You can do arithmetic on columns. The table does not change, only your result does.
```run company
SELECT name,
       salary AS monthly,
       salary * 12 AS yearly,
       salary * 1.10 AS after_10_percent_raise
FROM employees;
```
Use short names in lower case with underscores, such as `yearly_salary`. An alias with a space needs quotes every time you use it.
## Comments and layout
Two dashes start a note that the database ignores. SQL also ignores line breaks and extra spaces, so put each clause on its own line. Interviewers notice readable code.
```run company
-- yearly pay for the salary review
SELECT name,
       salary * 12 AS yearly   -- before bonus
FROM employees;
```
```try company
task: Return each employee's `name` and their weekly pay as `weekly`. Weekly pay is the monthly salary times 12, divided by 52.
hint: You can write `salary * 12 / 52.0` in the column list.
SELECT name, salary * 12 / 52.0 AS weekly
FROM employees;
```
? What does `AS total` do in `SELECT price * quantity AS total`?
- Saves a new column in the table
* Names the column in the result
- Adds up all the rows
= `AS` only labels the result. The table stays as it was.
? You forget the comma in `SELECT name salary FROM employees`. What happens?
- You always get an error
* You get one column, the name, with the heading `salary`
- You get both columns
= Without the comma, SQL reads `salary` as an alias for `name`. `AS` is optional, so there is no error. Check for a missing comma when a column disappears.
+ List the columns you need and separate them with commas.
+ `AS` names a column in the result.
+ Calculations appear in the result only.

# distinct | Remove repeats with DISTINCT | 5 | | List the different values in a column
A column often repeats the same value. `DISTINCT` gives you each different value once.
```run retail
SELECT DISTINCT country
FROM customers;
```
Use it when you meet a new table. It shows you which values exist, including spelling mistakes and odd codes.
## DISTINCT on two columns
`DISTINCT` works on the whole row, not on one column. Here you get each different **pair**.
```run web
SELECT DISTINCT visitor_type, is_weekend
FROM sessions
ORDER BY visitor_type, is_weekend;
```
## Count the different values
Put `DISTINCT` inside `COUNT` to get the number of them.
```run retail
SELECT COUNT(DISTINCT customer_id) AS customers
FROM orders;
```
!trap Do not add `DISTINCT` just because your result has repeats you did not expect. Repeats usually mean a join is wrong. `DISTINCT` hides the symptom and leaves the mistake.
```try web
task: Return each different `month` in `sessions`, once each.
hint: Put `DISTINCT` straight after `SELECT`.
SELECT DISTINCT month
FROM sessions;
```
? A table has 3 cities and 2 products, and every city sells both. How many rows does `SELECT DISTINCT city, product` return?
- 3
- 5
* 6
= It returns each different pair, so 3 times 2.
+ `DISTINCT` removes repeated rows from the result.
+ It looks at every column you selected.
+ `COUNT(DISTINCT col)` counts different values.

# where | Keep the rows you need with WHERE | 8 | payroll-list | Filter by number, text and date
`WHERE` keeps only the rows that pass a test. It goes after `FROM`.
```run company
SELECT name, salary
FROM employees
WHERE salary >= 150000;
```
## The comparisons
| Sign | Meaning | Example |
| `=` | equal to | `department_id = 2` |
| `<>` | not equal to | `department_id <> 2` |
| `>` and `<` | more than, less than | `salary > 90000` |
| `>=` and `<=` | at least, at most | `salary <= 90000` |
`!=` also means "not equal" in all four types of SQL, but `<>` is the standard.
## Text goes in single quotes
```run retail
SELECT customer_id, country
FROM customers
WHERE country = 'Germany';
```
Numbers have no quotes. Text always has single quotes. Double quotes are for table and column names.
!db Is `'germany'` equal to `'Germany'`? In SQLite and PostgreSQL, no. In MySQL and SQL Server, yes with the usual settings, because they ignore upper and lower case.
## Dates
Write dates as `'YYYY-MM-DD'`, in quotes. All four types understand it, and it sorts correctly.
```run company
SELECT name, hire_date
FROM employees
WHERE hire_date >= '2021-01-01';
```
## Filter on a calculation
```run company
SELECT name, salary * 12 AS yearly
FROM employees
WHERE salary * 12 > 2000000;
```
!trap You cannot write `WHERE yearly > 2000000` in standard SQL. The filter runs before the alias exists, so repeat the calculation. SQLite allows it, but the other three stop with an error.
```try company
task: Return `name` and `hire_date` for everyone hired before 1 January 2018.
hint: Earlier dates are smaller, so use `<`.
SELECT name, hire_date
FROM employees
WHERE hire_date < '2018-01-01';
```
? Which filter finds customers in France?
- `WHERE country = France`
* `WHERE country = 'France'`
- `WHERE country = "France"`
= Without quotes, SQL looks for a column called France. Double quotes also mean a name in standard SQL.
? You want people earning 95000 or more. Which is right?
- `salary > 95000`
* `salary >= 95000`
- `salary <= 95000`
= "Or more" includes 95000 itself. Interview questions often test this edge.
+ `WHERE` tests each row and keeps the ones that pass.
+ Text and dates go in single quotes. Numbers do not.
+ Check the edge: should the limit itself be included?

# logic | Combine tests with AND, OR and NOT | 7 | payroll-list | Write filters with more than one condition
`AND` needs both tests to pass. `OR` needs at least one.
```run company
SELECT name, department_id, salary
FROM employees
WHERE department_id = 2
  AND salary >= 140000;
```
```run company
SELECT name, department_id, salary
FROM employees
WHERE department_id = 1
   OR department_id = 4;
```
## Brackets decide the order
SQL handles `AND` before `OR`, the way maths handles multiplication before addition. Say you want people in Sales or Marketing who earn at least 150000. This looks right and is wrong:
```run company
SELECT name, department_id, salary
FROM employees
WHERE department_id = 1 OR department_id = 4
  AND salary >= 150000;
```
Everyone in department 1 came back, whatever they earn. SQL read it as "department 1, **or** (department 4 and well paid)". Add brackets:
```run company
SELECT name, department_id, salary
FROM employees
WHERE (department_id = 1 OR department_id = 4)
  AND salary >= 150000;
```
!trap Put brackets around `OR` every time you mix it with `AND`, even when you think you do not need them. The next reader will not have to work it out.
## NOT turns a test around
```run web
SELECT session_id, month, visitor_type
FROM sessions
WHERE NOT (month = 'Nov' OR month = 'Dec')
  AND purchased = 1
ORDER BY session_id
LIMIT 5;
```
"Not (A or B)" means the same as "not A **and** not B".
```try web
task: Return `session_id` for visits that bought something (`purchased = 1`), happened at the weekend (`is_weekend = 1`), and were in `May` or `Jun`. Check how the months are spelled first: June is stored as `June`.
hint: Put the two months in brackets: `(month = 'May' OR month = 'June')`.
SELECT session_id
FROM sessions
WHERE purchased = 1
  AND is_weekend = 1
  AND (month = 'May' OR month = 'June');
```
? What does `WHERE a = 1 OR b = 2 AND c = 3` mean?
- `(a = 1 OR b = 2) AND c = 3`
* `a = 1 OR (b = 2 AND c = 3)`
- An error
= `AND` is handled first.
? `WHERE city = 'Delhi' AND city = 'Mumbai'` returns nothing. Why?
* One row cannot have two cities at once
- `AND` needs brackets
- Text cannot be compared twice
= People say "Delhi and Mumbai" when they mean rows with either one. In SQL that is `OR`.
+ `AND` needs all tests to pass. `OR` needs one.
+ `AND` goes first, so put brackets around `OR`.

# patterns | Shorter filters: IN, BETWEEN and LIKE | 8 | | Match lists, ranges and parts of words
## IN: match any value in a list
`IN` replaces a chain of `OR`s.
```run retail
SELECT customer_id, country
FROM customers
WHERE country IN ('France', 'Germany', 'Spain');
```
`NOT IN` keeps everything else.
## BETWEEN: match a range
`BETWEEN` includes both ends.
```run company
SELECT name, salary
FROM employees
WHERE salary BETWEEN 95000 AND 140000
ORDER BY salary;
```
!trap Be careful with `BETWEEN` on dates that also hold a time. `BETWEEN '2011-11-01' AND '2011-11-30'` stops at midnight at the **start** of 30 November and loses that whole day. Use `>= '2011-11-01' AND < '2011-12-01'`.
```run retail
SELECT COUNT(*) AS november_orders
FROM orders
WHERE order_date >= '2011-11-01'
  AND order_date <  '2011-12-01';
```
## LIKE: match part of a word
`%` stands for any number of characters, including none. `_` stands for exactly one.
```run retail
SELECT stock_code, description
FROM products
WHERE description LIKE '%TEAPOT%'
LIMIT 8;
```
| Pattern | Finds |
| `'A%'` | starts with A |
| `'%A'` | ends with A |
| `'%A%'` | has an A anywhere |
| `'_A%'` | has A as the second character |
!db `LIKE` ignores upper and lower case in SQLite, MySQL and SQL Server with the usual settings. In PostgreSQL it does not, so use `ILIKE` there.
```code
-- SQLite: LIKE ignores case for English letters
SELECT * FROM products WHERE description LIKE '%teapot%';
```
```my ms
-- LIKE ignores case with the usual settings
SELECT * FROM products WHERE description LIKE '%teapot%';
```
```pg
-- ILIKE ignores case
SELECT * FROM products WHERE description ILIKE '%teapot%';
```
```try company
task: Return the `name` of employees whose name starts with `S`.
hint: Use `LIKE 'S%'`.
SELECT name
FROM employees
WHERE name LIKE 'S%';
```
? Does `BETWEEN 10 AND 20` include 20?
* Yes, both ends are included
- No, it stops at 19
- Only in MySQL
= `BETWEEN 10 AND 20` is the same as `>= 10 AND <= 20`.
? Which pattern finds codes with exactly four characters?
- `'%4'`
* `'____'`
- `'%%%%'`
= Each underscore is exactly one character.
+ `IN` matches a list and `BETWEEN` matches a range with both ends.
+ In `LIKE`, `%` is any length and `_` is one character.
+ For dates with times, use `>=` the start and `<` the next start.

# isnull | Missing values: NULL | 7 | | Find empty values and fill them in
`NULL` means the value is missing or unknown. It is not zero and it is not an empty word.
```run company
SELECT name, department_id, manager_id
FROM employees
WHERE department_id IS NULL;
```
Two people have no department. Now try it the way most beginners write it:
```run company
SELECT name
FROM employees
WHERE department_id = NULL;
```
You get nothing. NULL means "unknown", and SQL cannot say that one unknown equals another. So use `IS NULL` and `IS NOT NULL`.
## NULL spreads through a calculation
Anything plus an unknown is unknown.
```run company
SELECT 100 + NULL AS total;
```
## Replace NULL with COALESCE
`COALESCE` returns the first value in its list that is not NULL.
```run company
SELECT name,
       COALESCE(manager_id, 0) AS manager_id
FROM employees
LIMIT 5;
```
!db `COALESCE` works in all four. You will also see `IFNULL` in MySQL and SQLite, and `ISNULL(x, 0)` in SQL Server.
!trap Filters drop NULLs quietly. `WHERE department_id <> 2` does not return the people with no department, because "unknown is not 2" is not true. It is unknown.
```run company
SELECT COUNT(*) AS not_in_engineering
FROM employees
WHERE department_id <> 2;
```
Six people are in Engineering out of 18, yet the query counted 10, not 12.
```try company
task: Return `name` for everyone who is **not** in department 2, including the people with no department.
hint: Add `OR department_id IS NULL`.
SELECT name
FROM employees
WHERE department_id <> 2
   OR department_id IS NULL;
```
? How do you find orders with no customer?
- `WHERE customer_id = NULL`
- `WHERE customer_id = ''`
* `WHERE customer_id IS NULL`
= Only `IS NULL` tests for a missing value.
? What is `COALESCE(NULL, NULL, 7, 9)`?
- NULL
* 7
- 16
= It returns the first value that is not NULL.
+ NULL means unknown. Test it with `IS NULL`.
+ Comparisons with NULL are never true, so filters drop those rows.
+ `COALESCE` gives NULL a stand-in value.

# select | Sort, limit, and how a query runs | 8 | payroll-list,recent-cancels | Put a whole query together in the right order
## Sort with ORDER BY
Rows come back in no promised order unless you ask for one. `ASC` is smallest first and is the default. `DESC` is largest first.
```run company
SELECT name, salary
FROM employees
ORDER BY salary DESC;
```
Two people earn 95000, so their order is a coin toss. Add a second column to settle ties:
```run company
SELECT name, salary
FROM employees
ORDER BY salary DESC, name;
```
## Keep the first few rows
```run retail
SELECT invoice, order_date
FROM orders
WHERE is_cancelled = 0
ORDER BY order_date DESC
LIMIT 5;
```
!db `LIMIT 5` works in SQLite, MySQL and PostgreSQL. SQL Server writes `SELECT TOP 5`, or `OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY` after `ORDER BY`.
To skip rows, for example for page 2, add `OFFSET`:
```run company
SELECT name, salary
FROM employees
ORDER BY salary DESC, name
LIMIT 5 OFFSET 5;
```
```ms
SELECT name, salary
FROM employees
ORDER BY salary DESC, name
OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY;
```
## You write it in one order, SQL runs it in another
You write: `SELECT`, `FROM`, `WHERE`, `ORDER BY`, `LIMIT`. The database works in this order:
- `FROM`: get the table
- `WHERE`: drop rows
- `SELECT`: work out the columns
- `ORDER BY`: sort
- `LIMIT`: keep the first few
This explains two rules. You cannot use an alias in `WHERE`, because `SELECT` has not run yet. You can use it in `ORDER BY`, because `SELECT` has.
```run company
SELECT name, salary * 12 AS yearly
FROM employees
WHERE salary * 12 > 1500000
ORDER BY yearly DESC;
```
!trap `LIMIT` without `ORDER BY` gives you **any** rows. "Top 5" always needs a sort.
!db Where do NULLs go? SQLite, MySQL and SQL Server treat NULL as the smallest value. PostgreSQL treats it as the largest. Write `NULLS LAST` in PostgreSQL or SQLite to choose.
```try company ordered
task: Return the `name` and `hire_date` of the 3 people hired most recently, newest first.
hint: Sort by `hire_date DESC`, then `LIMIT 3`.
SELECT name, hire_date
FROM employees
ORDER BY hire_date DESC
LIMIT 3;
```
? Which clause runs first?
- `SELECT`
* `FROM`
- `ORDER BY`
= The database needs the table before it can do anything else.
? Why does `WHERE yearly > 100` fail in most databases when `yearly` is an alias?
- Aliases must be in capital letters
* `WHERE` runs before `SELECT` creates the alias
- `WHERE` only works on text
= Repeat the calculation in `WHERE`, or use a subquery, which you will learn in the Medium stage.
!say "I will sort by date and add the invoice number to break ties, so the result is the same every time."
+ Order is not promised without `ORDER BY`.
+ Add a second sort column to settle ties.
+ Running order: FROM, WHERE, SELECT, ORDER BY, LIMIT.
