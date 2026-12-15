# Lecture 10 · Correlated subqueries

[Open this workspace](Lecture-10.code-workspace) · [Syntax reference](SYNTAX.md) · [Exercise index](#exercise-index) · [Slides](../../Lecture/10%20-%20SQL%20IV%20-%20Correlated%20Subqueries.pdf)

**First run.** Open the [playground](00_playground.sql) and press **Ctrl+Shift+B**. Three Italian drinks share the same local high of 7.00. Change `'Italy'` to `'Australia'`. Both drinks now show 6.00. Where in the query did the country enter the calculation?

**Start practising** → [Warm-up 01](warmups/01_fixed.sql). Open this README in VS Code and press **Ctrl+K**, then **V** for a preview beside your SQL. Keep one query per file and save before each run.

| Action | With your SQL tab active |
| --- | --- |
| Run with menu A | Ctrl+S then Ctrl+Shift+B |
| Check both menus | Ctrl+Shift+P → Tasks: Run Task → Grade current file |
| Get help in the same task list | Lecture 10 - Syntax hint, then Lecture 10 - Show answer if needed |
| Check progress | Lecture 10 - List exercises or Lecture 10 - Grade all |

```text
drinks  1 ───< formula >─── 1  ingredients
drink_name     drink_name       ingredient
price          ingredient       type
country        amount
category
```

One row in formula records how much of one ingredient goes into one drink. The pair of names is unique. Menu A has 9 drinks, 11 recipe lines and 5 ingredients. Run the examples below one at a time in the playground.


## 1. Let the current row supply a value

In Lecture 9 you could copy the inner query into a new file and run it independently. Here the inner query refers to the current outer row.

```sql
SELECT d.drink_name, d.country,
       (SELECT MIN(x.price)
        FROM drinks x
        WHERE x.country = d.country) AS local_low
FROM drinks d;
```

Read `d` as “this drink” and `x` as “a possible peer”. To trace one row, substitute its country for d.country.

```text
d = mocha       → Italy      → prices 7, 5, 3   → minimum 3
d = flat white  → Australia  → prices 6, 6      → minimum 6
d = matcha      → Japan      → price 4          → minimum 4
```

This is a way to reason about the result. PostgreSQL can choose a different execution plan. If you accidentally write `x.country = x.country`, every non-null country matches itself. A global answer then appears on every row.

**Try 01–06.** For 04 compare the displayed average for mocha with the fixed result from 01. For 06 move the comparison into WHERE.

## 2. Test existence without duplicating rows

Imagine asking, “Does this drink have any recipe line of at least 50 units?”

```sql
SELECT d.drink_name
FROM drinks d
WHERE EXISTS (
  SELECT 1 FROM formula f
  WHERE f.drink_name = d.drink_name AND f.amount >= 50
);
```

The inner SELECT can return one or more rows. EXISTS only asks if there is a match. SELECT 1 is a convenient placeholder. NOT EXISTS asks if there are zero matches.

**Try 07–10.** For “a recipe without milk”, test short and black. Short has no recipe. Black has a recipe containing beans. Both lack milk, but only black meets both requirements. For a pair of different drinks, prevent the current row from matching itself.

## 3. Find every winner, including ties

```text
One ingredient      Amounts across drinks                 Maximum
beans               mocha 20, latte 10, black 20          20
milk                mocha 80, latte 80, flat white 60,
                    matcha 100                            100
```

First identify the group. Then compare each candidate against the maximum inside that group. For a different example, find the cheapest drinks per category.

```sql
SELECT d.category, d.drink_name, d.price
FROM drinks d
WHERE d.price = (
  SELECT MIN(x.price) FROM drinks x
  WHERE x.category = d.category
);
```

A second way to find a cheapest drink is to ask if any strictly cheaper competitor exists. If none does, the candidate wins. A tied competitor is allowed.

**Try 11–13.** Which column defines the group in each problem? For beans, make sure both black and mocha survive.

## 4. Attach a summary or label a row

A derived table can calculate one summary per group, then join that summary back to the original rows. CASE labels each row without filtering it out.

```sql
SELECT d.drink_name,
       CASE WHEN d.price = p.low THEN 'lowest'
            ELSE 'higher' END AS label
FROM drinks d
JOIN (
  SELECT country, MIN(price) AS low FROM drinks GROUP BY country
) p ON p.country = d.country;
```

**Try 14–17.** Compare the result of 14 with warm-up 04. Look for the same average on both versions. Neither syntax is automatically faster. Check the query plan and actual data before making a performance claim.

## 5. Reason about every required ingredient

A drink has every required ingredient if there is **no required ingredient missing**. Start with one drink. For each dairy ingredient, ask whether the matching line exists. If any answer is no, reject that drink.

| Drink | Milk | Cream | Meets both requirements? |
| --- | --- | --- | --- |
| mocha | yes | yes | yes |
| latte | yes | no | no |
| short | no | no | no |

**Try 18–19 and [the final](final.sql).** Compare milk across all drinks, then only across coffees. The tea matcha uses 100 units. Once tea is excluded, two coffees share the lead at 80. Use the same eligible rows when you count competitors and when you calculate the maximum.

## Exercise index

| No. | File | Goal |
| --- | --- | --- |
| 01 | [Start with one group](warmups/01_fixed.sql) | Return the unrounded average price of drinks from Italy as local_mean. |
| 02 | [Count one recipe](warmups/02_count.sql) | Return the number of ingredients used by mocha as line_count. |
| 03 | [Make the lookup move](warmups/03_per_drink.sql) | Return drink_name, line_count for each drink, including zero. Try a scalar subquery in SELECT. |
| 04 | [Attach a group average](warmups/04_peer_mean.sql) | Return drink_name, local_mean for every drink. Average all drinks in its own country, including itself. Do not round. |
| 05 | [Check for a match](warmups/05_listed.sql) | Return drink_name once per drink with a recipe. Use EXISTS. |
| 06 | [Beat the local average](practice/06_correlate.sql) | Return drink_name, country for drinks above the average price of their own country. |
| 07 | [Unused ingredients](practice/07_exists.sql) | Return ingredient for ingredients never used by any drink. Practise NOT EXISTS. |
| 08 | [A match with a condition](practice/08_dairy.sql) | Return drink_name for drinks containing a dairy ingredient. Use EXISTS and a join inside it. |
| 09 | [Two existence checks](practice/09_no_milk.sql) | Return drink_name for drinks with a recipe but no milk. Do not include drinks without recipes. |
| 10 | [Exclude the current row](practice/10_other.sql) | Return drink_name for drinks sharing a price with a different drink. |
| 11 | [Country leaders](practice/11_country_max.sql) | Return country, drink_name, price for the most expensive drinks per country. Keep ties. |
| 12 | [Exam practice · tied amounts](practice/12_max.sql) | For each used ingredient return ingredient, drink_name for every drink using the largest amount of it. Include ties. |
| 13 | [Argue by absence](practice/13_no_higher.sql) | Return category, drink_name for all drinks with no strictly more expensive drink in their category. Use NOT EXISTS. |
| 14 | [Join a derived table](practice/14_derived.sql) | Return drink_name, country, local_mean for each drink by joining to a grouped country summary. Do not round. |
| 15 | [Label missing recipes](practice/15_case.sql) | Return drink_name, status for all drinks. Use listed if any recipe line exists, otherwise missing. |
| 16 | [Build three labels](practice/16_tiers.sql) | Return drink_name, band. Use above, below or equal by comparing the price with its unrounded country average. |
| 17 | [Count matching coffee recipes](practice/17_coverage.sql) | Return ingredient, coffee_count for every ingredient including zero. Practise a correlated count with a join inside. |
| 18 | [Satisfy every requirement](practice/18_all_dairy.sql) | Return drink_name for drinks containing every dairy ingredient. Use nested NOT EXISTS. |
| 19 | [Restrict the competing rows](practice/19_coffee_max.sql) | For every ingredient used by coffee, return ingredient, drink_name, amount of the largest coffee usage including ties. Ignore tea. Include single-coffee ingredients. |
| 20 | [Final · recipe leaders](final.sql) | For ingredients used by at least two different coffee drinks, return ingredient, drink_name, amount for every coffee using the largest amount. Ignore tea and keep all ties. Sort by ingredient then drink_name ascending. |

## Terminal shortcuts

In **lecture10**, use an exercise number from 1 to 20, or `final`. On a new machine run `npm ci` once in this folder. Keep the parent practice folder alongside its lab files.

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
