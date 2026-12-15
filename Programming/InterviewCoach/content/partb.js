window.COACH.push(
  {
    id: "fx-startup",
    track: "Part B",
    title: "MVC and JavaFX startup",
    intro: "Start with the empty window. Trace how one bank, an FXML layout and a controller come together before the user clicks Load.",
    file: "Part B/questionbank/QuestionBankApp.java", start: 10, end: 22,
    points: [
      ["Three jobs", "The model owns questions and checks the rules. The view in `main.fxml` describes controls and layout. `MainController` reads user actions, calls the model and displays results."],
      ["From main to start", "`Launcher.main` calls `QuestionBankApp.main`. The inherited `launch(args)` starts JavaFX, which calls the overridden `start` method with a primary `Stage` (window). A `Scene` holds the tree of controls displayed in that window."],
      ["Connect the controls", "`ViewLoader.open` finds the FXML resource and calls `loader.load()`. The FXML names the controller with `fx:controller`. The loader matches `fx:id` values to fields and wires actions such as `#handleLoad`. `@FXML` gives it access to private members."],
      ["Timing matters", "The loader calls `initialize()` after injecting the controls. Only after `open` returns does `setBank` connect the data. The empty table shows “No questions” until Load supplies records."],
      ["Fill a table cell", "A `TableColumn<Question, String>` displays a string for each question. Its cell value factory uses `cell.getValue()` to get the row’s question. A `ReadOnlyStringWrapper` supplies the observable string value expected by the column."]
    ],
    questions: [
      {
        prompt: "At the start of `MainController.initialize()`, what is available in a normal launch?",
        choices: ["Injected controls, with the controller’s `bank` field still null", "The bank and the six loaded questions", "The bank, with every control still null", "Only the primary stage"],
        answer: 0,
        why: "`initialize()` runs during FXML loading. The application passes its bank to the controller on the line after `ViewLoader.open` returns."
      },
      {
        file: "Part B/questionbank/view/main.fxml", start: 48, end: 53,
        prompt: "Which controller method runs when the user presses Load? Enter just the Java method name.",
        accept: ["handleLoad", "handleLoad()"],
        why: "The FXML action `#handleLoad` names a method in `MainController`. That method asks `QuestionFileLoader` to load the current bank and displays the resulting status."
      },
      {
        file: "Part B/questionbank/controller/ViewLoader.java", start: 15, end: 26,
        prompt: "Where does the controller returned from `open` come from?",
        choices: ["`new Scene(root)` constructs it", "The caller must build it by hand", "`loader.getController()` retrieves the instance used while loading the FXML", "The generic type `T` constructs it at runtime"],
        answer: 2,
        why: "The loader creates the controller named in the FXML. The generic return type lets callers receive `MainController` or an add controller with the same helper."
      },
      {
        file: "Part B/questionbank/controller/MainController.java", start: 105, end: 118,
        prompt: "Suppose the same ID arrives from a dialog and a file. Where should the shared rule rejecting duplicates live?",
        choices: ["The FXML layout", "The text of the status label", "Only the dialog controller", "The model’s `QuestionBank.store` method"],
        answer: 3,
        why: "Both entry paths call bank methods that reach `store`. A rule confined to one controller would miss the other path."
      }
    ],
    oral: [
      {
        prompt: "Point to each MVC role in `start`. Why does the first window show a placeholder even though the project contains a data file?",
        criteria: ["Identified the bank as the model", "Identified the FXML layout as the view", "Explained the controller’s role", "Separated opening the window from loading records"],
        sample: "I create one empty QuestionBank as the model. ViewLoader builds the main view from FXML and returns its controller. I give that controller the bank so it can connect the table and handle actions. Showing the stage just opens the window. The first file read happens when I click Load, so the table starts empty."
      },
      {
        file: "Part B/questionbank/controller/MainController.java", start: 28, end: 45,
        prompt: "Why does `qcodeColumn` have `@FXML`? What could go wrong if you moved its setup into the controller constructor?",
        criteria: ["Matched the field to an FXML ID", "Explained access to a private field", "Placed injection after construction", "Predicted a null reference when using the field too soon"],
        sample: "The main FXML has a column with the ID qcodeColumn. The annotation lets the loader put that column into this private field. The controller must be constructed before the loader can set its fields. Calling setCellValueFactory in the constructor would dereference null, so I wait until initialize."
      }
    ]
  },
  {
    id: "fx-polymorphism",
    track: "Part B",
    title: "One table, two question types",
    intro: "Explain how a table of `Question` objects displays different answer formats without a chain of type checks.",
    file: "Part B/questionbank/model/Question.java", start: 17, end: 31,
    points: [
      ["Shared state", "The abstract `Question` class holds six common fields, including ID, marks and stem. Each subclass calls `super(...)` to initialize those fields within the same object. Java prevents direct construction of an abstract class."],
      ["Different answers", "`McqQuestion` owns a list of options and a key letter. `TrueFalseQuestion` owns a boolean. Both override `typeName()` and `options()`. `@Override` lets the compiler catch a signature mistake."],
      ["Runtime choice", "A variable declared as `Question` can refer to either subtype. Java checks the method against `Question` at compile time, then dispatches a call such as `question.options()` to the actual object’s implementation at runtime."],
      ["Defend the design", "An MCQ is a kind of question and has options. The table displays questions. The course owns topics, and each question refers to an existing topic by code. This keeps one shared catalogue."]
    ],
    questions: [
      {
        prompt: "An MCQ subclass stays concrete but loses its implementation of `options()`. What happens?",
        choices: ["Java returns an empty list", "It fails to compile because an abstract method remains unimplemented", "The table automatically picks the TF implementation", "The class becomes abstract automatically"],
        answer: 1,
        why: "A concrete subclass must supply every inherited abstract method that lacks an implementation. An abstract declaration has no fallback body."
      },
      {
        file: "Part B/questionbank/model/TrueFalseQuestion.java", start: 21, end: 28,
        prompt: "A variable declared as `Question` points to a TF object with `answer` equal to `false`. Type the second line returned by `options()`, including the star.",
        accept: ["B) false *"],
        why: "Runtime dispatch selects the TF method. The second conditional expression takes its false branch and appends a space and a star. The display order is fixed."
      },
      {
        file: "Part B/questionbank/model/McqQuestion.java", start: 8, end: 21,
        prompt: "Why does `super(...)` come before the MCQ-specific assignments in this Java 17 constructor?",
        choices: ["It creates a separate question for the table", "It copies the option list into the parent", "It invokes the superclass constructor to initialize shared state", "It returns a reference to the bank"],
        answer: 2,
        why: "The superclass constructor sets fields on the same object. The MCQ constructor then sets its key and builds labeled options."
      },
      {
        file: "Part B/questionbank/model/McqQuestion.java", start: 28, end: 39,
        prompt: "Which change would risk dropping the star when two separate strings both contain the letter A?",
        choices: ["Replacing `equals` with `==`", "Appending the star before `lines.add`", "Using a new local list for each call", "Iterating through the options with a for-each loop"],
        answer: 0,
        why: "`equals` checks string contents. With two string references, `==` checks whether they point to the same object. Equal letters can belong to distinct objects."
      }
    ],
    oral: [
      {
        file: "Part B/questionbank/controller/MainController.java", start: 95, end: 103,
        prompt: "I see one call to `options()` and no test for MCQ or TF. Explain how it produces the right lines for both.",
        criteria: ["Named the declared `Question` type", "Identified the abstract method contract", "Explained runtime dispatch to the subclass", "Described each subtype’s rule for the star"],
        sample: "The parameter is declared as Question, which promises a list of strings through the abstract options method. Java uses the actual selected object to choose the override. An MCQ compares each option label with its key. A TF question uses its boolean to star true or false. The controller can display either result with setAll."
      },
      {
        file: "Part B/questionbank/model/McqQuestion.java", start: 8, end: 21,
        prompt: "Why doesn’t an MCQ extend `LinkedList` or `TableView`? Why pass a topic ID instead of creating a topic inside each question?",
        criteria: ["Explained the is-a relationship with `Question`", "Distinguished owning options from being a list", "Distinguished a question from a UI control", "Explained course ownership and the existing-topic check"],
        sample: "An MCQ is a question. It holds a list of options, and a TableView is a control that can display it. Inheriting either of those APIs would give the question unrelated responsibilities. The course already owns the topics, so I store a code. The bank checks that the code exists before storing the question. Multiple questions can share that topic."
      }
    ]
  },
  {
    id: "fx-filtering",
    track: "Part B",
    title: "Live lists and topic filters",
    intro: "A row can disappear from the table while its question is still in the bank. Trace exactly what changes when the user types.",
    file: "Part B/questionbank/controller/MainController.java", start: 75, end: 92,
    points: [
      ["One source of data", "`QuestionBank` stores an `ObservableList<Question>`. Its getter wraps the list in an unmodifiable observable view. Other code can observe changes while the bank controls additions and removals."],
      ["A live filter", "`FilteredList` tracks that observable source. `questionTable.setItems(visibleQuestions)` gives the table the filtered view. A new matching question appears automatically, while other additions stay hidden under the active filter."],
      ["Read the lambda", "A predicate answers a yes-or-no question about one item. `question -> true` includes every question. `question -> question.hasTopic(code)` includes only items whose topic ID equals the code."],
      ["Trace a keystroke", "A listener on the topic field calls `applyFilter` with the new text. The method trims surrounding spaces. A blank filter accepts all rows. Otherwise the code must match exactly, including case."]
    ],
    questions: [
      {
        prompt: "The bank contains three `design` and two `lists` questions. How many rows are visible after typing `  design  ` with outer spaces? Give a number.",
        accept: ["3", "three"],
        why: "The call to `trim()` removes the outer spaces before the predicate checks each topic ID."
      },
      {
        prompt: "The only stored topic codes are `design`, `lists` and `gui`. The user enters `Lists`. What does the table show?",
        choices: ["The rows for `lists`", "Every row because the topic is unknown", "An empty table with the placeholder", "A new topic called `Lists`"],
        answer: 2,
        why: "`Question.hasTopic` uses case-sensitive `String.equals`. No topic matches `Lists`. Clearing the field restores all stored rows."
      },
      {
        file: "Part B/questionbank/model/QuestionBank.java", start: 148, end: 161,
        prompt: "A controller keeps the result of `getQuestions()` and the bank removes an existing question. What happens to that previously returned view?",
        choices: ["It stays frozen until the getter runs again", "It reflects the removal and still prevents direct modification through the view", "It becomes a mutable copy", "It blocks the bank from removing the question"],
        answer: 1,
        why: "The wrapper prevents outside mutation through that reference while forwarding changes made to the underlying observable list."
      },
      {
        prompt: "With `design` active, the bank successfully adds a new `gui` question. No new row appears. Which test distinguishes filtering from a failed add?",
        choices: ["Load the file again", "Change the new question’s marks", "Restart the application", "Clear the filter and look for the new ID"],
        answer: 3,
        why: "A successful addition changes the source list. Clearing the filter replaces the predicate with one that accepts every stored question."
      }
    ],
    oral: [
      {
        prompt: "Read both lambdas aloud. What does the arrow mean here, and what happens to the bank when I clear the topic field?",
        criteria: ["Explained a lambda as a rule taking one question", "Explained `true` as accepting every item", "Explained the exact topic match", "Distinguished visible rows from stored records"],
        sample: "The name before the arrow is a parameter for one question. The expression after it returns whether that question passes. A constant true includes everything. The other rule checks the question’s topic code against the trimmed text, including case. Clearing the field shows all rows by replacing the rule. No questions are added or deleted."
      },
      {
        prompt: "Why can the table update without a manual refresh? Predict the effect of wrapping a one-time copy of the bank’s list instead.",
        criteria: ["Identified the observable source", "Explained the live filtered view", "Connected the view to `setItems`", "Predicted a stale copy on later changes"],
        sample: "The bank publishes a read-only view of its observable list. FilteredList listens to that source and passes matching changes to the table, which uses it as its items. A separate copy could show the original rows, but future additions or removals in the bank would have no connection to that copy."
      }
    ]
  },
  {
    id: "fx-selection",
    track: "Part B",
    title: "Selection, binding and removal",
    intro: "One click changes the stem, the options and whether Remove is enabled. Explain why this screen uses both a listener and a binding.",
    file: "Part B/questionbank/controller/MainController.java", start: 56, end: 71,
    points: [
      ["Listen for a change", "`selectedItemProperty()` represents the current row’s question. Its listener receives the observable property, the previous question and the new question. The lambda passes the new value to `showQuestion`."],
      ["Replace the details", "For a selection, `showQuestion` fills the stem and replaces the option lines using `setAll`. If selection becomes `null`, it clears both controls. The explicit call `showQuestion(null)` sets up the initial state."],
      ["Bind a value", "The Remove button’s disabled state tracks the expression “selected item is null.” A binding keeps this one value in sync. The listener is a convenient place to perform several actions when a value changes."],
      ["Remove by ID", "`handleRemove` reads the selection, checks for null, then asks the bank to remove that ID. The bank returns a `Status`. Removing a question leaves the course’s topics and CLOs available for reuse."]
    ],
    questions: [
      {
        prompt: "Which argument of the selection listener represents the question to display after clicking a different row?",
        choices: ["`observable`", "`oldQuestion`", "`newQuestion`", "`newText`"],
        answer: 2,
        why: "The first argument identifies the property that changed. The second and third hold its previous and new values."
      },
      {
        prompt: "Selection has just become empty. What boolean value does the Remove button’s `disableProperty()` now hold?",
        accept: ["true"],
        why: "An empty selection means the selected item is null. The `isNull()` binding becomes true, which disables the button."
      },
      {
        file: "Part B/questionbank/controller/MainController.java", start: 95, end: 103,
        prompt: "Suppose `setAll` is replaced with `addAll`. Starting with an empty option list, `showQuestion` receives a four-option MCQ and then a TF question, with no null between them. How many option lines remain?",
        accept: ["6", "six"],
        why: "`addAll` would append two TF lines to the four old lines. The actual `setAll` replaces the contents, leaving just two."
      },
      {
        file: "Part B/questionbank/controller/MainController.java", start: 110, end: 118,
        prompt: "Suppose a test invokes `handleRemove` with no selection. Which text is displayed?",
        choices: ["`INVALID`", "`NOT FOUND`", "`NOT_FOUND`", "`OK`"],
        answer: 1,
        why: "The early return avoids calling `getId()` on null. The enum constant is `Status.NOT_FOUND`, and its `getText()` method returns the words separated by a space."
      }
    ],
    oral: [
      {
        prompt: "Compare the selection listener and the Remove binding. What changes when I select a question and then clear the selection?",
        criteria: ["Described the listener passing the new selection", "Described the stem and option updates", "Explained the binding’s boolean value", "Described clearing details and disabling Remove"],
        sample: "I use a listener to run a method when the selected question changes. It displays the new stem and replaces the options. The binding keeps the disabled flag equal to whether selection is null. Selecting a row enables Remove. Clearing selection makes the listener clear both details and makes the binding disable Remove."
      },
      {
        file: "Part B/questionbank/controller/MainController.java", start: 110, end: 118,
        prompt: "Break down the last statement in `handleRemove`. Why use an ID instead of the selected row number? What survives a successful removal?",
        criteria: ["Read the selected question’s ID", "Explained why filtered row positions can differ from bank positions", "Traced the status through `getText` to the label", "Preserved the topic and CLO"],
        sample: "I get the selected question’s unique ID. A filtered table might show the fifth stored question in its first row, so using the row index could remove the wrong one. The bank looks up the ID and removes that question. I turn its status into text and show it on the label. The topic and CLO stay in the course."
      }
    ]
  },
  {
    id: "fx-dialogs",
    track: "Part B",
    title: "Add dialogs and validation",
    intro: "A clickable Add button can still produce INVALID. Separate the conditions for enabling a button from the rules for storing a question.",
    file: "Part B/questionbank/controller/AddMcqController.java", start: 35, end: 50,
    points: [
      ["Share the model", "`MainController` opens a child stage and passes it the existing bank through `setUp`. Window modality blocks interaction with the owner. `showAndWait()` waits for the dialog to close before checking `wasAdded()`."],
      ["Read the condition", "`() ->` introduces a computation with no parameters. It returns true when the trimmed qcode is empty or the trimmed stem has fewer than four characters. The two text properties tell JavaFX when to reevaluate it."],
      ["Validate on Add", "The bank checks token syntax, positive integer marks, difficulty and answer validity. It drops blank MCQ options, then checks for two to four options and a valid uppercase key."],
      ["Read a TF answer", "The two radio buttons share a `ToggleGroup` in the FXML, so selecting one deselects the other. True starts selected. The conditional expression in `handleAdd` passes the string `true` if that button is selected and `false` otherwise."],
      ["Handle the result", "Once field checks pass, `store` checks the ID across both types before checking the topic and CLO. Success sets `added` and closes the stage. On failure the dialog displays the status and stays open."]
    ],
    questions: [
      {
        prompt: "The qcode is `Q7`, the trimmed stem is `Java`, and marks are `0`. Assume all other fields are valid. What happens?",
        choices: ["Add stays disabled because of the marks", "Add is enabled and clicking it returns INVALID", "The bank converts zero to one", "Add stays disabled until the stem reaches five characters"],
        answer: 1,
        why: "The binding watches only qcode and stem. Four characters meet its threshold. The bank checks that marks are positive when the user clicks Add."
      },
      {
        file: "Part B/questionbank/model/QuestionBank.java", start: 96, end: 112,
        prompt: "The option fields contain red, blank, blue, blank in that order. Which single key letter should the user enter to mark blue as correct?",
        accept: ["B"],
        why: "The bank collects only nonblank texts. Blue becomes the second stored option, so its label is B. With two stored options, C would fail the key check."
      },
      {
        file: "Part B/questionbank/model/QuestionBank.java", start: 127, end: 137,
        prompt: "An otherwise valid TF question reaches `store` with an ID already used by an MCQ. Type the returned status token.",
        accept: ["DUPLICATE"],
        why: "`lookup` searches one shared list by ID. It never limits the search to the incoming question type."
      },
      {
        file: "Part B/questionbank/controller/AddTfController.java", start: 50, end: 62,
        prompt: "The false radio button is selected. The bank returns `INVALID` for an unknown topic. What does the dialog do?",
        choices: ["Creates a topic and tries again", "Closes and reports success", "Changes the stored answer to true", "Displays INVALID and stays open"],
        answer: 3,
        why: "The conditional expression supplies the text `false`. Only `Status.OK` sets the success flag and closes the stage. Every other status goes to the dialog’s label."
      }
    ],
    oral: [
      {
        prompt: "Read the boolean binding line by line. Why does changing marks have no effect on the disabled state? Give an input that enables Add but fails validation.",
        criteria: ["Explained the no-argument lambda", "Described both trimmed input conditions", "Named the two observed text properties", "Gave a concrete example rejected on submission"],
        sample: "The lambda takes no arguments and computes whether to disable Add. Either a blank trimmed qcode or a trimmed stem shorter than four characters disables it. The dependencies are the qcode and stem text properties. Marks are checked later by the bank. With Q7 and Java the button is enabled, but zero marks would fail when I press it."
      },
      {
        file: "Part B/questionbank/controller/MainController.java", start: 120, end: 133,
        prompt: "What would go wrong if I passed a new bank to this dialog? Explain what happens on a duplicate, then after the user corrects it and succeeds.",
        criteria: ["Identified the shared bank and table connection", "Explained missing catalogue data in a fresh bank", "Explained the duplicate status and open dialog", "Traced success through closing and `wasAdded()`"],
        sample: "A fresh bank would lack the loaded course and the main table would still observe the old bank. I pass the existing one. A duplicate ID leaves the dialog open with an error. With a valid new ID the bank adds the question, the dialog sets its success flag and closes, and showAndWait returns. The main controller sees wasAdded and displays OK."
      }
    ]
  },
  {
    id: "fx-loader",
    track: "Part B",
    title: "Load, remove and reload",
    intro: "Rehearse the file demonstration from section 4.5. Predict each status by asking whether this load added anything to the existing bank.",
    file: "Part B/questionbank/model/QuestionFileLoader.java", start: 74, end: 84,
    points: [
      ["Find the file", "The loader first tries `/data/questions.txt` on the classpath, then `data/questions.txt` in the working directory if that resource is missing. It reads UTF-8 with a buffered reader. The try-with-resources block closes the reader even on return."],
      ["Read in order", "The parser skips blank lines and comments, then collects records in file order. It joins question stem lines with spaces. A file MCQ needs four choices, a TF record needs true and false, and each question needs exactly one `choice!`."],
      ["Count additions", "Each record goes through the bank’s rules. Failed records are skipped. A read failure gives NOT FOUND. No recognized records gives INVALID. Any successful addition gives OK. Records with no successful additions give DUPLICATE."],
      ["Run the demo", "Load the practice file. Select an MCQ and find the star. Filter by `design`, clear the filter, remove a TF row, then load twice. Finally try adding a valid question with a stored ID. Explain each status and why the duplicate dialog stays open."]
    ],
    questions: [
      {
        file: "Part B/questionbank/model/QuestionFileLoader.java", start: 35, end: 52,
        prompt: "Both the classpath resource and the working-directory file exist, but their contents differ. Which does this method read?",
        choices: ["Only the working-directory file", "Whichever was modified most recently", "Only the classpath resource", "Both in sequence"],
        answer: 2,
        why: "The filesystem lookup sits inside `if (stream == null)`. A successful resource lookup skips that branch."
      },
      {
        prompt: "The reader sees one `QUESTION` record, but its only content is a qcode. Nothing can be stored. Type the overall load status.",
        accept: ["DUPLICATE"],
        why: "The record exists even though it is unusable. `records.isEmpty()` is false and `added` remains false. An empty or comments-only file would instead return INVALID."
      },
      {
        file: "Part B/questionbank/model/QuestionFileLoader.java", start: 107, end: 124,
        prompt: "A file MCQ has four choices. Its third choice is the only one marked with `choice!`. What single key letter is passed to the bank?",
        accept: ["C"],
        why: "The third choice has zero-based index 2. Adding 2 to the character code for A and casting back to `char` produces C."
      },
      {
        prompt: "The supplied file has already loaded successfully. You remove one TF question still in the file, then press Load twice. Which statuses do those two loads produce in order?",
        choices: ["OK, then DUPLICATE", "DUPLICATE, then OK", "OK, then OK", "INVALID, then DUPLICATE"],
        answer: 0,
        why: "The first reload restores the missing question, so at least one record succeeds. The second reload finds every record already present. The bank persists between calls."
      }
    ],
    oral: [
      {
        prompt: "The practice file contains six valid questions. With no filter, I load it into an empty bank, remove `design.isa.1.0100`, then load twice. Talk through the counts and statuses. Why do earlier duplicates never prevent the missing question from returning?",
        criteria: ["Began with six rows and OK after Load", "Removed one row while keeping the topic and CLO", "Explained why the loop continues after a duplicate", "Restored six rows with OK", "Predicted six rows and DUPLICATE on the last load"],
        sample: "With no filter I start at zero. Load gives OK and six rows. Removing that TF question gives OK and five rows, with the topic and CLO still available. The loader tries every record even when some already exist. Restoring the missing question sets added to true, so I get six rows and OK. Another load adds nothing, so I still have six and see DUPLICATE."
      },
      {
        file: "Part B/questionbank/model/QuestionFileLoader.java", start: 115, end: 133,
        prompt: "Compare a two-choice MCQ on the form with one in the file. Now suppose a TF file record lists false first and marks it. Explain what the table’s detail area will display.",
        criteria: ["Distinguished two to four form choices from four file choices", "Required exactly one marked choice", "Used the marked TF text to determine the boolean", "Predicted the fixed order and star on false"],
        sample: "The form accepts two to four nonblank options. The file loader requires exactly four for an MCQ and skips a two-choice MCQ. Every accepted question needs one marked choice. For a TF record the loader takes the marked text, so false becomes the stored boolean even if it came first. The details always show A) true followed by B) false with the star on false."
      }
    ]
  }
);

