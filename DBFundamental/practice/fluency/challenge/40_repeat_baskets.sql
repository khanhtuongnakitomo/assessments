-- 40 / CHALLENGE / Shop / Repeat baskets
--
-- Find product pairs appearing together on at least two distinct paid orders.
-- Return first_id, second_id, shared_orders with smaller product ID first. Sort
-- by shared_orders descending, then first_id, second_id ascending.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 40
-- Help: npm run hint -- 40    Solution: npm run answer -- 40
--
-- One SQL query below.

SELECT l1.product_id as first_id from lines l1
INNER JOIN Lines l2 ON l1.product_id < l2.product_id 







ORDER BY shared_orders DESC, first_id, second_id ASC
