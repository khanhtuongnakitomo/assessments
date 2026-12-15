# Lecture 7 · Ask a café database a question

**First run** → Open [00_playground.sql](00_playground.sql) and press **Ctrl+Shift+B**. You should see five drinks. Change `> 5` to `>= 5`, save and run again. Which drink joined the list? Look for **latte** at exactly 5.00.

**Then** → Open [Warm-up 1](warmups/01_all.sql). Write your own query under the comments. The database is already loaded. Use **one query per file**. Keep the README open beside your SQL using **Ctrl+K**, then **V** with this Markdown file active.

| When you want to…                           | In VS Code with the SQL tab active                                                  |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| See your rows                                | **Ctrl+S**, then **Ctrl+Shift+B**                                       |
| Check your answer                            | **Ctrl+Shift+P** → **Tasks: Run Task** → **Grade current file** |
| Recall a keyword without seeing the solution | **Lecture 7 - Syntax hint** in the same task list, or open [Syntax](SYNTAX.md) |
| See the worked query and why it works        | **Lecture 7 - Show answer**. It leaves your file untouched.                   |
| Check your score                             | **Lecture 7 - Grade all**                                                     |

Use [Lecture-7.code-workspace](Lecture-7.code-workspace) or open the lecture07 folder. The parent practice folder works too. On a fresh checkout run `npm ci` in lecture07 once. No PostgreSQL service or login is needed.

