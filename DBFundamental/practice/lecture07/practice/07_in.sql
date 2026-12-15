-- LECTURE 7   /   07   /   IN and NOT
-- Return drink_name for drinks from Italy or Japan, excluding tea.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 7   |   npm run hint -- 7
--
-- Write one query below. Replace it on your next try.

SELECT drink_name
FROM drinks
WHERE ( country='Italy' or country = 'Japan') AND category!='tea';