-- 21 / HARD / Shop / Zero spend
--
-- For every customer return customer_id, customer_name, spent across paid orders,
-- zero if none. Sort by customer_id.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 21
-- Help: npm run hint -- 21    Solution: npm run answer -- 21
--
-- One SQL query below.

SELECT customer_id, customer_name, SUM(qty*unit_price) AS spent
FROM customers JOIN orders USING(customer_id)
  JOIN lines USING(order_id)
GROUP BY customer_name
ORDER BY customer_id;
