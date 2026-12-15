-- LECTURE 7   /   05   /   Combine columns and a filter
-- Show only drink_name for drinks in the tea category.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 5   |   npm run hint -- 5
--
-- Write one query below. Replace it on your next try.

SELECT drink_name
FROM drinks
WHERE category = 'tea';