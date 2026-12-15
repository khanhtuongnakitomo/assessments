-- LECTURE 7   /   18   /   Filter before counting
-- For drinks cheaper than 6, return country, budget_count for countries with at least two such drinks.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 18   |   npm run hint -- 18
--
-- Write one query below. Replace it on your next try.

SELECT country, COUNT(price) As budget_count
FROM drinks
WHERE price < 6
GROUP BY country
HAVING COUNT(*) >= 2 