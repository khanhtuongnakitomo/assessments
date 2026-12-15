-- LECTURE 7   /   16   /   Average by country
-- Return country and avg_price for each country. Do not round.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 16   |   npm run hint -- 16
--
-- Write one query below. Replace it on your next try.

SELECT country, AVG(price) AS avg_price FROM drinks group by country;