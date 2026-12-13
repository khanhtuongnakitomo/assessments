# Interview study guide: QuestionBank assignment and in-class test

Interview: Thursday 10 December, 5 to 10 minutes. You will be asked to run your work, explain your code and answer "why" questions. Read sections 1, 2 and 6 first. They cover most of what a 5-minute interview can ask.

---

## 1. Demo script (practise this once tonight)

Open a terminal in the folder, then type one command.

| What | Folder | Command |
|---|---|---|
| Part A, sample input | `Specification-task\Part A` | `.\run input` |
| Part A, menus by hand | `Specification-task\Part A` | `.\run` |
| Part B, window | `Specification-task\Part B` | `.\run` |
| In-class test | `Assessment2\scaffold` | `.\run` |

Part B demo, in the order the marker asks (spec section 4.5):

1. Start. The table is empty and shows "No questions".
2. Press **Load**. Six questions appear. Status `OK`.
3. Click the MCQ `lists.general.1.0100`. The stem and `A) ArrayList *` appear. The star marks the key.
4. Type `design` in the Topic field. Only design questions remain. Clear it and all return.
5. Select the TF `design.isa.1.0100` and press **Remove**. Status `OK`. Topic `design` and CLO `L.O.2` stay.
6. Press **Load** again. The removed question returns, status `OK`. Press **Load** once more: `DUPLICATE`.
7. **Add MCQ** with qcode `lists.general.1.0100`, topic `lists`, CLO `L.O.3`, difficulty `easy`, marks `2`, a stem of 4+ characters, options A and B, key `A`. Status `DUPLICATE` and the window stays open.
   - Fill every field correctly. The checks run in the same order as Part A: a bad mark or difficulty gives `INVALID` before the duplicate check.
8. Answer the "why" question in section 6.

---

## 2. The big idea: has-a, not is-a

```
QuestionBank ──has one──> Course ──has many──> Topic
     │                       └────has many──> Clo
     └──has many──> Question (abstract, Part B)
                       ├── McqQuestion ──has 2–4──> Option
                       └── TrueFalseQuestion
```

- **Composition (has-a):** the bank *has* a course and questions, the course *has* topics and CLOs, an MCQ *has* options. These are fields that hold objects or lists.
- **Inheritance (is-a):** only in Part B. An `McqQuestion` *is a* `Question` and a `TrueFalseQuestion` *is a* `Question`. That is the only `extends` in the model.
- **A question refers to its topic and CLO by code (a String), not by holding the object.** The topic belongs to the course catalogue, and the question only points at it.

---

## 3. Part A: console program

### 3.1 Files

| File | Job |
|---|---|
| [App.java](../Specification-task/Part%20A/App.java) | Reads lines, parses commands, prints results. It is the only class that prints. |
| [QuestionBank.java](../Specification-task/Part%20A/QuestionBank.java) | One course plus the list of questions. Every change returns a `Status`. |
| [Course.java](../Specification-task/Part%20A/Course.java) | Code, name, language, plus the lists of topics and CLOs. |
| `Topic.java`, `Clo.java` | Code plus text, with `hasCode`. |
| `McqQuestion.java` | id, topicId, cloId, difficulty, marks, stem, options, key. Also `hasId`, `hasTopic` and `hasClo`. |
| `Option.java` | Label (A–D) plus text. |
| `Status.java` | An enum: `OK`, `DUPLICATE`, `NOT_FOUND` (prints `NOT FOUND`) and `INVALID`. |

### 3.2 What happens when one line is read

