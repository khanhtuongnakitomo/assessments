-- Save and run with Ctrl+Shift+B. Experiment with one query at a time.
-- This playground has no grade. Try changing the quoted value.
SELECT d.drink_name, d.price,
  (SELECT MAX(x.price) FROM drinks x WHERE x.country = d.country) AS local_high
FROM drinks d WHERE d.country = 'Italy'
ORDER BY d.drink_name;
