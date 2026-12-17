-- LECTURE 10  /  20  /  Final · recipe leaders
-- For ingredients used by at least two different coffee drinks, return
-- ingredient, drink_name, amount for every coffee using the largest amount.
-- Ignore tea and keep all ties. Sort by ingredient then drink_name ascending.
--
-- drinks(drink_name, price, country, category)
-- drinks 1 ----< formula(drink_name, ingredient, amount) >---- 1 ingredients(ingredient, type)
-- Each (drink_name, ingredient) pair occurs at most once.
-- Text is case sensitive. Use the requested column names and order.
-- Save and press Ctrl+Shift+B to run. Use Tasks: Run Task > Grade current file.
-- Lecture 10 - Syntax hint  |  Lecture 10 - Show answer
-- In lecture10: npm run grade -- 20   or   npm run hint -- 20
--
-- Write one SELECT or WITH query below.

SELECT ingredient,drink_name,amount
FROM drinks d JOIN formula f USING(drink_name)
WHERE d.category = 'coffee'
AND f.amount = (
SELECT MAX(amount)
FROM formula a JOIN drinks b USING(drink_name)
WHERE b.category = 'coffee' AND a.ingredient = f.ingredient
GROUP BY a.ingredient
HAVING COUNT(DISTINCT a.drink_name) >=2 )
ORDER BY f.ingredient, f.drink_name;
