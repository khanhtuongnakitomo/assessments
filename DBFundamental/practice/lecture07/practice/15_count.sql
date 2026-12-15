-- LECTURE 7   /   15   /   Count known values
-- Use specials(drink_name, note). Return total_rows and known_notes, counting empty text as known.
--
-- drinks(drink_name TEXT, price NUMERIC, country TEXT, category TEXT)
-- Text is case sensitive. Keep the requested column order.
-- Save, then Ctrl+Shift+B to run. Tasks: Run Task > Grade current file.
-- Stuck? Run "Lecture 7 - Syntax hint" or "Lecture 7 - Show answer".
-- Terminal in lecture07: npm run grade -- 15   |   npm run hint -- 15
--
-- Write one query below. Replace it on your next try.

SELECT COUNT(*) AS total_rows, COUNT(note) as known_notes from specials;