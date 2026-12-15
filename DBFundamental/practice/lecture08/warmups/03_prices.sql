-- LECTURE 8  /  03  /  Your first join
-- Show drink_name, price, ingredient for every recipe row. Include only matches.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 3   or   npm run hint -- 3
--
-- Write one SELECT or WITH query below.

SELECT d.drink_name, d.price, f.ingredient
FROM drinks d JOIN formula f ON d.drink_name=f.drink_name;
