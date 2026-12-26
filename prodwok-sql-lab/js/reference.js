const SQL_REF = String.raw`
# Reading data
@SELECT | choose which columns to show | SELECT column, column FROM table
* :: every column
price * 2 :: you can calculate
$ SELECT * FROM products; :: Everything
$ SELECT name, price * stock FROM products; :: A column and a calculation
! In real programs, name the columns you need instead of using a star.
@WHERE | keep only the rows that pass a test | SELECT ... FROM table WHERE test
= :: equal to
<> :: not equal to
< <= > >= :: compare
$ SELECT * FROM products WHERE price < 10; :: Numbers need no quotes
$ SELECT * FROM customers WHERE city = 'Pune'; :: Text needs single quotes
@and-or=AND, OR, NOT | combine tests | test AND test
$ SELECT name FROM products WHERE price < 10 AND stock > 100; :: Both must be true
$ SELECT name FROM products WHERE (category = 'Bags' OR category = 'Kitchen') AND stock > 0; :: Brackets decide the order
! AND is worked out before OR. Use brackets when you mix them.
@IN | match any value in a list | column IN (value, value)
$ SELECT * FROM orders WHERE status IN ('pending', 'shipped'); :: Shorter than many ORs
@BETWEEN | match a range, including both ends | column BETWEEN low AND high
$ SELECT name, price FROM products WHERE price BETWEEN 5 AND 30; :: 5 and 30 count too
@LIKE | match part of a text | column LIKE pattern
% :: any number of characters
_ :: exactly one character
$ SELECT name FROM products WHERE name LIKE '%lamp'; :: Ends with lamp
$ SELECT name FROM customers WHERE name LIKE '_e%'; :: Second letter is e
! SQLite and MySQL ignore case here. In PostgreSQL use ILIKE for that.
@null=NULL | a missing value | IS NULL | IS NOT NULL
COALESCE(a, b) :: a, or b when a is missing
$ SELECT name FROM customers WHERE city IS NULL; :: Find the gaps
$ SELECT name, COALESCE(city, 'unknown') FROM customers; :: Fill them in
! city = NULL never matches anything. Always use IS NULL.
@ORDER BY | sort the result | ORDER BY column [DESC]
DESC :: largest or latest first
$ SELECT name, price FROM products ORDER BY price DESC; :: Dearest first
$ SELECT name, category FROM products ORDER BY category, name; :: By category, then name
@LIMIT | show only some rows | LIMIT count [OFFSET skip]
$ SELECT * FROM products LIMIT 3; :: The first three
$ SELECT * FROM products ORDER BY id LIMIT 3 OFFSET 3; :: The next three, for pages
! SQL Server uses SELECT TOP 3 instead.
@DISTINCT | remove repeated rows | SELECT DISTINCT column
$ SELECT DISTINCT category FROM products; :: Each category once
@alias=AS | give a column or table another name | expression AS name
$ SELECT name, price * stock AS value FROM products; :: A readable heading
$ SELECT p.name FROM products AS p; :: Short table names help in joins

# Summarising
@COUNT | count rows | COUNT(*) | COUNT(column)
COUNT(*) :: all rows
COUNT(column) :: rows where it isn't missing
COUNT(DISTINCT column) :: different values
$ SELECT COUNT(*), COUNT(city), COUNT(DISTINCT city) FROM customers; :: Three different answers
@sum=SUM, AVG, MIN, MAX | total, average, smallest and largest | SUM(column)
$ SELECT SUM(stock), AVG(price), MIN(price), MAX(price) FROM products; :: All at once
! They skip missing values.
@GROUP BY | make one row for each group | GROUP BY column
$ SELECT category, AVG(price) FROM products GROUP BY category; :: Average price for each category
! Every column you show should be grouped or inside a function such as SUM. Most databases insist on it.
@HAVING | filter groups | GROUP BY column HAVING test
$ SELECT city, COUNT(*) FROM customers GROUP BY city HAVING COUNT(*) > 1; :: Cities with several customers
! WHERE runs before grouping, HAVING after.
@CASE | choose a value for each row | CASE WHEN test THEN value ELSE value END
$ SELECT name, CASE WHEN price < 10 THEN 'cheap' WHEN price < 50 THEN 'medium' ELSE 'dear' END AS level FROM products; :: The first true test wins

# Joining
@join=JOIN | match rows from two tables | FROM a JOIN b ON a.x = b.y
$ SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id; :: Orders with customer names
! Forgetting ON pairs every row with every other row.
@LEFT JOIN | keep every row of the first table, matched or not | FROM a LEFT JOIN b ON ...
$ SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id; :: Customers without orders show NULL
! A WHERE test on the second table throws the NULL rows away again. Put that test in ON.
@self-join=Self join | join a table to itself | FROM t a JOIN t b ON ...
$ SELECT s.name, m.name AS manager FROM staff s JOIN staff m ON m.id = s.manager_id; :: People and their managers
@CROSS JOIN | pair every row with every row | FROM a CROSS JOIN b
$ SELECT c.name, p.name FROM customers c CROSS JOIN products p LIMIT 5; :: All combinations
@UNION | stack the results of two queries | query UNION query
UNION ALL :: keep repeats, and faster
INTERSECT :: rows in both
EXCEPT :: rows only in the first
$ SELECT name FROM customers UNION SELECT name FROM staff; :: One list of names
! Both queries need the same number of columns.

# Queries inside queries
@Subquery | use one query's answer in another | WHERE column > (SELECT ...)
$ SELECT name FROM products WHERE price = (SELECT MAX(price) FROM products); :: The dearest product
@WITH | name a query and use it below | WITH name AS (SELECT ...) SELECT ...
$ WITH big AS (SELECT * FROM products WHERE price > 20) SELECT COUNT(*) FROM big; :: Easier to read than nesting
$ WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 5) SELECT x FROM n; :: Count to 5
@EXISTS | test whether another query finds anything | WHERE EXISTS (SELECT ...)
$ SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id); :: Customers who have ordered
@window=OVER | calculate across rows without grouping them | function() OVER (PARTITION BY x ORDER BY y)
PARTITION BY :: start again for each group
ORDER BY :: the order to work in
$ SELECT id, ordered, COUNT(*) OVER (ORDER BY ordered) AS so_far FROM orders; :: A running count
@rank=RANK, ROW_NUMBER | number rows in order | RANK() OVER (ORDER BY column)
ROW_NUMBER :: 1, 2, 3, 4
RANK :: 1, 2, 2, 4 when two are equal
DENSE_RANK :: 1, 2, 2, 3
$ SELECT name, salary, RANK() OVER (ORDER BY salary DESC) AS place FROM staff; :: Positions by salary
@lag=LAG, LEAD | read the previous or next row | LAG(column) OVER (ORDER BY column)
$ SELECT id, ordered, LAG(ordered) OVER (ORDER BY ordered) AS before FROM orders; :: The date of the order before

# Functions
@text-functions=Text functions | change or measure text | UPPER(text)
UPPER, LOWER :: change case
LENGTH :: count characters
SUBSTR(t, start, n) :: take a part
REPLACE(t, old, new) :: swap text
TRIM :: remove outer spaces
|| :: join texts together
$ SELECT UPPER(name), LENGTH(name), SUBSTR(name, 1, 1) FROM customers; :: Three at once
$ SELECT name || ' from ' || city FROM customers; :: NULL if either part is missing
! MySQL uses CONCAT(a, b) instead of ||.
@ROUND | round a number | ROUND(number, decimals)
$ SELECT name, ROUND(price * 1.18, 2) FROM products; :: Two decimals
$ SELECT 7 / 2, 7 / 2.0; :: Whole numbers give a whole answer
@date-functions=Date functions | work with dates | date(), strftime()
date('now') :: today
date(d, '+7 days') :: a week later
strftime('%Y-%m', d) :: year and month
julianday(a) - julianday(b) :: days between
$ SELECT ordered, date(ordered, '+7 days') AS due FROM orders; :: Add a week
$ SELECT strftime('%Y-%m', ordered) AS month, COUNT(*) FROM orders GROUP BY month; :: Orders for each month
! Dates differ most between databases. PostgreSQL uses date_trunc, MySQL uses DATE_FORMAT.
@CAST | change the type of a value | CAST(value AS type)
$ SELECT CAST('42' AS INTEGER) + 1; :: Text to number

# Changing data
@INSERT | add rows | INSERT INTO table (columns) VALUES (values)
$ INSERT INTO customers (name, city) VALUES ('Ines', 'Lisbon'), ('Jun', 'Osaka'); SELECT * FROM customers; :: Two rows at once
@UPDATE | change rows | UPDATE table SET column = value WHERE test
$ UPDATE products SET price = 9 WHERE name = 'Mug'; SELECT * FROM products WHERE name = 'Mug'; :: One row
! Without WHERE, every row changes.
@DELETE | remove rows | DELETE FROM table WHERE test
$ DELETE FROM items WHERE order_id = 9; SELECT COUNT(*) FROM items; :: Items of one order
! Run the same WHERE with SELECT first, to see what will go.
@upsert=Upsert | insert, or update if it already exists | INSERT ... ON CONFLICT (key) DO UPDATE SET ...
$ INSERT INTO products (id, name, price) VALUES (6, 'Mug', 7) ON CONFLICT (id) DO UPDATE SET price = excluded.price; SELECT * FROM products WHERE id = 6; :: Works in SQLite and PostgreSQL
@transaction=BEGIN, COMMIT, ROLLBACK | make several changes as one | BEGIN; ... COMMIT;
COMMIT :: keep them all
ROLLBACK :: cancel them all
$ BEGIN; DELETE FROM items; ROLLBACK; SELECT COUNT(*) FROM items; :: Nothing was lost

# Designing tables
@CREATE TABLE | make a new table | CREATE TABLE name (column type, ...)
INTEGER :: whole numbers
REAL :: decimals
TEXT :: words
$ CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, body TEXT NOT NULL); SELECT * FROM notes; :: An empty table
! Store money as whole cents, or use DECIMAL where the database has it, to avoid rounding errors.
@constraints=Constraints | rules that keep bad data out | column type RULE
PRIMARY KEY :: identifies each row
NOT NULL :: must have a value
UNIQUE :: no repeats
CHECK (test) :: must pass a test
DEFAULT value :: used when you give none
$ CREATE TABLE IF NOT EXISTS seats (n INTEGER PRIMARY KEY, kind TEXT CHECK (kind IN ('window', 'aisle'))); INSERT OR REPLACE INTO seats VALUES (1, 'window'); SELECT * FROM seats; :: Only two kinds allowed
@foreign-key=REFERENCES | link a column to another table | column REFERENCES table(id)
$ SELECT * FROM pragma_foreign_key_list('orders'); :: Orders must point to a real customer
@ALTER TABLE | change a table's columns | ALTER TABLE name ADD COLUMN ...
$ CREATE TABLE IF NOT EXISTS temp1 (a TEXT); ALTER TABLE temp1 RENAME TO temp2; DROP TABLE temp2; :: Rename, then remove
@DROP TABLE | delete a table and its data | DROP TABLE [IF EXISTS] name
$ CREATE TABLE junk (a TEXT); DROP TABLE junk; :: There is no undo
@INDEX | make searches on a column faster | CREATE INDEX name ON table (column)
$ CREATE INDEX IF NOT EXISTS by_city ON customers (city); EXPLAIN QUERY PLAN SELECT * FROM customers WHERE city = 'Pune'; :: The plan now uses the index
! Indexes speed up reading but slow down writing a little. Add them for columns you search or join on.
@VIEW | save a query under a name | CREATE VIEW name AS SELECT ...
$ CREATE VIEW IF NOT EXISTS low_stock AS SELECT name, stock FROM products WHERE stock < 10; SELECT * FROM low_stock; :: Use it like a table
`;
if (typeof module !== 'undefined') module.exports = { SQL_REF };
