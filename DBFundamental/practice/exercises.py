"""Exercise bank for the 31271 SQL online test (weeks 7-10).

db "pvfc"    = lecture-style names   (customerid, productstandardprice, orderline_t ...)
db "pvfc_ca" = class-activity names  (customer_id, standard_price, orderline_t ...)

ordered=True  -> your rows must come back in the same order (the question asks for a sort).
ordered=False -> any row order is accepted.
"""

EXERCISES = [
    # ------------------------------------------------------------------ Week 7: simple queries
    dict(id="w07_01", db="pvfc", ordered=False,
         q="List the description, finish and standard price of every product.",
         sol="SELECT productdescription, productfinish, productstandardprice FROM product_t;"),
    dict(id="w07_02", db="pvfc", ordered=True,
         q="List the different product finishes (each once), sorted A-Z. Ignore products with no finish.",
         sol="SELECT DISTINCT productfinish FROM product_t WHERE productfinish IS NOT NULL ORDER BY productfinish;"),
    dict(id="w07_03", db="pvfc", ordered=False,
         q="Show description, finish and price of products priced more than $275.",
         sol="SELECT productdescription, productfinish, productstandardprice FROM product_t WHERE productstandardprice > 275;"),
    dict(id="w07_04", db="pvfc", ordered=False,
         q="Show Oak products. Name the columns name and price (description and standard price).",
         sol="SELECT productdescription AS name, productstandardprice AS price FROM product_t WHERE productfinish = 'Oak';"),
    dict(id="w07_05", db="pvfc", ordered=False,
         q="Show description, finish and price of products priced between $200 and $300 (inclusive).",
         sol="SELECT productdescription, productfinish, productstandardprice FROM product_t WHERE productstandardprice BETWEEN 200 AND 300;"),
    dict(id="w07_06", db="pvfc", ordered=False,
         q="Show description, finish and price of Desks or Tables (description ends with Desk or Table) that cost more than $300.",
         sol="SELECT productdescription, productfinish, productstandardprice FROM product_t WHERE (productdescription LIKE '%Desk' OR productdescription LIKE '%Table') AND productstandardprice > 300;"),
    dict(id="w07_07", db="pvfc", ordered=False,
         q="Show name, city and state of customers in FL, TX, CA or HI (use IN).",
         sol="SELECT customername, customercity, customerstate FROM customer_t WHERE customerstate IN ('FL','TX','CA','HI');"),
    dict(id="w07_08", db="pvfc", ordered=True,
         q="Show customer name, city and state, sorted by state, then by customer name.",
         sol="SELECT customername, customercity, customerstate FROM customer_t ORDER BY customerstate, customername;"),
    dict(id="w07_09", db="pvfc", ordered=False,
         q="Show the average standard price of all products rounded to 2 decimals. Name the column avg_price.",
         sol="SELECT ROUND(AVG(productstandardprice), 2) AS avg_price FROM product_t;"),
    dict(id="w07_10", db="pvfc", ordered=False,
         q="How many products have a (non-null) description? Name the column total.",
         sol="SELECT COUNT(productdescription) AS total FROM product_t;"),
    dict(id="w07_11", db="pvfc", ordered=False,
         q="Show each state and the number of customers in it. Columns: customerstate, num_customers.",
         sol="SELECT customerstate, COUNT(*) AS num_customers FROM customer_t GROUP BY customerstate;"),
    dict(id="w07_12", db="pvfc", ordered=False,
         q="Show the states with more than one customer, with the count. Columns: customerstate, num_customers.",
         sol="SELECT customerstate, COUNT(*) AS num_customers FROM customer_t GROUP BY customerstate HAVING COUNT(*) > 1;"),
    dict(id="w07_13", db="pvfc", ordered=True,
         q="For each finish (ignore NULL finishes) show the number of products, the cheapest and the dearest price. "
           "Columns: productfinish, product_count, lowest_price, highest_price. Sort by product_count descending, then finish.",
         sol="SELECT productfinish, COUNT(*) AS product_count, MIN(productstandardprice) AS lowest_price, MAX(productstandardprice) AS highest_price "
             "FROM product_t WHERE productfinish IS NOT NULL GROUP BY productfinish ORDER BY product_count DESC, productfinish;"),
    dict(id="w07_14", db="pvfc_ca", ordered=True,
         q="For each product line, show productline_id and the average standard price rounded to 2 decimals (avg_price), "
           "only for lines whose average is above 300. Sort by avg_price descending.",
         sol="SELECT productline_id, ROUND(AVG(standard_price), 2) AS avg_price FROM product_t GROUP BY productline_id "
             "HAVING AVG(standard_price) > 300 ORDER BY avg_price DESC;"),
    dict(id="w07_15", db="pvfc_ca", ordered=True,
         q="List product_description, standard_price and a column price_band that says 'High' if the price is 500 or more, "
           "'Medium' if 250 or more, otherwise 'Low'. Sort by standard_price descending, then product_description.",
         sol="SELECT product_description, standard_price, CASE WHEN standard_price >= 500 THEN 'High' WHEN standard_price >= 250 THEN 'Medium' ELSE 'Low' END AS price_band "
             "FROM product_t ORDER BY standard_price DESC, product_description;"),

    # ------------------------------------------------------------------ Week 8: joins
    dict(id="w08_01", db="pvfc", ordered=True,
         q="List customerid, customername and orderid for every order (inner join). Sort by orderid.",
         sol="SELECT c.customerid, c.customername, o.orderid FROM customer_t c INNER JOIN order_t o ON c.customerid = o.customerid ORDER BY o.orderid;"),
    dict(id="w08_02", db="pvfc", ordered=True,
         q="What are the order ids and order dates of customer 'Eastern Furniture'? Columns: orderid, orderdate. Sort by orderid.",
         sol="SELECT o.orderid, o.orderdate FROM customer_t c JOIN order_t o ON c.customerid = o.customerid WHERE c.customername = 'Eastern Furniture' ORDER BY o.orderid;"),
    dict(id="w08_03", db="pvfc", ordered=True,
         q="For 'Eastern Furniture' show orderid, orderdate, productid and productdescription for every order line. Sort by orderid, productid.",
         sol="SELECT o.orderid, o.orderdate, p.productid, p.productdescription FROM customer_t c JOIN order_t o ON c.customerid = o.customerid "
             "JOIN orderline_t ol ON o.orderid = ol.orderid JOIN product_t p ON ol.productid = p.productid "
             "WHERE c.customername = 'Eastern Furniture' ORDER BY o.orderid, p.productid;"),
    dict(id="w08_04", db="pvfc", ordered=True,
         q="Invoice for order 4: customerid, customername, orderid, productdescription and price "
           "(productstandardprice * orderedquantity, named price). Sort by productdescription.",
         sol="SELECT c.customerid, c.customername, o.orderid, p.productdescription, p.productstandardprice * ol.orderedquantity AS price "
             "FROM customer_t c JOIN order_t o ON c.customerid = o.customerid JOIN orderline_t ol ON o.orderid = ol.orderid "
             "JOIN product_t p ON ol.productid = p.productid WHERE o.orderid = 4 ORDER BY p.productdescription;"),
    dict(id="w08_05", db="pvfc", ordered=True,
         q="List every customer with their orders, including customers with no orders (LEFT JOIN). "
           "Columns: customerid, customername, orderid. Sort by customerid, then orderid.",
         sol="SELECT c.customerid, c.customername, o.orderid FROM customer_t c LEFT JOIN order_t o ON c.customerid = o.customerid ORDER BY c.customerid, o.orderid;"),
    dict(id="w08_06", db="pvfc", ordered=True,
         q="Show each employee's name and their manager's name (call it manager). Include employees with no manager. Sort by employee name.",
         sol="SELECT e.employeename, m.employeename AS manager FROM employee_t e LEFT JOIN employee_t m ON e.managerid = m.employeeid ORDER BY e.employeename;"),
    dict(id="w08_07", db="pvfc", ordered=True,
         q="What is the name of the supervisor (manager) of Jim Jason? Column: manager.",
         sol="SELECT m.employeename AS manager FROM employee_t e JOIN employee_t m ON e.managerid = m.employeeid WHERE e.employeename = 'Jim Jason';"),
    dict(id="w08_08", db="pvfc", ordered=True,
         q="For each customer that has placed orders, show customername and the number of orders (num_orders). "
           "Sort by num_orders descending, then customername.",
         sol="SELECT c.customername, COUNT(o.orderid) AS num_orders FROM customer_t c JOIN order_t o ON c.customerid = o.customerid "
             "GROUP BY c.customerid, c.customername ORDER BY num_orders DESC, c.customername;"),
    dict(id="w08_09", db="pvfc_ca", ordered=True,
         q="List customer_id, customer_name, order_id, order_date for customers and the orders they placed "
           "(only matching pairs). Sort by order_id.",
         sol="SELECT c.customer_id, c.customer_name, o.order_id, o.order_date FROM customer_t AS c INNER JOIN order_t AS o ON c.customer_id = o.customer_id ORDER BY o.order_id;"),
    dict(id="w08_10", db="pvfc_ca", ordered=True,
         q="For each order show order_id and the total value of the order (sum of standard_price * ordered_quantity) named total_value. "
           "Sort by total_value descending, then order_id.",
         sol="SELECT ol.order_id, SUM(p.standard_price * ol.ordered_quantity) AS total_value FROM orderline_t ol JOIN product_t p ON ol.product_id = p.product_id "
             "GROUP BY ol.order_id ORDER BY total_value DESC, ol.order_id;"),
    dict(id="w08_11", db="pvfc_ca", ordered=True,
         q="Show productline_name and the number of products in each line (product_count), including lines with no products. Sort by productline_name.",
         sol="SELECT pl.productline_name, COUNT(p.product_id) AS product_count FROM productline_t pl LEFT JOIN product_t p ON pl.productline_id = p.productline_id "
             "GROUP BY pl.productline_id, pl.productline_name ORDER BY pl.productline_name;"),
    dict(id="w08_12", db="pvfc_ca", ordered=True,
         q="List the names of customers who ordered a product with finish 'Natural Ash' (each customer once). Sort by name.",
         sol="SELECT DISTINCT c.customer_name FROM customer_t c JOIN order_t o ON c.customer_id = o.customer_id JOIN orderline_t ol ON o.order_id = ol.order_id "
             "JOIN product_t p ON ol.product_id = p.product_id WHERE p.product_finish = 'Natural Ash' ORDER BY c.customer_name;"),
    dict(id="w08_13", db="pvfc_ca", ordered=True,
         q="Find pairs of different products that have the same finish. Show id_a, product_a, id_b, product_b, with id_a < id_b. Sort by id_a, id_b.",
         sol="SELECT a.product_id AS id_a, a.product_description AS product_a, b.product_id AS id_b, b.product_description AS product_b "
             "FROM product_t a JOIN product_t b ON a.product_finish = b.product_finish AND a.product_id < b.product_id ORDER BY id_a, id_b;"),
    dict(id="w08_14", db="pvfc", ordered=True,
         q="Using UNION, list every customer state and every employee state (each once). Column: state. Sort A-Z.",
         sol="SELECT customerstate AS state FROM customer_t UNION SELECT employeestate FROM employee_t ORDER BY state;"),

    # ------------------------------------------------------------------ Week 9: subqueries
    dict(id="w09_01", db="pvfc", ordered=False,
         q="What is the description and price of the most expensive product? (use a subquery)",
         sol="SELECT productdescription, productstandardprice FROM product_t WHERE productstandardprice = (SELECT MAX(productstandardprice) FROM product_t);"),
    dict(id="w09_02", db="pvfc", ordered=False,
         q="Same question using >= ALL.",
         sol="SELECT productdescription, productstandardprice FROM product_t WHERE productstandardprice >= ALL (SELECT productstandardprice FROM product_t);"),
    dict(id="w09_03", db="pvfc", ordered=True,
         q="What are the names of customers who have placed orders? Use IN. Sort by name.",
         sol="SELECT customername FROM customer_t WHERE customerid IN (SELECT customerid FROM order_t) ORDER BY customername;"),
    dict(id="w09_04", db="pvfc", ordered=False,
         q="What are the name and address of the customer who placed order number 20? Columns: customername, customeraddress, customercity, customerstate, customerpostalcode.",
         sol="SELECT customername, customeraddress, customercity, customerstate, customerpostalcode FROM customer_t WHERE customerid = (SELECT customerid FROM order_t WHERE orderid = 20);"),
    dict(id="w09_05", db="pvfc", ordered=True,
         q="Show customerid, customername and customerpostalcode of customer 16 and every customer in the same postal code. Sort by customerid.",
         sol="SELECT customerid, customername, customerpostalcode FROM customer_t WHERE customerpostalcode = (SELECT customerpostalcode FROM customer_t WHERE customerid = 16) ORDER BY customerid;"),
    dict(id="w09_06", db="pvfc", ordered=True,
         q="List names of all employees who manage someone with skill BS12. Each manager once. Sort by name.",
         sol="SELECT DISTINCT employeename FROM employee_t WHERE employeeid IN (SELECT managerid FROM employee_t WHERE employeeid IN (SELECT employeeid FROM employskills_t WHERE skillid = 'BS12')) ORDER BY employeename;"),
    dict(id="w09_07", db="pvfc", ordered=True,
         q="Show employeeid and employeename of employees who do NOT have the skill 'Router'. Sort by employeeid.",
         sol="SELECT employeeid, employeename FROM employee_t WHERE employeeid NOT IN (SELECT employeeid FROM employskills_t WHERE skillid = (SELECT skillid FROM skill_t WHERE skilldescription = 'Router')) ORDER BY employeeid;"),
    dict(id="w09_08", db="pvfc", ordered=False,
         q="How many raw materials are supplied by 'Pebbles Hardware'? Column: numberofrawmaterials.",
         sol="SELECT COUNT(*) AS numberofrawmaterials FROM rawmaterial_t WHERE materialid IN (SELECT materialid FROM supplies_t WHERE vendorid = (SELECT vendorid FROM vendor_t WHERE vendorname = 'Pebbles Hardware'));"),
    dict(id="w09_09", db="pvfc_ca", ordered=False,
         q="What is the description and price of the least expensive product?",
         sol="SELECT product_description, standard_price FROM product_t WHERE standard_price = (SELECT MIN(standard_price) FROM product_t);"),
    dict(id="w09_10", db="pvfc_ca", ordered=True,
         q="List the names of all customers who have ordered the product 'Coffee Table'. Sort by name.",
         sol="SELECT customer_name FROM customer_t WHERE customer_id IN (SELECT customer_id FROM order_t WHERE order_id IN (SELECT order_id FROM orderline_t WHERE product_id = (SELECT product_id FROM product_t WHERE product_description = 'Coffee Table'))) ORDER BY customer_name;"),
    dict(id="w09_11", db="pvfc_ca", ordered=True,
         q="Which customers have never placed an order? Show customer_name and customer_city. Sort by name.",
         sol="SELECT customer_name, customer_city FROM customer_t WHERE customer_id NOT IN (SELECT customer_id FROM order_t) ORDER BY customer_name;"),
    dict(id="w09_12", db="pvfc_ca", ordered=True,
         q="Show product_description and productline_id of every product that has never been ordered. Sort by description.",
         sol="SELECT product_description, productline_id FROM product_t WHERE product_id NOT IN (SELECT product_id FROM orderline_t) ORDER BY product_description;"),
    dict(id="w09_13", db="pvfc_ca", ordered=False,
         q="Which product holds the record for the largest quantity on a single order line? Show product_description.",
         sol="SELECT product_description FROM product_t WHERE product_id IN (SELECT product_id FROM orderline_t WHERE ordered_quantity >= ALL (SELECT ordered_quantity FROM orderline_t));"),
    dict(id="w09_14", db="pvfc_ca", ordered=True,
         q="Find every product priced lower than at least one product of the 'Classic Furniture' line. "
           "Show product_description, standard_price. Sort by standard_price, then description.",
         sol="SELECT product_description, standard_price FROM product_t WHERE standard_price < ANY (SELECT standard_price FROM product_t WHERE productline_id = (SELECT productline_id FROM productline_t WHERE productline_name = 'Classic Furniture')) ORDER BY standard_price, product_description;"),
    dict(id="w09_15", db="pvfc_ca", ordered=False,
         q="How many products are priced above the average standard price? Column: product_count.",
         sol="SELECT COUNT(*) AS product_count FROM product_t WHERE standard_price > (SELECT AVG(standard_price) FROM product_t);"),
    dict(id="w09_16", db="pvfc_ca", ordered=True,
         q="Which product lines contain MORE products than the 'Classic Furniture' line? Show productline_id and product_count. Sort by productline_id.",
         sol="SELECT productline_id, COUNT(*) AS product_count FROM product_t GROUP BY productline_id HAVING COUNT(*) > (SELECT COUNT(*) FROM product_t WHERE productline_id = (SELECT productline_id FROM productline_t WHERE productline_name = 'Classic Furniture')) ORDER BY productline_id;"),
    dict(id="w09_17", db="pvfc_ca", ordered=True,
         q="For customers who placed more than one order, show customer_name and number_of_orders. Use a derived table (subquery in FROM). Sort by name.",
         sol="SELECT c.customer_name, t.number_of_orders FROM customer_t c JOIN (SELECT customer_id, COUNT(*) AS number_of_orders FROM order_t GROUP BY customer_id) t ON c.customer_id = t.customer_id WHERE t.number_of_orders > 1 ORDER BY c.customer_name;"),

    # ------------------------------------------------------------------ Week 10: correlated subqueries
    dict(id="w10_01", db="pvfc", ordered=True,
         q="List description, price and finish of products priced above the average price of Oak products. Sort by finish, then description.",
         sol="SELECT productdescription, productstandardprice, productfinish FROM product_t WHERE productstandardprice > (SELECT AVG(productstandardprice) FROM product_t WHERE productfinish = 'Oak') ORDER BY productfinish, productdescription;"),
    dict(id="w10_02", db="pvfc", ordered=True,
         q="List description, price and finish of products priced above the average price of products with the SAME finish. Sort by finish, then description.",
         sol="SELECT a.productdescription, a.productstandardprice, a.productfinish FROM product_t a WHERE a.productstandardprice > (SELECT AVG(b.productstandardprice) FROM product_t b WHERE b.productfinish = a.productfinish) ORDER BY a.productfinish, a.productdescription;"),
    dict(id="w10_03", db="pvfc", ordered=True,
         q="Show all order ids that include furniture finished in Oak, using a correlated subquery with EXISTS. Sort by orderid.",
         sol="SELECT DISTINCT ol.orderid FROM orderline_t ol WHERE EXISTS (SELECT * FROM product_t p WHERE p.productid = ol.productid AND p.productfinish = 'Oak') ORDER BY ol.orderid;"),
    dict(id="w10_04", db="pvfc", ordered=True,
         q="Show the average price (rounded to whole dollars, column averageprice) of products finished in Oak, Pine and Walnut, per finish, "
           "using a subquery in FROM. Columns: productfinish, averageprice. Sort by productfinish.",
         sol="SELECT a.productfinish, a.averageprice FROM (SELECT productfinish, ROUND(AVG(productstandardprice)) AS averageprice FROM product_t WHERE productfinish IN ('Oak','Pine','Walnut') GROUP BY productfinish) AS a ORDER BY a.productfinish;"),
    dict(id="w10_05", db="pvfc", ordered=True,
         q="Show productdescription, productstandardprice and avgprice (overall average price, rounded to whole dollars) for products priced above that average, "
           "using a derived table. Sort by price descending, then description.",
         sol="SELECT productdescription, productstandardprice, avgprice FROM (SELECT ROUND(AVG(productstandardprice)) AS avgprice FROM product_t) tavg, product_t WHERE productstandardprice > avgprice ORDER BY productstandardprice DESC, productdescription;"),
    dict(id="w10_06", db="pvfc", ordered=True,
         q="List every product (productdescription; include all products) and the number of distinct orders it appears in (times_ordered). "
           "Sort by times_ordered descending, then productid.",
         sol="SELECT p.productdescription, (SELECT COUNT(DISTINCT ol.orderid) FROM orderline_t ol WHERE ol.productid = p.productid) AS times_ordered FROM product_t p ORDER BY times_ordered DESC, p.productid;"),
    dict(id="w10_07", db="pvfc_ca", ordered=True,
         q="List products whose standard_price is above the average standard_price of products in the SAME product line. "
           "Show product_description and standard_price. Sort by description.",
         sol="SELECT p.product_description, p.standard_price FROM product_t AS p WHERE p.standard_price > (SELECT AVG(q.standard_price) FROM product_t AS q WHERE q.productline_id = p.productline_id) ORDER BY p.product_description;"),
    dict(id="w10_08", db="pvfc_ca", ordered=True,
         q="Return customer_id and customer_name of every customer who has never placed an order (use NOT EXISTS). Sort by customer_id.",
         sol="SELECT c.customer_id, c.customer_name FROM customer_t AS c WHERE NOT EXISTS (SELECT 1 FROM order_t AS o WHERE o.customer_id = c.customer_id) ORDER BY c.customer_id;"),
    dict(id="w10_09", db="pvfc_ca", ordered=True,
         q="List product_description of every product that appears in no order line (NOT EXISTS). Sort by description.",
         sol="SELECT p.product_description FROM product_t AS p WHERE NOT EXISTS (SELECT 1 FROM orderline_t AS ol WHERE ol.product_id = p.product_id) ORDER BY p.product_description;"),
    dict(id="w10_10", db="pvfc_ca", ordered=True,
         q="List order_id of every order containing at least one 'Cherry' product AND at least one 'White Oak' product. Sort by order_id.",
         sol="SELECT o.order_id FROM order_t o WHERE EXISTS (SELECT 1 FROM orderline_t ol JOIN product_t p ON ol.product_id = p.product_id WHERE ol.order_id = o.order_id AND p.product_finish = 'Cherry') "
             "AND EXISTS (SELECT 1 FROM orderline_t ol JOIN product_t p ON ol.product_id = p.product_id WHERE ol.order_id = o.order_id AND p.product_finish = 'White Oak') ORDER BY o.order_id;"),
    dict(id="w10_11", db="pvfc_ca", ordered=True,
         q="Show customer_id and customer_name of customers who ordered both product 4 and product 7 on the same order. Sort by customer_id.",
         sol="SELECT DISTINCT c.customer_id, c.customer_name FROM customer_t c JOIN order_t o ON c.customer_id = o.customer_id JOIN orderline_t ol ON o.order_id = ol.order_id "
             "WHERE ol.product_id = 4 AND EXISTS (SELECT 1 FROM orderline_t ol2 WHERE ol2.order_id = o.order_id AND ol2.product_id = 7) ORDER BY c.customer_id;"),
    dict(id="w10_12", db="pvfc_ca", ordered=True,
         q="Find departments that have NO employees. Show department_id, department_name. (Try NOT IN first and see why it returns nothing.)",
         sol="SELECT d.department_id, d.department_name FROM department_t d WHERE NOT EXISTS (SELECT 1 FROM employee_t e WHERE e.department_id = d.department_id) ORDER BY d.department_id;"),
    dict(id="w10_13", db="pvfc_ca", ordered=True,
         q="Find employees whose salary is higher than the average salary of their own department. Show employee_name, salary, department_id. Sort by employee_name.",
         sol="SELECT e1.employee_name, e1.salary, e1.department_id FROM employee_t e1 WHERE e1.salary > (SELECT AVG(e2.salary) FROM employee_t e2 WHERE e2.department_id = e1.department_id) ORDER BY e1.employee_name;"),
    dict(id="w10_14", db="pvfc_ca", ordered=True,
         q="For each product show product_description, standard_price, and price_spread = its price minus the cheapest price in its product line. "
           "Sort by price_spread descending, then description.",
         sol="SELECT p.product_description, p.standard_price, p.standard_price - (SELECT MIN(q.standard_price) FROM product_t q WHERE q.productline_id = p.productline_id) AS price_spread "
             "FROM product_t p ORDER BY price_spread DESC, p.product_description;"),
]

BY_ID = {e["id"]: e for e in EXERCISES}
