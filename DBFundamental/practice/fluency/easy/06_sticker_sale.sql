-- 06 / EASY / Shop / Sticker sale
--
-- Show product_name, sale_price after a 15% discount on Home products. Round to
-- two decimal places.
--
-- customers(customer_id, customer_name, city)  City can be NULL.
-- orders(order_id, customer_id, ordered_on DATE, status)  paid / pending / cancelled
-- lines(order_id, product_id, qty, unit_price)  One row per product per order.
-- products(product_id, product_name, department, list_price)
-- Actual sales use qty * unit_price. Names can repeat.
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 6
-- Help: npm run hint -- 6    Solution: npm run answer -- 6
--
-- One SQL query below.

SELECT product_name, ROUND(list_price*0.85,2) AS sale_price
FROM products
WHERE department = 'Home';
