-- LECTURE 8  /  08  /  Build a tasting grid
-- Pair every tea with every dairy ingredient, including pairs absent from
-- formula. Return drink_name, ingredient.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 8   or   npm run hint -- 8
--
-- Write one SELECT or WITH query below.

SELECT d.drink_name,i.ingredient
FROM drinks d CROSS JOIN ingredients i
WHERE type='dairy' AND category='tea';