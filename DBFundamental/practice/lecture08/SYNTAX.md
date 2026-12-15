# Lecture 8 · Joins and unions syntax

[Lesson](README.md) · [Playground](00_playground.sql) · [Exercises](README.md#exercise-index)

## Choose the operation

| When the question says… | Reach for |
| --- | --- |
| Only matching rows | `JOIN b ON a.id = b.id` |
| Same key name on both tables | `JOIN b USING (id)` |
| Everything from the first table | `LEFT JOIN b ON a.id = b.id` |
| Everything from the second table | `RIGHT JOIN b ON a.id = b.id` |
| Include unmatched rows on either side | `FULL JOIN b USING (id)` |
| All possible combinations | `CROSS JOIN b` |
| Match all same-named columns | `NATURAL JOIN b` |
| Stack compatible results | `UNION` for unique rows, `UNION ALL` to retain repeats |

## Copy a pattern

```sql
SELECT d.drink_name, COUNT(f.ingredient) AS matched_lines
FROM drinks d
LEFT JOIN formula f
  ON f.drink_name = d.drink_name AND f.amount >= 20
GROUP BY d.drink_name
ORDER BY matched_lines DESC, d.drink_name;
```

To keep only missing matches, use `WHERE f.ingredient IS NULL` after the join. To count different drinks use `COUNT(DISTINCT f.drink_name)`.

```sql
SELECT a.drink_name, b.drink_name AS other
FROM drinks a JOIN drinks b
  ON a.category = b.category AND a.drink_name < b.drink_name;
```

```sql
SELECT country AS label FROM drinks
UNION
SELECT type FROM ingredients
ORDER BY label;
```

## Diagnose the result

| Symptom | Check |
| --- | --- |
| Ambiguous column | Qualify the key, such as `f.ingredient`. |
| Zero became one | Count a nullable column on the matched side. |
| Missing rows after LEFT JOIN | Look for a WHERE condition that rejects the right-side NULL. |
| Unexpectedly many rows | Confirm the join key and whether one drink matches many lines. |
| UNION column error | Match the number, order and compatible types of both projections. |

Focus the SQL tab and use **Tasks: Run Task → Lecture 8 - Show answer** to check one worked solution.
