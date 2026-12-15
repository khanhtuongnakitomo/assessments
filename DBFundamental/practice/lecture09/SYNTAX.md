# Lecture 9 · Independent subqueries syntax

[Lesson](README.md) · [Playground](00_playground.sql) · [Exercises](README.md#exercise-index)

## Pick the operator from the inner result

| Need                     | SQL pattern                                        |
| ------------------------ | -------------------------------------------------- |
| One value                | `x = (SELECT MAX(y) FROM t)`                     |
| One of several values    | `x IN (SELECT y FROM t)`                         |
| Exclude known values     | `x NOT IN (SELECT y FROM t WHERE y IS NOT NULL)` |
| Greater than every value | `x > ALL (SELECT y FROM t)`                      |
| Less than at least one   | `x < ANY (SELECT y FROM t)`                      |
| Compare group totals     | `HAVING SUM(x) > (SELECT ...)`                   |
| Work with a table result | `FROM (SELECT ...) AS summary`                   |

For a nonempty list without NULLs, compare `> ALL` to the maximum and `> ANY` to the minimum. Reverse those endpoints for `< ALL` and `< ANY`. Equality matters at the boundary.

## Three reusable shapes

```sql
SELECT drink_name FROM drinks
WHERE price < (SELECT AVG(price) FROM drinks);
```

```sql
SELECT ingredient FROM ingredients
WHERE ingredient IN (
  SELECT ingredient FROM formula WHERE amount >= 60
);
```

```sql
WITH totals AS (
  SELECT country, SUM(price) AS total FROM drinks GROUP BY country
)
SELECT country, total FROM totals
WHERE total = (SELECT MAX(total) FROM totals);
```

## Diagnose the result

| Symptom                            | Check                                                                                  |
| ---------------------------------- | -------------------------------------------------------------------------------------- |
| More than one row returned         | Run the inner query alone. Use a unique key for a scalar, or choose a list comparison. |
| Subquery has too many columns      | Select just the value being compared.                                                  |
| NOT IN returned nothing            | Check the inner result for NULL.                                                       |
| Unexpected result with empty input | ALL is true, ANY is false and a scalar query with no rows yields NULL.                 |
| Extra duplicates                   | Check whether a join multiplied the outer rows.                                        |
| Tied winners missing               | Compare each value against MAX instead of taking one sorted row.                       |

Focus the SQL tab and use **Tasks: Run Task → Lecture 9 - Show answer** to check one worked solution.