// A final defense round tying the terminology to concrete source lines.
window.COACH.push({
  id:"fx-defense",track:"Part B",title:"Defend your design",
  file:"Part B/questionbank/controller/MainController.java",start:95,end:103,
  intro:"If your professor asks for an object-oriented principle, name it, point to a line that demonstrates it and explain the consequence of changing that line.",
  points:[
    ["Abstraction","The parameter type `Question` promises operations such as `getStem()` and `options()`. The controller can use those operations without knowing how each answer is stored."],
    ["Inheritance and composition","An MCQ is a question, so it extends `Question`. It has its own options, which it builds and stores in a private list. Inheritance models the first relationship. Composition models the second."],
    ["Polymorphism","Line 101 calls `options()` through a `Question` reference. At runtime Java dispatches the call to the actual object’s implementation. An MCQ formats the choices and key. A TF question formats its boolean answer."],
    ["Encapsulation","The bank controls changes to its private question list. Other code can observe additions and removals through a read-only view, while validation stays inside the bank."],
    ["Overriding and overloading","Both subclasses override the inherited `options()` method. By contrast, `QuestionFileLoader` overloads `load` with different parameter lists. The compiler chooses the signature that fits the arguments."],
    ["MVC","The model enforces the rules, FXML describes the view, and the controller coordinates them. Here a selection change calls `showQuestion`, which reads from the model and updates controls."]
  ],
  questions:[
    {
      prompt:"A professor points to line 101. What lets the same method call produce different option lines for different question objects?",
      choices:["Runtime polymorphism","Method overloading","A static method","A generic type parameter"],answer:0,
      why:"The receiver has declared type `Question`. Java selects the instance method using the actual object at runtime. Each concrete subclass overrides `options()`."
    },
    {
      file:"Part B/questionbank/model/Question.java",start:27,end:31,
      prompt:"Which explanation best captures the abstraction provided by these two methods?",
      choices:["They store one shared key for all questions.","They expose a common contract while each concrete type supplies the behavior.","They prevent subclasses from providing methods.","They force the controller to check each concrete type."],answer:1,
      why:"The signatures tell a caller what it can ask for and what it receives. The abstract declarations leave implementation details to concrete subclasses."
    },
    {
      file:"Part B/questionbank/model/QuestionBank.java",start:149,end:161,
      prompt:"Which design principle is most directly weakened if the getter hands out the mutable list, letting a controller add questions without validation?",
      choices:["Encapsulation","Method overloading","Recursion","Inheritance"],answer:0,
      why:"A caller could bypass the bank’s checks. A private field alone cannot protect the list if the getter hands out unrestricted access."
    },
    {
      file:"Part B/questionbank/model/QuestionFileLoader.java",start:45,end:56,
      prompt:"One method is declared as `load(QuestionBank bank)`, another as `load(BufferedReader reader, QuestionBank bank)`. What is this called?",
      choices:["Overriding","Overloading","Casting","Binding a property"],answer:1,
      why:"They share a name and have different parameter lists. The call with two arguments selects the second signature at compile time. A return type change alone would be insufficient."
    },
    {
      file:"Part B/questionbank/model/McqQuestion.java",start:8,end:21,
      prompt:"Which statement identifies the relationships in this code?",
      choices:["An MCQ is a Question and owns its Option objects.","An MCQ is an Option and contains a Question.","An MCQ inherits every operation on List.","An MCQ extends both Question and ArrayList."],answer:0,
      why:"Line 8 models inheritance. Lines 16–19 construct the list and its Option objects. That ownership is composition. A topic, by comparison, exists separately on the course."
    },
    {
      file:"Part B/questionbank/controller/MainController.java",start:121,end:129,
      prompt:"When the dialog receives `bank`, what does Java pass to `setUp`?",
      choices:["A deep copy of the bank","A copy of the reference to the same bank","A reference to the caller’s variable that lets the dialog reassign the caller’s field","Only a copy of the question list"],answer:1,
      why:"Java passes values. Here the value is a reference. Calling a method on that shared object can change it. Reassigning a parameter only changes the local variable."
    }
  ],
  oral:[
    {
      prompt:"Defend the design of `showQuestion`. Which MVC layer is this? Point out abstraction and polymorphism. If I add a third question type, which part of this method must change?",
      criteria:["Identified the controller and its job updating the view","Explained the common Question contract","Identified runtime dispatch of options()","Explained when a new subtype needs no change here","Separated display from creating or loading the new type"],
      sample:"This controller updates the label and list in the view. Question gives me a common way to ask for the stem and option lines. At line 101 the object’s actual class determines which options method runs. A third subtype that fits this display contract needs no change here. To create or import it I would still need to update the appropriate form, bank or loader."
    },
    {
      file:"Part B/questionbank/model/QuestionBank.java",start:149,end:161,
      prompt:"A classmate wants to replace the read-only observable view with a writable copy. Explain the trade-off. Why give the controller a remove method as well as a getter?",
      criteria:["Explained that a copy has independent list membership","Explained the loss of live updates on a one-time copy","Explained how the read-only view protects the bank","Connected removeQuestion to lookup, status or controlled mutation"],
      sample:"A one-time copy would let the controller change its own list without changing membership in the bank. It would also stop following later removals in the bank. The current getter exposes a live view that blocks outside edits. The controller asks the bank to remove by ID, so the bank can check for a match, return a status and notify observers through the list change."
    }
  ]
});
