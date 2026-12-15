-- LECTURE 7   /   11   /   Remove duplicates
-- List each country once as origin. Sort origin alphabetically.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 11   |   npm run hint -- 11
--
-- Write one query below. Replace it on your next try.

SELECT DISTINCT country as origin FROM drinks order by country;