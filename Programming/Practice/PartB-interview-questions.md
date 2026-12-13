# Part B (JavaFX QuestionBank): every question the professor might ask, with answers

How to use this: open the file named in each question, **find the line yourself** (Ctrl+G in VS Code jumps to a line number), then read the answer out loud while pointing at it. ⭐ marks the questions most likely to come up.

All code is in `Specification-task\Part B`. Every "what happens if" answer about the bank and Load was checked by running your real model code on Java 17. Answers about the window are read from the controller code.

Short paths used below:

- `model\` = `questionbank\model\`
- `controller\` = `questionbank\controller\`

---

## 0. Running it

**Q0.1 ⭐ "Compile and run it."** Open the terminal in `Specification-task\Part B`.

The lazy way:

```powershell
.\run
```

By hand (PowerShell):

```powershell
javac --module-path lib --add-modules javafx.controls,javafx.fxml -d out (Get-ChildItem -Recurse -Filter *.java questionbank).FullName
```

```powershell
java --module-path lib --add-modules javafx.controls,javafx.fxml -cp "out;." questionbank.Launcher
```

> "`--module-path lib` tells Java where the JavaFX jars are, and `--add-modules` switches on the two parts I use: controls and FXML. `-d out` puts the `.class` files in `out`. Then I run `Launcher` by its full name, package plus class."

**Q0.2 ⭐ "Why `-cp "out;."`? Why the dot?"**
> "`out` holds the compiled classes. The dot is the project folder itself. The `.fxml` files and `data\questions.txt` are not compiled, so they stay in the project folder. With the dot on the class path, `getResource("/questionbank/view/main.fxml")` and `/data/questions.txt` can be found."

**Q0.3 ⭐ "Why is there a `Launcher` class? Why not run `QuestionBankApp`?"**
Look at: [Launcher.java:9-11](../Specification-task/Part%20B/questionbank/Launcher.java#L9)
> "If the main class itself `extends Application`, Java checks for JavaFX modules before running and gives 'JavaFX runtime components are missing' when they're only on the class path. `Launcher` is a plain class with a `main` that calls `QuestionBankApp.main`, so that check never happens."

**Q0.4 "What does `run.cmd` do?"**
Look at: [run.cmd](../Specification-task/Part%20B/run.cmd)
> "It uses JDK 17 if `JAVA17_HOME` is set, deletes the old `out` folder, compiles with the same flags as above, and stops if compiling fails. Then it runs `Launcher`."

---

## 1. The big picture (say this in the first 30 seconds)

```
Launcher.main → QuestionBankApp.start
   └─ makes ONE empty QuestionBank, opens main.fxml, calls controller.setBank(bank)

main.fxml     ── MainController    ── table, stem, options, filter, Load, Remove
add_mcq.fxml  ── AddMcqController  ── a modal window, gets the SAME bank
add_tf.fxml   ── AddTfController   ── a modal window, gets the SAME bank

QuestionBank ── has one ──► Course ── has many ──► Topic, Clo
     └── has an ObservableList of ──► Question (abstract)
                                         ├── McqQuestion ── has 2–4 ──► Option
                                         └── TrueFalseQuestion (boolean answer)
