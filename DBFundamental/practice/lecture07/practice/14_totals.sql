-- LECTURE 7   /   14   /   Summarize the menu
-- Return a single row with drink_count, total_price, cheapest, priciest for all drinks.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 14   |   npm run hint -- 14
--
-- Write one query below. Replace it on your next try.

SELECT COUNT(drink_name) AS drink_count, SUM(price) AS total_price, MIN(price) AS cheapest, MAX(price) AS priciest FROM drinks;