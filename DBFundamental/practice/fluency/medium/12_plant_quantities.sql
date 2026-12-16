-- 12 / MEDIUM / Cafe / Plant quantities
--
-- Return drink_name, ingredient, amount for plant ingredients with amount at
-- least 10. Use no subquery.
--
-- drinks(drink_name, price, country, category)  Categories are coffee and tea.
-- formula(drink_name, ingredient, amount)  One row per drink and ingredient.
-- ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 12
-- Help: npm run hint -- 12    Solution: npm run answer -- 12
--
-- One SQL query below.

SELECT drink_name,ingredient,amount
FROM formula JOIN ingredients USING(ingredient)
WHERE amount >=10 AND type = 'plant';
