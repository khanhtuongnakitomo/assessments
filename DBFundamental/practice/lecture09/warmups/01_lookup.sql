-- LECTURE 9  /  01  /  Find a single value
-- Return country for flat white using the drinks table.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- blocklist(drink_name) can include NULL.
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 9 - Syntax hint  |  Lecture 9 - Show answer
-- In lecture09: npm run grade -- 1   or   npm run hint -- 1
--
-- Write one SELECT or WITH query below.

SELECT country 
FROM drinks
WHERE  drink_name = 'flat white';