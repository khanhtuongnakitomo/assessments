# Assessment 2 (in-class test, Candidates): every question the professor might ask, with answers

How to use this: open the file named in each question, **find the line yourself** (Ctrl+G in VS Code jumps to a line number), then read the answer out loud while pointing at it. ⭐ marks the questions most likely to come up.

All code is in `Assessment2\scaffold`. The numbers, row texts and edge cases in this file were checked by running your real model code.

Short paths used below:

- `model\` = `com\mycompany\examapp\model\`
- `controller\` = `com\mycompany\examapp\controller\`

---

## 0. Running it

**Q0.1 ⭐ "Compile and run it."** The same commands work in PowerShell and Command Prompt:

```
cd /d D:\Coding\University\assessments\Programming\Assessment2\scaffold
```

```
javac com\mycompany\examapp\*.java com\mycompany\examapp\model\*.java com\mycompany\examapp\controller\*.java au\edu\uts\ap\javafx\*.java
```

```
java com.mycompany.examapp.CandidateApplication
```

(In PowerShell, use `cd "D:\Coding\University\assessments\Programming\Assessment2\scaffold"` without `/d`.)

> "`javac` compiles the 4 source folders, and the `.class` files go next to the `.java` files. `java` runs the class by its full name: the folders joined with dots, without `.java`."

**Q0.2 "Why do you have to name 4 folders?"**

> "`javac` doesn't search sub-folders by itself. The code is spread over 4 packages, so I name each folder followed by `\*.java`."

**Q0.3 "Why can't you** `cd` **into** `com` **and run it there?"**

> "Java finds `com.mycompany.examapp.CandidateApplication` by going into `com\mycompany\examapp` from the current folder. The current folder must also contain `view`, so `/view/candidates.fxml` can be found."

**Q0.4 "What if JavaFX isn't found?"**

> "My Java (Liberica Full) has JavaFX built in. On a plain JDK, add `--module-path <javafx lib folder> --add-modules javafx.controls,javafx.fxml` to both commands. The paper's install guide puts those in `JDK_JAVAC_OPTIONS` and `JDK_JAVA_OPTIONS`, which is why a `NOTE: Picked up...` line can appear. That isn't an error."

---

## 1. The big picture (say this in the first 30 seconds)

```
CandidateApplication.start
   └─ ViewLoader.showStage(model, fxml, title, stage)
         ├─ main window:  candidates.fxml     ── CandidateListController  ── model = CandidateList
         ├─ View/Update:  candidate.fxml      ── CandidateController      ── model = ONE Candidate
         └─ Add:          add_candidate.fxml  ── AddCandidateController   ── model = the SAME CandidateList

