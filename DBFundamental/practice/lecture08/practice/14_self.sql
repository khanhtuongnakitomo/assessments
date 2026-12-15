-- LECTURE 8  /  14  /  Compare two drinks
-- Return first_drink, second_drink for pairs from the same country. Show each
-- pair once, alphabetically smaller name first.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 14   or   npm run hint -- 14
--
-- Write one SELECT or WITH query below.

SELECT a.drink_name AS first_drink, b.drink_name AS second_drink
FROM drinks a JOIN drinks b ON a.country=b.country AND a.drink_name<b.drink_name;