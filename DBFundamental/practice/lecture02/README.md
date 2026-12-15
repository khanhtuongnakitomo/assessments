# Lecture 2 | PostgreSQL practice

Open [Lecture-2.code-workspace](Lecture-2.code-workspace) using **File > Open Workspace from File** in VS Code. Open this README and press **Ctrl+Shift+V** to see the diagrams.

1. Open [00_playground.sql](00_playground.sql) and press **Ctrl+Shift+B**. The terminal should show Mocha, Flat White and Latte sorted by price. Change Mocha to 8.00, save and run again. Which drink appears last?
2. Open [01_students.sql](answers/01_students.sql). Read the comments, type your SQL at the bottom, then **Ctrl+S** and **Ctrl+Shift+B**. Check your columns in the terminal. An empty table is correct here.
3. With that SQL tab active, press **Ctrl+Shift+P**, choose **Tasks: Run Task**, then **Grade current SQL**. Read the differences, edit and retry. **Grade all answers** gives your total.

Each run starts an empty in-memory PostgreSQL database and supplies any starting tables listed in the exercise. Your saved SQL stays on disk. Database changes disappear after the command. Use the playground for experiments across multiple statements. Put them in the same file and run together.

## Choose an exercise	

| File                                  | Goal                                                         |
| ------------------------------------- | ------------------------------------------------------------ |
| [01 Students](answers/01_students.sql) | Turn five field descriptions into a table.                   |
| [02 Drinks](answers/02_drinks.sql)     | Choose text lengths and decimal precision.                   |
| [03 Ingredients](answers/03_key.sql)   | Make a name unique with a primary key and require a type.    |
| [04 Prices](answers/04_rules.sql)      | Reject zero and negative prices and set a default.           |
| [05 Insert](answers/05_insert.sql)     | Add two rows.                                                |
| [06 Update](answers/06_update.sql)     | Change one price while keeping the others.                   |
| [07 Delete](answers/07_delete.sql)     | Remove one drink while keeping the others.                   |
| [08 Alter](answers/08_alter.sql)       | Add a column to an existing table.                           |
| [09 Formula](answers/09_formula.sql)   | Connect two tables with foreign keys and identify each pair. |
| [10 Customers](answers/10_unique.sql)  | Prevent duplicate email addresses.                           |

## Three visual reminders

![Adding a column versus updating a value](structure.svg)

![Precision and scale of a price](decimal.svg)

![Two drinks can share milk through the formula table](recipe.svg)

## Terminal commands

From this folder, replace 1 with any number from 1 to 10.

```powershell
npm run run
npm run run -- 1
npm run grade -- 1
npm run grade
```

The first command runs the playground. The second runs one answer. The last two grade one answer or all ten. Each passing exercise earns one point. Blank answers are counted separately. A red exit code on an attempted answer means a mismatch or SQL error. Read the message above it.

The checker compares the resulting columns, keys and rows against the expected result, ignoring row order. Exercises 04 and 09 also try valid, zero and negative values. The checks cover the supplied cases only. They cannot prove which SQL command you used or catch every incorrect rule.

This folder uses Node.js and PGlite. On a fresh checkout use `npm ci` here once to install the locked dependency. No server, password or extension is needed. The separate Weeks 7–10 checker uses its own PostgreSQL setup.
