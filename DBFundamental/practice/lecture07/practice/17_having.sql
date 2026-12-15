-- LECTURE 7   /   17   /   Exclude small groups
-- Return country and unrounded avg_price only for countries with at least two drinks.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 17   |   npm run hint -- 17
--
-- Write one query below. Replace it on your next try.

SELECT country, AVG(price) AS avg_price FROM drinks group by country HAVING COUNT(drink_name) >=2;