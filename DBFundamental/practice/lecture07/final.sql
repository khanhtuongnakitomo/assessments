-- LECTURE 7   /   20   /   Final challenge
-- For coffee costing at least 4, keep countries with at least two qualifying drinks. Return country, drink_count, avg_price rounded to 2 decimals. Sort by avg_price descending, then country ascending.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 20   |   npm run hint -- 20
--
-- Write one query below. Replace it on your next try.

SELECT country, COUNT(drink_name) as drink_count , ROUND(AVG(price),2)  as avg_price
FROM drinks 
WHERE category = 'coffee' AND price >= 4
GROUP BY country
HAVING COUNT(*) >=2
ORDER BY avg_price DESC, country ASC;