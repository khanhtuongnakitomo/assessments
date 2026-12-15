# Lecture 8 · Joins and unions

[Open this workspace](Lecture-8.code-workspace) · [Syntax reference](SYNTAX.md) · [Exercise index](#exercise-index) · [Slides](../../Lecture/08%20-%20SQL%20II%20-%20Joins.pdf)

**First run.** Press **Ctrl+Shift+B** in the [playground](00_playground.sql). You should see two rows for latte. Change `'latte'` to `'mocha'`. Predict how many rows will appear before running again.

**Start practising** → [Warm-up 01](warmups/01_recipe.sql). Open this README in VS Code and press **Ctrl+K**, then **V** for a preview beside your SQL. Keep one query per file and save before each run.

| Action | With your SQL tab active |
| --- | --- |
| Run with menu A | Ctrl+S then Ctrl+Shift+B |
| Check both menus | Ctrl+Shift+P → Tasks: Run Task → Grade current file |
| Get help in the same task list | Lecture 8 - Syntax hint, then Lecture 8 - Show answer if needed |
| Check progress | Lecture 8 - List exercises or Lecture 8 - Grade all |

```text
drinks  1 ───< formula >─── 1  ingredients
drink_name     drink_name       ingredient
price          ingredient       type
country        amount
category
```

One row in formula records how much of one ingredient goes into one drink. The pair of names is unique. Menu A has 9 drinks, 11 recipe lines and 5 ingredients. Run the examples below one at a time in the playground.


## 1. Why does a drink appear more than once?

The café wants a recipe card. Look up latte in each table. The menu knows the price. The recipe knows the amounts. The ingredient list knows the types.

```text
drinks                 formula                    ingredients
latte | 5.00   ──┬──►  latte | milk  | 80   ──►  milk  | dairy
                 └──►  latte | beans | 10   ──►  beans | plant
```

One result row describes **one ingredient in one drink**. Seeing latte twice is correct. If the question asks how many drinks use dairy, you need to count drinks instead of lines.

```sql
SELECT d.drink_name, d.price, f.ingredient, f.amount
FROM drinks AS d
JOIN formula AS f ON d.drink_name = f.drink_name
WHERE d.drink_name = 'latte';
```

Read the FROM line first. Call the menu `d` and the recipe `f`. ON asks whether a pair of rows belongs together. WHERE keeps only latte. A plain JOIN is an inner join, so a drink needs a matching line to appear.

**Try 01–05.** For mocha, ask which two tables already contain the three facts you need. You can skip the menu if you don't need its price, category or country.

## 2. Choose matched pairs or all possible pairs

To fetch a drink’s country and an ingredient’s type, follow the two links through formula.

```sql
SELECT d.country, f.drink_name, i.ingredient, i.type
FROM drinks d
JOIN formula f ON d.drink_name = f.drink_name
JOIN ingredients i ON f.ingredient = i.ingredient
WHERE d.drink_name = 'mocha';
```

Mocha contains two dairy ingredients. If you select only the drink name after filtering to dairy, you see mocha twice. Use DISTINCT when the requested result is a list of unique names.

A CROSS JOIN deliberately makes every possible pairing. Three teas and two dairy ingredients produce six possible pairs, even if the actual recipe uses neither dairy ingredient.

**Try 06–08.** Decide what one result row means before typing SELECT.

## 3. Keep a row when a match is missing

Two drinks on menu A have no recipe. Compare the following query with an ordinary JOIN.

```sql
SELECT d.drink_name, f.ingredient
FROM drinks d
LEFT JOIN formula f ON d.drink_name = f.drink_name
WHERE d.drink_name IN ('short', 'latte');
```

| drink_name | ingredient |
| --- | --- |
| latte | milk |
| latte | beans |
| short | NULL |

For short, COUNT(*) counts the placeholder row as one. COUNT(f.ingredient) ignores its NULL and returns zero.

**Where should a condition go?** If you need every drink and only want matching milk lines, put the milk condition in ON. A WHERE test for milk removes the NULL placeholders after the join.

```text
offers     mocha     latte
ratings              latte     mint
INNER                latte
LEFT       mocha     latte
RIGHT                latte     mint
FULL       mocha     latte     mint
```

**Try 09–13.** Exercises 13 and 18 use offers(drink_name, discount) and ratings(drink_name, stars). Explore each with SELECT *.

## 4. Compare two rows from one table

For a price comparison, imagine two copies of the drinks list. Alias them a and b. To pair cheaper and more expensive drinks within each country, try this.

```sql
SELECT a.drink_name AS cheaper, b.drink_name AS dearer
FROM drinks a JOIN drinks b
  ON a.country = b.country AND a.price < b.price;
```

Using `a.drink_name < b.drink_name` instead creates a single direction per alphabetical pair, even when prices tie. Using `<>` would keep both directions.

NATURAL JOIN automatically matches every same-named column. Check both tables first. If a new shared column appears later, it can change which rows match.

**Try 14–16.**

## 5. Stack lists and check counts

JOIN puts columns beside each other. UNION stacks compatible rows and removes duplicates. UNION ALL keeps repeated rows. On the two lists above, latte appears once with UNION and twice with UNION ALL.

**Try 17–19.** When you group joined rows, compare the number of distinct drinks with the number of lines. Finish with [ingredient coverage](final.sql). Explain why sugar and leaves should both appear with zero coffee uses on menu A.

## Exercise index

| No. | File | Goal |
| --- | --- | --- |
| 01 | [Read a recipe](warmups/01_recipe.sql) | From formula show ingredient, amount for latte. Sort ingredient A to Z. |
| 02 | [Identify the lookup key](warmups/02_types.sql) | Return ingredient, type for dairy ingredients. |
| 03 | [Your first join](warmups/03_prices.sql) | Show drink_name, price, ingredient for every recipe row. Include only matches. |
| 04 | [Join on ingredient](warmups/04_amounts.sql) | For each recipe row show drink_name, ingredient, type, amount. |
| 05 | [Exam practice · mocha](warmups/05_join.sql) | Show ingredient, type for mocha. Use a join without a subquery. |
| 06 | [Follow both keys](practice/06_three.sql) | For every dairy ingredient in a coffee, return drink_name, country, ingredient. One row per matching pair. |
| 07 | [One row per drink](practice/07_distinct.sql) | Return drink_name once for each drink that uses dairy. Sort A to Z. |
| 08 | [Build a tasting grid](practice/08_cross.sql) | Pair every tea with every dairy ingredient, including pairs absent from formula. Return drink_name, ingredient. |
| 09 | [Keep incomplete recipes](practice/09_left.sql) | Return drink_name, ingredient for every drink and its recipe lines. Keep a NULL ingredient for each drink without a recipe. |
| 10 | [Count including zero](practice/10_outer.sql) | Return drink_name, ingredient_count for every drink, including zero. |
| 11 | [Find unused ingredients](practice/11_unused.sql) | Return ingredient for ingredients with no matching formula row. Try RIGHT JOIN. |
| 12 | [Keep every drink](practice/12_on_filter.sql) | Show drink_name, amount of milk for every drink. Leave amount NULL if milk is absent. |
| 13 | [Reconcile two lists](practice/13_full.sql) | Use offers(drink_name, discount) and ratings(drink_name, stars). Return drink_name, discount, stars for every name in either list, with NULL for missing values. |
| 14 | [Compare two drinks](practice/14_self.sql) | Return first_drink, second_drink for pairs from the same country. Show each pair once, alphabetically smaller name first. |
| 15 | [Find price twins](practice/15_equal_price.sql) | Return first_drink, second_drink, price for different drinks with the same price. Smaller name first within each pair, no mirrored pairs. |
| 16 | [Inspect shared columns](practice/16_natural.sql) | Use a NATURAL JOIN between formula and ingredients. Return drink_name, ingredient for plant ingredients. |
| 17 | [Make a name index](practice/17_union.sql) | Combine every drink and ingredient name as a single column name. Remove duplicates. |
| 18 | [Keep repeat entries](practice/18_union_all.sql) | Stack drink_name from offers and ratings into a single drink_name column. Keep every occurrence. |
| 19 | [Summarize recipe coverage](practice/19_summary.sql) | For each country with a recipe return country, drinks_used, lines. Count distinct drinks with recipes and total formula lines. Sort by country. |
| 20 | [Final · ingredient coverage](final.sql) | Return ingredient, type, coffee_count for every ingredient. Count only coffee drinks using it, including zero for unused or tea-only ingredients. Sort by coffee_count descending then ingredient ascending. |

## Terminal shortcuts

In **lecture08**, use an exercise number from 1 to 20, or `final`. On a new machine run `npm ci` once in this folder. Keep the parent practice folder alongside its lab files.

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
