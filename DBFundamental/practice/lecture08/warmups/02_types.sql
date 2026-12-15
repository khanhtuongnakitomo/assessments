-- LECTURE 8  /  02  /  Identify the lookup key
-- Return ingredient, type for dairy ingredients.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 2   or   npm run hint -- 2
--
-- Write one SELECT or WITH query below.

SELECT ingredient, type
FROM ingredients
WHERE type='dairy';
