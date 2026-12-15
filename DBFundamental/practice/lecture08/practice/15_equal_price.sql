-- LECTURE 8  /  15  /  Find price twins
-- Return first_drink, second_drink, price for different drinks with the same
-- price. Smaller name first within each pair, no mirrored pairs.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 15   or   npm run hint -- 15
--
-- Write one SELECT or WITH query below.

SELECT a.drink_name AS first_drink,  b.drink_name AS second_drink , a.price
FROM drinks a JOIN drinks b ON a.price=b.price AND a.drink_name<b.drink_name;