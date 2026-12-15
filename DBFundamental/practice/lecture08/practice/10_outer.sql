-- LECTURE 8  /  10  /  Count including zero
-- Return drink_name, ingredient_count for every drink, including zero.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 10   or   npm run hint -- 10
--
-- Write one SELECT or WITH query below.

SELECT d.drink_name, COUNT(f.ingredient) as ingredient_count
FROM drinks d JOIN formula f USING(drink_name)
GROUP BY d.drink_name;