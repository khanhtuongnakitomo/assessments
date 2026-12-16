-- 09 / EASY / Shop / Price spread
--
-- For each department return department, lowest, highest list prices.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 9
-- Help: npm run hint -- 9    Solution: npm run answer -- 9
--
-- One SQL query below.

SELECT department, MIN(list_price) AS lowest,MAX(list_price) AS highest
FROM products
GROUP BY department;
