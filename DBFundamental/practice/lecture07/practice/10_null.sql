-- LECTURE 7   /   10   /   Find missing data
-- Use specials(drink_name, note). Show drink_name where note is missing (NULL).
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 10   |   npm run hint -- 10
--
-- Write one query below. Replace it on your next try.

SELECT drink_name FROM specials
WHERE note is NULL;