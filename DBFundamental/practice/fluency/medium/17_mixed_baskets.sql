-- 17 / MEDIUM / Shop / Mixed baskets
--
-- Return order_id for paid orders containing products from at least two
-- departments.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 17
-- Help: npm run hint -- 17    Solution: npm run answer -- 17
--
-- One SQL query below.

SELECT order_id
FROM orders JOIN lines USING(order_id) JOIN products USING (product_id)
WHERE status = 'paid'
GROUP BY order_id
HAVING COUNT(DISTINCT department) >= 2;
