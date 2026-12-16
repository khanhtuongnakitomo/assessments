-- 03 / EASY / Shop / Unknown city
--
-- Return customer_id, customer_name for customers missing their city.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 3
-- Help: npm run hint -- 3    Solution: npm run answer -- 3
--
-- One SQL query below.

SELECT customer_id, customer_name
FROM customers
WHERE city is NULL;
