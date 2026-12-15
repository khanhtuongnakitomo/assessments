-- LECTURE 7   /   03   /   Match text
-- Show all columns of drinks originating from Italy.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 3   |   npm run hint -- 3
--
-- Write one query below. Replace it on your next try.

SELECT *
FROM drinks
WHERE country='Italy';