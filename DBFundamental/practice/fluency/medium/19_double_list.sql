-- 19 / MEDIUM / Cafe / Double list
--
-- Return drink_name for drinks appearing in offers or ratings, once per name, in
-- alphabetical order.
--
-- drinks(drink_name, price, country, category)  Categories are coffee and tea.
-- formula(drink_name, ingredient, amount)  One row per drink and ingredient.
-- ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 19
-- Help: npm run hint -- 19    Solution: npm run answer -- 19
--
-- One SQL query below.

SELECT DISTINCT drink_name
FROM offers 
UNION 
SELECT DISTINCT drink_name
FROM ratings 
ORDER BY drink_name ASC