1. [main](../Specification-task/Part%20A/App.java#L20) creates the `App` and asks [isKeyboard](../Specification-task/Part%20A/App.java#L34) whether a person is typing or a file is piped in.
   - Piped file: [runCommandInput](../Specification-task/Part%20A/App.java#L47) runs. It shows no menu and skips blank lines.
   - Keyboard: [runMenuInput](../Specification-task/Part%20A/App.java#L57) runs and shows the menus.
2. [executeCommand](../Specification-task/Part%20A/App.java#L299) handles each line:
   - If the first word is `exit`, it stops.
   - If no course is stored yet, any command except `course` prints `INVALID`.
   - Otherwise a `switch` on the first word picks the handler.
3. The handler parses the line, calls one bank method and prints the returned `Status`.

### 3.3 How parsing works

- `line.split("\\|", -1)` cuts the line at every `|`.
  - `\\|` is needed because `|` means "or" in a regular expression.
  - `-1` keeps empty pieces at the end, so a missing text is detected instead of silently dropped.
- `course 48024 en |Programming 2|` splits into `["course 48024 en ", "Programming 2", ""]`, which is exactly 3 pieces. The last piece must be empty, so nothing may follow the closing `|`. That rule is [parseClosingTextCommand](../Specification-task/Part%20A/App.java#L472).
- `add-mcq Q1 lists L.O.3 easy 2 |stem| A|B|C |A` splits into a header, the stem, the options and the key. Options = pieces − 3, so 2 to 4 options means 5 to 7 pieces. See [executeAddMcq](../Specification-task/Part%20A/App.java#L419).
- Marks must match `[0-9]{1,9}` and be greater than 0. The regex limits it to 9 digits so `Integer.parseInt` can never overflow and crash.

### 3.4 The add-mcq check order (the marker tests this)

1. Bad shape, empty text, marks ≤ 0 or not a number, wrong difficulty, not 2–4 options, or a key outside A to the last option: **INVALID**.
2. The id is already stored: **DUPLICATE**, even when the topic or CLO is unknown.
3. The topic or CLO is not in the course: **INVALID**.
4. Otherwise store it: **OK**.

Steps 1 are in `App` because they are about the shape of the input. Steps 2 to 4 are in [QuestionBank.addQuestion](../Specification-task/Part%20A/QuestionBank.java#L35) because they are about the data that is already stored.

### 3.5 Rules from the spec and where your code meets them

| Rule | Where |
|---|---|
| Fields are private | Every class. Most are also `final`, so they never change after construction. |
| The model never prints | The bank returns `Status`. Only `App` calls `System.out`. |
| Lookup asks the object | [Course.lookupTopic](../Specification-task/Part%20A/Course.java#L20) calls `topic.hasCode(code)`. The bank never reads `topic.code` itself. |
| No `remove` inside a for-each | [removeQuestion](../Specification-task/Part%20A/QuestionBank.java#L97) finds the object first, then removes it outside the loop. Removing inside the loop throws `ConcurrentModificationException`. |
| Can't remove a topic that is in use | [removeTopic](../Specification-task/Part%20A/QuestionBank.java#L63) asks each question `hasTopic`. Any yes gives `INVALID`. |
| Status and lists go to stdout, menus to stderr | `MenuOutput.status` and `line` use `System.out`; `menu` uses `System.err`. The marker compares only stdout, so menu text never breaks the comparison. |
| Lists can't be changed from outside | Getters return `Collections.unmodifiableList(...)`, a read-only view, so `App` can't add to the list behind the bank's back. |

### 3.6 Why does `isKeyboard` use reflection?

From Java 22, `System.console()` is no longer `null` when input is piped, so the old check would show menus to the marker. The code calls `isTerminal()` when that method exists (Java 22+). On Java 17 and 21 the method doesn't exist, so the null check alone decides. The result: it works on every Java version.

---

## 4. Part B: JavaFX window

### 4.1 What changed from Part A

- **The abstract class [Question](../Specification-task/Part%20B/questionbank/model/Question.java).** The six shared fields moved up into it.
  - It declares two abstract methods: [typeName()](../Specification-task/Part%20B/questionbank/model/Question.java#L28) and [options()](../Specification-task/Part%20B/questionbank/model/Question.java#L31).
  - `McqQuestion` returns `"MCQ"`, and its option lines put ` *` on the key.
  - `TrueFalseQuestion` returns `"TF"`, and its lines are always `A) true` and `B) false`, with the star on the stored answer.
- **Polymorphism.** The table calls `question.typeName()` without knowing which subclass it holds, and Java runs the right version at run time.
- **You can't write `new Question(...)`**, because the class is abstract. Its constructor is `protected` and runs through `super(...)` from the subclasses.
- **The bank stores `ObservableList<Question>`** instead of `ArrayList<McqQuestion>` ([line 16](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L16)). Both question types fit in one list.
- **One `store` method for both types** ([store](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L127)), so the duplicate and topic/CLO rules are written once.

### 4.2 MVC: who does what

| Layer | Classes | Rule |
|---|---|---|
| Model | `questionbank.model.*` | Knows nothing about `Stage`, `Button` or `TableView`. Returns `Status`. |
| View | `questionbank/view/*.fxml` | Layout only. Each control has an `fx:id`. |
| Controller | `questionbank.controller.*` | Reads fields, calls the bank and shows the status. Keeps no copy of the questions. |
| App | `QuestionBankApp`, `Launcher` | Creates one bank and opens the main window. |

`Launcher` exists because starting a class that `extends Application` straight from the classpath gives the error "JavaFX runtime components are missing". A plain `main` that calls `QuestionBankApp.main` avoids it.

### 4.3 How the table stays up to date (likely question)

```
bank.questions (ObservableList)  ← add, remove and Load change only this
        ↓  wrapped, read-only
FilteredList (predicate = topic filter)
        ↓
TableView.setItems(...)          ← redraws by itself when the list changes
```

- [setBank](../Specification-task/Part%20B/questionbank/controller/MainController.java#L77) wraps the bank's list in a `FilteredList`. It is a live view, not a copy.
- Typing in the Topic field fires a listener that calls [setPredicate](../Specification-task/Part%20B/questionbank/controller/MainController.java#L91). The questions stay in the bank; the table only hides rows.
- After **Add**, the bank adds to its list and the table shows the new row. Nobody calls "refresh".

### 4.4 Listeners and bindings

| Feature | Code | How it works |
|---|---|---|
| Stem and options follow the selection | `selectedItemProperty().addListener(...)` | Runs `showQuestion(newQuestion)` on every selection change. |
| Remove is disabled with no selection | [removeButton.disableProperty().bind(...isNull())](../Specification-task/Part%20B/questionbank/controller/MainController.java#L63) | A binding keeps itself up to date. |
| Add is disabled until qcode is set and the stem has 4+ characters | [Bindings.createBooleanBinding](../Specification-task/Part%20B/questionbank/controller/AddMcqController.java#L40) | Recomputed whenever qcode or stem text changes. The rule is written in a comment next to it, as the spec asks. |

- **Listener:** "when X changes, run this code."
- **Binding:** "this value is always equal to that expression."

### 4.5 FXML basics

- `fx:controller="questionbank.controller.MainController"` tells the loader which class to create.
- An `fx:id="removeButton"` in the FXML is injected into the field `@FXML private Button removeButton;`.
- `onAction="#handleLoad"` calls the method `@FXML private void handleLoad()`.
- `initialize()` runs automatically after all `@FXML` fields are injected. Set up listeners there, not in the constructor, because in the constructor the fields are still `null`.
- [ViewLoader.open](../Specification-task/Part%20B/questionbank/controller/ViewLoader.java) loads `/questionbank/view/<name>.fxml` from the classpath, sets the scene and returns the controller.

### 4.6 Add windows

- [handleAddMcq](../Specification-task/Part%20B/questionbank/controller/MainController.java#L121) opens a new `Stage` that is `WINDOW_MODAL` to the main window.
- `showAndWait()` blocks until the add window closes. Afterwards, `wasAdded()` tells the main window whether to show `OK`.
- On `OK` the add window closes itself. On `DUPLICATE` or `INVALID` it stays open and shows the token on its own status label.

### 4.7 Load ([QuestionFileLoader](../Specification-task/Part%20B/questionbank/model/QuestionFileLoader.java#L36))

1. It tries the classpath resource `/data/questions.txt` first, then the file `data/questions.txt` in the working folder. If neither exists: `NOT FOUND`.
2. It reads line by line:
   - It skips blank lines and `#` comments.
   - `COURSE`, `TOPIC`, `CLO` or `QUESTION` starts a new record.
   - `name: value` lines are fields, matched ignoring case. `choice!:` marks the right answer.
   - Other lines in a QUESTION are stem lines, joined with one space.
3. Each record goes through **the same bank methods the Add windows use**, so the rules are identical. A bad record is skipped and the rest still load.
4. The result:
   - No records at all: `INVALID`.
   - At least one thing added: `OK`.
   - Records seen but nothing new: `DUPLICATE`.
5. Load never clears the bank. That's why Load twice gives `DUPLICATE`.

`try-with-resources` (`try (BufferedReader reader = ...)`) closes the file automatically, even when an error happens.

---

## 5. In-class test (Candidates)

Your answer is in [Assessment2/scaffold](../Assessment2/scaffold). It matches `submission.zip`.

| Feature | Your code | Concept |
|---|---|---|
| Two decimals with a dot | [format](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L29): `String.format(Locale.US, "%.2f", value)` | `Locale.US` forces a dot. Some computer locales (Vietnamese, German) would print `8,13`. |
| Weighted average | [weighted](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L39): `(s1 * 2 + s2 + s3) / 4.0` | Dividing by `4.0` (a double) avoids integer division. |
| Full name without a double space | [fullName](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L122) | If the middle name is empty, it joins only family + given. |
| Row redraws when a name or score changes | [observableArrayList(c -> new Observable[]{...})](../Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L15) | The **extractor** tells the list to fire an "update" event when any of those properties change. Without it, the ListView only notices add and remove, not edits inside an item. |
| Duplicate id rejected | [add](../Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L38) and [find](../Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L53) | Linear search with `equals`, never `==` for Strings. |
| Name fields edit the candidate live | [bindBidirectional](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateController.java#L44) | Two-way: typing changes the model, and a model change updates the field. |
| Score typed in is stored only if it's a number | Listener plus `Double.parseDouble` in try/catch `NumberFormatException` | Bad text throws, the catch ignores it, and the old score stays. |
| Average field and blue label update live | [createStringBinding(..., score1Property(), ...)](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L62) | The binding lists the properties it depends on and recomputes when any change. |
| Blue label switches candidate | `formulaLbl.textProperty().unbind()` first, then bind again | A bound property can't be `setText`, so you unbind before switching. |
| Click on empty area clears the selection | [addEventFilter(MOUSE_PRESSED, ...)](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L39) | Walks up from the clicked node; no non-empty `ListCell` means `clearSelection()`. |
| Add validation messages | [handleAdd](../Assessment2/scaffold/com/mycompany/examapp/controller/AddCandidateController.java#L65) | Order: id is 4 digits (`matches("[0-9]{4}")`), names, scores, then duplicate. Returns early with a message; closes only on success. |
| Model injected into the controller | [ViewLoader](../Assessment2/scaffold/au/edu/uts/ap/javafx/ViewLoader.java) and `Controller<X>` | A controller factory creates the controller, sets `model` and `stage` and then FXML runs. That's why `initialize()` can already use `model`. |
| `Controller<X>` | Generic abstract class | `CandidateController extends Controller<Candidate>`, so `model` has type `Candidate` with no casts. |

Rounding check from the paper: 8 × 2 + 7.5 + 9 = 32.5, and 32.5 / 4 = 8.125, which prints as **8.13**. Changing subject 2 to 9.5 gives 34.5 / 4 = 8.625, which prints as **8.63**.

---

## 6. Questions they are likely to ask, with short answers

**Why doesn't McqQuestion extend LinkedList (to hold its options)?**
An MCQ is not a kind of list. It *has* options. If it extended LinkedList, anyone could call `add`, `clear` or `remove` on the question, add a 5th option and break the 2–4 rule. Composition keeps the list private and lets the class control the rules.

**Why doesn't a question extend TableView?**
A question is data (model). TableView is a screen widget (view). Mixing them breaks MVC: the model would depend on JavaFX widgets and couldn't be tested or reused in the console. The spec also says the model must not mention `Stage`, `Button` or `TableView`.

**Why doesn't a question create its own topic?**
Topics belong to the course catalogue and are shared by many questions. If each question created its topic, you'd get duplicate or conflicting topics, and removing a topic couldn't be checked. The question only stores the topic *code*, and the bank checks that the topic already exists.

**Why is Question abstract?**
"A question" with no type makes no sense. Every real question is MCQ or TF. Abstract stops `new Question()`, holds the shared fields once and forces each subclass to define `typeName()` and `options()`.

**abstract class vs interface?**
An abstract class can hold fields and a constructor. We need the six shared fields, so it's abstract. An interface only defines what an object can do.

**Why return Status instead of printing?**
The model stays reusable. The same `QuestionBank` works for the console (prints the token) and the window (shows it on a label).

**Why are fields private (encapsulation)?**
Nobody outside can break the rules, for example set marks to −1 or add a question with an unknown topic. All changes go through methods that check them.

**Why `hasCode` / `hasId` instead of `getCode().equals(...)`?**
"Tell, don't ask": the object answers about itself. The bank doesn't need to know how a topic stores its code.

**What is `final` on a field?**
It's set once in the constructor and never changed. That's safe, and it makes it obvious the value is fixed.

**ArrayList vs LinkedList?**
ArrayList is fast for get-by-index, which is O(1). LinkedList is slow for get-by-index, O(n), but cheap to insert at the ends.

**What is ConcurrentModificationException?**
It's thrown when you change a list while a for-each is walking it. Find the item first, then remove it after the loop.

**`==` vs `equals` for Strings?**
`==` compares whether two references point to the same object; `equals` compares the text. Always use `equals`.

**What is an enum (Status)?**
A fixed set of named constants. It's safer than raw Strings because a typo won't compile. `NOT_FOUND` carries the text `"NOT FOUND"` because Java names can't contain spaces.

**What is a lambda, e.g. `question -> question.hasTopic(code)`?**
A short function passed as a value. Here it's the filter's test for each question.

**`static` vs instance method?**
Static belongs to the class, with no object needed (`main`, small helpers like `parseMarks`). Instance methods use an object's fields. The spec asks for instance methods except main and parse helpers.

**Checked vs unchecked exception?**
`IOException` is checked: the compiler forces you to catch or declare it. `NumberFormatException` is unchecked: it's optional to catch, but we catch it to ignore bad score text.

**What does `Collections.unmodifiableList` give?**
A read-only view of the live list. Callers can read it but get an exception if they try to add or remove.

---

## 7. Small live changes they might ask for (practise one)

1. **Add a "hard only" filter.** Change the predicate to `q -> q.getDifficulty().equals("hard")`.
2. **Show the course name in the window title.** After Load, `stage.setTitle(bank.getCourse().getName())`.
3. **Allow 5 options in Part A.** In `executeAddMcq`, change the `sections.length > 7` check and `optionCount > 4`.
4. **Count questions.** Add a label bound with `Bindings.size(bank.getQuestions()).asString()`.

One quirk to know in case they ask: in Add MCQ, if you fill A, B and D but leave C blank, the blank is skipped and D's text gets the label C. The spec only says "a blank option field is not stored", so this is allowed, but be ready to explain it.
