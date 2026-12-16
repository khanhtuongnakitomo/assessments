-- 13 / MEDIUM / Shop / Busy cities
--
-- For each known city with at least two registered customers show city,
-- customer_count.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 13
-- Help: npm run hint -- 13    Solution: npm run answer -- 13
--
-- One SQL query below.

SELECT city, COUNT(*) AS customer_count
FROM customers
WHERE city is NOT NULL
GROUP BY city
HAVING COUNT(*) >= 2;
