# create | Make a table with CREATE TABLE | 8 | | Create tables and choose data types
So far you have only read data. In this stage you build and change it. The examples run in a **practice copy** that resets each time you press Run, so try anything.
```run lab
CREATE TABLE courses (
  course_id  INTEGER,
  title      VARCHAR(50),
  price      DECIMAL(8, 2),
  start_date DATE
);

INSERT INTO courses VALUES (1, 'SQL basics', 499.00, '2024-07-01');

SELECT * FROM courses;
```
Each line inside the brackets is a column name and its type. The `;` ends one command, so you can write several.
## Choose the right type
| Kind of data | Type to use | Note |
| Whole numbers | `INTEGER` | `BIGINT` for very large ones |
| Money | `DECIMAL(10, 2)` | exact, with 2 decimals |
| Measurements | `REAL` or `FLOAT` | fast, but not exact |
| Short text | `VARCHAR(100)` | up to 100 characters |
| Dates | `DATE`, `TIMESTAMP` | `DATETIME` in MySQL, `DATETIME2` in SQL Server |
| Yes or no | `BOOLEAN` | `BIT` in SQL Server |
!trap Never store money as `FLOAT`. It cannot hold 0.1 exactly, and small errors build up over thousands of rows.
!trap Phone numbers and postcodes are text, not numbers. You never add them up, and a number type drops the zero at the front.
## Make a table from a query
```run lab
CREATE TABLE engineers AS
SELECT employee_id, name, salary
FROM employees
WHERE department_id = 2;

SELECT * FROM engineers;
```
```ms
SELECT employee_id, name, salary
INTO engineers
FROM employees
WHERE department_id = 2;

SELECT * FROM engineers;
```
!db SQLite accepts any type name and does not check the length, so `VARCHAR(3)` will happily store 50 letters. The other three enforce it.
? Which type suits an account balance?
- `FLOAT`
* `DECIMAL(12, 2)`
- `VARCHAR(12)`
= Money must be exact.
? Which type suits a phone number?
- `INTEGER`
- `DECIMAL`
* `VARCHAR(20)`
= It can start with 0 or + and you never do maths on it.
+ `CREATE TABLE` lists columns with their types.
+ `DECIMAL` for money, text for codes and phone numbers.

# constraints | Rules that protect data: keys and constraints | 8 | | Stop bad data from getting in
A **constraint** is a rule the database enforces for you. Bad data is refused at the door, whatever the app does.
```run lab
CREATE TABLE students (
  student_id INTEGER PRIMARY KEY,
  email      VARCHAR(100) NOT NULL UNIQUE,
  age        INTEGER CHECK (age >= 16),
  status     VARCHAR(20) DEFAULT 'active'
);

INSERT INTO students (student_id, email, age)
VALUES (1, 'asha@example.com', 21);

SELECT * FROM students;
```
`status` was filled in by the default.
| Rule | What it does |
| `PRIMARY KEY` | identifies each row: unique and never empty |
| `NOT NULL` | a value is required |
| `UNIQUE` | no two rows may share it |
| `CHECK` | the value must pass a test |
| `DEFAULT` | used when you give no value |
| `FOREIGN KEY` | must exist in another table |
## Watch a rule work
This fails on purpose. Read the message.
```fail lab
CREATE TABLE students (
  student_id INTEGER PRIMARY KEY,
  age        INTEGER CHECK (age >= 16)
);

INSERT INTO students VALUES (1, 12);
```
## Foreign keys keep links honest
You cannot enrol a student who does not exist.
```fail lab
CREATE TABLE students (student_id INTEGER PRIMARY KEY, name VARCHAR(50));
CREATE TABLE enrolments (
  enrolment_id INTEGER PRIMARY KEY,
  student_id   INTEGER NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students (student_id)
);

INSERT INTO students VALUES (1, 'Asha');
INSERT INTO enrolments VALUES (10, 99);
```
!db SQLite checks foreign keys only after `PRAGMA foreign_keys = ON`. This practice area has it switched on. The other three always check, though MySQL needs the InnoDB engine, which is the default.
## Numbers that count up by themselves
```run lab
CREATE TABLE tickets (
  ticket_id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject   VARCHAR(50)
);

INSERT INTO tickets (subject) VALUES ('Login broken');
INSERT INTO tickets (subject) VALUES ('Slow report');

SELECT * FROM tickets;
```
```my
CREATE TABLE tickets (
  ticket_id INTEGER PRIMARY KEY AUTO_INCREMENT,
  subject   VARCHAR(50)
);

INSERT INTO tickets (subject) VALUES ('Login broken');
INSERT INTO tickets (subject) VALUES ('Slow report');

SELECT * FROM tickets;
```
```pg
CREATE TABLE tickets (
  ticket_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subject   VARCHAR(50)
);

INSERT INTO tickets (subject) VALUES ('Login broken');
INSERT INTO tickets (subject) VALUES ('Slow report');

SELECT * FROM tickets;
```
```ms
CREATE TABLE tickets (
  ticket_id INTEGER IDENTITY(1, 1) PRIMARY KEY,
  subject   VARCHAR(50)
);

INSERT INTO tickets (subject) VALUES ('Login broken');
INSERT INTO tickets (subject) VALUES ('Slow report');

SELECT * FROM tickets;
```
? What is the difference between `PRIMARY KEY` and `UNIQUE`?
* A table has one primary key and it is never empty. It can have many unique columns
- They are the same thing
- `UNIQUE` only works on text
= Most databases also allow NULL in a `UNIQUE` column.
? Two sign-ups arrive with the same email at the same moment. What stops the second one?
- A check in the app
* A `UNIQUE` rule on the email column
- A comment in the code
= Two requests can both pass an app check. The database rule cannot be passed twice.
+ Constraints refuse bad data.
+ A foreign key must point at a row that exists.
+ Counting ids up is written differently in each type.

