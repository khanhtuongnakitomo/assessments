-- LECTURE 7   /   06   /   AND, OR and parentheses
-- Return drink_name for drinks from Italy or Australia that cost at least 6.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 6   |   npm run hint -- 6
--
-- Write one query below. Replace it on your next try.

SELECT drink_name
FROM drinks
WHERE ( country='Italy' or country ='Australia') AND price >= 6;