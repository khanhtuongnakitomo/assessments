-- LECTURE 8  /  07  /  One row per drink
-- Return drink_name once for each drink that uses dairy. Sort A to Z.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 7   or   npm run hint -- 7
--
-- Write one SELECT or WITH query below.

SELECT DISTINCT d.drink_name
FROM drinks d JOIN formula f USING(drink_name)
JOIN ingredients i USING(ingredient)
WHERE type='dairy'
ORDER BY d.drink_name;