[Exercise index](#exercise-index) · [Syntax and common errors](SYNTAX.md) · [Lecture slides](<../../Lecture/07%20-%20SQL%20I%20-%20Simple%20Queries.pdf>)

## 1. Pick columns, then filter rows

Think of one row as one drink. Here is part of the menu.

| drink_name | price | country | category |
| ---------- | ----: | ------- | -------- |
| mocha      |  7.00 | Italy   | coffee   |
| latte      |  5.00 | Italy   | coffee   |
| mint       |  3.00 | Italy   | tea      |
| matcha     |  4.00 | Japan   | tea      |

The manager asks, “What are the names and prices of Japanese drinks?” Break it into three decisions.

```sql
SELECT drink_name, price   -- which columns should I see?
FROM drinks                -- where do they come from?
WHERE country = 'Japan';   -- which rows qualify?
```

You get one row, `matcha | 4.00`. You can filter on country even when you leave it out of the result. Use `*` to show the entire row. Remove the WHERE line when you want every row.

```text
                 SELECT drink_name, price
                     ↓         ↓
WHERE price < 5    mocha     7.00    Italy     coffee    skip
                   latte     5.00    Italy     coffee    skip
                   mint      3.00    Italy     tea       keep
                   matcha    4.00    Japan     tea       keep
```

Text goes inside single quotes. Numbers can stand alone. In SQL use `=` for equality and `<>` for inequality. Read “less than” as `<` and “at most” as `<=`.

**Try 01–05.** In dataset A you should see 9, 9, 3, 4 and 3 rows respectively. Before grading, check whether the column names match the prompt.

## 2. Combine conditions and match patterns

A customer asks for coffee from Italy or Spain. Group the alternatives before applying the coffee rule.

```sql
SELECT drink_name
FROM drinks
WHERE category = 'coffee'
  AND (country = 'Italy' OR country = 'Spain');
```

You can shorten the parentheses to `country IN ('Italy', 'Spain')`. Without parentheses, AND runs before OR, so a Spanish tea could slip through. Use `NOT IN` to exclude a list.

| Pattern         | Read it as                             | Match in the menu         |
| --------------- | -------------------------------------- | ------------------------- |
| `LIKE 'mo%'`  | Starts with mo                         | mocha                     |
| `LIKE '%te'`  | Ends with te                           | latte, flat white         |
| `LIKE '%at%'` | Contains at                            | latte, flat white, matcha |
| `LIKE 'm_nt'` | Exactly one character between m and nt | mint                      |

**Missing values.** Run `SELECT * FROM specials;` in the playground. A NULL note means the note is unknown. The empty string `''` means a value exists and has zero characters. Use `IS NULL` for missing notes. Comparing with `= NULL` produces unknown, and WHERE keeps only true conditions.

**Try 06–10.** In 09 count the underscores with your finger. Each consumes exactly one character.

## 3. Shape the result

```sql
SELECT DISTINCT category AS kind
FROM drinks
ORDER BY kind;
```

This returns just coffee and tea. DISTINCT removes identical output rows. Add drink_name and each row becomes unique again. AS changes the output heading for this query.

```sql
SELECT drink_name, ROUND(price * 0.90, 2) AS discounted
FROM drinks
WHERE price BETWEEN 3 AND 5
ORDER BY discounted DESC, drink_name ASC;
```

BETWEEN keeps both endpoints. A 10% discount leaves 90% of the original price. Sort by the computed price first, then alphabetically for ties. The stored prices stay unchanged.

**Try 11–13.** Check 12 with the three drinks priced at 6.00.

## 4. Turn rows into summaries

```sql
SELECT category, COUNT(*) AS how_many, SUM(price) AS total
FROM drinks
GROUP BY category;
```

```text
9 drinks   ┌─ coffee   7 + 5 + 6 + 6 + 8 + 3   → 6 drinks, total 35
           └─ tea      4 + 3 + 6               → 3 drinks, total 13
```

Each result row describes a group. Without GROUP BY, the aggregate functions summarize the entire filtered table. Use AVG for a mean, MIN for the smallest value and MAX for the largest. COUNT(*) counts rows. COUNT(note) skips missing notes.

**Try 14–16.** Ask what one output row represents before you choose a grouping column.

## 5. Separate row filters from group filters

“Which categories have at least three drinks costing 5 or more?”

```sql
SELECT category, COUNT(*) AS how_many
FROM drinks
WHERE price >= 5
GROUP BY category
HAVING COUNT(*) >= 3;
```

```text
FROM      9 drinks
WHERE     6 qualify       (5 coffees, 1 tea)
GROUP BY  2 groups        (coffee and tea)
HAVING    1 group remains (coffee)
SELECT    coffee | 5
```

WHERE can inspect one drink's price. HAVING can inspect the size of a whole group. ORDER BY comes after SELECT, so it can use an output alias such as how_many.

**Try 17–18.** If the count seems too high, run the query up to WHERE with `SELECT *` and inspect the rows going into GROUP BY.

## 6. Read a saved query

A view gives a query a reusable name. This lab already created the following view for you.

```sql
CREATE VIEW coffee_menu AS
SELECT drink_name, price, country
FROM drinks
WHERE category = 'coffee';
```

The lab accepts read-only queries. Run `SELECT * FROM coffee_menu;` in the playground to see the six coffee rows. The view exposes only the three selected columns.

**Try 19, then [the final](final.sql).** Before typing, write down which rows qualify, what defines one group and what disqualifies an entire group.

## Exercise index

| No. | Open the SQL file                                      | Goal                                                                                                                                                                                                   |
| --- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 01  | [See the menu](warmups/01_all.sql)                      | Show every column and every row of drinks.                                                                                                                                                             |
| 02  | [Pick two columns](warmups/02_columns.sql)              | Show only drink_name and country for every drink.                                                                                                                                                      |
| 03  | [Match text](warmups/03_italy.sql)                      | Show all columns of drinks originating from Italy.                                                                                                                                                     |
| 04  | [Compare numbers](warmups/04_price.sql)                 | Show drink_name and price for drinks costing less than 6.                                                                                                                                              |
| 05  | [Combine columns and a filter](warmups/05_tea.sql)      | Show only drink_name for drinks in the tea category.                                                                                                                                                   |
| 06  | [AND, OR and parentheses](practice/06_logic.sql)        | Return drink_name for drinks from Italy or Australia that cost at least 6.                                                                                                                             |
| 07  | [IN and NOT](practice/07_in.sql)                        | Return drink_name for drinks from Italy or Japan, excluding tea.                                                                                                                                       |
| 08  | [Find part of a name](practice/08_like.sql)             | Return drink_name for names containing lowercase a anywhere.                                                                                                                                           |
| 09  | [Match one character](practice/09_pattern.sql)          | Return drink_name for four-letter names ending in t.                                                                                                                                                   |
| 10  | [Find missing data](practice/10_null.sql)               | Use specials(drink_name, note). Show drink_name where note is missing (NULL).                                                                                                                          |
| 11  | [Remove duplicates](practice/11_distinct.sql)           | List each country once as origin. Sort origin alphabetically.                                                                                                                                          |
| 12  | [Sort a price range](practice/12_range.sql)             | Return drink_name, price for prices 4 through 6 inclusive. Sort by price descending, then drink_name ascending.                                                                                        |
| 13  | [Calculate a new price](practice/13_labels.sql)         | Return drink_name and price increased by 10% as new_price, rounded to 2 decimal places.                                                                                                                |
| 14  | [Summarize the menu](practice/14_totals.sql)            | Return a single row with drink_count, total_price, cheapest, priciest for all drinks.                                                                                                                  |
| 15  | [Count known values](practice/15_count.sql)             | Use specials(drink_name, note). Return total_rows and known_notes, counting empty text as known.                                                                                                       |
| 16  | [Average by country](practice/16_groups.sql)            | Return country and avg_price for each country. Do not round.                                                                                                                                           |
| 17  | [Exclude small groups](practice/17_having.sql)          | Return country and unrounded avg_price only for countries with at least two drinks.                                                                                                                    |
| 18  | [Filter before counting](practice/18_filter_groups.sql) | For drinks cheaper than 6, return country, budget_count for countries with at least two such drinks.                                                                                                   |
| 19  | [Read a view](practice/19_view.sql)                     | The supplied coffee_menu(drink_name, price, country) view contains only coffee. Return drink_name, price for its drinks priced above 5, cheapest first, then name ascending.                           |
| 20  | [Final challenge](final.sql)                            | For coffee costing at least 4, keep countries with at least two qualifying drinks. Return country, drink_count, avg_price rounded to 2 decimals. Sort by avg_price descending, then country ascending. |

## Terminal shortcuts

From the lecture07 folder, replace 8 with any number from 1 to 20. The final also accepts the word `final`.

```powershell
npm run run           # playground
npm run run -- 8      # run your file on menu A
npm run hint -- 8     # syntax reminder
npm run grade -- 8    # test your saved answer on A and B
npm run answer -- 8   # reveal one solution
npm run list          # which files contain SQL?
npm run grade         # grade all 20
```

Each pass earns one point. Dataset B varies prices, text, ties and group sizes. Grading checks headings, row values, duplicate counts and requested ordering. Equivalent outputs pass, so explain the intended technique yourself. A blank exercise earns no point. The reference test command is for checking the lab itself and does not give you a student score.
