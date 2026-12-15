-- Run this example with Ctrl+Shift+B. Edit it freely. No score here.
-- Try changing 5 to 6 and predict which drinks disappear.
-- Explore the other sources with SELECT * FROM specials; or SELECT * FROM coffee_menu;
-- Run one query at a time.
SELECT drink_name, price
FROM drinks
WHERE price > 5
ORDER BY price, drink_name;