# insert | Add rows with INSERT | 5 | | Add one row, many rows, or the result of a query
Name the columns, then give the values in the same order.
```run lab
INSERT INTO departments (department_id, department_name, city)
VALUES (6, 'Support', 'Pune');

SELECT * FROM departments;
```
!trap You can leave the column list out, but do not. When someone adds a column, `INSERT INTO departments VALUES (...)` breaks or fills the wrong one.
## Several rows at once
```run lab
INSERT INTO departments (department_id, department_name, city)
VALUES (6, 'Support', 'Pune'),
       (7, 'Research', 'Chennai');

SELECT * FROM departments;
```
## Copy rows from a query
```run lab
CREATE TABLE top_earners (name VARCHAR(60), salary INTEGER);

INSERT INTO top_earners (name, salary)
SELECT name, salary
FROM employees
WHERE salary >= 200000;

SELECT * FROM top_earners;
```
## Leave a value out
A column you do not mention gets its default, or NULL.
```run lab
INSERT INTO departments (department_id, department_name)
VALUES (6, 'Support');

SELECT * FROM departments
WHERE city IS NULL;
```
? Why name the columns in an `INSERT`?
* So it keeps working when the table changes
- It is required in SQLite
- It makes the row bigger
= It also makes the values easy to check.
? How do you copy last year's rows into an archive table?
- `UPDATE archive FROM orders`
* `INSERT INTO archive SELECT ... FROM orders WHERE ...`
- `COPY orders archive`
= `INSERT ... SELECT` adds the result of a query.
+ Always name the columns.
+ One `INSERT` can add many rows, or the result of a query.

# update | Change and delete rows safely | 7 | | Use UPDATE and DELETE without an accident
```run lab
UPDATE employees
SET salary = salary + 5000
WHERE employee_id = 8;

SELECT name, salary
FROM employees
WHERE employee_id = 8;
```
Change several columns by separating them with commas: `SET salary = 80000, department_id = 2`.
## Delete rows
```run lab
DELETE FROM employees
WHERE department_id IS NULL;

SELECT COUNT(*) AS people_left
FROM employees;
```
## The mistake everyone makes once
Leave out `WHERE` and **every row** changes. There is no undo button.
```run lab
UPDATE employees
SET salary = 1;

SELECT name, salary
FROM employees
LIMIT 4;
```
!trap Write the `SELECT` first with the same `WHERE`. Check the rows. Then change `SELECT ...` to `UPDATE` or `DELETE`.
## Update from another table
Give everyone in Mumbai a 10 percent raise. The city is in a different table.
```run lab
UPDATE employees
SET salary = salary * 1.10
WHERE department_id IN (
  SELECT department_id FROM departments WHERE city = 'Mumbai'
);

SELECT name, department_id, salary
FROM employees
WHERE department_id IN (1, 4);
```
## Mark as deleted instead
Many companies never delete customers. They add a column such as `deleted_at` and filter on it. Nothing is lost, and old reports still add up. This is called a **soft delete**. Remember to leave those rows out of your counts.
? What does `DELETE FROM orders;` do?
- Deletes the table
* Deletes every row and keeps the empty table
- Gives an error, because `WHERE` is missing
= To remove the table itself you use `DROP TABLE`.
? What is the safest first step before a big `UPDATE`?
* Run a `SELECT` with the same `WHERE`
- Run it at night
- Run it twice
= You see exactly which rows will change.
+ No `WHERE` means every row.
+ `SELECT` first, then change.
+ A soft delete hides rows without losing them.

