-- 08 / EASY / Shop / Unsettled
--
-- Show order_id, status for cancelled or pending orders sorted newest first, then
-- order_id ascending.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 8
-- Help: npm run hint -- 8    Solution: npm run answer -- 8
--
-- One SQL query below.

SELECT order_id,status
FROM orders
WHERE status = 'cancelled' OR status = 'pending'
ORDER BY ordered_on DESC, order_id ASC;
