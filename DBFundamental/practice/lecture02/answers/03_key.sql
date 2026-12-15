-- 03 | Identify one row
-- Run: npm run run -- 3    Grade: npm run grade -- 3
--
-- Create ingredients with two columns in order.
-- ingredient VARCHAR(40)  [primary key] ---> one name per ingredient
-- type       VARCHAR(20)  [required]    ---> never NULL
-- Hint: put PRIMARY KEY or NOT NULL after the column type.

-- Write your SQL below this line. Save before running.

CREATE TABLE ingredients(
    ingredient VARCHAR(40) PRIMARY KEY,
    "type" VARCHAR(20) NOT NULL
)