# upsert | Insert or update in one step | 6 | | Add a row, or change it if it is already there
A nightly job loads product stock. New products must be added and old ones updated. Doing both in one command is called an **upsert**.
```run lab
CREATE TABLE stock (product_id INTEGER PRIMARY KEY, quantity INTEGER);
INSERT INTO stock VALUES (1, 10), (2, 5);

INSERT INTO stock (product_id, quantity)
VALUES (2, 8), (3, 20)
ON CONFLICT (product_id) DO UPDATE
SET quantity = excluded.quantity;

SELECT * FROM stock ORDER BY product_id;
```
```my
CREATE TABLE stock (product_id INTEGER PRIMARY KEY, quantity INTEGER);
INSERT INTO stock VALUES (1, 10), (2, 5);

INSERT INTO stock (product_id, quantity)
VALUES (2, 8), (3, 20) AS new
ON DUPLICATE KEY UPDATE quantity = new.quantity;

SELECT * FROM stock ORDER BY product_id;
```
```ms
CREATE TABLE stock (product_id INTEGER PRIMARY KEY, quantity INTEGER);
INSERT INTO stock VALUES (1, 10), (2, 5);

MERGE INTO stock AS t
USING (VALUES (2, 8), (3, 20)) AS s (product_id, quantity)
  ON t.product_id = s.product_id
WHEN MATCHED THEN
  UPDATE SET quantity = s.quantity
WHEN NOT MATCHED THEN
  INSERT (product_id, quantity) VALUES (s.product_id, s.quantity);

SELECT * FROM stock ORDER BY product_id;
```
Product 2 was updated, product 3 was added, and product 1 was left alone. `excluded` means "the row I tried to insert".
## Skip repeats instead
```run lab
CREATE TABLE stock (product_id INTEGER PRIMARY KEY, quantity INTEGER);
INSERT INTO stock VALUES (1, 10);

INSERT INTO stock VALUES (1, 99)
ON CONFLICT (product_id) DO NOTHING;

SELECT * FROM stock;
```
```my
CREATE TABLE stock (product_id INTEGER PRIMARY KEY, quantity INTEGER);
INSERT INTO stock VALUES (1, 10);

INSERT IGNORE INTO stock VALUES (1, 99);

SELECT * FROM stock;
```
```ms
CREATE TABLE stock (product_id INTEGER PRIMARY KEY, quantity INTEGER);
INSERT INTO stock VALUES (1, 10);

INSERT INTO stock
SELECT 1, 99
WHERE NOT EXISTS (SELECT 1 FROM stock WHERE product_id = 1);

SELECT * FROM stock;
```
!trap An upsert only works if the table has a primary key or a unique rule on that column. Without one, the database cannot tell that the row is already there.
!db SQL Server and Oracle use `MERGE`. PostgreSQL has had `MERGE` since version 15, but `ON CONFLICT` is shorter.
? What does an upsert do when the key already exists?
- It fails
* It updates the row that is there
- It adds a second row
= Insert if new, update if not.
? What must the table have?
- An index on every column
* A primary key or unique rule on the matching column
- A date column
= That is how the database knows two rows are the same thing.
+ Upsert means insert or update.
+ SQLite and PostgreSQL: `ON CONFLICT`. MySQL: `ON DUPLICATE KEY UPDATE`. SQL Server: `MERGE`.

