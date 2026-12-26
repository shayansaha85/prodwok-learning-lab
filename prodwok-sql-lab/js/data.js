/* The practice database. Free practice and every lesson start from this. */
const SQL_SEED = `
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, joined TEXT);
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT, price REAL, stock INTEGER);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), ordered TEXT, status TEXT);
CREATE TABLE items (order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id), qty INTEGER);
CREATE TABLE staff (id INTEGER PRIMARY KEY, name TEXT, role TEXT, salary INTEGER, manager_id INTEGER);
INSERT INTO customers VALUES (1,'Asha','Pune','2025-01-12'),(2,'Ben','London','2025-02-03'),(3,'Chen','Singapore','2025-02-20'),(4,'Diego','Madrid','2025-04-08'),(5,'Ella','Berlin','2025-05-15'),(6,'Farah','Pune','2025-07-01'),(7,'Gita','Mumbai','2025-09-10'),(8,'Hugo',NULL,'2025-11-23');
INSERT INTO products VALUES (1,'Notebook','Stationery',4.5,120),(2,'Pen','Stationery',1.2,400),(3,'Desk lamp','Lighting',29,15),(4,'Backpack','Bags',55,8),(5,'Water bottle','Kitchen',12,60),(6,'Mug','Kitchen',8,0),(7,'Floor lamp','Lighting',89,3),(8,'Tote bag','Bags',10,75);
INSERT INTO orders VALUES (1,1,'2026-01-05','delivered'),(2,2,'2026-01-09','delivered'),(3,1,'2026-01-20','delivered'),(4,3,'2026-02-02','cancelled'),(5,5,'2026-02-11','delivered'),(6,6,'2026-02-14','delivered'),(7,2,'2026-03-01','shipped'),(8,1,'2026-03-08','shipped'),(9,4,'2026-03-15','pending');
INSERT INTO items VALUES (1,1,3),(1,2,10),(2,4,1),(3,3,1),(3,5,2),(4,7,1),(5,1,5),(5,8,2),(6,6,4),(7,3,2),(7,2,5),(8,4,1),(8,1,2),(9,5,1),(9,8,3);
INSERT INTO staff VALUES (1,'Meera','Director',120000,NULL),(2,'Omar','Sales lead',72000,1),(3,'Priya','Sales',48000,2),(4,'Sam','Sales',45000,2),(5,'Tara','Tech lead',95000,1),(6,'Uma','Engineer',78000,5),(7,'Vik','Engineer',78000,5);`;
if (typeof module !== 'undefined') module.exports = { SQL_SEED };
