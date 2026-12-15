-- LECTURE 7   /   08   /   Find part of a name
-- Return drink_name for names containing lowercase a anywhere.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 8   |   npm run hint -- 8
--
-- Write one query below. Replace it on your next try.

SELECT drink_name
FROM drinks
WHERE drink_name LIKE '%a%';