-- 01 / EASY / Shop / P names
--
-- Products beginning with uppercase P. Return product_name, list_price sorted by
-- name.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 1
-- Help: npm run hint -- 1    Solution: npm run answer -- 1
--
-- One SQL query below.

SELECT product_name,list_price
FROM products
WHERE product_name LIKE 'P%'
ORDER BY product_name, list_price;
