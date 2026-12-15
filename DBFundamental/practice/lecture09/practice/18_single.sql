-- LECTURE 9  /  18  /  Compare against another drink
-- Return drink_name, price for drinks priced above latte but no higher than
-- mocha. Sort by price then drink_name ascending.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- blocklist(drink_name) can include NULL.
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 9 - Syntax hint  |  Lecture 9 - Show answer
-- In lecture09: npm run grade -- 18   or   npm run hint -- 18
--
-- Write one SELECT or WITH query below.

SELECT drink_name, price
from drinks
WHERE drink_name IN ( SELECT drink_name FROM drinks WHERE price > ( SELECT price FROM drinks WHERE drink_name='latte') and price <= ( SELECT price FROM drinks WHERE drink_name='mocha'))
ORDER BY price, drink_name ASC;