-- Save and run with Ctrl+Shift+B. Experiment with one query at a time.
-- This playground has no grade. Try changing the quoted value.
SELECT drink_name, price
FROM drinks
WHERE price > (SELECT price FROM drinks WHERE drink_name = 'latte')
ORDER BY price, drink_name;
