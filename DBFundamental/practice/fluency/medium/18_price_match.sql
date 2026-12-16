-- 18 / MEDIUM / Shop / Price match
--
-- For every product at the same list price as Mug, excluding Mug itself, show
-- product_id, product_name. Assume one Mug.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 18
-- Help: npm run hint -- 18    Solution: npm run answer -- 18
--
-- One SQL query below.

SELECT product_id, product_name
FROM products
WHERE product_name != 'Mug' AND list_price = ANY ( 
  SELECT list_price FROM products WHERE product_name = 'Mug' );
