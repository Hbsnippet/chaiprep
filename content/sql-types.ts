/* The same job in each type of SQL: [task, SQLite, MySQL, PostgreSQL, SQL Server]. */

export const SQL_TYPES: [string, string[][]][] = [
['Rows and columns', [
  ['Keep the first 5 rows', 'LIMIT 5', 'LIMIT 5', 'LIMIT 5', 'SELECT TOP 5 ...'],
  ['Skip 10, take 5', 'LIMIT 5 OFFSET 10', 'LIMIT 5 OFFSET 10', 'LIMIT 5 OFFSET 10', 'OFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY'],
  ['Name with a space', '"total sales"', '`total sales`', '"total sales"', '[total sales]'],
  ['Put NULLs last', 'ORDER BY x NULLS LAST', 'ORDER BY x IS NULL, x', 'ORDER BY x (already last)', 'ORDER BY CASE WHEN x IS NULL THEN 1 ELSE 0 END, x']
]],
['Text', [
  ['Join text', "a || ' ' || b", "CONCAT(a, ' ', b)", "a || ' ' || b", "CONCAT(a, ' ', b)"],
  ['Length', 'LENGTH(s)', 'CHAR_LENGTH(s)', 'LENGTH(s)', 'LEN(s)'],
  ['Part of a text', 'SUBSTR(s, 1, 3)', 'SUBSTRING(s, 1, 3)', 'SUBSTRING(s, 1, 3)', 'SUBSTRING(s, 1, 3)'],
  ['Find a position', "INSTR(s, 'x')", "INSTR(s, 'x')", "POSITION('x' IN s)", "CHARINDEX('x', s)"],
  ['Search, any case', "s LIKE '%tea%'", "s LIKE '%tea%'", "s ILIKE '%tea%'", "s LIKE '%tea%'"],
  ['Join many rows into one text', "GROUP_CONCAT(s, ', ')", "GROUP_CONCAT(s SEPARATOR ', ')", "STRING_AGG(s, ', ')", "STRING_AGG(s, ', ')"]
]],
['Numbers', [
  ['7 / 2', '3', '3.5000', '3', '3'],
  ['Text to a whole number', "CAST('12' AS INTEGER)", "CAST('12' AS SIGNED)", "CAST('12' AS INTEGER)", "CAST('12' AS INT)"],
  ['Divide by zero', 'NULL', 'NULL', 'error', 'error'],
  ['Average of whole numbers', 'keeps decimals', 'keeps decimals', 'keeps decimals', 'drops them, so use AVG(1.0 * x)'],
  ['Median', 'number the rows', 'number the rows', 'PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x)', 'PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x) OVER ()']
]],
['Dates', [
  ['Today', "date('now')", 'CURDATE()', 'CURRENT_DATE', 'CAST(GETDATE() AS DATE)'],
  ['Year', "strftime('%Y', d)", 'YEAR(d)', 'EXTRACT(YEAR FROM d)', 'YEAR(d)'],
  ['Year and month', "strftime('%Y-%m', d)", "DATE_FORMAT(d, '%Y-%m')", "TO_CHAR(d, 'YYYY-MM')", "FORMAT(d, 'yyyy-MM')"],
  ['Add 7 days', "date(d, '+7 days')", 'DATE_ADD(d, INTERVAL 7 DAY)', "d + INTERVAL '7 days'", 'DATEADD(day, 7, d)'],
  ['Days between', 'julianday(b) - julianday(a)', 'DATEDIFF(b, a)', 'b - a', 'DATEDIFF(day, a, b)'],
  ['First day of the month', "date(d, 'start of month')", "DATE_FORMAT(d, '%Y-%m-01')", "DATE_TRUNC('month', d)", 'DATEFROMPARTS(YEAR(d), MONTH(d), 1)']
]],
['Missing values', [
  ['Replace NULL', 'COALESCE(x, 0)', 'COALESCE(x, 0)', 'COALESCE(x, 0)', 'COALESCE(x, 0)'],
  ['Short form', 'IFNULL(x, 0)', 'IFNULL(x, 0)', 'none', 'ISNULL(x, 0)']
]],
['Joins and sets', [
  ['FULL JOIN', 'yes', 'no, use two left joins', 'yes', 'yes'],
  ['INTERSECT and EXCEPT', 'yes', 'yes, from 8.0.31', 'yes', 'yes'],
  ['Recursive query', 'WITH RECURSIVE t AS', 'WITH RECURSIVE t AS', 'WITH RECURSIVE t AS', 'WITH t AS']
]],
['Tables and changes', [
  ['Number that counts up', 'INTEGER PRIMARY KEY AUTOINCREMENT', 'INT AUTO_INCREMENT PRIMARY KEY', 'INT GENERATED ALWAYS AS IDENTITY', 'INT IDENTITY(1, 1)'],
  ['Copy a query into a table', 'CREATE TABLE t AS SELECT ...', 'CREATE TABLE t AS SELECT ...', 'CREATE TABLE t AS SELECT ...', 'SELECT ... INTO t FROM ...'],
  ['Insert or update', 'ON CONFLICT (id) DO UPDATE', 'ON DUPLICATE KEY UPDATE', 'ON CONFLICT (id) DO UPDATE', 'MERGE'],
  ['Empty a table fast', 'DELETE FROM t', 'TRUNCATE TABLE t', 'TRUNCATE TABLE t', 'TRUNCATE TABLE t'],
  ['Start a transaction', 'BEGIN', 'START TRANSACTION', 'BEGIN', 'BEGIN TRANSACTION'],
  ['See the plan', 'EXPLAIN QUERY PLAN', 'EXPLAIN', 'EXPLAIN', 'SET SHOWPLAN_TEXT ON']
]]
];
