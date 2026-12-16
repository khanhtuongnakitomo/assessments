-- 07 / EASY / Cafe / Outside Italy
--
-- List distinct country values outside Italy for coffee, sorted alphabetically.
--
-- drinks(drink_name, price, country, category)  Categories are coffee and tea.
-- formula(drink_name, ingredient, amount)  One row per drink and ingredient.
-- ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 7
-- Help: npm run hint -- 7    Solution: npm run answer -- 7
--
-- One SQL query below.

SELECT DISTINCT country
FROM drinks
WHERE country != 'Italy' AND category = 'coffee';
