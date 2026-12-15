-- 01 | Create your first table
-- Run: npm run run -- 1    Grade: npm run grade -- 1
--
-- Create students with these columns in order. No constraints yet.
-- +----------------+--------------------------------+
-- | student_id     | variable text, max 8 characters|
-- | student_name   | variable text, max 100         |
-- | date_of_birth  | date                           |
-- | tuition_fee    | exact decimal, 8 digits, 2 dp  |
-- | is_enrolled    | true or false                  |
-- +----------------+--------------------------------+
-- Replace the commented template with your own SQL.
-- CREATE TABLE students (
--     student_id ...,
--     ...
-- );

-- Write your SQL below this line. Save before running.

CREATE TABLE students(
    student_id VARCHAR(8),
    student_name VARCHAR(100),
    date_of_birth DATE,
    tuition_fee NUMERIC(8,2),
    is_enrolled BOOLEANA
)