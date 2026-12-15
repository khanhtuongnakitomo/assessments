-- LECTURE 8  /  11  /  Find unused ingredients
-- Return ingredient for ingredients with no matching formula row. Try RIGHT JOIN.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 11   or   npm run hint -- 11
--
-- Write one SELECT or WITH query below.

SELECT i.ingredient
FROM formula f
RIGHT JOIN ingredients i USING(ingredient)
WHERE f.drink_name is NULL;