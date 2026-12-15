-- Save and run with Ctrl+Shift+B. Experiment with one query at a time.
-- This playground has no grade. Try changing the quoted value.
SELECT f.drink_name, f.ingredient, i.type, f.amount
FROM formula f JOIN ingredients i USING (ingredient)
WHERE f.drink_name = 'latte'
ORDER BY f.ingredient;
