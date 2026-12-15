-- LECTURE 8  /  01  /  Read a recipe
-- From formula show ingredient, amount for latte. Sort ingredient A to Z.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 1   or   npm run hint -- 1
--
-- Write one SELECT or WITH query below.

SELECT ingredient, amount
FROM formula 
WHERE drink_name='latte'
ORDER BY ingredient;