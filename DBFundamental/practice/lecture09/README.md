# Lecture 9 · Independent subqueries

[Open this workspace](Lecture-9.code-workspace) · [Syntax reference](SYNTAX.md) · [Exercise index](#exercise-index) · [Slides](../../Lecture/09%20-%20SQL%20III%20-%20Subqueries.pdf)

**First run.** Open the [playground](00_playground.sql). Press **Ctrl+Shift+B**. The query returns five drinks priced above latte. Replace `'latte'` with `'mocha'`. What happens to the cutoff? You should now see only cortado.

**Start practising** → [Warm-up 01](warmups/01_lookup.sql). Open this README in VS Code and press **Ctrl+K**, then **V** for a preview beside your SQL. Keep one query per file and save before each run.

| Action | With your SQL tab active |
| --- | --- |
| Run with menu A | Ctrl+S then Ctrl+Shift+B |
| Check both menus | Ctrl+Shift+P → Tasks: Run Task → Grade current file |
| Get help in the same task list | Lecture 9 - Syntax hint, then Lecture 9 - Show answer if needed |
| Check progress | Lecture 9 - List exercises or Lecture 9 - Grade all |

```text
drinks  1 ───< formula >─── 1  ingredients
drink_name     drink_name       ingredient
price          ingredient       type
country        amount
category
```

One row in formula records how much of one ingredient goes into one drink. The pair of names is unique. Menu A has 9 drinks, 11 recipe lines and 5 ingredients. Run the examples below one at a time in the playground.


## 1. A question inside a question

“How much does latte cost?” is easier to answer than “Which drinks cost more than latte?” Solve the smaller question first.

```sql
SELECT price FROM drinks WHERE drink_name = 'latte';
```

On menu A you get 5.00. Imagine putting that number into `WHERE price > 5.00`. Then replace the number with the lookup so the answer follows a price change.

```sql
SELECT drink_name, price
FROM drinks
WHERE price > (SELECT price FROM drinks WHERE drink_name = 'latte');
```

This inner query can run by itself. It uses a unique name, so it returns at most one row. A subquery in a single-value position must return one column and at most one row. Zero rows give NULL. Two rows cause an error.

**Try 01–05.** When asked for every drink at the maximum price, compare each price with the maximum. A single top row loses ties.

## 2. When the inner answer is a list

A drink can have many ingredients. Run the following query and read its output as a list of names.

```sql
SELECT drink_name FROM formula WHERE ingredient = 'beans';
```

Now ask for the countries represented by that list.

```sql
SELECT DISTINCT country FROM drinks
WHERE drink_name IN (
  SELECT drink_name FROM formula WHERE ingredient = 'beans'
);
```

The outer row passes if its name appears anywhere in the list. Repeated names in the list don't multiply the outer rows. A join can give several output rows for one drink, which is useful when you also need the individual ingredients.

**The NULL trap.** Run `SELECT * FROM blocklist;` in the playground. There is a black entry and a missing name. For latte, the expression `'latte' NOT IN ('black', NULL)` is unknown. WHERE only keeps true results. Filter missing entries out of the inner list when the rule is to exclude explicitly listed names.

**Try 06–09.**

## 3. Every value or at least one?

On menu A, tea prices are 3, 4 and 6. Imagine a drink priced at 5.

```text
Test                 against 3    against 4    against 6    decision
5 > ALL (...)           yes          yes          no         no
5 > ANY (...)           yes          yes          no         yes
5 < ANY (...)           no           no           yes        yes
```

```sql
SELECT drink_name FROM drinks
WHERE price > ALL (SELECT price FROM drinks WHERE category = 'tea');
```

Mocha and cortado pass. A drink priced exactly 6 fails the strict comparison. An empty list has no failing comparison, so ALL is true. ANY needs at least one success, so it is false for an empty list. MAX over an empty input returns NULL.

**Try 10–13.** Before running each one, identify which one of the numbers 3, 4 and 6 determines the boundary.

## 4. Turn an inner query into a temporary result table

A group average and an average of groups answer different questions. Imagine asking for the mean of the country prices, giving every country the same weight.

```sql
SELECT AVG(country_mean) AS equal_weight_mean
FROM (
  SELECT country, AVG(price) AS country_mean
  FROM drinks GROUP BY country
) AS summary;
```

The inner result has four rows on menu A. The outer AVG weights those four countries equally. A plain AVG(price) weights all nine drinks equally. Use a derived table like this when you need two stages of aggregation. Use HAVING when the comparison is about a completed group.

**Try 14–16.** For 16, a named query with WITH lets you refer to the same list of counts twice.

## 5. Combine independent tests

For the [final](final.sql), work on paper first. Write one line for each part of the request.

| Inner answer | Shape | Question to ask |
| --- | --- | --- |
| A list of drink names | One column, many rows | Is the current name in this list? |
| A list of prices | One column, many rows | Does the price beat every value? |
| A single country | One value | Is this country different? |

**Try 17–19, then the final.** Test each inner query separately in the playground. Combine them only after each returns the shape you expect.

## Exercise index

| No. | File | Goal |
| --- | --- | --- |
| 01 | [Find a single value](warmups/01_lookup.sql) | Return country for flat white using the drinks table. |
| 02 | [Calculate a benchmark](warmups/02_baseline.sql) | Return the overall average price as mean_price. Do not round. |
| 03 | [Embed the benchmark](warmups/03_above.sql) | Return drink_name, price for drinks above the menu average. |
| 04 | [Exam practice · flat white](warmups/04_scalar.sql) | Return drink_name for every drink from the same country as flat white, including flat white. |
| 05 | [Keep the highest price](warmups/05_maximum.sql) | Return drink_name, price for every drink sharing the maximum menu price. |
| 06 | [Use a list](practice/06_milk.sql) | Return drink_name, price for drinks containing milk. Practise IN. |
| 07 | [Nested membership](practice/07_in.sql) | Return drink_name once for each drink using any dairy ingredient. Practise two levels of IN. |
| 08 | [Exclude matches](practice/08_exclude.sql) | Return drink_name for drinks without a formula. Use NOT IN with the non-null key. |
| 09 | [A missing list entry](practice/09_nulls.sql) | A supplied blocklist(drink_name) has a NULL entry. Return drink_name for all drinks except explicitly listed names. Use NOT IN safely. |
| 10 | [Exam practice · Italy](practice/10_all.sql) | Return drink_name, price for drinks more expensive than every drink from Italy. Use a strict comparison. |
| 11 | [Compare with at least one](practice/11_any.sql) | Return drink_name for drinks cheaper than at least one tea. |
| 12 | [Between two benchmarks](practice/12_bounds.sql) | Return drink_name for prices above the cheapest tea but below the most expensive tea. Both boundaries are strict. |
| 13 | [Reason about an empty set](practice/13_empty.sql) | No drink is from Iceland. Return drink_name where price is greater than ALL prices from Iceland. Keep the ALL comparison for this experiment. |
| 14 | [Compare country means](practice/14_having.sql) | Return country, avg_price for countries whose unrounded average price exceeds the overall menu average. |
| 15 | [Average the counts](practice/15_derived.sql) | Count formula rows per drink with a recipe. Return the unrounded average of those counts as mean_lines. |
| 16 | [Largest recipe by line count](practice/16_largest.sql) | Return drink_name, line_count for every recipe with the most distinct ingredients. Keep ties. |
| 17 | [Membership across countries](practice/17_regions.sql) | Return distinct country values for countries that have both a tea and a coffee. Sort alphabetically. |
| 18 | [Compare against another drink](practice/18_single.sql) | Return drink_name, price for drinks priced above latte but no higher than mocha. Sort by price then drink_name ascending. |
| 19 | [Filter a set and compare](practice/19_mixed.sql) | Return drink_name for coffee drinks containing milk that cost more than the mean tea price. |
| 20 | [Final · premium dairy drinks](final.sql) | Find drinks containing dairy that cost more than every tea. Exclude the country of flat white. Return drink_name, price once per drink. Sort by price descending then drink_name ascending. Use independent subqueries. |

## Terminal shortcuts

In **lecture09**, use an exercise number from 1 to 20, or `final`. On a new machine run `npm ci` once in this folder. Keep the parent practice folder alongside its lab files.

```powershell
npm run run           # playground
npm run run -- 1      # saved answer on menu A
npm run hint -- 1     # syntax reminder
npm run grade -- 1    # two datasets
npm run answer -- 1   # solution and explanation, without editing your file
npm run list          # written or blank
npm run grade         # total out of 20
```

Each question earns one point for matching both datasets. Check column names, their order, duplicate counts, values and any requested sorting. The grader accepts equivalent results. Practise the specified method even when another query passes. The second dataset changes prices, ties and which rows have matches.

[All lectures](../MASTERY.md)
