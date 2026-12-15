-- LECTURE 8  /  05  /  Exam practice · mocha
-- Show ingredient, type for mocha. Use a join without a subquery.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 5   or   npm run hint -- 5
--
-- Write one SELECT or WITH query below.

SELECT f.ingredient,i.type
FROM formula f JOIN ingredients i USING(ingredient)
WHERE drink_name = 'mocha';
