# Lecture 10 · Correlated subqueries syntax

[Lesson](README.md) · [Playground](00_playground.sql) · [Exercises](README.md#exercise-index)

## Put the outer alias where the inner query needs it

| Task | Pattern |
| --- | --- |
| Attach a single result | `SELECT d.drink_name, (SELECT COUNT(*) FROM formula f WHERE f.drink_name = d.drink_name) AS n FROM drinks d` |
| Has a match | `WHERE EXISTS (SELECT 1 FROM ... WHERE inner_key = outer_key)` |
| No match | `WHERE NOT EXISTS (SELECT 1 FROM ... WHERE inner_key = outer_key)` |
| A different peer | `x.country = d.country AND x.drink_name <> d.drink_name` |
| Group winner | `d.price = (SELECT MAX(x.price) FROM drinks x WHERE x.country = d.country)` |
| At least two peers including self | `(SELECT COUNT(*) FROM drinks x WHERE x.country = d.country) >= 2` |
| Assign a label | `CASE WHEN condition THEN 'yes' ELSE 'no' END AS label` |

## Copy a pattern

```sql
SELECT d.drink_name FROM drinks d
WHERE NOT EXISTS (
  SELECT 1 FROM formula f
  WHERE f.drink_name = d.drink_name AND f.amount > 50
);
```

This includes drinks with no recipe at all. Add a separate EXISTS if a recipe is mandatory.

```sql
WITH peers AS (
  SELECT drink_name, price, country FROM drinks WHERE category = 'tea'
)
SELECT p.drink_name FROM peers p
WHERE p.price = (
  SELECT MIN(x.price) FROM peers x WHERE x.country = p.country
);
```

## Diagnose the result

| Symptom | Check |
| --- | --- |
| Same number for every row | Verify the inner condition refers to both aliases. |
| Every row matches itself | Exclude the current primary key when seeking a different peer. |
| No winners | A NOT EXISTS challenger must be strictly better. An equal row may be the candidate itself. |
| Missing ties | Match the aggregate value, with no LIMIT 1. |
| An ineligible row decides the winner | Apply the eligibility filter to both candidates and competitors. |
| Cannot run the inner query alone | Replace the outer reference with a sample literal for debugging. |

Focus the SQL tab and use **Tasks: Run Task → Lecture 10 - Show answer** to check one worked solution.
