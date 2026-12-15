-- 05 | Add two drinks
-- Run: npm run run -- 5    Grade: npm run grade -- 5
--
-- The lab supplies drinks(drink_name VARCHAR(50) PRIMARY KEY,
-- price DECIMAL(6,2), country VARCHAR(50)). It starts empty.
-- Insert exactly these two rows. Remember single quotes around text.
--   drink_name | price | country
--   Mocha      | 5.00  | Italy
--   Flat White | 5.50  | Australia
-- Hint: INSERT INTO table_name VALUES (...), (...);

INSERT INTO drinks VALUES
    ('Mocha', 5.00, 'Italy'),
    ('Flat White', 5.50, 'Australia');

SELECT * FROM drinks ORDER BY price;
