-- 09 | Connect tables
-- Run: npm run run -- 9    Grade: npm run grade -- 9
--
-- The lab supplies drinks and ingredients with these primary keys.
-- drinks.drink_name  1 ----< formula >---- 1  ingredients.ingredient
-- Create formula with these columns in order:
--   drink_name VARCHAR(50) references drinks(drink_name)
--   ingredient VARCHAR(40) references ingredients(ingredient)
--   amount     INTEGER required, strictly positive
-- Use a composite PRIMARY KEY (drink_name, ingredient) so a pair occurs once.
-- A drink can contain multiple ingredients. Many drinks can share milk.

-- Write your SQL below this line. Save before running.

CREATE table formula(
    drink_name VARCHAR(50) references drinks(drink_name),
    ingredient VARCHAR(40) references ingredients(ingredient),
    amount INTEGER NOT NULL CHECK(amount>0),
    PRIMARY KEY(drink_name,ingredient)
);