# START HERE: Java practice (Block 1)

Nine short lessons. Each one is a small Java program that **marks your answers**.
Fix the code until every line says `[PASS]`.

---

## Step 1: open a NEW terminal (2 min)

Java was just installed, so an old terminal window can't see it yet. Close any open terminal and open a new PowerShell window. Then go to this folder:

```powershell
cd "D:\Coding\University\assessments\Programming\Practice"
```

Check Java works. It should say **17**:

```powershell
java -version
```

---

## Step 2: how to do one lesson (the loop)

1. Open `Lesson1.java` in VS Code (or any editor).
2. Read the parts marked `READ`. They explain the syntax with examples.
3. Find each `TASK`. Change the line under it.
4. Save the file (Ctrl+S).
5. Run it:

   ```powershell
   .\run 1
   ```

6. Read the result. `[PASS]` means correct. `[TODO]` shows what was expected and what you have.
7. Repeat steps 3 to 6 until you see `Lesson done!`.

**Stuck for more than 3 minutes?** Look at the answer, understand it, then type it yourself (don't copy-paste):

```powershell
.\run 1 answer
```

The solved file is `answers\Lesson1.java`.

**Red text that says `COMPILE ERROR`?** Read the **first** error only. It says `Lesson1.java:42`, which means **line 42**. The most common causes: a missing `;`, a missing `}` or `)`, or `"text"` without quotes.

---

## Step 3: the lessons (about 50 to 60 minutes in total)

| # | Topic | Minutes | Where it is in YOUR code |
|---|---|---|---|
| 1 | Variables, types, maths, printing | 5 | `weighted`, `format` (in-class test) |
| 2 | Methods | 5 | `weighted`, `format`, `fullName` |
| 3 | if, loops, `==` vs `.equals`, `null` | 7 | `find`, `lookup` |
| 4 | Classes and objects | 7 | `Topic`, `McqQuestion`, `Candidate` |
| 5 | Lists and enums | 7 | `QuestionBank`, `Status`, `CandidateList` |
| 6 | Reading a command: `split`, `switch` | 7 | Part A `App.executeAddMcq` |
| 7 | Inheritance: `abstract`, `extends`, `super` | 7 | Part B `Question` |
| 8 | `try`/`catch`, lambdas `->`, `::` | 7 | Listeners, the score fields |
| 9 | JavaFX properties, listeners, bindings | 8 | The blue label, the list rows |

Short on time? Do 1, 2, 3, 4 and 9. Those cover most of the in-class test.

---

## Step 4: compile and run, by hand (memorise this)

Java always takes **two steps**:

| Step | Command | What it does |
|---|---|---|
| 1. Compile | `javac ...` | Checks your code and turns `.java` into `.class` |
| 2. Run | `java ...` | Runs the `.class`. Use the class name only, no `.java` or `.class` at the end |

Flags you'll see:

- `-d out` puts the `.class` files in a folder called `out`.
- `-cp out` (class path) tells `java` where the `.class` files are. `"out;."` means "in `out`, and also this folder" (this folder holds the `.fxml` files).
- `--module-path lib --add-modules javafx.controls,javafx.fxml` tells Java where JavaFX is. You need it on a computer where JavaFX is a separate download (probably the lecturer's). On your laptop JavaFX is built into Java, so it's optional.

### A single file (like these lessons)

```powershell
javac Lesson1.java
```

```powershell
java Lesson1
```

### Part A (open the terminal in `Specification-task\Part A`)

```powershell
javac -d out *.java
```

```powershell
java -cp out App
```

To feed the sample file in, PowerShell needs this form (`< input.txt` does **not** work in PowerShell):

```powershell
Get-Content input.txt | java -cp out App
```

### In-class test (open the terminal in `Assessment2\scaffold`)

```powershell
javac -d out (Get-ChildItem -Recurse -Filter *.java).FullName
```

```powershell
java -cp "out;." com.mycompany.examapp.CandidateApplication
```

### Part B (open the terminal in `Specification-task\Part B`)

```powershell
javac --module-path lib --add-modules javafx.controls,javafx.fxml -d out (Get-ChildItem -Recurse -Filter *.java questionbank).FullName
```

```powershell
java --module-path lib --add-modules javafx.controls,javafx.fxml -cp "out;." questionbank.Launcher
```

### The lazy way (each project folder has a `run.cmd` that types these for you)

```powershell
.\run
```

I tested every command on this page on your laptop with Java 17.

---

## Step 5: activities after the lessons (practise on your real code)

### Activity A: commands drill (10 min)

Close this file. From memory, compile and run Part A and then the in-class test with `javac` and `java` (not `.\run`). Check Step 4 only when you're stuck. Repeat until you can do both without looking.

### Activity B: treasure hunt (15 min)

Find each of these in your **real** code, and say out loud what the line does:

1. A `private final` field: `Assessment2\scaffold\com\mycompany\examapp\model\Candidate.java`
2. A constructor that uses `this.`: same file
3. A `for`-each loop with `.equals`: `CandidateList.java`, method `find`
4. A lambda `->`: `CandidateListController.java`, method `initialize`
5. A method reference `::`: `CandidateListController.java`, method `show`
6. `unbind()` and then `bind(...)`: same method. Why unbind first? (Lesson 9, Task 3)
7. An extractor `new Observable[] {...}`: `CandidateList.java`. What breaks without it? (Lesson 9, READ 4)
8. `split("\\|", -1)`: `Specification-task\Part A\App.java`. Why `-1`? (Lesson 6, READ 2)
9. A `switch`: `App.java`, method `executeCommand`
10. `abstract` and `extends`: `Specification-task\Part B\questionbank\model\Question.java` and `McqQuestion.java`

### Activity C: break it, predict, fix (15 min)

This is how lecturers test understanding. In the **in-class test**, do one change at a time:

1. **Predict** what will happen. Say it out loud.
2. Make the change, save, and run with `.\run`.
3. Were you right? Then **undo** the change (Ctrl+Z, save).

| Change | Try predicting first |
|---|---|
| In `Candidate.format`, change `"%.2f"` to `"%.1f"` | Every score shows 1 decimal (8.13 becomes 8.1) |
| In `Candidate.weighted`, change `4.0` to `4` | Nothing changes! The scores are `double`, so the division is still decimal. (`4` only matters when both sides are `int`.) |
| In `CandidateList.createCandidates`, delete `c.score2Property(),` | Editing subject 2 no longer redraws the list row |
| In `CandidateListController.show`, delete the line `formulaLbl.textProperty().unbind();` | Switching between candidates still works, because `bind` replaces an old binding by itself. But clicking the empty area prints `A bound value cannot be set` in the terminal, and the blue label doesn't go back to "Select a candidate..." |

**Always undo each change.** Your submitted version must stay as it is.

### Activity D: explain out loud (10 min)

Pick 3 lines from Activity B. For each one, explain it in two sentences as if the lecturer asked "what does this line do, and why?". Record yourself on your phone if you can, then listen back.
