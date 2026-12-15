-- LECTURE 2 FINAL  |  The cafe sales ledger  |  Suggested time 25 minutes
-- Empty database. Write one script from scratch. No starter tables or hints.
-- Ctrl+Shift+B to run. Grade current SQL or npm run grade -- final.
--
-- products  1 --------< sales      One daily total per product per day.
--
-- 1. Create both tables in the order shown. Use only the specified rules.
-- products
--   id          integer primary key
--   name        variable text up to 40, required and unique
--   price       exact decimal with 6 total digits and 2 decimal places,
--               required and strictly positive
-- sales
--   day         date
--   product_id  integer referencing products.id
--   qty         integer, required and strictly positive
--   The primary key combines day and product_id, in that order.
--
-- 2. Insert these starting records.
-- products                      sales
-- 1 | Tea   | 3.00              2026-12-01 | 1 | 2
-- 2 | Mocha | 5.00              2026-12-01 | 2 | 1
-- 3 | Trial | 1.00              2026-12-02 | 1 | 4
--
-- 3. Update only Mocha to 5.50. Delete the Trial product.
-- 4. Alter products to add available, a boolean defaulting to true.
--    Existing products must also be available. Leave the column nullable.
--
-- Self-check after grading: did you actually use UPDATE, DELETE and ALTER?
-- Explain why a second sale for Tea on December 1 would fail, but one on
-- December 3 would succeed. The grader checks the final state and rules.
--
-- Write your SQL here.

-- Step 1: Create tables
CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name VARCHAR(40) NOT NULL UNIQUE,
    price NUMERIC(6,2) NOT NULL CHECK (price > 0)
);

CREATE TABLE sales (
    day DATE,
    product_id INTEGER REFERENCES products(id),
    qty INTEGER NOT NULL CHECK (qty > 0),
    PRIMARY KEY (day, product_id)
);

-- Step 2: Insert starting records
INSERT INTO products VALUES
    (1, 'Tea', 3.00),
    (2, 'Mocha', 5.00),
    (3, 'Trial', 1.00);

INSERT INTO sales VALUES
    ('2026-12-01', 1, 2),
    ('2026-12-01', 2, 1),
    ('2026-12-02', 1, 4);

-- Step 3: Update and delete
UPDATE products
SET price = 5.50
WHERE name = 'Mocha';

DELETE FROM products
WHERE name = 'Trial';

-- Step 4: Alter table
ALTER TABLE products
ADD COLUMN available BOOLEAN DEFAULT TRUE;