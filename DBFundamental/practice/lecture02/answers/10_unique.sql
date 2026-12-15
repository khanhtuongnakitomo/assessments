-- 10 | Keep emails unique
-- Run: npm run run -- 10    Grade: npm run grade -- 10
--
-- Create customers with these columns in order.
--   id     INTEGER PRIMARY KEY
--   email  VARCHAR(100) required and unique
--   1 | sam@example.com    OK
--   2 | sam@example.com    duplicate email, reject
-- Hint: UNIQUE prevents duplicates. NOT NULL prevents missing values.

-- Write your SQL below this line. Save before running.

Create table customers(
    id INTEGER PRIMARY KEY,
    email VARCHAR(100) NOT NULL unique
)