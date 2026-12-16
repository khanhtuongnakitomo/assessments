-- 10 / EASY / Cafe / Menu audit
--
-- Return one row with total_drinks, country_count and mean_price rounded to 2
-- decimal places.
--
-- drinks(drink_name, price, country, category)  Categories are coffee and tea.
-- formula(drink_name, ingredient, amount)  One row per drink and ingredient.
-- ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 10
-- Help: npm run hint -- 10    Solution: npm run answer -- 10
--
-- One SQL query below.

SELECT COUNT(drink_name) AS total_drinks, COUNT(DISTINCT country) AS country_count, ROUND(AVG(price),2) AS mean_price
FROM drinks;
