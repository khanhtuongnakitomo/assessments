-- LECTURE 8  /  09  /  Keep incomplete recipes
-- Return drink_name, ingredient for every drink and its recipe lines. Keep a NULL
-- ingredient for each drink without a recipe.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 9   or   npm run hint -- 9
--
-- Write one SELECT or WITH query below.

SELECT d.drink_name,f.ingredient
FROM drinks d LEFT JOIN formula f USING(drink_name);