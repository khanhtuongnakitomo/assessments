-- LECTURE 7   /   09   /   Match one character
-- Return drink_name for four-letter names ending in t.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 9   |   npm run hint -- 9
--
-- Write one query below. Replace it on your next try.

SELECT drink_name FROM drinks
WHERE drink_name LIKE '___t';