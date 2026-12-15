-- LECTURE 7   /   04   /   Compare numbers
-- Show drink_name and price for drinks costing less than 6.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 4   |   npm run hint -- 4
--
-- Write one query below. Replace it on your next try.

SELECT drink_name, price
FROM drinks
WHERE price < 6;