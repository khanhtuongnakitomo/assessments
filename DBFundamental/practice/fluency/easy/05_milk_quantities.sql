-- 05 / EASY / Cafe / Milk quantities
--
-- Return drink_name, amount for milk amounts of at least 80, largest first then
-- name ascending.
--
-- drinks(drink_name, price, country, category)  Categories are coffee and tea.
-- formula(drink_name, ingredient, amount)  One row per drink and ingredient.
-- ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 5
-- Help: npm run hint -- 5    Solution: npm run answer -- 5
--
-- One SQL query below.

SELECT drink_name,amount
FROM formula
WHERE ingredient = 'milk' AND amount >= 80
ORDER BY amount DESC, drink_name;
