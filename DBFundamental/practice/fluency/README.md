   # SQL fluency · 40 mixed questions

[Open the VS Code workspace](SQL-Fluency.code-workspace) · [Playground](00_playground.sql) · [Start with Q01](easy/01_p_names.sql) · [Index](#question-index)

You already know the syntax. For each question, decide what one result row represents, which records qualify, and how to handle missing rows and ties. Choose your own query. Use the hints only after a first attempt.

## Start a round

Open this folder in VS Code. On a fresh checkout run `npm ci` here once. The lab uses embedded PostgreSQL and the shared datasets in the parent folder.

```powershell
npm run round             # one question at each difficulty
npm run pick              # one random question
npm run pick -- hard      # one random hard question
```

Ctrl+click a printed file path to open it. The picker prefers blank files. Once a level is filled, it selects a review question without changing your answer. To redo a problem without seeing the solution, copy its prompt from the index into the playground. Transfer your new query to the numbered file to grade it.

1. Write one read-only query under the prompt. Use the exact column headings and order. Sort only if requested.
2. Save and press **Ctrl+Shift+B** to run on dataset A.
3. Press **Ctrl+Shift+P** → **Tasks: Run Task** → **Grade current file** to check both A and B. A pass earns one point.
4. Use **Fluency - Syntax hint** for a clue or **Fluency - Show answer** to see an explained solution. Neither command edits your SQL.

| Command | What it does |
| --- | --- |
| `npm run run` | Run the playground |
| `npm run run -- 21` | Inspect your Q21 rows |
| `npm run grade -- 21` | Check one question |
| `npm run hint -- 21` | Get a clue |
| `npm run answer -- 21` | Reveal one worked query |
| `npm run list` | Show written and blank files |
| `npm run grade -- medium` | Score one level |
| `npm run grade` | Score all 40 |

The grader checks rows, duplicates, output names and requested sorting. A different valid approach can pass. Follow explicit method restrictions yourself. Dataset B changes prices, adds missing matches and tests ties. A written file may still need correction. The picker checks whether a file is blank, not whether it passed.

## Two schemas

```text
customers ──< orders ──< lines >── products
              order_id    qty         department
              status      unit_price  list_price

drinks ──< formula >── ingredients
   │         amount        type
   ├── offers
   └── ratings
```

An order can include several products. The same product appears at most once per order. For revenue, multiply the quantity by the unit price at checkout. The current list price can differ. A customer may have no orders, and two people can have the same name. Use IDs to distinguish them.

For the café questions, a recipe line identifies one ingredient in one drink. A missing recipe does not imply that the drink is absent from the menu.

**Suggested practice rhythm.** Start with a mixed round. On any miss, explain the first incorrect row and try again before revealing the answer. Then solve another question at the same difficulty. For exam rehearsal try the following seven without hints in 75 minutes.

| Round | Questions |
| --- | --- |
| A | 02, 05, 13, 15, 21, 27, 38 |
| B | 04, 10, 14, 17, 22, 29, 40 |
| C | 01, 08, 12, 20, 24, 30, 35 |

[Simple queries](../lecture07/SYNTAX.md) · [Joins](../lecture08/SYNTAX.md) · [Subqueries](../lecture09/SYNTAX.md) · [Correlated queries](../lecture10/SYNTAX.md)

## Question index

### Easy

| File | Question |
| --- | --- |
| [01 · P names](easy/01_p_names.sql) | Products beginning with uppercase P. Return product_name, list_price sorted by name. |
| [02 · Small menu](easy/02_small_menu.sql) | Show drink_name, country for coffee priced from 4 to 6 inclusive. Sort by drink_name. |
| [03 · Unknown city](easy/03_unknown_city.sql) | Return customer_id, customer_name for customers missing their city. |
| [04 · January receipts](easy/04_january_receipts.sql) | Return order_id for paid orders in January 2026. Sort by order_id. |
| [05 · Milk quantities](easy/05_milk_quantities.sql) | Return drink_name, amount for milk amounts of at least 80, largest first then name ascending. |
| [06 · Sticker sale](easy/06_sticker_sale.sql) | Show product_name, sale_price after a 15% discount on Home products. Round to two decimal places. |
| [07 · Outside Italy](easy/07_outside_italy.sql) | List distinct country values outside Italy for coffee, sorted alphabetically. |
| [08 · Unsettled](easy/08_unsettled.sql) | Show order_id, status for cancelled or pending orders sorted newest first, then order_id ascending. |
| [09 · Price spread](easy/09_price_spread.sql) | For each department return department, lowest, highest list prices. |
| [10 · Menu audit](easy/10_menu_audit.sql) | Return one row with total_drinks, country_count and mean_price rounded to 2 decimal places. |

### Medium

| File | Question |
| --- | --- |
| [11 · Receipts](medium/11_receipts.sql) | For every paid order show order_id, customer_name, including names that repeat. Sort by order_id. |
| [12 · Plant quantities](medium/12_plant_quantities.sql) | Return drink_name, ingredient, amount for plant ingredients with amount at least 10. Use no subquery. |
| [13 · Busy cities](medium/13_busy_cities.sql) | For each known city with at least two registered customers show city, customer_count. |
| [14 · Expensive teas](medium/14_expensive_teas.sql) | Return drink_name, price for teas costing more than at least one coffee. |
| [15 · Order totals](medium/15_order_totals.sql) | Return order_id, amount for paid orders worth at least 20. Sort by amount descending then order_id ascending. |
| [16 · No review](medium/16_no_review.sql) | Show drink_name for drinks with an offer but no rating. |
| [17 · Mixed baskets](medium/17_mixed_baskets.sql) | Return order_id for paid orders containing products from at least two departments. |
| [18 · Price match](medium/18_price_match.sql) | For every product at the same list price as Mug, excluding Mug itself, show product_id, product_name. Assume one Mug. |
| [19 · Double list](medium/19_double_list.sql) | Return drink_name for drinks appearing in offers or ratings, once per name, in alphabetical order. |
| [20 · Popular ingredients](medium/20_popular_ingredients.sql) | For each ingredient used in at least two drinks, return ingredient, uses, total_amount. Sort uses descending then ingredient ascending. |

### Hard

| File | Question |
| --- | --- |
| [21 · Zero spend](hard/21_zero_spend.sql) | For every customer return customer_id, customer_name, spent across paid orders, zero if none. Sort by customer_id. |
| [22 · Local bargains](hard/22_local_bargains.sql) | Return product_id, department, list_price for products cheaper than the mean of their own department. |
| [23 · Tea ceiling](hard/23_tea_ceiling.sql) | Show drink_name, price for coffees strictly more expensive than every tea and containing no milk. |
| [24 · Cancelled only](hard/24_cancelled_only.sql) | Show product_id, product_name for products appearing on at least one cancelled order and on no paid order. Pending orders do not matter. |
| [25 · Best sellers](hard/25_best_sellers.sql) | Return product_id, units for every product tied for the largest total quantity sold in paid orders. |
| [26 · Paired names](hard/26_paired_names.sql) | Show every pair of drinks from different countries at exactly the same price. Return a_name, b_name with the alphabetically smaller name first. No duplicate pairs. |
| [27 · Latest checkout](hard/27_latest_checkout.sql) | Return customer_id, order_id for the most recent paid date of each paying customer. Keep all orders tied on that date. |
| [28 · One activity list](hard/28_one_activity_list.sql) | For every drink with an offer or rating return drink_name, discount, stars. Retain missing fields as NULL. Sort by name. |
| [29 · Loyal buyers](hard/29_loyal_buyers.sql) | Show customer_id, order_count for buyers with two or more distinct paid orders containing Office products. |
| [30 · Recipe labels](hard/30_recipe_labels.sql) | Return drink_name, label for all drinks. Use missing for no recipe, dairy for recipes with any dairy, otherwise other. |

### Challenge

| File | Question |
| --- | --- |
| [31 · Shared winners](challenge/31_shared_winners.sql) | Return department, product_id, list_price for the top two distinct price levels of each department. Include all ties and singleton departments. Sort by department, price descending, product_id ascending. |
| [32 · Order benchmark](challenge/32_order_benchmark.sql) | Return order_id, amount for paid orders above the mean total of all paid orders. Use actual sales prices. |
| [33 · First purchase](challenge/33_first_purchase.sql) | Return customer_id, order_id, amount for the first paid order of each paying customer. Earliest date wins, then smallest order_id. Sort by customer_id. |
| [34 · Every office item](challenge/34_every_office_item.sql) | Return customer_id of customers who have bought every Office product across their paid orders. A single order need not cover all products. |
| [35 · Revenue share](challenge/35_revenue_share.sql) | Return department, pct of total paid revenue for every department, including zero. Round percentages to two decimals and sort by department. |
| [36 · Exclusive recipe](challenge/36_exclusive_recipe.sql) | Return ingredient, drink_count for ingredients used by at least two coffees and no tea. Count only coffee drinks. |
| [37 · Discount audit](challenge/37_discount_audit.sql) | For each paid order with any line below current list price, show order_id, savings. Sum only positive discounts times quantity. Sort by savings descending then order_id ascending. |
| [38 · Coffee podium](challenge/38_coffee_podium.sql) | For each ingredient used by two or more coffees, return ingredient, drink_name, amount for every coffee at its second highest distinct coffee amount. Skip groups without a second level. Sort by ingredient then drink_name. |
| [39 · City champions](challenge/39_city_champions.sql) | For each known city, show city, customer_id, spent of all top spenders on paid orders. Exclude non-paying customers. Keep ties and sort by city then customer_id. |
| [40 · Repeat baskets](challenge/40_repeat_baskets.sql) | Find product pairs appearing together on at least two distinct paid orders. Return first_id, second_id, shared_orders with smaller product ID first. Sort by shared_orders descending, then first_id, second_id ascending. |
