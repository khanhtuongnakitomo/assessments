-- LECTURE 8  /  16  /  Inspect shared columns
-- Use a NATURAL JOIN between formula and ingredients. Return drink_name,
-- ingredient for plant ingredients.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 16   or   npm run hint -- 16
--
-- Write one SELECT or WITH query below.

SELECT drink_name, ingredient
FROM formula NATURAL JOIN ingredients
WHERE type = 'plant';