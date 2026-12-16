-- 16 / MEDIUM / Cafe / No review
--
-- Show drink_name for drinks with an offer but no rating.
--
-- drinks(drink_name, price, country, category)  Categories are coffee and tea.
-- formula(drink_name, ingredient, amount)  One row per drink and ingredient.
-- ingredients(ingredient, type)
-- offers(drink_name, discount)    ratings(drink_name, stars)
--
-- Use exact column headings in the given order. Text is case sensitive.
-- Save, then Ctrl+Shift+B to run. Grade with npm run grade -- 16
-- Help: npm run hint -- 16    Solution: npm run answer -- 16
--
-- One SQL query below.

SELECT drink_name
FROM offers FULL JOIN ratings USING(drink_name)
WHERE stars is NULL AND discount is NOT NULL;
