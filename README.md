# University assessments

Private coursework, submissions and test preparation. Keep the assessment briefs and competition data private.

| Subject | Start here | Files |
| --- | --- | --- |
| Database Fundamentals · SQL Workspace | [237 questions, four difficulty levels and highlighted ERDs](DBFundamental/practice/workspace/README.md) | [Start SQL Workspace.cmd](Start%20SQL%20Workspace.cmd) |
| Database Fundamentals · SQL fluency lab | [40 exercises in VS Code](DBFundamental/practice/fluency/README.md) | [VS Code workspace](DBFundamental/practice/fluency/SQL-Fluency.code-workspace) · [Guided labs](DBFundamental/practice/MASTERY.md) |
| Programming · Interview Coach | [Java practice app](Programming/InterviewCoach/) | [Windows launcher](Programming/InterviewCoach/Start%20Java%20Coach.cmd) |
| Data Analytics · Assignment 3 | [Notebook](DataAnalytics/Assignment3/ida_a3_26226403.ipynb) · [Report](DataAnalytics/Assignment3/report/ida_a3_26226403.pdf) | [Final predictions](DataAnalytics/Assignment3/submission/final/) · [Reproduction instructions](DataAnalytics/Assignment3/INSTRUCTIONS.md#3-running-the-final-notebook) |
| Programming · In-class test | [Candidates project](Programming/Assessment2/scaffold/) · [Test paper](Programming/Assessment2/inclass-test.pdf) | [Submission](Programming/Assessment2/submission.zip) · [Interview questions](Programming/Practice/Assessment2-interview-questions.md) |
| Programming · QuestionBank | [Part A](Programming/Specification-task/Part%20A/) · [Part B](Programming/Specification-task/Part%20B/) | [Interview guide](Programming/Practice/interview-study-guide.md) · [Java exercises](Programming/Practice/START-HERE.md) |
| Database Fundamentals · Weeks 1–10 | [Weekly lectures and activities](DBFundamental/README.md) | [10 PDFs](DBFundamental/Lecture/) · [9 PowerPoints](DBFundamental/Lecture/PowerPoint%20originals/) · [7 class activities](DBFundamental/Lecture/Extra%20class%20activities/) |
| Database Fundamentals · SQL test | [Practice guide](DBFundamental/SQL-Test-Practice-Guide.md) | [60 answer files](DBFundamental/practice/answers/) · [Practice databases](DBFundamental/practice/db/) |

## Running the exercises on Windows

**SQL Workspace.** Double-click [Start SQL Workspace.cmd](Start%20SQL%20Workspace.cmd) in this folder. The first run needs Node.js and npm to install dependencies. Open [Mixed practice](http://localhost:4320/?mix=all) or choose **Lessons** for a particular week. The browser workspace runs PostgreSQL locally with PGlite.

For the other exercises, start in the repository root in PowerShell.

**Java.** Use JDK 17 or newer. Candidates needs a JDK with JavaFX, such as Liberica Full. QuestionBank Part B includes its JavaFX libraries for Windows. Run each command from its own folder as shown below.

| Folder | Command |
| --- | --- |
| `Programming\Assessment2\scaffold` | `.\run.cmd` |
| `Programming\Specification-task\Part A` | `.\run.cmd input` |
| `Programming\Specification-task\Part B` | `.\run.cmd` |
| `Programming\Practice` | `.\run.cmd 1` for lesson 1 or `.\run.cmd 1 answer` for its solution |

**Separate SQL test checker.** With Python and PostgreSQL installed, list the questions, edit an answer in `answers`, then check it against the local practice database.

```powershell
Set-Location .\DBFundamental\practice
python check.py --list
python check.py w07_01
```

The checker uses local PostgreSQL credentials. See the [guide](DBFundamental/SQL-Test-Practice-Guide.md) for setup. **Running `setup.ps1 -Reset` deletes and recreates `pvfc`, `pvfc_ca` and `sandbox`.** Skip setup if the practice databases are already available.
