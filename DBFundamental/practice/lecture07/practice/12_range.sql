-- LECTURE 7   /   12   /   Sort a price range
-- Return drink_name, price for prices 4 through 6 inclusive. Sort by price descending, then drink_name ascending.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 12   |   npm run hint -- 12
--
-- Write one query below. Replace it on your next try.

SELECT drink_name, price FROM drinks
WHERE price BETWEEN 4 AND 6 ORDER BY price DESC , drink_name ASC;