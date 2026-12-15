-- LECTURE 9  /  07  /  Nested membership
-- Return drink_name once for each drink using any dairy ingredient. Practise two
-- levels of IN.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- blocklist(drink_name) can include NULL.
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 9 - Syntax hint  |  Lecture 9 - Show answer
-- In lecture09: npm run grade -- 7   or   npm run hint -- 7
--
-- Write one SELECT or WITH query below.

SELECT drink_name
FROM drinks
WHERE drink_name IN ( SELECT drink_name FROM formula WHERE ingredient IN ( SELECT ingredient FROM ingredients WHERE type = 'dairy'));