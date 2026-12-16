-- 15 / MEDIUM / Shop / Order totals
--
-- Return order_id, amount for paid orders worth at least 20. Sort by amount
-- descending then order_id ascending.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 15
-- Help: npm run hint -- 15    Solution: npm run answer -- 15
--
-- One SQL query below.

SELECT order_id, SUM(qty*unit_price) AS amount
FROM orders JOIN lines USING(order_id)
WHERE status='paid'
GROUP BY order_id
HAVING SUM(qty*unit_price) >=20
ORDER BY amount DESC, order_id ASC;