CandidateList ── has an ObservableList of ──► Candidate
Candidate = id + 3 name StringProperty + 3 score DoubleProperty
```

| File | Its one job |
|---|---|
| `model\Candidate.java` | One candidate: id, names and scores as properties, plus `weighted`, `format`, `fullName`, `formula` and `toString` (the row). |
| `model\CandidateList.java` | The ObservableList of candidates, with an extractor. `sample`, `add` (no duplicates), `find`. |
| `controller\CandidateListController.java` | Main window: selection, the blue label, deselect, opening the other windows. |
| `controller\CandidateController.java` | View/Update: live editing of names and scores. |
| `controller\AddCandidateController.java` | Add: average preview, validation messages. |
| `au\edu\uts\ap\javafx\ViewLoader.java`, `Controller.java` | Given to you (not edited). Opens a window and gives its controller the model and stage. |
| `view\*.fxml` | The layout of the 3 windows (given, not edited). |

**Q1.1 ⭐ "Explain your design in one minute."**

> "It's MVC. The model is `Candidate` and `CandidateList`; they know nothing about windows. Each window is an FXML view with a controller. Every controller gets its model injected by ViewLoader before `initialize` runs. A candidate's names and scores are JavaFX properties, so everything on screen stays up to date by itself: the row through the list's extractor, the blue label and the average field through bindings, and the name fields through two-way bindings. There's no Save button and no refresh call anywhere."

**Q1.2 ⭐ "Which parts did you write?"**

> "Every `Fill:` gap: `format`, `weighted`, `fullName`, `formula`, `toString`, the extractor, `sample`, `add`, `find`, `start`, and all three controllers' `initialize` and handlers. I didn't touch the FXML, ViewLoader, Controller, or the getters and setters, as the paper required."

---

## 2. Start-up: `CandidateApplication`, `ViewLoader`, `Controller`

**Q2.1 ⭐ "Where does it start? Walk me through it."**
Look at: [CandidateApplication.java:11-20](../Assessment2/scaffold/com/mycompany/examapp/CandidateApplication.java#L11)

> "`main` calls `launch`, which starts JavaFX and calls `start` with the main window's `Stage`. `start` calls `ViewLoader.showStage` with `CandidateList.sample()` as the model, the `/view/candidates.fxml` path and the title `Candidates`."

**Q2.2 ⭐ "How does the controller get its model before** `initialize` **runs?"**
Look at: [ViewLoader.java:13-24](../Assessment2/scaffold/au/edu/uts/ap/javafx/ViewLoader.java#L13)

> "ViewLoader gives the FXMLLoader a **controller factory**, a lambda. When the FXML says `fx:controller=...`, the loader asks the factory for the controller. The factory creates it with `newInstance()`, sets `controller.model` and `controller.stage`, then returns it. Only after that does the loader inject the `@FXML` fields and call `initialize`. So inside `initialize`, `model` is already set."

**Q2.3 "What is** `Controller<X>`**?"**
Look at: [Controller.java](../Assessment2/scaffold/au/edu/uts/ap/javafx/Controller.java)

> "An abstract generic class with two `protected` fields, `model` of type `X` and `stage`. `CandidateListController extends Controller<CandidateList>`, so its `model` is a CandidateList, with no casting. `protected` means subclasses can use the fields."

**Q2.4 "What do** `@FXML`**,** `fx:id` **and** `onAction` **do?"**

> "`@FXML private ListView<Candidate> candidatesLv;` is filled by the loader with the control that has `fx:id="candidatesLv"`. `onAction="#handleView"` calls the `@FXML` method `handleView` when the button is clicked. `initialize` runs automatically once all fields are injected."

**Q2.5 "Why** `/view/candidates.fxml` **with a slash at the front?"**

> "`getResource` with a leading `/` searches from the root of the class path, which is the project folder, so it finds `view\candidates.fxml`."

---

## 3. The model: `Candidate`

**Q3.1 ⭐ "Why are the names and scores properties and not plain** `String` **and** `double`**?"**
Look at: [Candidate.java:10-16](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L10)

> "A property is a value that notifies listeners when it changes. The screen can bind to it and update by itself. A plain `double` is silent. The `id` is a plain `final String` because it never changes."

**Q3.2 ⭐ "What's the difference between** `getScore1()` **and** `score1Property()`**?"**

> "`getScore1()` gives the number, a snapshot. `score1Property()` gives the property object itself, which you can listen to or bind to."

**Q3.3 ⭐ "Show me** `format`**. Why** `Locale.US`**?"**
Look at: [Candidate.java:29-33](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L29)

> "`String.format(Locale.US, "%.2f", value)`: `%.2f` gives 2 digits after the point. `Locale.US` forces a dot. On a Vietnamese or German locale it would print `8,13`. 8.125 rounds half-up to `8.13`, and 7 prints as `7.00`."

**Q3.4 ⭐ "Show me** `weighted`**. Why** `4.0`**?"**
Look at: [Candidate.java:35-40](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L35)

> "`(score1 * 2 + score2 + score3) / 4.0`. Subject 1 has weight 2 and the others weight 1, so the weights add up to 4. `4.0` makes sure it's decimal division. Honestly, here the parameters are already `double`, so `/ 4` would also work. `4.0` just makes the intent clear and is safe if someone passes `int`s."

**Q3.5 ⭐ "Do the maths for 1234."**

> "8 × 2 + 7.5 + 9 = 32.5, and 32.5 / 4 = 8.125, which prints as **8.13**. After subject 2 becomes 9.5: 8 × 2 + 9.5 + 9 = 34.5, and 34.5 / 4 = 8.625, which prints as **8.63**."

**Q3.6 "Why are** `format` **and** `weighted` **static?"**

> "They don't use any candidate's fields, only their inputs. The Add window uses `weighted` for its preview *before* a Candidate exists, so it must be callable without an object: `Candidate.weighted(s1, s2, s3)`."

**Q3.7 "What does** `average()` **do?"**
Look at: [Candidate.java:118-120](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L118)

> "It calls `weighted` with this candidate's three scores, as the paper said: 'average calls weighted'."

**Q3.8 ⭐ "Show me** `fullName`**. How do you avoid a double space?"**
Look at: [Candidate.java:122-131](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L122)

> "I take the middle name, treat `null` as empty, and trim it. If it's empty, I return family + space + given. Otherwise, family + middle + given with single spaces. So `Do`, `""`, `Lan` gives `Do Lan`. A middle name of only spaces also gives `Do Lan`, because of the trim."

**Q3.9 "Show me** `formula`**."**
Look at: [Candidate.java:133-140](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L133)

> "It builds `(8.00 x 2 + 7.50 + 9.00)/4 = 8.13`, with every number through `format`. This is the text of the blue label."

**Q3.10 ⭐ "Show me** `toString`**. Why** `toString`**?"**
Look at: [Candidate.java:142-152](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L142)

> "It's the list row: `id - fullName : s1, s2, s3 => average`, with every number formatted. A ListView's default cell shows `toString()` of each item, so overriding it decides what each row looks like. `@Override` tells the compiler I'm replacing `Object`'s version, so a typo in the name would fail to compile."

**Q3.11 "Why does the constructor turn a** `null` **middle name into** `""`**?"**
Look at: [Candidate.java:22](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L22)

> "So `fullName` and the middle-name text field never see `null`. The given setter does the same at line 63."

---

## 4. The model: `CandidateList`

**Q4.1 ⭐⭐ "What does** `createCandidates` **do? What's an extractor?"**
Look at: [CandidateList.java:11-19](../Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L11)

> "It creates the ObservableList with an **extractor**: for each candidate `c`, an array of the properties to watch, which is the 3 names and the 3 scores. A normal ObservableList only tells the ListView when items are **added or removed**. With the extractor, it also sends an 'update' event when a watched property *inside* an item changes, and the ListView redraws that row. That's how the row shows 8.63 while the View window is still open."

**Q4.2 ⭐ "What happens without the extractor?"**

> "Adding and removing still show up, but editing a name or score wouldn't redraw the row. The row would keep showing the old text until something else made it redraw."

**Q4.3 "What's** `c -> new Observable[] {...}`**?"**

> "A lambda. Given a candidate `c`, it returns an array of `Observable`s, the things to watch. Every property is an `Observable`."

**Q4.4 "Show me** `sample`**."**
Look at: [CandidateList.java:21-32](../Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L21)

> "It creates a new list and adds the paper's three candidates through `add`, then returns the list. It's static because it *makes* a list, so there's no list to call it on yet."

**Q4.5 ⭐ "Show me** `add` **and** `find`**."**
Look at: [CandidateList.java:38-62](../Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L38)

> "`add` rejects `null`, then rejects an id that `find` already returns, and otherwise adds and returns `true`. `find` is a linear search: for each candidate, if its id `.equals` the given id, return it; after the loop, return `null`."

**Q4.6 ⭐ "Why** `.equals` **and not** `==` **in** `find`**?"**

> "`==` checks whether two references are the same object; `equals` compares the text. An id typed in the Add window is a different String object from the stored one, even with the same text, so `==` could say 'not found' and let a duplicate in."

**Q4.7 ⭐ "Why is the duplicate check in the model and not in the Add window?"**

> "It's a data rule. Whoever adds a candidate, the list protects itself. The controller only turns `false` into the message 'That id is already used.'"

**Q4.8 "Why is** `find` **private?"**

> "Only `add` needs it. The paper's scaffold made it private; outside code doesn't need it."

**Q4.9 "The paper says** `getCandidates` **returns the same list every time. Why does that matter?"**
Look at: [CandidateList.java:34-36](../Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L34)

> "The ListView shows that exact list object, and the Add window adds to it. If `getCandidates` made a new list each time, the ListView would watch one list while Add changed another, and new rows would never appear."

---

## 5. Main window: `CandidateListController` and `candidates.fxml`

**Q5.1 ⭐ "How does the ListView get its rows?"**
Look at: [candidates.fxml:16-17](../Assessment2/scaffold/view/candidates.fxml#L16) and [CandidateListController.java:23-25](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L23)

> "The FXML says `items="${controller.candidateList.candidates}"`. The loader calls `getCandidateList()` on my controller, then `getCandidates()` on the model, and the ListView shows that ObservableList directly. There's no copy, so changes appear by themselves."

**Q5.2 ⭐ "At the start, why is View/Update disabled and the label says 'Select a candidate to see the score'?"**
Look at: [candidates.fxml:22-26](../Assessment2/scaffold/view/candidates.fxml#L22) and [CandidateListController.java:37](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L37)

> "The FXML starts the button with `disable="true"`, and `initialize` calls `show(null)`, which sets the same state in code: button disabled, label text set."

**Q5.3 ⭐⭐ "I click 1234. What runs?"**
Look at: [CandidateListController.java:35-36](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L35), then [show, 50-66](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L50)

> "The selected item is an observable property. My listener `(obs, oldC, newC) -> show(newC)` runs on every selection change. `show` enables the button (`setDisable(candidate == null)`), unbinds the label, then binds it to `candidate::formula`, watching that candidate's three scores."

**Q5.4 ⭐ "What do** `obs`**,** `oldC` **and** `newC` **mean?"**

> "The listener gets the property that changed, the old value and the new value. I only need the new selection."

**Q5.5 ⭐⭐ "The blue label changes while the View window is still open. How?"**
Look at: [CandidateListController.java:62-64](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L62)

> "It's a binding, not a one-off `setText`. `Bindings.createStringBinding(candidate::formula, score1Property, score2Property, score3Property)` means: the label always equals `formula()`, and it's recomputed whenever one of those three properties changes. The View window changes the score property, so the label recomputes."

**Q5.6 ⭐ "What's** `candidate::formula`**?"**

> "A method reference: the same as `() -> candidate.formula()`. It's the recipe the binding runs."

**Q5.7 ⭐⭐ "Why** `unbind()` **first?"**
Look at: [CandidateListController.java:58](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L58)

> "A bound property can't be set: `setText` throws `RuntimeException: A bound value cannot be set.` When the selection becomes `null`, I need `setText("Select a candidate...")`, so I unbind first. It also makes clear that the old candidate's binding is dropped before binding the new one."

**Q5.8 "If I deleted the** `unbind()` **line, what would break?"**

> "Switching from one candidate to another still works, because `bind` replaces an old binding by itself. But clearing the selection would throw 'A bound value cannot be set'. The error appears in the terminal and the label stays on the old formula."

**Q5.9 ⭐⭐ "I click the empty area and the selection clears. Show me."**
Look at: [CandidateListController.java:39-47](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L39)

> "An event filter on mouse presses. `getPickResult().getIntersectedNode()` is the exact node clicked. I walk up with `getParent()` until I find a `ListCell` or reach the top. If there's no cell, or the cell `isEmpty()` (a row with no candidate in it), I call `clearSelection()`. **I don't touch the button or label here.** Clearing makes the selected item `null`, so my selection listener calls `show(null)`, which disables View/Update and resets the label. All the 'nothing selected' logic stays in one place."

**Q5.10 "Why an event *filter* and not a handler?"**

> "A filter runs first, as the event travels down to the clicked node, before the ListView's own handling. So I always see the press."

**Q5.11 "What's** `instanceof` **and** `(ListCell<?>) node`**?"**

> "`instanceof` asks whether this node is a ListCell. The cast says 'treat it as a ListCell' so I can call `isEmpty()`. `<?>` means a ListCell of any type."

**Q5.12 "Ctrl+click on the selected row?"**

> "That also deselects (it's built into ListView), and it goes through the same listener and `show(null)`."

**Q5.13 ⭐ "Show me** `handleView`**."**
Look at: [CandidateListController.java:68-80](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L68)

> "If nothing is selected, do nothing. Otherwise `ViewLoader.showStage(selected, "/view/candidate.fxml", "View/Update", new Stage())`. The model is the **selected Candidate object itself**, not a copy. That's why edits in that window change the row."

**Q5.14 ⭐ "Show me** `handleAdd`**."**
Look at: [CandidateListController.java:82-88](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L82)

> "It opens `/view/add_candidate.fxml` on a new Stage, titled `Add Candidate`, with **the same CandidateList** as its model. The Add button is never disabled."

**Q5.15 "Why do the handlers say** `throws Exception`**?"**

> "`showStage` can throw `IOException` if the FXML can't be loaded. It's a checked exception, so I must catch it or declare it."

---

## 6. View/Update: `CandidateController` and `candidate.fxml`

**Q6.1 "Show me how the id is shown."**
Look at: [CandidateController.java:42](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateController.java#L42)

> "`idLbl.setText(model.getId())`. It's a Label, so it can't be edited."

**Q6.2 ⭐⭐ "Editing a name updates the row. How?"**
Look at: [CandidateController.java:44-46](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateController.java#L44)

> "`familyTf.textProperty().bindBidirectional(model.familyNameProperty())`: a two-way binding. Typing changes the candidate's property; a property change updates the field. The extractor watches the name properties, so the row redraws. No Save button is needed."

**Q6.3 ⭐ "I clear the middle name."**

> "The two-way binding sets it to `""`. `fullName` skips it, so the row becomes `1234 - Nguyen An : 8.00, 9.50, 9.00 => 8.63`."

**Q6.4 ⭐⭐ "Why a listener for the scores but** `bindBidirectional` **for names?"**

> "Names are text-to-text, so they can be tied together directly. A score is a `double` and the field holds text, and text that isn't a number must be **ignored**. A binding can't ignore anything. A listener with try/catch can."

**Q6.5 ⭐ "Show me the score fields."**
Look at: [CandidateController.java:48-70](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateController.java#L48)

> "First I fill each field with the formatted score (`8.00`). Then each field gets a listener: on every text change, try `Double.parseDouble(newText.trim())` and call `setScore1/2/3`. If it throws `NumberFormatException`, the empty catch ignores it, so the stored score stays."

**Q6.6 ⭐ "I type** `abc` **in subject 2."**

> "`parseDouble` throws, the catch ignores it, and the stored score stays 9.50. The field shows `abc`, but the model, the row, the average and the blue label keep the old number."

**Q6.7 "What happens while I'm typing** `9.50` **one key at a time?"**

> "The listener runs on every keystroke: `9` sets 9.0, `9.` also sets 9.0, `9.5` sets 9.5, and `9.50` sets 9.5. Each one is a valid number, so everything updates as you type."

**Q6.8 "Why set the field text (lines 48-50) before adding the listeners (52-70)?"**

> "So filling in the starting text doesn't trigger the listener. In the other order, the listener would write the **rounded** text straight back into the model. A score of 8.125 would be shown as `8.13`, and then stored as 8.13, silently changing the candidate just by opening the window."

**Q6.9 ⭐ "How does the average field update?"**
Look at: [CandidateController.java:73-76](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateController.java#L73)

> "It isn't editable: the FXML says `editable="false"` and the code also calls `setEditable(false)`. Its text is bound with `createStringBinding(() -> Candidate.format(model.average()), score1Property, score2Property, score3Property)`. Any score change recomputes it."

**Q6.10 ⭐⭐ "Change subject 2 to 9.50. Explain *everything* that updates."**

> "One model change, three updates:
>
> 1. The score2 field's listener parses 9.5 and calls `setScore2(9.5)`.
> 2. The average field's binding watches score2, so it shows **8.63**.
> 3. The blue label's binding watches score2, so it shows `(8.00 x 2 + 9.50 + 9.00)/4 = 8.63`.
> 4. The list's extractor watches score2, so the row redraws to `... => 8.63`.
>
> Nobody calls refresh."

---

## 7. Add: `AddCandidateController` and `add_candidate.fxml`

**Q7.1 ⭐ "Why is the average empty until all three scores are numbers?"**
Look at: [AddCandidateController.java:41-57](../Assessment2/scaffold/com/mycompany/examapp/controller/AddCandidateController.java#L41)

> "Each score field has a listener that calls `updateAverage`. It tries to parse all three. If any fails, the catch sets the average to `""`. Otherwise it shows `format(weighted(s1, s2, s3))`. It's only a preview; nothing is stored until Add."

**Q7.2 "Why a listener here and not a binding like in View/Update?"**

> "There's no Candidate yet, so there are no score properties to bind to. There's only text in three fields, and bad text has to be handled."

**Q7.3 ⭐⭐ "Show me** `handleAdd`**. In what order are things checked?"**
Look at: [AddCandidateController.java:64-104](../Assessment2/scaffold/com/mycompany/examapp/controller/AddCandidateController.java#L64)

> "First I trim every field. Then, in the paper's order:
>
> 1. The id must match `[0-9]{4}`, otherwise 'The id must be four digits.'
> 2. The family or given name is empty: 'Enter a family name and a given name.'
> 3. Parse the 3 scores in a try; a `NumberFormatException` gives 'Each score must be a number.'
> 4. `model.add(new Candidate(...))` returns false: 'That id is already used.'
>
> Each failure sets the message and `return`s, so the window stays open. Only success reaches `stage.close()`."

**Q7.4 ⭐ "Add id 44, then id 1234, then a score of** `abc`**."**

> "`44` fails `[0-9]{4}`. `1234` passes the id check, but `add` returns false, which gives 'That id is already used.' `abc` gives 'Each score must be a number.' Each time the window stays open. Cancel closes it."

**Q7.5 "What does** `[0-9]{4}` **mean? Does** `0042` **pass?"**

> "Exactly four digits. `0042` passes (it's text, so the zeros are kept), and `12345` fails."

**Q7.6 "Middle name empty?"**

> "Allowed. Only the family and given names are checked."

**Q7.7 ⭐ "After a good Add, why does the new row appear in the main window?"**

> "The Add window's model is **the same CandidateList** the ListView shows. `add` puts the candidate into that ObservableList, and an ObservableList tells the ListView about every add. Adding 4402 Do Lan 5, 5, 5 shows `4402 - Do Lan : 5.00, 5.00, 5.00 => 5.00`."

**Q7.8 "What's** `stage` **in** `stage.close()`**?"**

> "The window this controller belongs to. ViewLoader put it in the `stage` field from `Controller`."

**Q7.9 "Cancel?"**
Look at: [AddCandidateController.java:59-62](../Assessment2/scaffold/com/mycompany/examapp/controller/AddCandidateController.java#L59)

> "It only calls `stage.close()`, so nothing is added."

**Q7.10 "Why** `double s1, s2, s3;` **before the try?"**
Look at: [AddCandidateController.java:89-97](../Assessment2/scaffold/com/mycompany/examapp/controller/AddCandidateController.java#L89)

> "Variables declared inside the `try { }` would disappear after it. I declare them outside so I can use them when building the Candidate. The `catch` returns, so Java knows they're always set when we get there."

---

## 8. The paper's Check list: what to point at for each step

| Step | What the professor does | Point at |
|---|---|---|
| 1 | Starts it: 3 rows, button disabled, "Select a candidate..." | `sample`, `toString`, `show(null)` |
| 2 | Selects 1234: button enabled, blue formula | the listener at line 35, `show`, `formula` |
| 3 | View/Update: subject 2 to 9.50, everything shows 8.63 | the score listener, the average binding, the label binding, the extractor (Q6.10) |
| 4 | Clears the middle name: `1234 - Nguyen An ...` | `bindBidirectional`, `fullName`, the extractor |
| 5 | Adds 4402 Do Lan 5 5 5 | `handleAdd`, `add`, the same list (Q7.7) |
| 6 | Tries 44, 1234, abc; then Cancel | the order of checks in `handleAdd` (Q7.3) |
| 7 | Clicks the empty area: button disabled, label reset | the event filter, then the listener, then `show(null)` (Q5.9) |

---

## 9. General Java and JavaFX questions they might throw in

| Question | Short answer |
|---|---|
| What is MVC here? | Model: Candidate and CandidateList. View: the FXML files. Controller: the 3 controllers. The model knows nothing about windows. |
| Listener vs binding? | A listener is an action: "when it changes, do this". A binding is a promise: "always equal this". |
| `bind` vs `bindBidirectional`? | One-way: the target follows the source. Two-way: each follows the other. |
| What's an ObservableList? | A list that notifies listeners (like the ListView) when it changes. |
| What's a lambda? | A small unnamed function, like `(obs, oldC, newC) -> show(newC)`. |
| What's `throws Exception` / try-catch? | Declares that a method may fail / handles a failure instead of crashing. |
| What's `protected`? | Visible to subclasses (and the same package). It's used for `model` and `stage` in `Controller`. |
| What are generics (`<X>`, `ListView<Candidate>`)? | They say what type is inside, so no casting is needed and mistakes fail at compile time. |
| `static` vs instance? | Static belongs to the class (`format`, `weighted`, `sample`). An instance method uses one object's fields (`fullName`, `toString`). |
| `==` vs `.equals`? | Same object vs same text. Use `.equals` for Strings. |

---

## 10. Live changes they might ask for (practise at least 2, then undo them)

| Request | Change |
|---|---|
| "Show 1 decimal" | [Candidate.java:32](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L32): `"%.1f"` (8.125 becomes 8.1) |
| "Subject 3 also counts double" | [Line 39](../Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java#L39): `(score1 * 2 + score2 + score3 * 2) / 5.0`, and update the text in `formula()` to match |
| "Disable View/Update with a binding instead of `setDisable`" | In `initialize`: `viewBtn.disableProperty().bind(candidatesLv.getSelectionModel().selectedItemProperty().isNull());` and delete [line 57](../Assessment2/scaffold/com/mycompany/examapp/controller/CandidateListController.java#L57) |
| "Reject scores above 10 in Add" | After the try in `handleAdd`: `if (s1 > 10 \|\| s2 > 10 \|\| s3 > 10) { messageLbl.setText("Scores must be 10 or less."); return; }` |
| "The row should show the name in capitals" | In `toString`: `fullName().toUpperCase()` |
| "Show how many candidates there are" | It needs a new label in the FXML, which the paper says not to edit, so explain the idea instead: `label.textProperty().bind(Bindings.size(list).asString())` |

After each change: compile again, run, check, **undo**, compile again.

---

## Heads-up: things the professor could try that you might not expect

All of these were checked against your real code:

- `parseDouble` **accepts more than you'd think.** `NaN`, `Infinity`, `8d`, `8f`, `1e1` (= 10) and `.5` are all accepted as numbers. Typing `NaN` in View/Update stores it, and the row shows `NaN`. If asked: "The paper only required rejecting non-numbers. I'd add `Double.isFinite(value)` to reject these."
- `9,5` **with a comma is rejected** (it's not a number to `parseDouble`), even though Vietnamese writes decimals with a comma. The same thing explains why `format` forces a dot.
- **There's no range check.** `-5` or `100` is accepted as a score. The paper didn't ask for one; see the live-change table for where you'd add it.
- **View/Update allows an empty family name.** Only Add validates names. Clearing the family name gives a row like `1 -  Lan` with a **double space**, because `fullName` only skips an empty *middle* name.
- **The windows aren't modal.** You can open several View/Update windows, even for the same candidate. They all edit the same object, so they stay in sync. That's actually a nice demo of binding.
- **Adding** `null` **returns false**, and the sample list has 3 entries; after adding 4402 it has 4. Re-adding 1234 returns false. (All checked.)
