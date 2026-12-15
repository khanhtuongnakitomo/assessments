-- LECTURE 8  /  13  /  Reconcile two lists
-- Use offers(drink_name, discount) and ratings(drink_name, stars). Return
-- drink_name, discount, stars for every name in either list, with NULL for
-- missing values.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 13   or   npm run hint -- 13
--
-- Write one SELECT or WITH query below.

SELECT drink_name,discount,stars
FROM offers 
FULL JOIN ratings USING(drink_name);