# alter | Change or remove a table | 5 | | Use ALTER, DROP and TRUNCATE
Tables change as a business changes.
```run lab
ALTER TABLE employees ADD COLUMN email VARCHAR(100);

UPDATE employees
SET email = 'asha@example.com'
WHERE employee_id = 1;

SELECT employee_id, name, email
FROM employees
ORDER BY employee_id
LIMIT 3;
```
```ms
ALTER TABLE employees ADD email VARCHAR(100);

UPDATE employees
SET email = 'asha@example.com'
WHERE employee_id = 1;

SELECT TOP 3 employee_id, name, email
FROM employees
ORDER BY employee_id;
```
Rows that were already there get NULL in the new column.
## Rename and remove a column
```run lab
ALTER TABLE departments RENAME COLUMN city TO office;
ALTER TABLE employees DROP COLUMN hire_date;

SELECT * FROM departments;
```
```ms
EXEC sp_rename 'departments.city', 'office', 'COLUMN';
ALTER TABLE employees DROP COLUMN hire_date;

SELECT * FROM departments;
```
!trap Before you rename or drop a column, find every report and app that reads it. The database will not warn you.
## DELETE, TRUNCATE or DROP?
Interviewers like this one.
| Command | Removes | Keeps the table? |
| `DELETE FROM t WHERE ...` | the rows you choose | yes |
| `TRUNCATE TABLE t` | all rows, very fast | yes |
| `DROP TABLE t` | the rows and the table | no |
!db SQLite has no `TRUNCATE`. Use `DELETE FROM t` without a `WHERE`. In PostgreSQL and SQL Server you can undo a `TRUNCATE` inside a transaction. In MySQL you cannot.
? Which command removes the table itself?
- `DELETE`
- `TRUNCATE`
* `DROP`
= The other two leave an empty table behind.
? You add a column to a table with 1,000 rows. What is in it?
* NULL, unless you set a default
- 0
- Nothing until you run `TRUNCATE`
= Add `DEFAULT 'x'` to fill it as you create it.
+ `ALTER TABLE` adds, renames and drops columns.
+ `DELETE` picks rows, `TRUNCATE` empties, `DROP` removes the table.

# views | Save a query as a view | 6 | | Reuse a query under a simple name
A **view** is a saved query that you read like a table. It holds no data. Each time you use it, the query runs again on the latest data.
```run lab
CREATE VIEW employee_directory AS
SELECT e.name, d.department_name, d.city
FROM employees e
LEFT JOIN departments d ON d.department_id = e.department_id;

SELECT *
FROM employee_directory
WHERE city = 'Mumbai';
```
## Why teams use views
- **One definition.** If "active customer" lives in one view, every report agrees.
- **Simple for others.** They do not need to know your joins.
- **Private data stays private.** Give people the view without the salary column.
!trap A view built on a view built on a view gets slow and hard to fix. Keep them one or two levels deep.
## Temporary tables
A temporary table does hold data, and it disappears when you disconnect. Use one when you need the same heavy result several times.
```run lab
CREATE TEMPORARY TABLE mumbai_people AS
SELECT e.name, e.salary
FROM employees e
JOIN departments d ON d.department_id = e.department_id
WHERE d.city = 'Mumbai';

SELECT COUNT(*) AS people, MAX(salary) AS top_salary
FROM mumbai_people;
```
```ms
SELECT e.name, e.salary
INTO #mumbai_people
FROM employees e
JOIN departments d ON d.department_id = e.department_id
WHERE d.city = 'Mumbai';

SELECT COUNT(*) AS people, MAX(salary) AS top_salary
FROM #mumbai_people;
```
| | Stores data? | How long does it last? |
| CTE | no | one query |
| View | no | until you drop it |
| Temporary table | yes | until you disconnect |
!db PostgreSQL also has **materialized views**, which store the result until you refresh it. SQL Server has something similar, called indexed views.
? A new employee is added. When does a normal view show them?
* The next time you query it
- After you refresh the view
- After you create it again
= A view runs its query each time.
? You need one heavy result in five queries. What fits best?
- A CTE
- A view
* A temporary table
= It does the work once and stores the result.
+ A view is a saved query with no data of its own.
+ A temporary table stores data for your session.

