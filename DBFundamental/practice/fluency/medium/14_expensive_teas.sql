-- 14 / MEDIUM / Cafe / Expensive teas
--
-- Return drink_name, price for teas costing more than at least one coffee.
--
-- drinks(drink_name, price, country, category)  Categories are coffee and tea.
-- formula(drink_name, ingredient, amount)  One row per drink and ingredient.
-- ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 14
-- Help: npm run hint -- 14    Solution: npm run answer -- 14
--
-- One SQL query below.

SELECT drink_name,price
FROM drinks
WHERE category ='tea' AND price > ANY ( SELECT price FROM drinks WHERE category = 'coffee');