```

| File | Its one job |
|---|---|
| `model\Question.java` | Abstract. The 6 fields every question has, plus `typeName()` and `options()`. |
| `model\McqQuestion.java`, `TrueFalseQuestion.java` | The two kinds of question. Each says its own type name and its own option lines. |
| `model\QuestionBank.java` | The Part A bank, now with an `ObservableList<Question>`. Every change returns a `Status`. |
| `model\QuestionFileLoader.java` | Reads `data\questions.txt` and feeds each record to the bank's normal add methods. |
| `model\Course.java`, `Topic.java`, `Clo.java`, `Option.java`, `Status.java` | The same as Part A. |
| `controller\MainController.java` | Main window: columns, filter, selection, Load, Remove, opening the Add windows. |
| `controller\AddMcqController.java`, `AddTfController.java` | The Add forms. Read the fields, call the bank, show the Status. |
| `controller\ViewLoader.java` | Loads an FXML file onto a stage and returns its controller. |
| `QuestionBankApp.java`, `Launcher.java` | Start-up. |

**Q1.1 ⭐ "Explain your design in one minute."**
> "It's MVC on top of the Part A bank. The model is the same bank with the same rules. It never prints and knows nothing about windows: no Stage, Button or TableView. The only new model ideas are the abstract `Question` with two subclasses, and an `ObservableList` instead of an ArrayList. Each window is an FXML view with a controller. The controller reads the fields, calls the bank and shows the returned Status. It keeps no copy of the questions: the table shows a filtered view of the bank's own list, so add, remove and Load show up by themselves."

**Q1.2 ⭐ "What changed from Part A?"**
> "Three things. The 6 shared fields moved up into an abstract `Question`, and there's a new `TrueFalseQuestion`. The questions list became an `ObservableList<Question>`, so the table can watch it. And the text parsing moved: in Part A, App checked the shape of the typed command; now the forms pass raw text, so the bank checks it itself (`parseMarks`, `isToken`, `isKey`). Topics, CLOs, difficulty and the refuse rules didn't change."

---

## 2. Start-up: `QuestionBankApp`, `ViewLoader`, FXML

**Q2.1 ⭐ "Where does it start? Walk me through it."**
Look at: [QuestionBankApp.java:13-18](../Specification-task/Part%20B/questionbank/QuestionBankApp.java#L13)
> "`Launcher.main` calls `QuestionBankApp.main`, which calls `launch`. JavaFX then calls `start` with the main window's Stage. `start` makes one empty bank, asks `ViewLoader.open` to load `main.fxml` onto the stage, gets back the `MainController`, hands it the bank with `setBank`, and shows the window."

**Q2.2 ⭐ "Show me `ViewLoader.open`."**
Look at: [ViewLoader.java:15-26](../Specification-task/Part%20B/questionbank/controller/ViewLoader.java#L15)
> "It finds the FXML file on the class path under `/questionbank/view/`. If it's missing, it throws an IOException with a clear message instead of a NullPointerException. The `FXMLLoader` builds the controls, creates the controller named in `fx:controller`, fills its `@FXML` fields and calls `initialize`. Then it sets the title and scene and returns the controller."

**Q2.3 "What's `<T> T` in `open`?"**
> "A generic method. The caller decides the type: `MainController controller = ViewLoader.open(...)` makes T `MainController`, so there's no cast."

**Q2.4 ⭐ "Why does the controller get the bank through `setBank` and not in `initialize`?"**
> "`initialize` runs inside `loader.load()`, before `open` even returns, so at that moment nobody has given the controller a bank yet. That's why `initialize` only sets up the columns and listeners, and anything that needs the bank happens in `setBank`, which `start` calls straight after. (The in-class test did it differently: its ViewLoader put the model in *before* `initialize`, using a controller factory.)"

**Q2.5 "What do `@FXML`, `fx:id` and `onAction` do?"**
> "`fx:id="removeButton"` in the FXML is injected into `@FXML private Button removeButton;`. `onAction="#handleLoad"` calls the `@FXML` method `handleLoad` on a click. `initialize` runs once every `@FXML` field is filled. The fields are `null` in the constructor, which is why the setup is in `initialize`."

**Q2.6 "Is FXML required?"**
> "No. The spec allows FXML or a Java layout and doesn't mark the choice. I used FXML so the layout is separate from the logic."

---

## 3. The model: `Question`, `McqQuestion`, `TrueFalseQuestion`

**Q3.1 ⭐⭐ "Why is `Question` abstract?"**
Look at: [Question.java:9-31](../Specification-task/Part%20B/questionbank/model/Question.java#L9)
> "Every real question is either an MCQ or a true/false. A plain 'Question' with no type makes no sense, so you can't create one: `new Question(...)` doesn't compile. The abstract class holds the 6 fields every question has (id, topicId, cloId, difficulty, marks, stem) so they're written once. It declares `typeName()` and `options()` without a body, which forces every subclass to write its own."

**Q3.2 ⭐ "If it can't be created, why does it have a constructor? Why `protected`?"**
Look at: [Question.java:17-25](../Specification-task/Part%20B/questionbank/model/Question.java#L17)
> "The subclasses call it with `super(...)` to set the shared fields, which are `private` to Question. `protected` means only subclasses (and the package) can call it, because nobody else should."

**Q3.3 ⭐ "Show me `super(...)` in McqQuestion."**
Look at: [McqQuestion.java:12-21](../Specification-task/Part%20B/questionbank/model/McqQuestion.java#L12)
> "The first line of the constructor passes the 6 shared values up to Question. Then McqQuestion sets its own fields: the key and the list of Options. Labels A to D are made from the index with `(char) ('A' + index)`, the same as Part A."

**Q3.4 ⭐⭐ "Where is polymorphism used?"**
Look at: [MainController.java:48-49](../Specification-task/Part%20B/questionbank/controller/MainController.java#L48) and [MainController.java:101](../Specification-task/Part%20B/questionbank/controller/MainController.java#L101)
> "The table's Type column calls `question.typeName()` and the option list calls `question.options()`. The variable's type is just `Question`; the controller never asks 'is this an MCQ?'. At run time Java calls the version of the real object: `MCQ` or `TF`, and the matching option lines. If I added a third kind of question, the controller wouldn't change."

**Q3.5 ⭐ "Show me how the star is placed."**
Look at: [McqQuestion.java:28-39](../Specification-task/Part%20B/questionbank/model/McqQuestion.java#L28) and [TrueFalseQuestion.java:22-28](../Specification-task/Part%20B/questionbank/model/TrueFalseQuestion.java#L22)
> "MCQ: each line is `label) text`, and the line whose label equals the key gets ` *`. TF: always `A) true` then `B) false`, and the star goes on `true` if `answer` is true, otherwise on `false`. The spec says that even if the file lists false first, it's still shown true then false."

**Q3.6 "Why does TF store a `boolean` and not two Options?"**
> "There are only ever two answers and they're always 'true' and 'false', so one boolean says everything. Storing option texts would let them be wrong."

**Q3.7 "What's `@Override`?"**
> "It tells the compiler 'this method replaces one from the parent'. If I misspell the name, it won't compile instead of silently making a new method."

**Q3.8 "Why are `hasId`, `hasTopic`, `hasClo` in Question and not in each subclass?"**
> "Every question has an id, topic and CLO, so the method is written once in the parent and both subclasses inherit it."

---

## 4. ⭐⭐ The spec's "why" question (demo step 8)

**Q4.1 ⭐⭐ "Why doesn't McqQuestion extend LinkedList or TableView?"**
> "`extends` means 'is a kind of'. An MCQ is not a kind of list: it *has* a list of options. It's not a kind of TableView either: a TableView is a screen control, and a question is data. If McqQuestion extended LinkedList, anyone could call `add`, `clear` or `remove` on a question and break its rules. If it extended TableView, the model would depend on JavaFX controls, which the spec forbids. So it's composition, a field `List<Option> optionList`, and the only `extends` is McqQuestion and TrueFalseQuestion *is a* Question."

**Q4.2 ⭐⭐ "Why doesn't a question create its topic?"**
Look at: [QuestionBank.java:127-137](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L127)
> "Topics and CLOs belong to the course; they're the catalogue, shared by many questions. A question only *refers* to its topic by code. If adding a question could create a topic, a typo like `lsits` would silently make a new topic. So the bank checks that the topic and CLO already exist, otherwise INVALID. The Add forms don't create topics either."

**Q4.3 "Why does a question store the topic code (a String) and not the Topic object?"**
> "Same reason as Part A: it's a reference to the catalogue, not ownership. The bank checks the code exists when adding, and `removeTopic` refuses to remove a topic that a question still uses."

---

## 5. The model: `QuestionBank`

**Q5.1 ⭐⭐ "Why an `ObservableList` instead of an ArrayList?"**
Look at: [QuestionBank.java:16-20](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L16)
> "An ObservableList tells its watchers whenever something is added or removed. The table watches it, so every add, remove and Load appears on screen with no refresh call. It's from `javafx.collections`, not a control, so the model still knows nothing about Stage, Button or TableView."

**Q5.2 ⭐ "Why can one list hold both kinds of question?"**
> "The list's type is `ObservableList<Question>`. An McqQuestion *is a* Question and a TrueFalseQuestion *is a* Question, so both fit."

**Q5.3 ⭐ "What does `getQuestions` return?"**
Look at: [QuestionBank.java:159-161](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L159)
> "`FXCollections.unmodifiableObservableList`: a read-only, *live* view. It still reports changes, so the table updates, but `add`, `remove` or `clear` on it throws `UnsupportedOperationException` (checked). So the controller can only change questions through the bank's methods, which check the rules."

**Q5.4 ⭐⭐ "Walk me through `addMcq`. In what order are things checked?"**
Look at: [QuestionBank.java:94-112](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L94), then `store`, [lines 127-137](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L127)
> 1. "Drop the blank option texts and trim the rest (lines 96-103)."
> 2. "Turn the marks text into a number; anything that isn't 1 to 9 digits becomes 0."
> 3. "Shape checks (`INVALID`): id, topic and CLO are codes with no spaces, difficulty is easy/medium/hard, marks > 0, the stem isn't blank, 2 to 4 options, and the key is one letter from A to the last option."
> 4. "Build the McqQuestion and call `store`."
> 5. "`store`: the id is already used → `DUPLICATE`. No course, or unknown topic or CLO → `INVALID`. Otherwise add it to the list → `OK`."

> "That's the same order as Part A's add-mcq: bad shape, then duplicate, then unknown topic or CLO."

**Q5.5 ⭐ "Why one `store` method for both kinds?"**
> "The duplicate rule and the topic/CLO rule are the same for MCQ and TF, so they're written once. `store` takes a `Question`, so either subclass can be passed in. And a duplicate id is refused whatever the stored question's type is: adding a TF with an MCQ's id gives DUPLICATE (checked)."

**Q5.6 ⭐⭐ "A qcode that exists, with marks 0?"** (checked: INVALID)
> "INVALID, not DUPLICATE. The shape check runs before `store`. This matters for demo step 7: to get DUPLICATE, every other field has to be valid."

**Q5.7 ⭐ "A qcode that exists, with an unknown topic?"** (checked: DUPLICATE)
> "DUPLICATE. In `store`, the id check (line 128) comes before the topic check (line 131)."

**Q5.8 "What does `isToken` do?"**
Look at: [QuestionBank.java:176-178](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L176)
> "A code or id must be non-empty after trimming, with no spaces inside. `.*\\s.*` means 'any text, a whitespace character, any text'. So `N 1` is INVALID (checked)."

**Q5.9 "Marks `abc`, `2.5`, `-1`, `007`?"** (checked)
Look at: `parseMarks`, [QuestionBank.java:185-190](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L185)
> "`abc`, `2.5` and `-1` don't match `[0-9]{1,9}`, so they become 0 and fail `marks > 0`: INVALID. `007` matches and becomes 7: OK. At most 9 digits, so `parseInt` can never overflow."

**Q5.10 ⭐ "Show me `isKey`. Key `a`? Key `C` with 2 options?"** (checked: both INVALID)
Look at: [QuestionBank.java:192-198](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L192)
> "One character, and between `'A'` and `'A' + optionCount`, not included. A `char` is a number (A = 65), so with 2 options only A and B pass. Lowercase `a` is 97, outside the range."

**Q5.11 "Difficulty `Easy`?"** (checked: INVALID)
> "Case-sensitive: it must be exactly `easy`, `medium` or `hard`."

**Q5.12 "Why does `addCourse` take the language and check `en` or `vi`?"**
Look at: [QuestionBank.java:24-33](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L24)
> "In Part A, App checked that. Here the course comes from the file, so the bank checks it. Bad values are INVALID, a second course is DUPLICATE."

**Q5.13 "Show me `removeQuestion`. Why no loop?"**
Look at: [QuestionBank.java:149-156](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L149)
> "`lookup` finds the question, and its loop finishes. Then `remove` runs outside any loop. Removing inside a for-each loop would throw `ConcurrentModificationException`. Removing the same id twice gives NOT FOUND (checked). It leaves the topic and CLO in the course."

**Q5.14 "`removeTopic` while a question uses it?"** (checked: INVALID) > "The loop at lines 53-57 finds a question with that topic and refuses. An unknown code is NOT FOUND (checked). There's no button for it in the window; the spec doesn't ask for one."

---

## 6. Load: `QuestionFileLoader` and `data\questions.txt`

**Q6.1 ⭐ "Where does Load look for the file?"**
Look at: [QuestionFileLoader.java:36-53](../Specification-task/Part%20B/questionbank/model/QuestionFileLoader.java#L36)
> "First the class path resource `/data/questions.txt`, as the spec says. If that's `null`, the file `data\questions.txt` in the working folder. If neither exists, NOT FOUND. The reader is in a try-with-resources, so it's always closed."

**Q6.2 ⭐⭐ "Walk me through how the file is read."**
Look at: [QuestionFileLoader.java:56-84](../Specification-task/Part%20B/questionbank/model/QuestionFileLoader.java#L56)
> "Line by line. Blank lines and `#` comments are skipped. A line that's `COURSE`, `TOPIC`, `CLO` or `QUESTION`, in any case, starts a new Record. Any other line goes into the current record: `name: value` lines are fields, `choice!:` marks the right answer, and other lines in a QUESTION are stem lines. After the whole file is read, each record is stored in order."

