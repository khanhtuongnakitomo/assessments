# Lecture 7 · SQL syntax at a glance

[Lesson and exercises](README.md) · [Try a query](00_playground.sql)

## What can I query?

| Source | Columns |
| --- | --- |
| drinks | drink_name, price, country, category |
| specials | drink_name, note (may be NULL) |
| coffee_menu | drink_name, price, country (coffee only) |

## What order do I type it in?

```sql
SELECT category, COUNT(*) AS items
FROM drinks
WHERE country <> 'Japan'
GROUP BY category
HAVING COUNT(*) > 1
ORDER BY items DESC, category ASC;
```

Keep only the clauses you need. Type SELECT first. Think through the rows in this order.

```text
FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY
```

## What does the question mean?

| Prompt | SQL fragment |
| --- | --- |
| All columns | `SELECT *` |
| Only two columns | `SELECT country, price` |
| Unique values | `SELECT DISTINCT category` |
| Rename an output | `price AS cost` |
| Equals / differs | `country = 'Spain'` / `country <> 'Spain'` |
| Less than / at most | `price < 7` / `price <= 7` |
| More than / at least | `price > 7` / `price >= 7` |
| Inclusive range | `price BETWEEN 5 AND 8` |
| One of several | `country IN ('Spain', 'Japan')` |
| Exclude a list | `country NOT IN ('Spain', 'Japan')` |
| Both / either | `a AND b` / `(a OR b)` |
| Starts / ends / contains | `LIKE 'm%'` / `LIKE '%m'` / `LIKE '%m%'` |
| Exactly one character | `LIKE 'm_nt'` |
| Missing / known | `note IS NULL` / `note IS NOT NULL` |
| Number of rows | `COUNT(*)` |
| Number of distinct values | `COUNT(DISTINCT country)` |
| Mean / total | `AVG(price)` / `SUM(price)` |
| Minimum / maximum | `MIN(price)` / `MAX(price)` |
| Round after averaging | `ROUND(AVG(price), 2)` |
| For each category | `GROUP BY category` |
| Only groups with 3 or more | `HAVING COUNT(*) >= 3` |
| Highest price first, then A–Z | `ORDER BY price DESC, drink_name ASC` |

## Why did it fail?

| Feedback | First thing to check |
| --- | --- |
| Unanswered | Save with Ctrl+S. Lines starting with two dashes are comments. |
| Column does not exist | Use single quotes for text. Double quotes identify columns. |
| Syntax error near FROM | Look for a trailing comma after the last selected column. |
| Multiple commands | Keep one query. Comment out the previous one with Ctrl+/ in an SQL tab. |
| Aggregate functions are not allowed in WHERE | Use HAVING for conditions on counts or averages. |
| Must appear in GROUP BY | Group the selected non-aggregate columns or remove them from SELECT. |
| Column names differ | Check aliases with AS and the order of the selected columns. |
| Dataset B differs | Inspect boundaries, duplicates, NULLs and ties. Avoid hard-coded drink names. |
| Rows match but order differs | Add a second sorting column when the first one ties. |

**Need just one answer?** Focus the exercise tab. Press Ctrl+Shift+P, select Tasks: Run Task, then Lecture 7 - Show answer. The terminal prints a worked solution without editing your file.
