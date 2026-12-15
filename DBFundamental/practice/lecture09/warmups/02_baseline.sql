-- LECTURE 9  /  02  /  Calculate a benchmark
-- Return the overall average price as mean_price. Do not round.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- blocklist(drink_name) can include NULL.
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 9 - Syntax hint  |  Lecture 9 - Show answer
-- In lecture09: npm run grade -- 2   or   npm run hint -- 2
--
-- Write one SELECT or WITH query below.

SELECT AVG(price) as mean_price
FROM drinks;