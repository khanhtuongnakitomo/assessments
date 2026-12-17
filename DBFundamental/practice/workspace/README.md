# SQL Workspace

Double-click [Start SQL Workspace.cmd](../../../Start%20SQL%20Workspace.cmd) in the assessments folder, then open [Mixed practice](http://localhost:4320/?mix=all). The workspace has **300 graded questions in 15 packs of 20**.

## Mixed practice

Choose a pack from the top bar. In a fresh lap, questions 1–5 are Easy, 6–12 Medium, 13–17 Hard and 18–20 Exam. The difficulty describes the question, with no timer. The sidebar shows all 20 questions, your pack score and your overall score. **Next** moves from question 20 to the next pack. Switching packs opens the first unpassed question. Reloading resumes the current question.

**Shuffle unsolved** skips questions passed in mixed practice or lessons. Failed and unfinished questions stay in the pool. The remaining questions form packs of up to 20, sorted by difficulty within each pack. When all questions are solved, the current pack stays open for review. Drafts and marks stay with their questions in this browser. After the last pack, **Next** asks before starting a fresh lap with blank editors. Original numbered files and lesson history remain separate.

The bank combines 80 lecture exercises, 40 fluency drills, 60 cinema questions, 57 Ed questions and activities, 60 adaptations from [the SQL practice bank](../exercises.py) and three extra furniture challenges. **Lessons** still opens the original labs.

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

1. Choose a pack or open **Lessons** to access a specific lab. **Slides** shows or hides the list. Use **Prev** and **Next** to move through the current selection.
2. Read the prompt and check the **ERD**. Open **Data** to inspect one table or **Expected** to see the target rows. The dataset selector changes the rows in both previews and the terminal. The diagram stays the same.
3. Write a read-only query. Mixed practice saves drafts in the browser. Individual lessons save them in the numbered `.sql` files used by VS Code. **Run** executes selected text or your entire query on the current dataset.
4. Open **Thinking process** for a short foundation lesson, task walkthrough and self-check. Hover over highlighted phrases for annotations. Examples use dataset A unless described as imaginary.
5. **Mark** checks your whole answer against dataset A and then B. The first mismatch stops grading. Compare the expected and actual tables and look for highlighted rows. Check column names, column order, duplicates and any sorting requested. Equivalent output can pass even if the prompt asks you to use a particular technique.
6. Use **Solution** to read one working query and its explanation. **Run solution** shows its rows without changing your draft, grade or submission history. Hide it and try writing the query again yourself.

**Submissions** shows the current question’s timeline. **Review** opens the activity log across questions. Drafts are snapshots after about 700 ms of inactivity or when saved. Runs include selected SQL and manually entered terminal queries. Mark records each nonblank submission with its result. Running the worked solution is excluded. The app does not capture keystrokes or activity outside the workspace.

**Retry Mistakes** includes questions with any recorded failed mark, even after a later pass. **Weakest Topics** ranks exercise topics by failed marks divided by marks. The counts include one known result per question from before tracking where available. Select a topic to practise its questions. **Personalized Pack** prioritizes missed questions, then unseen questions from those topics and other practice to fill 20 slots. Review drafts and position are separate. **Continue 300** returns to your saved main pack.

Error categories describe grader feedback and database errors. Syntax patterns are estimates based on SQL text. A Run that executes successfully is ungraded. History stays local in the Git-ignored `attempts.jsonl` file, including SQL text and error messages. The browser queues unsynced events in IndexedDB until the updated server is available. Reload the same browser profile and address to sync. Older session entries are imported when available. Avoid entering sensitive values in practice queries.

 A green check records a previous pass, so mark again after editing.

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
- [ERD images](public/erd/) include 77 highlighted variants and seven unmarked database overviews. Questions with identical schemas and table selections share one image. Run `npm run export:erd` to regenerate the schema exports. Keep the two original PNGs identified in `export-erd.mjs` alongside them.
- `npm test` checks the deck, ERD coverage, walkthroughs, answer-file handling, read-only execution and reference queries on both datasets.
