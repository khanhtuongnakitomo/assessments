-- Free practice. Run this file first, then try changing a price.
-- Each run starts with a fresh database. No grading here.
CREATE TABLE drinks (
    drink_name VARCHAR(50) PRIMARY KEY,
    price DECIMAL(6,2) NOT NULL,
    country VARCHAR(50)
);

INSERT INTO drinks VALUES
    ('Mocha', 5.00, 'Italy'),
    ('Latte', 6.00, 'Italy'),
    ('Flat White', 5.50, 'Australia');

SELECT * FROM drinks ORDER BY price;
