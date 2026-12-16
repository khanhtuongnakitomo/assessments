-- 02 / EASY / Cafe / Small menu
--
-- Show drink_name, country for coffee priced from 4 to 6 inclusive. Sort by
-- drink_name.
--
-- drinks(drink_name, price, country, category)  Categories are coffee and tea.
-- formula(drink_name, ingredient, amount)  One row per drink and ingredient.
-- ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 2
-- Help: npm run hint -- 2    Solution: npm run answer -- 2
--
-- One SQL query below.

SELECT drink_name, country
FROM drinks
WHERE price BETWEEN 4 AND 6 AND category = 'coffee'
ORDER BY drink_name;
