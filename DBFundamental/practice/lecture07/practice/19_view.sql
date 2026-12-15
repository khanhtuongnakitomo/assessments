-- LECTURE 7   /   19   /   Read a view
-- The supplied coffee_menu(drink_name, price, country) view contains only coffee. Return drink_name, price for its drinks priced above 5, cheapest first, then name ascending.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 19   |   npm run hint -- 19
--
-- Write one query below. Replace it on your next try.

SELECT drink_name, price
FROM coffee_menu
WHERE price > 5
ORDER BY price ASC, drink_name ASC;