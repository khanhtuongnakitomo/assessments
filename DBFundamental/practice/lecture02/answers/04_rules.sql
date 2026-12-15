-- 04 | Validate prices
-- Run: npm run run -- 4    Grade: npm run grade -- 4
--
-- Create menu with these columns in order.
-- name       VARCHAR(50) PRIMARY KEY
-- price      DECIMAL(6,2) required and strictly positive
-- available  BOOLEAN defaults to TRUE
--   -1.00       0.00   |   0.01       5.00
--     x           x    |     OK         OK
-- Hint: use NOT NULL, CHECK (condition) and DEFAULT value.

-- Write your SQL below this line. Save before running.

CREATE TABLE menu(
    name VARCHAR(50) PRIMARY KEY,
    price NUMERIC(6,2) NOT NULL CHECK( price > 0 ),
    available BOOLEAN DEFAULT TRUE
);