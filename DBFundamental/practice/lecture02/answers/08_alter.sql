-- 08 | Extend a table
-- Run: npm run run -- 8    Grade: npm run grade -- 8
--
-- Start with the original three drinks from 06.
--   drink_name | price | country  -->  drink_name | price | country | available
-- Add available as BOOLEAN with DEFAULT TRUE. Keep all existing data.
-- Hint: ALTER TABLE ... ADD COLUMN ...;

-- Write your SQL below this line. Save before running.

ALTER TABLE drinks
ADD COLUMN available BOOLEAN DEFAULT TRUE;