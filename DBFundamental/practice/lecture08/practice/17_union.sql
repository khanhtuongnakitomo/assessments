-- LECTURE 8  /  17  /  Make a name index
-- Combine every drink and ingredient name as a single column name. Remove
-- duplicates.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 17   or   npm run hint -- 17
--
-- Write one SELECT or WITH query below.

SELECT drink_name AS name FROM drinks 
UNION
SELECT ingredient FROM ingredients;