**Q6.3 ⭐⭐ "Does Load have its own rules?"**
Look at: `store`, [QuestionFileLoader.java:86-101](../Specification-task/Part%20B/questionbank/model/QuestionFileLoader.java#L86)
> "No. Each record goes through **the same bank methods the Add forms use**: `addCourse`, `addTopic`, `addClo`, `addMcq`, `addTrueFalse`. So the refuse rules are written once. The loader only adds the file-format checks: an MCQ has exactly 4 choices and exactly one `choice!`, and a TF has exactly the two choices true and false."

**Q6.4 ⭐ "How does `choice!` become the key?"**
Look at: [QuestionFileLoader.java:107-124](../Specification-task/Part%20B/questionbank/model/QuestionFileLoader.java#L107)
> "It counts the marked choices and remembers the index of the marked one. There must be exactly 1. For an MCQ the key is `(char) ('A' + markedIndex)`. For a TF, the marked text, `true` or `false`, is the answer."

**Q6.5 ⭐ "What Status does Load return?"**
Look at: [QuestionFileLoader.java:74-83](../Specification-task/Part%20B/questionbank/model/QuestionFileLoader.java#L74)

| Situation | Status |
|---|---|
| The file can't be opened | NOT FOUND |
| No COURSE, TOPIC, CLO or QUESTION record | INVALID |
| At least one thing was added | OK |
| Records were seen, but nothing new was added | DUPLICATE |

**Q6.6 ⭐⭐ "Load, then Load again?"** (checked: OK, then DUPLICATE)
> "The first Load adds everything: OK, 6 questions. The second finds every record already there, so nothing new: DUPLICATE. Load doesn't clear the bank first, as the spec says."

**Q6.7 ⭐ "I remove a question and Load again."** (checked: OK)
> "The removed question is the only new thing, so it comes back and the status is OK."

**Q6.8 "A bad record in the middle of the file?"** (checked)
> "It's skipped and the rest still loads. A file whose only record is bad gives DUPLICATE, not INVALID, because records were seen but nothing was added."

**Q6.9 "The same field twice in one record, like two `qcode:` lines?"** (checked: skipped)
Look at: [QuestionFileLoader.java:172-173](../Specification-task/Part%20B/questionbank/model/QuestionFileLoader.java#L172)
> "The record is marked broken and skipped, so I never have to guess which value was meant."

**Q6.10 "A stem over two lines?"** (checked) > "Joined with one space by `String.join(" ", stemLines)`."

**Q6.11 "`QCODE:` in capitals? `question` in lower case?"** (checked: both accepted) > "Field names and record names are matched ignoring case, as the spec says."

**Q6.12 "What's `Record`?"**
> "A `private static` class nested in the loader, because nobody else needs it. It holds one record's kind, its fields, its choices and its stem lines."

---

## 7. Main window: `MainController` and `main.fxml`

**Q7.1 ⭐ "How do the table's columns get their values?"**
Look at: [MainController.java:44-55](../Specification-task/Part%20B/questionbank/controller/MainController.java#L44)
> "Each column gets a *cell value factory*: a lambda that takes a row's question and returns the text for that cell, wrapped in a `ReadOnlyStringWrapper` because a column wants an observable value. The order matches the spec: qcode, CLO, Type, Topic, Difficulty, Marks."

**Q7.2 ⭐ "At start the table says 'No questions'. Where?"**
Look at: [MainController.java:56](../Specification-task/Part%20B/questionbank/controller/MainController.java#L56)
> "`setPlaceholder` sets what the table shows when it has no visible rows. It also shows when the filter matches nothing."

**Q7.3 ⭐⭐ "How does the table stay up to date after Add, Remove or Load?"**
Look at: `setBank`, [MainController.java:75-80](../Specification-task/Part%20B/questionbank/controller/MainController.java#L75)
```
bank's ObservableList   ← add, remove and Load change only this
     ↓ read-only live view (getQuestions)
FilteredList            ← the topic filter
     ↓
questionTable.setItems
```
> "The table shows a `FilteredList` wrapped round the bank's own list. It's a live view, not a copy. When the bank's list changes, the FilteredList changes, and the table redraws. Nobody calls refresh, and the controller keeps no second copy of the questions, which is what the spec's Figure 3 says."

**Q7.4 ⭐⭐ "How does the Topic filter work?"**
Look at: [MainController.java:67-68](../Specification-task/Part%20B/questionbank/controller/MainController.java#L67) and `applyFilter`, [lines 82-93](../Specification-task/Part%20B/questionbank/controller/MainController.java#L82)
> "A listener on the Topic field's text calls `applyFilter` on every key press. Empty text: the predicate is `question -> true`, so everything shows. Otherwise: `question -> question.hasTopic(code)`. The questions stay in the bank; the table only hides rows."

**Q7.5 ⭐ "I type `Lists` or `list`."** > "Nothing shows: the match is case-sensitive and exact, as the spec says. Spaces around the code are trimmed, though."

**Q7.6 "Why the `if (visibleQuestions == null) return;` in `applyFilter`?"**
> "The listener is set up in `initialize`, before `setBank` has made the FilteredList. If text changed that early, the method would crash without the check."

**Q7.7 ⭐⭐ "I click an MCQ. What runs?"**
Look at: [MainController.java:59-60](../Specification-task/Part%20B/questionbank/controller/MainController.java#L59) and `showQuestion`, [lines 95-103](../Specification-task/Part%20B/questionbank/controller/MainController.java#L95)
> "The selected item changes, so the listener calls `showQuestion` with the new question. It sets the stem label and fills the option list with `question.options()`, with the star on the key. When nothing is selected (`null`), both are emptied."

**Q7.8 ⭐ "Why is Remove disabled with no selection?"**
Look at: [MainController.java:63-64](../Specification-task/Part%20B/questionbank/controller/MainController.java#L63)
> "A binding: the button's `disable` is always equal to 'the selected item is null'. It updates itself. I used a binding here because it's one value always equal to an expression; the stem uses a listener because it has to run code."

**Q7.9 ⭐ "Show me Remove."**
Look at: `handleRemove`, [MainController.java:111-118](../Specification-task/Part%20B/questionbank/controller/MainController.java#L111)
> "Take the selected question, ask the bank to remove it by id, show the Status. The row disappears because the bank's list changed. The `null` check is a safety net, because the button is already disabled with no selection."

**Q7.10 "Show me Load."**
Look at: [MainController.java:106-108](../Specification-task/Part%20B/questionbank/controller/MainController.java#L106)
> "One line: a new loader loads into the bank, and the Status text goes on the status label."

**Q7.11 ⭐ "Show me how Add MCQ opens."**
Look at: `handleAddMcq`, [MainController.java:121-134](../Specification-task/Part%20B/questionbank/controller/MainController.java#L121), and `newChildStage`, [lines 150-155](../Specification-task/Part%20B/questionbank/controller/MainController.java#L150)
> "A new Stage owned by the main window and `WINDOW_MODAL`, so you can't use the main window while it's open. `ViewLoader.open` loads `add_mcq.fxml`. I give its controller the same bank and its own stage with `setUp`. `showAndWait` blocks until the window closes. Then, if `wasAdded()` is true, the main status shows OK."

**Q7.12 "Why `showAndWait` and not `show`?"**
> "`show` returns straight away, so `wasAdded()` would be checked before the user had typed anything. `showAndWait` waits until the window closes."

**Q7.13 "Why catch `IOException` there?"**
> "If the FXML file is missing, `ViewLoader` throws it. I show its message on the status label instead of a stack trace, as the spec says."

---

## 8. Add windows: `AddMcqController`, `AddTfController`

**Q8.1 ⭐⭐ "Why is Add disabled at first? Show me."**
Look at: [AddMcqController.java:37-43](../Specification-task/Part%20B/questionbank/controller/AddMcqController.java#L37)
> "`Bindings.createBooleanBinding` with a lambda and the two properties it depends on. It's recomputed whenever the qcode or stem text changes. Add is disabled while the qcode is empty or the stem is shorter than 4 characters. The rule is written in a comment next to it, as the spec asks."

**Q8.2 ⭐ "Why are marks, difficulty and the key not checked by the binding too?"**
> "The spec says they're checked when Add is pressed, and the result goes on the status label. The binding only stops obviously empty forms."

**Q8.3 ⭐⭐ "I press Add. What happens?"**
Look at: `handleAdd`, [AddMcqController.java:56-72](../Specification-task/Part%20B/questionbank/controller/AddMcqController.java#L56)
> "It collects the 4 option fields into a list and passes every field, as typed, to `bank.addMcq`. On OK it sets `added = true` and closes its stage; the new row appears in the main table because the bank's list changed. On DUPLICATE or INVALID it stays open and shows the token on its own status label."

**Q8.4 ⭐ "Why does the controller do no checking itself?"**
> "So the rules live in one place, the bank. Load uses the same methods, so the form and the file can never disagree."

**Q8.5 ⭐⭐ "Demo step 7: add a qcode that already exists."**
> "Type `lists.general.1.0100`, topic `lists`, CLO `L.O.3`, difficulty `easy`, marks `2`, a stem of 4+ characters, options A and B, key `A`. Status DUPLICATE and the window stays open. **Every other field must be valid**, otherwise the shape check gives INVALID first."

**Q8.6 "Only C and D are filled, A and B are blank."** (checked)
> "Blank options aren't stored, so the two texts become options A and B. Key `C` is INVALID (only 2 options); key `A` is accepted and points at what was typed in field C."

**Q8.7 "How does the TF form choose the answer?"**
Look at: [AddTfController.java:51-52](../Specification-task/Part%20B/questionbank/controller/AddTfController.java#L51) and [add_tf.fxml:20-22, 46-47](../Specification-task/Part%20B/questionbank/view/add_tf.fxml#L20)
> "Two RadioButtons in one `ToggleGroup`, so only one can be picked; `true` starts selected. The controller turns the choice into the text `"true"` or `"false"` and passes it to `addTrueFalse`."

**Q8.8 "Why does the controller trim the difficulty but not the other fields?"**
> "The bank trims ids, codes, marks and the stem itself, but `isDifficulty` compares the exact text. So the form trims it before passing it, so `easy ` with a space still works."

**Q8.9 "I close the Add window with the X."**
> "`added` stays false, nothing is stored, and the main status doesn't change."

**Q8.10 "Why `setUp(bank, stage)` and not a constructor?"**
> "The FXMLLoader creates the controller itself with no arguments, so I can't pass anything in. `setUp` is called right after loading."

---

## 9. The demo script (spec 4.5): what to point at for each step

| Step | What to do and say | Code to point at |
|---|---|---|
| 1. Start | Empty table, "No questions" | [MainController.java:56](../Specification-task/Part%20B/questionbank/controller/MainController.java#L56) |
| 2. Load | 6 questions, status OK | [QuestionFileLoader.java:36](../Specification-task/Part%20B/questionbank/model/QuestionFileLoader.java#L36) |
| 3. Select an MCQ | `lists.general.1.0100`: stem, `A) ArrayList *` | [McqQuestion.java:28](../Specification-task/Part%20B/questionbank/model/McqQuestion.java#L28) |
| 4. Filter | Type `design`, then clear it | [MainController.java:82](../Specification-task/Part%20B/questionbank/controller/MainController.java#L82) |
| 5. Remove a TF | `design.isa.1.0100`, OK; topic and CLO stay | [QuestionBank.java:149](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L149) |
| 6. Load twice | OK (it returns), then DUPLICATE | [QuestionFileLoader.java:77-83](../Specification-task/Part%20B/questionbank/model/QuestionFileLoader.java#L77) |
| 7. Duplicate add | All fields valid, existing qcode: DUPLICATE, window stays | [QuestionBank.java:128](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L128) |
| 8. The "why" | Q4.1 and Q4.2 | [Question.java](../Specification-task/Part%20B/questionbank/model/Question.java) |

---

## 10. General Java and JavaFX questions they might throw in

| Question | Short answer |
|---|---|
| `abstract` class vs interface? | An abstract class can hold fields and a constructor (Question holds 6 fields). An interface mostly lists methods. A class can extend only one class but implement many interfaces. |
| What's inheritance vs composition? | Inheritance is "is a" (`extends`): an MCQ *is a* Question. Composition is "has a" (a field): the bank *has* a course. |
| What's polymorphism? | One call, `question.typeName()`, runs different code depending on the real object. |
| `super(...)`? | Calls the parent's constructor. It must be the first line. |
| `protected`? | Visible to subclasses and the same package. |
| Listener vs binding? | Listener: "when X changes, run this code". Binding: "this value always equals that expression". |
| What's a lambda `->`? | A short function without a name: `question -> question.hasTopic(code)`. |
| What's an ObservableList? | A list that tells watchers when it changes. |
| What's a FilteredList? | A live view of another list that only shows items matching a predicate. |
| Modal window? | It blocks the window that owns it until it's closed. |
| `==` vs `.equals`? | Same object vs same text. Enums are fine with `==` (`status == Status.OK`) because each value exists once. |

---

## 11. Live changes they might ask for (practise at least 2, then undo them)

| Request | Change |
|---|---|
| "Make the filter case-insensitive" | [MainController.java:91](../Specification-task/Part%20B/questionbank/controller/MainController.java#L91): `question -> question.getTopicId().equalsIgnoreCase(code)` |
| "Filter by the start of the topic code" | Same line: `question -> question.getTopicId().startsWith(code)` |
| "Add difficulty `expert`" | [QuestionBank.java:172](../Specification-task/Part%20B/questionbank/model/QuestionBank.java#L172): add `\|\| "expert".equals(value)` |
| "Add needs a stem of 10 characters" | [AddMcqController.java:42](../Specification-task/Part%20B/questionbank/controller/AddMcqController.java#L42) and the same line in AddTfController: `< 10`, and update the comment |
| "TF should start with false selected" | [add_tf.fxml:46-47](../Specification-task/Part%20B/questionbank/view/add_tf.fxml#L46): move `selected="true"` to `falseRadio` |
| "Show how many questions are visible" | Add `<Label fx:id="countLabel"/>` to `main.fxml`, a field `@FXML private Label countLabel;`, and at the end of `setBank`: `countLabel.textProperty().bind(Bindings.size(visibleQuestions).asString());` (import `javafx.beans.binding.Bindings`) |
| "Show the marks of the selected question in the stem" | In `showQuestion`: `stemLabel.setText(question.getStem() + " (" + question.getMarks() + " marks)");` |

After each change: `.\run` (it compiles again), check, **undo**, run again.

---

## Heads-up: things the professor could try that you might not expect

All checked against your real model code:

- **Demo step 7 needs every field valid.** A duplicate qcode with marks `0`, a bad difficulty or a bad key gives INVALID, not DUPLICATE, because the shape check runs first.
- **Blank option fields are squeezed out.** Filling only C and D makes them options A and B, so the key must be A or B.
- **Everything is case-sensitive except the file format.** The filter, topic and CLO codes, difficulty (`Easy` is INVALID) and the key (`a` is INVALID). Only the file's field names, record names and `MCQ`/`TF` ignore case.
- **A qcode with a space enables the Add button but is INVALID.** The binding only checks it's non-empty; the bank refuses spaces.
- **Duplicate option texts are accepted** (`x` and `x`). If asked, say you'd check for it in `addMcq`.
- **One bad record alone gives DUPLICATE, not INVALID.** INVALID is only for a file with no records at all.
- **The Add windows are modal** (unlike the in-class test), so you can't click the main window while one is open.
- **Remove only removes questions.** There's no button to remove a topic or CLO; the bank has `removeTopic` and `removeClo`, and they refuse while a question uses the code.
- **Nothing is saved.** Closing the app loses everything; the spec says saving isn't marked.
