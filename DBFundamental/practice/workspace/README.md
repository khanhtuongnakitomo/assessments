# SQL Workspace

Double-click [Start SQL Workspace.cmd](../../../Start%20SQL%20Workspace.cmd) in the assessments folder, then open [Mixed practice](http://localhost:4320/?mix=all). The workspace has **237 graded questions** and 11 ungraded playgrounds.

## Mixed practice

Choose [All levels](http://localhost:4320/?mix=all), [Easy (65)](http://localhost:4320/?mix=easy), [Medium (86)](http://localhost:4320/?mix=medium), [Hard (55)](http://localhost:4320/?mix=hard) or [Exam (31)](http://localhost:4320/?mix=exam). Titles hide the lesson topic so you can decide which SQL technique fits. Exam is a difficulty level. Timed practice is available separately in the original lessons.

**Next** works through a shuffled list and starts a fresh lap after the final question. Each level remembers its position and current-lap drafts in this browser on this computer. New laps start with blank editors. **Mark** also records the result in the original lesson’s pass history.

The 11 sets include 80 lecture exercises, 40 SQL fluency questions, 60 cinema questions and 57 Ed questions and activities. Choose **Lessons** for the original prompts and numbered SQL files.

## Ed practice

Select **Lessons** to choose a set. The four Hospital sets share fictional practice records. Ed can use different data and grading rules. For questions with two solutions, **Mark** checks one or both queries by their output. To practise both techniques, separate the queries with a semicolon and select one at a time for **Run**.

| Local set | Imported material |
| --- | --- |
| [Week 7](http://localhost:4320/?set=ed07&question=1) | Tutorial questions 1–15 |
| [Week 7 activities](http://localhost:4320/?set=edbonus&question=1) | Product activities 7.1–7.5, with follow-up steps expanded |
| [Week 8](http://localhost:4320/?set=ed08&question=1) | Tutorial questions 1–12 |
| [Week 9](http://localhost:4320/?set=ed09&question=1) | Questions 1–11 from the supplied screenshots |
| [Week 10](http://localhost:4320/?set=ed10&question=1) | Questions 1–6 from the supplied screenshots |

**Discussion DB** is an ungraded playground. Answers and explanations are local examples. SQL uses unquoted identifiers. Each PatCID identifies one chart. PatState stores the patient’s state. Week 9 uses PatAdmDate to identify the latest chart.

## Launch

Double-click [Start SQL Workspace.cmd](Start%20SQL%20Workspace.cmd) on Windows. It installs any missing workspace dependencies on the first run. If the server is already running, the launcher opens it again. The local address is [localhost:4320](http://localhost:4320).

To start manually, run these commands in this folder. You only need the install step after a fresh checkout or dependency change.

```powershell
npm ci
node server.mjs
```

## Work through a question

1. Open **Lessons** to choose a set. **Slides** shows or hides the list. Use **Prev** and **Next** to move through the current selection.
2. Read the prompt and check the **ERD**. Open **Data** to inspect one table or **Expected** to see the target rows. The dataset selector changes the rows in both previews and the terminal. The diagram stays the same.
3. Write a read-only query. Mixed practice saves drafts in the browser. Individual lessons save them in the numbered `.sql` files used by VS Code. **Run** executes selected text or your entire query on the current dataset.
4. Open **Thinking process** for a short foundation lesson, task walkthrough and self-check. Hover over highlighted phrases for annotations. Examples use dataset A unless described as imaginary.
5. **Mark** checks your whole answer against dataset A and then B. The first mismatch stops grading. Compare the expected and actual tables and look for highlighted rows. Check column names, column order, duplicates and any sorting requested. Equivalent output can pass even if the prompt asks you to use a particular technique.
6. Use **Solution** to read one working query and its explanation. **Run solution** shows its rows without changing your draft, grade or submission history. Hide it and try writing the query again yourself.

**Submissions** shows the last ten nonblank Mark attempts for this question in this browser tab. Closing the tab clears that history. Your files and pass history remain on disk. A green check records a previous pass, so mark again after editing.

## Explore the data

- **ERD** shows a PNG of the database. Red outlines identify the tables this question uses. Click the image to enlarge it and click again to zoom. Press Esc to return. The download icon saves the PNG.
- **Data** lists the tables used in this question first. Select a table to inspect its rows. Primary-key headings are underlined and foreign-key headings are italic.
- Drag the divider next to the description or above the output to resize a pane. Double arrows expand the editor or output. Press Esc to return.

## Practice modes and shortcuts

Mixed SQL and Cinema SQL each include three optional seven-question rounds with a 75-minute timer. Choose **Free practice** to exit. Timed mode hides the walkthrough, worked solution, expected preview and submission history. It also disables the terminal help commands for answers. Mark still gives feedback. These are self-study rounds, and your saved answers remain visible.

| Action | Shortcut |
| --- | --- |
| Run | Ctrl+Enter |
| Mark | Ctrl+Shift+Enter |
| Save | Ctrl+S |
| Toggle line comments | Ctrl+/ |
| Indent or outdent | Tab or Shift+Tab |
| Toggle terminal | Ctrl+` |
| Switch light or dark mode | Ctrl+Shift+L |

## Terminal

| Command | Effect |
| --- | --- |
| `SELECT ... ;` | Runs read-only SQL. Enter without a final semicolon continues the query on another line. |
| `\dt`, `\d orders` | Lists tables or describes a table. |
| `\use b` | Switches to dataset B. |
| `grade`, `grade 12`, `grade hard`, `grade all` | Runs the lab grader. Level filters apply to Mixed SQL and Cinema SQL. |
| `run`, `hint`, `answer`, `list` | Runs the equivalent lab command. The lab's original hint may differ from the browser walkthrough. |
| `pick hard`, `round` | Chooses questions from Mixed SQL or Cinema SQL. |

SQL queries and dataset commands work in mixed practice. File-based lab commands are available inside the original lessons. The standalone labs need `npm ci` in their corresponding practice folders for those commands. The Ed sets use the workspace dependencies.

## Local files and checks

- The server listens on 127.0.0.1. No Ed account or remote database is required. The browser loads fonts and icons locally.
- The lab's `exercises.json` files supply prompts and reference SQL. Files in `hints/` supply the introductory clues and additional coaching, keyed by exercise filename.
- The server creates missing Ed answer templates at startup and preserves existing answers. Mixed drafts are stored in your browser and do not travel with this folder.
- `progress.json` and `ed/progress.json` hold local pass history. Close the server window or use Ctrl+C in its terminal to stop a manually launched server.
- [ERD images](public/erd/) include 59 highlighted variants and six unmarked database overviews. Questions with identical schemas and table selections share one image. Run `npm run export:erd` to regenerate the schema exports. Keep the two original PNGs identified in `export-erd.mjs` alongside them.
- `npm test` checks the deck, ERD coverage, walkthroughs, answer-file handling, read-only execution and reference queries on both datasets.
