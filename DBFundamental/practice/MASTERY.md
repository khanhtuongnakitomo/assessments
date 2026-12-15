# Database Fundamentals | Practice and finals

Ready for mixed practice? [SQL fluency](fluency/README.md) has 40 questions and three suggested mock rounds. Run `npm run round` inside `fluency` for four random questions.

Open **Database.code-workspace** with VS Code's **File > Open Workspace from File**. Each SQL lab has its own locked PostgreSQL dependency. On a fresh checkout run `npm ci` in lecture02 and in each SQL lecture folder you plan to use. Keep the practice folder together for the shared café datasets.

1. Open an exercise below. Save your answer with **Ctrl+S**.
2. **Ctrl+Shift+B** runs the current SQL or checks the current worksheet.
3. **Ctrl+Shift+P** → **Tasks: Run Task** → **Grade current file** gives feedback. Use **Grade all finals** to check all nine.
4. Attempt each final from scratch before looking at feedback. A pass plus an explanation of why your answer works is the goal. The files are original practice based on [the lecture topics](../README.md#weekly-lectures).

| Lecture | Practice in order | Final |
|---|---|---|
| 2 · Tables and changes | [10 existing exercises](lecture02/README.md) | [Café sales ledger](lecture02/final.sql) |
| 3 · Relationships | [cardinality](lecture03/01_cardinality.txt) · [roles](lecture03/02_roles.txt) · [bridge](lecture03/03_bridge.txt) | [Clinic bookings](lecture03/final.txt) |
| 4 · Inheritance | [inherit](lecture04/01_inherit.txt) · [membership](lecture04/02_membership.txt) · [design](lecture04/03_design.txt) | [Campus roles](lecture04/final.txt) |
| 5 · Relational mapping | [foreign key](lecture05/01_foreign_key.txt) · [multivalue](lecture05/02_multivalue.txt) · [subtype](lecture05/03_subtype.txt) | [Store fulfilment](lecture05/final.txt) |
| 6 · Normalization | [keys](lecture06/01_keys.txt) · [dependencies](lecture06/02_dependencies.txt) · [anomalies](lecture06/03_anomalies.txt) | [Rental ledger](lecture06/final.txt) |
| 7 · Simple queries | [Start the lesson](lecture07/README.md) · [Syntax reference](lecture07/SYNTAX.md) · [Five warm-ups and 14 drills](lecture07/README.md#exercise-index) | [Coffee price report](lecture07/final.sql) |
| 8 · Joins and unions | [Lesson](lecture08/README.md) · [Syntax](lecture08/SYNTAX.md) · [5 warm-ups and 14 drills](lecture08/README.md#exercise-index) | [ingredient coverage](lecture08/final.sql) |
| 9 · Independent subqueries | [Lesson](lecture09/README.md) · [Syntax](lecture09/SYNTAX.md) · [5 warm-ups and 14 drills](lecture09/README.md#exercise-index) | [premium dairy drinks](lecture09/final.sql) |
| 10 · Correlated subqueries | [Lesson](lecture10/README.md) · [Syntax](lecture10/SYNTAX.md) · [5 warm-ups and 14 drills](lecture10/README.md#exercise-index) | [recipe leaders](lecture10/final.sql) |

## Visual reminders

Read these before practice. Close this guide during the final.

```text
03  Cardinality    Customer 1 ───────── 0..* Order
                   Each order has one customer. A customer may have no orders.

04  Inheritance              Vehicle(id)
                           /             \
                     Car(seats)        Bike(style)
                   Both inherit id. Ask if every vehicle must be in a subtype,
                   then ask if one vehicle can belong to both.

05  Mapping        Author ───< Credit >─── Book
                   Credit(author_id, book_id, position)
                   The two references together identify one author/book pair.

06  Dependencies   staff_id ──> branch_id ──> address
                   Staff(staff_id, branch_id) + Branch(branch_id, address)
                   A branch move now changes one address.

07  Aggregation    rows → WHERE → GROUP BY → HAVING → ordered result
                          filter rows         filter groups

08  Left join      left {A,B}    right {B,C}
                   A → NULL      B → B       C has no left row

09  Subquery       inner query → one value or set → outer comparison
10  Correlation    outer row → matching group → compare this row
                       ↑______________________________| repeat
```

## How answers are checked

**Lecture 2.** Start from an empty database. The final checks the resulting schema, keys, rows and sample inserts. Check your own use of UPDATE, DELETE and ALTER. The ten original exercises keep their separate score.

**Lectures 3–6.** Edit the text after each equals sign. Use the listed vocabulary. Lists of column names can be in any order. Empty or incorrect fields receive feedback. These are structured worksheets. For extra practice draw your model on paper and check each link against the business rules. The grader cannot assess the drawing.

**Lectures 7–10.** Write one read-only query. To explore sample A first, try `SELECT * FROM drinks;`, then replace it with your answer. Grade compares column names, values, duplicate counts and any required ordering on two datasets. Equivalent outputs pass even if you used a different method. Explain the approach requested in the prompt yourself.

From the workspace terminal you can also run these commands.

```powershell
node lecture02/course.mjs run lecture02/final.sql
node lecture02/course.mjs grade lecture02/final.sql
node lecture02/course.mjs grade lecture03/final.txt
node lecture02/course.mjs grade lecture10/final.sql
node lecture02/course.mjs grade finals
```

The separate 60 PVFC exercises in answers/ still use their original Python checker.
