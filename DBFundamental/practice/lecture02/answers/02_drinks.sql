-- 02 | Choose column types
-- Run: npm run run -- 2    Grade: npm run grade -- 2
--
-- Create drinks in this order, without constraints.
-- drink_name       price           country      category
-- text up to 50    6 digits, 2 dp  text <= 50   text <= 30
--    Mocha    |      5.00       |    Italy   |    coffee
-- The row is an example only. Keep the table empty. Use VARCHAR for text.

-- Write your SQL below this line. Save before running.

CREATE TABLE drinks(
    drink_name VARCHAR(50),
    price NUMERIC(6,2),
    country VARCHAR(50),
    category VARCHAR(30)
);


SELECT * FROM drinks;