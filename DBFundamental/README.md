# 31271 Database Fundamentals

Double-click [Start SQL Workspace.cmd](../Start%20SQL%20Workspace.cmd) in the assessments folder. The [SQL Workspace](practice/workspace/README.md) contains 300 graded questions in 15 mixed packs of 20. Each pack progresses from Easy to Exam. Shuffle unsolved skips passed questions and keeps drafts and marks.

Choose [Mixed practice](http://localhost:4320/?mix=all) to practise without topic labels, or open **Lessons** for a specific set. Each question has an ERD image with the relevant tables outlined in red. Click the image to enlarge it. **Data** and **Expected** show the sample rows and target result beside the editor. **Thinking process** explains the approach and **Solution** shows a worked query.

After Lectures 7–10, try the [40 mixed SQL questions](practice/fluency/README.md). Open the [fluency workspace](practice/fluency/SQL-Fluency.code-workspace) and run `npm run round` for one question per level.

Each SQL lab includes five warm-ups, fourteen drills, one final and an ungraded playground.

| Guided lesson | Quick reference | First graded exercise |
| --- | --- | --- |
| [7 · Simple queries](practice/lecture07/README.md) | [Syntax](practice/lecture07/SYNTAX.md) | [See the menu](practice/lecture07/warmups/01_all.sql) |
| [8 · Joins and unions](practice/lecture08/README.md) | [Syntax](practice/lecture08/SYNTAX.md) | [Read a recipe](practice/lecture08/warmups/01_recipe.sql) |
| [9 · Independent subqueries](practice/lecture09/README.md) | [Syntax](practice/lecture09/SYNTAX.md) | [Look up a country](practice/lecture09/warmups/01_lookup.sql) |
| [10 · Correlated subqueries](practice/lecture10/README.md) | [Syntax](practice/lecture10/SYNTAX.md) | [Find a local average](practice/lecture10/warmups/01_fixed.sql) |

For Lectures 2–10, open the [practice and finals guide](practice/MASTERY.md) and [VS Code workspace](practice/Database.code-workspace).

For Lecture 2, open the [VS Code PostgreSQL lab](practice/lecture02/README.md) for a playground, ten graded SQL exercises and three diagrams.

For the SQL test, start with [Weeks 7–10](#sql-test-practice) and the [practice guide](SQL-Test-Practice-Guide.md). For database design, start with Weeks 1–6.

## Weekly lectures

Open a topic to read its PDF. The 10 lectures cover 418 pages. The 7 additional activity PDFs contain 330 pages. To browse offline, open [Start here.html](Lecture/Start%20here.html) from the local checkout.

| Week | Lecture PDF | Pages | Slides | Class material |
| ---: | --- | ---: | --- | --- |
| 1 | [Database systems, entities, attributes and keys](Lecture/01%20-%20Introduction%20to%20DBMS%20and%20Data%20Modelling.pdf) | 48 | [PowerPoint](Lecture/PowerPoint%20originals/01%20-%20Introduction%20to%20DBMS%20and%20Data%20Modelling.pptx) | — |
| 2 | [Creating tables, constraints and changing data](Lecture/02%20-%20Data%20Definition%20Language.pdf) | 37 | [PowerPoint](Lecture/PowerPoint%20originals/02%20-%20Data%20Definition%20Language.pptx) | — |
| 3 | [Relationships, cardinality, associative and weak entities](Lecture/03%20-%20Data%20Modelling%20and%20Relationships.pdf) | 42 | [PowerPoint](Lecture/PowerPoint%20originals/03%20-%20Data%20Modelling%20and%20Relationships.pptx) | [Activity 2.6 solution](Lecture/Extra%20class%20activities/03%20-%20Class%20Activity%202.6%20-%20Proposed%20Solution.pdf) |
| 4 | [Supertypes, subtypes and inheritance constraints](Lecture/04%20-%20Supertypes%20and%20Subtypes.pdf) | 38 | [PowerPoint](Lecture/PowerPoint%20originals/04%20-%20Supertypes%20and%20Subtypes.pptx) | [Activities](Lecture/Extra%20class%20activities/04%20-%20Additional%20Class%20Activities.pdf) |
| 5 | [Mapping entity–relationship diagrams to relations](Lecture/05%20-%20Relational%20Model.pdf) | 51 | PDF only | — |
| 6 | [Functional dependencies and normalization](Lecture/06%20-%20Functional%20Dependencies%20and%20Normalization.pdf) | 46 | [PowerPoint](Lecture/PowerPoint%20originals/06%20-%20Functional%20Dependencies%20and%20Normalization.pptx) | [Activities](Lecture/Extra%20class%20activities/06%20-%20Additional%20Class%20Activities.pdf) |
| 7 | [SQL I · Simple queries and views](Lecture/07%20-%20SQL%20I%20-%20Simple%20Queries.pdf) | 56 | [PowerPoint](Lecture/PowerPoint%20originals/07%20-%20SQL%20I%20-%20Simple%20Queries.pptx) | [Activities](Lecture/Extra%20class%20activities/07%20-%20Additional%20Class%20Activities.pdf) |
| 8 | [SQL II · Joins and unions](Lecture/08%20-%20SQL%20II%20-%20Joins.pdf) | 40 | [PowerPoint](Lecture/PowerPoint%20originals/08%20-%20SQL%20II%20-%20Joins.pptx) | [Activities](Lecture/Extra%20class%20activities/08%20-%20Additional%20Class%20Activities.pdf) |
| 9 | [SQL III · Subqueries](Lecture/09%20-%20SQL%20III%20-%20Subqueries.pdf) | 27 | [PowerPoint](Lecture/PowerPoint%20originals/09%20-%20SQL%20III%20-%20Subqueries.pptx) | [Activities](Lecture/Extra%20class%20activities/09%20-%20Additional%20Class%20Activities.pdf) |
| 10 | [SQL IV · Correlated subqueries](Lecture/10%20-%20SQL%20IV%20-%20Correlated%20Subqueries.pdf) | 33 | [PowerPoint](Lecture/PowerPoint%20originals/10%20-%20SQL%20IV%20-%20Correlated%20Subqueries.pptx) | [Activities](Lecture/Extra%20class%20activities/10%20-%20Additional%20Class%20Activities.pdf) |

Week 5 has no separate PowerPoint in the course archive. Week 7 uses the 56-page Simple Queries deck.

## SQL test practice

Try the [seven drinks exam practice questions](SQL-Test-Practice-Guide.md#exam-practice-questions) for Weeks 7–10. The questions include the table structure and a separate revision key.

Read the question at the top of each linked SQL file. Write the query below the comments and use the checker in [practice](practice/). The [setup guide](SQL-Test-Practice-Guide.md) explains the two practice schemas and local login.

| Week | Where to look in the lecture PDF | Exercises | First question |
| ---: | --- | ---: | --- |
| 7 | pp. 4–28 for SELECT and filtering, 29–47 for sorting, grouping and query order, 48–54 for views | 15 | [w07_01](practice/answers/w07_01.sql) |
| 8 | pp. 3–28 for inner, cross and outer joins, 29–32 for self-joins, 34–35 for natural joins, 36–39 for UNION | 14 | [w08_01](practice/answers/w08_01.sql) |
| 9 | pp. 3–16 for non-correlated subqueries, 17–20 for joins versus subqueries, 21–26 for examples | 17 | [w09_01](practice/answers/w09_01.sql) |
| 10 | pp. 3–14 for correlated queries, 15–19 for subqueries in FROM and worked examples, 21–26 for CASE and query efficiency | 14 | [w10_01](practice/answers/w10_01.sql) |

From the repository root in PowerShell, list the exercises, then check an answer or a full week.

```powershell
Set-Location .\DBFundamental\practice
python check.py --list
python check.py w07_01
python check.py w07
```

Use [all 60 answer files](practice/answers/) to work through the questions. The [lecture schema](practice/db/01_pvfc_lecture.sql) uses names such as `customerid`. The [activity schema](practice/db/02_pvfc_classact.sql) uses `customer_id`. Each exercise names its database on the first line.

Keep these materials private. The course notice appears on page 48 of the Week 1 lecture.
