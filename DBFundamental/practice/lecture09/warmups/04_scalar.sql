-- LECTURE 9  /  04  /  Exam practice · flat white
-- Return drink_name for every drink from the same country as flat white,
-- including flat white.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- blocklist(drink_name) can include NULL.
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 9 - Syntax hint  |  Lecture 9 - Show answer
-- In lecture09: npm run grade -- 4   or   npm run hint -- 4
--
-- Write one SELECT or WITH query below.

SELECT drink_name
FROM drinks
WHERE country = ( SELECT country from drinks WHERE drink_name = 'flat white');`