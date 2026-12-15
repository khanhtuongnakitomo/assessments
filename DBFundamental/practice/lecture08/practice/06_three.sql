-- LECTURE 8  /  06  /  Follow both keys
-- For every dairy ingredient in a coffee, return drink_name, country, ingredient.
-- One row per matching pair.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 6   or   npm run hint -- 6
--
-- Write one SELECT or WITH query below.

SELECT d.drink_name,d.country,f.ingredient
FROM drinks d JOIN formula f USING(drink_name)
JOIN ingredients i USING(ingredient)
WHERE type='dairy' AND d.category='coffee';