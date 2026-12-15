-- 06 | Change one price
-- Run: npm run run -- 6    Grade: npm run grade -- 6
--
-- Starting drinks(drink_name, price, country) in this and the next two tasks:
--   Mocha       5.00  Italy       --> 7.00
--   Latte       6.00  Italy       --> unchanged
--   Flat White  5.50  Australia   --> unchanged
-- Update only Mocha. Hint: UPDATE ... SET ... WHERE ...;

-- Write your SQL below this line. Save before running.

UPDATE drinks
SET price = 7.00
WHERE drink_name = 'Mocha'