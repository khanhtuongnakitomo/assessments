-- 07 | Remove a row
-- Run: npm run run -- 7    Grade: npm run grade -- 7
--
-- Start with drinks from 06, before the price change.
--   Mocha       5.00  Italy      [keep]
--   Latte       6.00  Italy      [remove]
--   Flat White  5.50  Australia  [keep]
-- Delete only Latte. Hint: DELETE FROM ... WHERE ...;

-- Write your SQL below this line. Save before running.

DELETE FROM drinks
WHERE drink_name = 'Latte';