/* A task without ok is right when the query gives the same rows as its hint. order: row order matters. uses: the query must contain this.
   ok(c) is for tasks that change data: c.q(sql) returns rows from the lesson's database. */
const SQL_LINES = [
  { name: 'Asking questions', lessons: [
    { id: 'select', title: 'Look at a table', about: 'A database keeps data in tables, much like sheets with fixed columns. SELECT says which columns you want and FROM says which table. A star means every column.', refs: ['select', 'limit', 'alias'], tasks: [
      { do: 'Show everything in the products table.', hint: 'SELECT * FROM products;' },
      { do: 'Show only the name and price of each product.', hint: 'SELECT name, price FROM products;' },
      { do: 'Show the first 3 rows of customers.', hint: 'SELECT * FROM customers LIMIT 3;' } ] },
    { id: 'where', title: 'Filter rows', about: 'WHERE keeps only the rows that pass a test. Put text in single quotes. Join tests together with AND and OR.', refs: ['where', 'and-or', 'in'], tasks: [
      { do: 'Show all columns for products that cost more than 20.', hint: 'SELECT * FROM products WHERE price > 20;' },
      { do: 'Show the names of customers who live in Pune.', hint: "SELECT name FROM customers WHERE city = 'Pune';" },
      { do: 'Show the names of Kitchen products that are in stock.', hint: "SELECT name FROM products WHERE category = 'Kitchen' AND stock > 0;" },
      { do: 'Show all columns for orders that are pending or shipped.', hint: "SELECT * FROM orders WHERE status IN ('pending', 'shipped');" } ] },
    { id: 'sort', title: 'Sort and limit', about: 'Rows come back in no promised order until you ask for one. ORDER BY sorts, DESC puts the largest first, and LIMIT cuts the list short.', refs: ['order-by', 'limit', 'distinct'], tasks: [
      { do: 'Show product names and prices, cheapest first.', hint: 'SELECT name, price FROM products ORDER BY price;', order: true },
      { do: 'Show the names and prices of the 3 most expensive products.', hint: 'SELECT name, price FROM products ORDER BY price DESC LIMIT 3;', order: true },
      { do: 'List each product category once.', hint: 'SELECT DISTINCT category FROM products;' } ] },
    { id: 'patterns', title: 'Search text and find gaps', about: 'LIKE matches part of a text, where % stands for anything. A missing value is called NULL. It is not equal to anything, so test for it with IS NULL.', refs: ['like', 'null', 'between'], tasks: [
      { do: 'Show the names of products that contain "lamp".', hint: "SELECT name FROM products WHERE name LIKE '%lamp%';" },
      { do: 'Show the names of customers with no city.', hint: 'SELECT name FROM customers WHERE city IS NULL;' },
      { do: 'Show all columns for orders made in February 2026.', hint: "SELECT * FROM orders WHERE ordered BETWEEN '2026-02-01' AND '2026-02-28';" } ] } ] },
  { name: 'Adding things up', lessons: [
    { id: 'aggregate', title: 'Count and total', about: 'COUNT, SUM, AVG, MIN and MAX turn many rows into one number. Use AS to give the result a readable name.', refs: ['count', 'sum', 'alias'], tasks: [
      { do: 'Count the customers.', hint: 'SELECT COUNT(*) AS customers FROM customers;' },
      { do: 'Find the average salary of the staff.', hint: 'SELECT AVG(salary) FROM staff;' },
      { do: 'Work out the value of all stock: price times stock, added up.', hint: 'SELECT SUM(price * stock) AS value FROM products;' } ] },
    { id: 'group', title: 'Totals for each group', about: 'GROUP BY makes one row for each different value, and the functions then work inside each group. WHERE filters rows before grouping, HAVING filters groups afterwards.', refs: ['group-by', 'having', 'count'], tasks: [
      { do: 'Show each category and how many products it has.', hint: 'SELECT category, COUNT(*) FROM products GROUP BY category;' },
      { do: 'Show each order status and how many orders have it, most common first.', hint: 'SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n DESC;' },
      { do: 'Show each customer_id with more than one order, and how many they made.', hint: 'SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) > 1;' } ] },
    { id: 'case', title: 'Label rows with CASE', about: 'CASE picks a value for each row, like an if. ROUND and other functions tidy up numbers and text on the way out.', refs: ['case', 'round', 'text-functions'], tasks: [
      { do: 'Show each product\'s name and a label: "sold out" if stock is 0, otherwise "available".', hint: "SELECT name, CASE WHEN stock = 0 THEN 'sold out' ELSE 'available' END AS label FROM products;" },
      { do: 'Show customer names in capital letters.', hint: 'SELECT UPPER(name) FROM customers;' },
      { do: 'Show product names and prices with 18% tax added, rounded to 2 decimals.', hint: 'SELECT name, ROUND(price * 1.18, 2) FROM products;' } ] } ] },
  { name: 'Joining tables', lessons: [
    { id: 'join', title: 'Join two tables', about: 'Orders hold a customer_id rather than a name. JOIN matches rows from two tables, and ON says how they match. Short names for tables, such as o and c, save typing.', refs: ['join', 'alias', 'foreign-key'], tasks: [
      { do: 'Show each order\'s id and the name of the customer who made it.', hint: 'SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;' },
      { do: 'Show the order dates for Asha.', hint: "SELECT o.ordered FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.name = 'Asha';" },
      { do: 'For order 1, show the product names and quantities.', hint: 'SELECT p.name, i.qty FROM items i JOIN products p ON p.id = i.product_id WHERE i.order_id = 1;' } ] },
    { id: 'left-join', title: 'Find what is missing', about: 'A plain JOIN drops rows with no match. LEFT JOIN keeps every row from the first table and fills the gaps with NULL, which makes missing things easy to find.', refs: ['left-join', 'null', 'join'], tasks: [
      { do: 'Show every customer\'s name and how many orders they made, including those with none.', hint: 'SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id;' },
      { do: 'Show the names of customers who have never ordered.', hint: 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;' },
      { do: 'Show each member of staff and their manager\'s name. Join staff to itself, and keep the director.', hint: 'SELECT s.name, m.name AS manager FROM staff s LEFT JOIN staff m ON m.id = s.manager_id;' } ] },
    { id: 'multi-join', title: 'Join the whole shop', about: 'You can chain joins to follow a trail: customer to order, order to items, items to products. Build it one join at a time and run it after each.', refs: ['join', 'group-by', 'sum'], tasks: [
      { do: 'Show each order\'s id and its total value.', hint: 'SELECT i.order_id, SUM(p.price * i.qty) AS total FROM items i JOIN products p ON p.id = i.product_id GROUP BY i.order_id;' },
      { do: 'Show each customer\'s name and total spending, ignoring cancelled orders, biggest first. Leave out customers with no orders.', hint: "SELECT c.name, SUM(p.price * i.qty) AS spent\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nJOIN items i ON i.order_id = o.id\nJOIN products p ON p.id = i.product_id\nWHERE o.status <> 'cancelled'\nGROUP BY c.id\nORDER BY spent DESC;", order: true } ] } ] },
  { name: 'Changing data', lessons: [
    { id: 'insert', title: 'Add and change rows', about: 'INSERT adds rows, UPDATE changes them, DELETE removes them. Without WHERE, UPDATE and DELETE affect every row, so test the WHERE with a SELECT first.', refs: ['insert', 'update', 'delete'], tasks: [
      { do: 'Add a customer called Ines from Lisbon.', hint: "INSERT INTO customers (name, city) VALUES ('Ines', 'Lisbon');", ok: c => c.q("SELECT 1 FROM customers WHERE name='Ines' AND city='Lisbon'").length === 1 },
      { do: 'Set the stock of the Mug to 50.', hint: "UPDATE products SET stock = 50 WHERE name = 'Mug';", ok: c => c.q("SELECT stock FROM products WHERE name='Mug'")[0][0] === 50 && c.q('SELECT COUNT(*) FROM products WHERE stock=50')[0][0] === 1 },
      { do: 'Raise every Stationery price by 10%.', hint: "UPDATE products SET price = price * 1.1 WHERE category = 'Stationery';", ok: c => Math.abs(c.q('SELECT price FROM products WHERE id=1')[0][0] - 4.95) < 0.001 && c.q('SELECT price FROM products WHERE id=3')[0][0] === 29 },
      { do: 'Delete Ines again.', hint: "DELETE FROM customers WHERE name = 'Ines';", ok: c => c.q('SELECT COUNT(*) FROM customers')[0][0] === 8 } ] },
    { id: 'create', title: 'Design a table', about: 'CREATE TABLE names each column and its type. A primary key identifies each row. NOT NULL and CHECK refuse bad data, so mistakes never get in.', refs: ['create-table', 'constraints', 'alter-table'], tasks: [
      { do: 'Create a table called reviews with id (the primary key), product_id, stars and comment.', hint: 'CREATE TABLE reviews (\n  id INTEGER PRIMARY KEY,\n  product_id INTEGER REFERENCES products(id),\n  stars INTEGER CHECK (stars BETWEEN 1 AND 5),\n  comment TEXT\n);', ok: c => ['id', 'product_id', 'stars', 'comment'].every(k => c.q('PRAGMA table_info(reviews)').some(r => r[1] === k)) },
      { do: 'Add a review for product 1 with 5 stars.', hint: "INSERT INTO reviews (product_id, stars, comment) VALUES (1, 5, 'Lovely paper');", ok: c => c.q('SELECT 1 FROM reviews WHERE product_id=1 AND stars=5').length > 0 },
      { do: 'Add a new column called author to reviews.', hint: 'ALTER TABLE reviews ADD COLUMN author TEXT;', ok: c => c.q('PRAGMA table_info(reviews)').some(r => r[1] === 'author') } ] },
    { id: 'transaction', title: 'All or nothing', about: 'A transaction groups changes so that all of them happen or none do. BEGIN starts one, COMMIT keeps it, ROLLBACK cancels it.', refs: ['transaction', 'delete', 'update'], tasks: [
      { do: 'Start a transaction, delete all items, and count what is left. Run all three together.', hint: 'BEGIN;\nDELETE FROM items;\nSELECT COUNT(*) FROM items;', ok: c => c.last?.rows[0]?.[0] === 0 && c.q('SELECT COUNT(*) FROM items')[0][0] === 0 },
      { do: 'That was a mistake. Cancel it.', hint: 'ROLLBACK;', ok: c => c.q('SELECT COUNT(*) FROM items')[0][0] === 15 },
      { do: 'In one transaction, sell 2 Backpacks (reduce stock by 2) and set order 9 to shipped.', hint: "BEGIN;\nUPDATE products SET stock = stock - 2 WHERE name = 'Backpack';\nUPDATE orders SET status = 'shipped' WHERE id = 9;\nCOMMIT;", ok: c => c.q('SELECT stock FROM products WHERE id=4')[0][0] === 6 && c.q('SELECT status FROM orders WHERE id=9')[0][0] === 'shipped' && /commit|end/i.test(c.sql) } ] } ] },
  { name: 'Going further', lessons: [
    { id: 'subquery', title: 'A query inside a query', about: 'A query can use the answer of another. WITH gives an inner query a name, which keeps long questions readable.', refs: ['subquery', 'with', 'exists'], tasks: [
      { do: 'Show the names of products that cost more than the average price.', hint: 'SELECT name FROM products WHERE price > (SELECT AVG(price) FROM products);' },
      { do: 'Show the names of products that nobody has ordered in a delivered order.', hint: "SELECT name FROM products WHERE id NOT IN (SELECT i.product_id FROM items i JOIN orders o ON o.id = i.order_id WHERE o.status = 'delivered');" },
      { do: 'Using WITH, work out each order\'s total, then show the average of those totals.', hint: 'WITH totals AS (\n  SELECT i.order_id, SUM(p.price * i.qty) AS total\n  FROM items i JOIN products p ON p.id = i.product_id\n  GROUP BY i.order_id\n)\nSELECT AVG(total) FROM totals;', uses: /\bwith\b/i } ] },
    { id: 'window', title: 'Rank and compare rows', about: 'A window function looks at other rows without squashing them into groups. RANK gives positions, and SUM with OVER keeps a running total.', refs: ['window', 'rank', 'order-by'], tasks: [
      { do: 'Show staff names, salaries and their rank by salary, highest first. Equal salaries share a rank.', hint: 'SELECT name, salary, RANK() OVER (ORDER BY salary DESC) FROM staff;' },
      { do: 'Show each product\'s name, category, price and the average price of its category.', hint: 'SELECT name, category, price, AVG(price) OVER (PARTITION BY category) FROM products;' } ] },
    { id: 'mission', title: 'Report to the boss', about: 'No step-by-step help here. The director wants three numbers before lunch.', refs: ['join', 'date-functions', 'group-by'], tasks: [
      { do: 'Show sales value for each month, without cancelled orders. Two columns: the month as 2026-01, and the total. Oldest first.', hint: "SELECT strftime('%Y-%m', o.ordered) AS month, SUM(p.price * i.qty) AS total\nFROM orders o JOIN items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id\nWHERE o.status <> 'cancelled'\nGROUP BY month ORDER BY month;", order: true },
      { do: 'Show the name of the product with the most units ordered, and how many.', hint: 'SELECT p.name, SUM(i.qty) AS units FROM items i JOIN products p ON p.id = i.product_id GROUP BY p.id ORDER BY units DESC LIMIT 1;' },
      { do: 'Show the city that spent the most, ignoring cancelled orders, and the amount.', hint: "SELECT c.city, SUM(p.price * i.qty) AS spent FROM customers c JOIN orders o ON o.customer_id = c.id JOIN items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id WHERE o.status <> 'cancelled' GROUP BY c.city ORDER BY spent DESC LIMIT 1;" } ] } ] },
];
if (typeof module !== 'undefined') module.exports = { SQL_LINES };