# design | Design good tables | 8 | | Split data into tables that do not contradict each other
Here is a table that looks handy and causes trouble.
```run lab
CREATE TABLE messy_orders (
  order_no INTEGER, customer VARCHAR(30), city VARCHAR(30), products VARCHAR(80)
);
INSERT INTO messy_orders VALUES
  (1, 'Asha', 'Pune',   'pen, book'),
  (2, 'Asha', 'Poona',  'bag'),
  (3, 'Ravi', 'Delhi',  'pen');

SELECT * FROM messy_orders;
```
Where does Asha live? How many pens did we sell? The table cannot answer either one safely.
## Three rules
**One value per cell.** `'pen, book'` is two facts in one box. Give each product its own row. This is first normal form.
**Each column describes the whole key.** In a table with one row per order and product, the product's name depends only on the product. Move it to a products table. This is second normal form.
**No column depends on another ordinary column.** The city belongs to the customer, not to the order. Move it to a customers table. This is third normal form.
In short: **store each fact once.** Then it cannot disagree with itself.
## The same data, designed well
```run lab
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name VARCHAR(30), city VARCHAR(30));
CREATE TABLE shop_orders (order_no INTEGER PRIMARY KEY, customer_id INTEGER);
CREATE TABLE order_lines (order_no INTEGER, product VARCHAR(30), PRIMARY KEY (order_no, product));

INSERT INTO customers VALUES (1, 'Asha', 'Pune'), (2, 'Ravi', 'Delhi');
INSERT INTO shop_orders VALUES (1, 1), (2, 1), (3, 2);
INSERT INTO order_lines VALUES (1, 'pen'), (1, 'book'), (2, 'bag'), (3, 'pen');

SELECT l.product, COUNT(*) AS sold
FROM order_lines l
GROUP BY l.product
ORDER BY sold DESC, l.product;
```
Now both questions are easy.
## Three kinds of link
- **One to many:** one customer has many orders. Put `customer_id` in `orders`.
- **Many to many:** an order has many products, and a product is in many orders. Add a table in between, such as `order_lines`.
- **One to one:** one person has one passport. Often it can stay in the same table.
!trap Reporting tables break these rules on purpose. Repeating the city on every row saves a join when millions of rows are read. You will see this in the lesson on star schemas.
? A student takes many courses, and a course has many students. How do you store that?
- Add `course_1`, `course_2` and `course_3` to `students`
* Add an `enrolments` table with one row per student and course
- Put a list of courses in one cell
= Many to many needs a table in between.
? What does "store each fact once" prevent?
* Two rows that disagree about the same thing
- Slow internet
- Long column names
= If the city is stored in one place, it has one value.
+ One value per cell, and each fact in one place.
+ Many to many needs a table in between.

# transactions | Transactions: all or nothing | 7 | | Group changes so they succeed or fail together
Send 500 from Asha to Ravi. That is two updates. If the power goes after the first, 500 has vanished. A **transaction** makes both happen, or neither.
```run lab
CREATE TABLE accounts (name VARCHAR(20), balance INTEGER);
INSERT INTO accounts VALUES ('Asha', 1000), ('Ravi', 200);

BEGIN TRANSACTION;
UPDATE accounts SET balance = balance - 500 WHERE name = 'Asha';
UPDATE accounts SET balance = balance + 500 WHERE name = 'Ravi';
COMMIT;

SELECT * FROM accounts;
```
```my
CREATE TABLE accounts (name VARCHAR(20), balance INTEGER);
INSERT INTO accounts VALUES ('Asha', 1000), ('Ravi', 200);

START TRANSACTION;
UPDATE accounts SET balance = balance - 500 WHERE name = 'Asha';
UPDATE accounts SET balance = balance + 500 WHERE name = 'Ravi';
COMMIT;

SELECT * FROM accounts;
```
`COMMIT` saves the work. `ROLLBACK` throws it away.
```run lab
BEGIN TRANSACTION;
DELETE FROM employees;
ROLLBACK;

SELECT COUNT(*) AS still_here
FROM employees;
```
```my
START TRANSACTION;
DELETE FROM employees;
ROLLBACK;

SELECT COUNT(*) AS still_here
FROM employees;
```
This is your safety net for a risky change: begin, change, look, then commit or roll back.
## ACID, in plain words
Interviewers ask for these four.
- **Atomic:** all of it happens, or none of it.
- **Consistent:** the rules, such as keys and checks, hold before and after.
- **Isolated:** two people working at once do not see each other's half-finished work.
- **Durable:** once committed, it survives a crash.
## Isolation has levels
Stricter levels are safer and make people wait more. From loose to strict: read uncommitted, read committed, repeatable read, serializable.
!db The default is read committed in PostgreSQL and SQL Server, and repeatable read in MySQL. SQLite lets only one connection write at a time.
!trap If you begin a transaction and go to lunch, others may be stuck waiting for the rows you changed. Keep transactions short.
? What does `ROLLBACK` do?
- Saves your changes
* Undoes everything since the transaction began
- Deletes the table
= Nothing is final until `COMMIT`.
? Money leaves one account but never reaches the other. Which ACID property was broken?
* Atomic
- Durable
- Isolated
= Atomic means all or nothing.
+ `BEGIN`, then `COMMIT` or `ROLLBACK`.
+ ACID: atomic, consistent, isolated, durable.
+ Keep transactions short.
