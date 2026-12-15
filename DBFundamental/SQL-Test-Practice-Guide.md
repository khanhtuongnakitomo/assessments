# 31271 Database Fundamentals: SQL test practice guide

[Weekly lecture PDFs, PowerPoints and class activities](README.md#weekly-lectures) · [SQL review by week](README.md#sql-test-practice)

## 1. What the test is

- **Format:** 75 minutes in the lab, answered in **Ed**, on **PostgreSQL**.
- **Content:** SELECT queries from weeks 7–10. The week 2 lecture says DDL (CREATE / DROP / ALTER) and INSERT / UPDATE / DELETE are **not** in the SQL online test.
  - Week 7: SELECT, WHERE, LIKE, BETWEEN, IN, IS NULL, ORDER BY, aggregates, GROUP BY, HAVING, views
  - Week 8: inner join, cross join, left/right/full outer join, self-join, UNION
  - Week 9: subqueries with =, IN, NOT IN, ALL, ANY; subqueries in FROM and HAVING
  - Week 10: correlated subqueries, EXISTS, NOT EXISTS, derived tables
- **Marking:** each question has two test cases (two green ticks). You need both ticks to get the marks. One tick scores zero, and there are no partial marks. So one wrong column name or a missing ORDER BY loses the whole question.
- **Notes:** up to 20 A4 sheets, both sides. Your full name and student ID go on every page, and each item references its source (for example "Lecture 9, slide 14"). You hand them in at the end.

## Exam practice questions

For timed practice, try [three seven-question mock rounds](practice/fluency/README.md#two-schemas) or pick from [40 graded mixed exercises](practice/fluency/README.md#question-index).

These seven prompts come from the supplied drinks screenshots. Treat them as possible exam practice. The labels in parentheses identify the screenshots. This is a paper exercise separate from the 60 exercises in `check.py`.

| Table | Columns | What one row represents |
| --- | --- | --- |
| `drinks` | **drink_name**, price, country, category | One drink |
| `ingredients` | **ingredient**, type | One ingredient |
| `formula` | **drink_name**, **ingredient**, amount | How much of one ingredient goes into one drink |

Bold columns form each table's primary key. In `formula`, the two columns together identify a row. Each also references the matching key in `drinks` or `ingredients`.

1. **(L1-0)** List all drinks whose names contain the substring 'a' anywhere in the drink name.
2. **(L2-3)** Give the average price of drinks from each country of origin.
3. **(L3-6)** Give the average price of drinks from each country of origin. Do not list countries with only one drink.
4. **(L4-9)** List all ingredients and their types for the 'mocha' drink. Do not use a subquery.
5. **(L5-12)** List the names and prices of drinks that are more expensive than all drinks originating from Italy.
6. **(L6-18)** List all drinks that originate from the same country as the 'flat white' drink.
7. **(L7-21)** For each ingredient, list the ingredient name and the drink name that contains the largest amount of that ingredient. If multiple drinks contain the same largest amount, list all of them.

<details>
<summary>Revision key and lecture PDF pages</summary>

| Question | Review | What to look for |
| --- | --- | --- |
| 1 | Week 7, p. 21 | Use `LIKE` with a wildcard on both sides of the letter. |
| 2 | Week 7, pp. 33–41 | Group by country and calculate the average price within each group. |
| 3 | Week 7, pp. 42–44 | Use `HAVING` to filter groups by their row count. |
| 4 | Week 8, pp. 4–7 | Filter `formula` by drink name and join to `ingredients` for the type. |
| 5 | Week 9, pp. 10–12 | Compare each price with every Italian price using `> ALL`. |
| 6 | Week 9, pp. 5–9 | Look up one country in an independent subquery, then match drinks against it. |
| 7 | Week 10, pp. 5–13 | Compare each amount with the maximum for that ingredient. Equality keeps every tie. |

</details>

## 2. What is installed

| Item | Where |
|---|---|
| PostgreSQL 17 server (Windows service `postgresql-x64-17`, starts automatically) | `C:\Program Files\PostgreSQL\17` |
| `psql`, the command-line client (Ed's terminal works the same way) | `C:\Program Files\PostgreSQL\17\bin` (added to your PATH) |
| pgAdmin 4, a graphical client | Start menu → pgAdmin 4 |
| Practice kit (databases, 60 exercises, checker) | `D:\Coding\University\assessments\DBFundamental\practice` |

**Login for every tool:** host `localhost`, port `5432`, user `postgres`, using your local PostgreSQL credentials. The checker uses the standard PostgreSQL password file or the current session’s `PGPASSWORD`. On Windows the default password file is `%APPDATA%\postgresql\pgpass.conf`.

For a single PowerShell session, enter the local password at the prompt before running the checker. Skip this if you already use a PostgreSQL password file.

```powershell
$env:PGPASSWORD = (Get-Credential -UserName postgres -Message 'Local practice database').GetNetworkCredential().Password
```

When finished, run `Remove-Item Env:PGPASSWORD` or close the terminal.

Practice databases:

| Database | Column naming | Used by |
|---|---|---|
| `pvfc` | lecture style: `customerid`, `productstandardprice`, `orderedquantity` | lecture slides, weeks 7–10 |
| `pvfc_ca` | class-activity style: `customer_id`, `standard_price`, `ordered_quantity` | "Additional Class Activities" PDFs |
| `sandbox` | empty | anything you like, including CREATE TABLE practice |

> The data is rebuilt from the slides. `pvfc` reproduces the product and customer tables and the outputs printed on the slides (for example the 7 products above the Oak average, the 9 Oak orders, and A Carpet / ABC Furniture sharing postal code 13440). Order lines the slides never show were generated, so some row counts will differ from the slides. `pvfc_ca` is the textbook's small sample plus a few extra rows so that every class activity returns something.

## 3. Daily practice workflow

Open a terminal in the practice folder:

```powershell
cd D:\Coding\University\assessments\DBFundamental\practice
```

1. Pick an exercise. Each one has a file in `practice\answers\`, for example `w08_03.sql`. The question is in the comment at the top.
2. Write your query under the comment and save.
3. Check it:

```powershell
python check.py w08_03
```

The output looks like this:

```
w08_03  v v  correct
w09_11  v x  not yet
        rows expected: 6, you returned: 7
```

- First tick: your columns match (number, names and order).
- Second tick: your rows match, in the same order when the question asks for a sort.

Other commands:

```powershell
python check.py w09
```
checks all of week 9.

```powershell
python check.py
```
checks everything you have written so far.

```powershell
python check.py --list
```
lists all exercises.

```powershell
python check.py --solution w10_02
```
shows the model answer and its output. Try for 10 minutes before you look.

Your answers are plain files, so you can edit them in VS Code, Notepad or anything else.

### Try queries freely in psql

```powershell
psql -h localhost -U postgres -d pvfc
```

Useful psql commands: `\dt` lists tables, `\d product_t` shows a table's columns, `\x` toggles vertical output, `\i file.sql` runs a file, and `\q` quits. End every SQL statement with `;`.

### Or in pgAdmin 4

Open pgAdmin 4 from the Start menu, then Servers → PostgreSQL 17 → Databases → `pvfc` → right-click → **Query Tool**. Press F5 to run.

### Reset everything

**This deletes and recreates `pvfc`, `pvfc_ca` and `sandbox`, disconnecting active sessions.** Only run this on a local practice instance where all three databases are disposable.

```powershell
powershell -ExecutionPolicy Bypass -File D:\Coding\University\assessments\DBFundamental\practice\setup.ps1 -Reset
```

Your answer files are kept.

## 4. Table reference

**`pvfc` (lecture names)**

- `customer_t(customerid, customername, customeraddress, customercity, customerstate, customerpostalcode)`
- `product_t(productid, productlineid, productdescription, productfinish, productstandardprice, productonhand)`
- `productline_t(productlineid, productlinename)`
- `order_t(orderid, orderdate, customerid)`
- `orderline_t(orderid, productid, orderedquantity)`
- `employee_t(employeeid, employeename, ..., managerid)`, where `managerid` points back to `employee_t`
- `skill_t(skillid, skilldescription)`, `employskills_t(employeeid, skillid)`
- `vendor_t(vendorid, vendorname, ...)`, `rawmaterial_t(materialid, materialname, ...)`, `supplies_t(vendorid, materialid, supplyunitprice)`

**`pvfc_ca` (class-activity names)**

- `customer_t(customer_id, customer_name, customer_address, customer_city, customer_state, customer_postal_code)`
- `product_t(product_id, product_description, product_finish, standard_price, productline_id)`
- `productline_t(productline_id, productline_name)`
- `order_t(order_id, order_date, customer_id)`
- `orderline_t(order_id, product_id, ordered_quantity)`, also reachable as the view `order_line_t`
- `department_t(department_id, department_name)`, `employee_t(employee_id, employee_name, salary, department_id, supervisor_id)`

Join path: `customer_t` → `order_t` → `orderline_t` ← `product_t` → `productline_t`.

## 5. Getting both ticks: checklist before you submit

1. **Column list:** exactly the columns asked for, in the order asked. Use `AS alias` whenever the question names a column. Leave out extra columns such as IDs you used for joining.
2. **Row order:** if the question says "sort", "order" or "list ... by", add `ORDER BY`, with ASC or DESC and every tiebreaker.
3. **Duplicates:** a "list each once" question needs `DISTINCT`. Joins through `orderline_t` easily repeat rows.
4. **Strings:** use single quotes, `'Oak'`. Double quotes mean a column name in PostgreSQL. String comparison is case-sensitive: `'oak'` does not equal `'Oak'`.
5. **NULLs:** write `IS NULL` / `IS NOT NULL`, never `= NULL`. `COUNT(col)` skips NULLs, while `COUNT(*)` counts every row.
6. **NOT IN trap:** if the subquery can return a NULL, `NOT IN` returns no rows at all. Use `NOT EXISTS` instead (exercise w10_12 demonstrates this).
7. **GROUP BY rule:** every non-aggregate column in SELECT must appear in GROUP BY. Conditions on aggregates go in `HAVING`, not `WHERE`.
8. **Outer joins:** for "include customers with no orders", use `LEFT JOIN` and count a column from the right table (`COUNT(o.orderid)`), not `COUNT(*)`.
9. **Rounding:** use `ROUND(x, 2)` only when the question asks for it. The checker compares exact values.
10. **Run it once more** after your last edit, and look at the row count.

## 6. Study plan (about 2 weeks)

| Days | Do | Exercises |
|---|---|---|
| 1–2 | Week 7 lecture + class activities | `w07_01`–`w07_15` |
| 3–5 | Week 8 joins. Draw the join path before you write. | `w08_01`–`w08_14` |
| 6–8 | Week 9 subqueries. Solve each with a subquery, then again with a join. | `w09_01`–`w09_17` |
| 9–11 | Week 10 correlated subqueries, EXISTS / NOT EXISTS | `w10_01`–`w10_14` |
| 12 | Timed mock: 15 random exercises in 75 minutes, no notes except your cheat sheet | delete the answers and redo them |
| 13 | Fix everything that did not get two ticks. Update your cheat sheet. | |
| 14 | Light review of the cheat sheet only | |

To redo an exercise, empty its file and run `python check.py --new` to restore the blank template.

**Cheat sheet tips (allowed: 20 A4 sheets, both sides):**
- One template per pattern, with its slide reference. For example: "NOT EXISTS anti-join, Lecture 10, Class Activity 10.2".
- The table reference from section 4.
- The checklist from section 5.
- Name and student ID on every page.

## 7. Troubleshooting

- **"connection refused":** the database service is stopped. Open Services, find `postgresql-x64-17`, and click Start. Or run this in an administrator PowerShell:

```powershell
Start-Service postgresql-x64-17
```

- **`psql` is not recognised:** open a new terminal, because PATH changes only reach new windows. Or use the full path `"C:\Program Files\PostgreSQL\17\bin\psql.exe"`.
- **"password authentication failed":** check your local PostgreSQL credentials.
- **Garbled `'` characters:** you copied a curly quote (`‘ ’`) from the slides. Retype it as a straight `'`.
