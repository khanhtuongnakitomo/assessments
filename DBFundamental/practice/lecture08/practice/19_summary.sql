-- LECTURE 8  /  19  /  Summarize recipe coverage
-- For each country with a recipe return country, drinks_used, lines. Count
-- distinct drinks with recipes and total formula lines. Sort by country.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 8 - Syntax hint  |  Lecture 8 - Show answer
-- In lecture08: npm run grade -- 19   or   npm run hint -- 19
--
-- Write one SELECT or WITH query below.

SELECT d.country, COUNT(DISTINCT d.drink_name) AS drinks_used , COUNT(*) AS lines
FROM drinks d JOIN formula f USING(drink_name)
GROUP BY d.country
ORDER BY d.country;