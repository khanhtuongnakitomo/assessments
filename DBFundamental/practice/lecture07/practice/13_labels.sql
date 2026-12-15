-- LECTURE 7   /   13   /   Calculate a new price
-- Return drink_name and price increased by 10% as new_price, rounded to 2 decimal places.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 13   |   npm run hint -- 13
--
-- Write one query below. Replace it on your next try.

SELECT drink_name, ROUND(price*1.10,2) AS new_price FROM drinks