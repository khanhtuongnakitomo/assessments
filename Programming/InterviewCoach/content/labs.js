window.LABS = {
  gaps: [
    {
      track: "Java", file: "Part A/Topic.java", start: 1, end: 6,
      line: 6, gap: "this", accept: ["this"],
      prompt: "Which Java keyword picks the current object’s field when the constructor parameter has the same name?",
      why: "In `this.code = code` the left side is the new topic’s field and the right side is the incoming parameter. Writing `code = code` would assign the parameter to itself."
    },
    {
      track: "Java", file: "Part A/QuestionBank.java", start: 6, end: 11,
      line: 7, gap: "final", accept: ["final"],
      prompt: "Which field modifier stops the bank from assigning a different list to `questions` after construction?",
      why: "`final` protects the reference. The constructor assigns it once. Later calls to `questions.add` still work because the list itself is mutable."
    },
    {
      track: "Java", file: "Part A/McqQuestion.java", start: 31, end: 33,
      line: 32, gap: "equals", accept: ["equals"],
      prompt: "Which String method returns true when the stored ID and the candidate have exactly the same characters and case?",
      why: "`equals` checks string contents. Two distinct String objects can contain the same ID. The `==` operator would compare their references."
    },
    {
      track: "Java", file: "Part A/Course.java", start: 5, end: 16,
      line: 16, gap: "ArrayList", accept: ["ArrayList"],
      prompt: "Supply the imported concrete class that creates an empty, resizable, array-backed list of topics.",
      why: "`List<Topic>` declares an interface type. `new ArrayList<>()` constructs an implementation, and Java infers the element type from the field."
    },
    {
      track: "Part A", file: "Part A/App.java", start: 47, end: 55,
      line: 51, gap: "continue", accept: ["continue"],
      prompt: "Skip only the current blank line. Which keyword sends control back to the loop condition?",
      why: "`continue` skips `executeCommand` for this line. A `break` would leave the loop, dropping all later commands in the file."
    },
    {
      track: "Part A", file: "Part A/App.java", start: 472, end: 476,
      line: 474, gap: "||", accept: ["||"],
      prompt: "Which operator rejects a wrong section count or a nonempty tail, and skips the array access when the count is wrong?",
      why: "Short-circuit OR stops as soon as its left operand is true. For a command with only one section, `sections[2]` would otherwise be out of bounds."
    },
    {
      track: "Part A", file: "Part A/App.java", start: 446, end: 458,
      line: 454, gap: "(char)", accept: ["(char)"],
      prompt: "Enter the Java cast, including parentheses, that converts the result of this character arithmetic back into a single character.",
      why: "Adding an int to `'A'` produces an int. The explicit `(char)` cast turns the number back into a character. Three options give `'C'`."
    },
    {
      track: "Part A", file: "Part A/QuestionBank.java", start: 63, end: 78,
      line: 72, gap: "hasTopic", accept: ["hasTopic"],
      prompt: "Name the boolean method the bank calls on each question to check if that question still uses the topic code.",
      why: "`hasTopic(code)` compares the stored topic ID with the candidate. A single match blocks removal to keep all question references valid."
    },
    {
      track: "Part B", file: "Part B/questionbank/model/McqQuestion.java", start: 8, end: 21,
      line: 14, gap: "super", accept: ["super"],
      prompt: "Which keyword calls the parent constructor to initialize the six fields shared by all questions?",
      why: "`super(...)` invokes the constructor of `Question`. Then `McqQuestion` sets the key and builds the options specific to this subtype."
    },
    {
      track: "Part B", file: "Part B/questionbank/controller/MainController.java", start: 105, end: 108,
      line: 105, gap: "@FXML", accept: ["@FXML"],
      prompt: "Enter the complete annotation, including `@`, that lets the FXML loader access this private event handler.",
      why: "`@FXML` makes this private method accessible to the loader. The button’s `onAction` attribute in the view identifies the method to call."
    },
    {
      track: "Part B", file: "Part B/questionbank/controller/MainController.java", start: 58, end: 68,
      line: 63, gap: "bind", accept: ["bind"],
      prompt: "Which method makes the Remove button’s disabled property follow a boolean expression in one direction?",
      why: "`bind` keeps the property in sync as selection changes. A one-time assignment would leave the button in its old state when the selection changed."
    },
    {
      track: "Part B", file: "Part B/questionbank/controller/MainController.java", start: 95, end: 103,
      line: 101, gap: "options", accept: ["options"],
      prompt: "Which method declared by `Question` supplies display strings for either an MCQ or a true/false question?",
      why: "Java chooses the implementation of `options()` at runtime from the selected object’s class. Both subclasses return lines the controller can put into the same ListView."
    }
  ],
  demo: [
    {
      track: "Part B", file: "Part B/questionbank/QuestionBankApp.java", start: 12, end: 18,
      prompt: "Launch Part B without pressing Load. Which combination should you see in the main window?",
      choices: ["Six rows and Remove enabled", "No questions, an empty status and Remove disabled", "No questions, NOT FOUND and Remove enabled", "Six rows and the first MCQ already selected"],
      answer: 1,
      why: "Startup creates an empty bank. The controller installs the `No questions` placeholder, clears the status and binds Remove to the absence of a selection. Loading is a separate action."
    },
    {
      track: "Part B", file: "Part B/questionbank/controller/MainController.java", start: 105, end: 108,
      prompt: "Press Load once on a fresh bank with the supplied file. It has one course, three topics, three CLOs, three MCQs and three true/false questions. Which result should you see?",
      choices: ["OK with 13 table rows", "OK with 3 table rows", "OK with 6 table rows", "DUPLICATE with 6 table rows"],
      answer: 2,
      why: "The first load adds records, so the status is `OK`. The table contains only questions. The course, its three topics and three CLOs support the question rows."
    },
    {
      track: "Part B", file: "Part B/data/questions.txt", start: 34, end: 46,
      prompt: "Select `lists.general.1.0100` after loading the supplied file. The question stem appears. Which option line is marked as correct in the detail pane?",
      choices: ["A) ArrayList *", "A) ArrayList !", "B) LinkedList *", "choice!: ArrayList"],
      answer: 0,
      why: "`choice!` identifies the correct choice in the file. Its index is zero, so the loader assigns key A. `McqQuestion.options()` adds a star after the matching option text."
    },
    {
      track: "Part B", file: "Part B/questionbank/controller/MainController.java", start: 82, end: 93,
      prompt: "The supplied bank has two `lists`, three `design` and one `gui` question. Type `design` in the topic filter, change it to `Design`, then clear the field. What are the row counts?",
      choices: ["3 → 3 → 6", "3 → 0 → 0", "3 → 0 → 6", "6 → 0 → 3"],
      answer: 2,
      why: "The predicate compares topic codes exactly, including case. Clearing the filter accepts every row again. None of these changes removes a question from the bank."
    },
    {
      track: "Part B", file: "Part B/questionbank/model/QuestionBank.java", start: 149, end: 156,
      prompt: "With the filter clear and all six supplied questions loaded, select the true/false row `gui.observable.1.0100` and click Remove. It is the only question for `gui` and `L.O.5`. What remains?",
      choices: ["INVALID and six questions", "OK and five questions, with gui and L.O.5 retained", "OK and five questions, with gui and L.O.5 deleted", "NOT FOUND and six questions"],
      answer: 1,
      why: "The selected ID exists. Only the question is removed. Neither the topic nor the CLO is deleted, even though no other question currently uses them."
    },
    {
      track: "Part B", file: "Part B/questionbank/model/QuestionFileLoader.java", start: 74, end: 84,
      prompt: "After removing only `gui.observable.1.0100` from the six loaded questions, press Load again. The file still contains that row. Type the status shown after all records have been processed.",
      accept: ["OK"],
      why: "The missing true/false question is stored again, restoring six rows. A single successful insertion sets `added` to true for the rest of this load, even if other records are duplicates."
    },
    {
      track: "Part B", file: "Part B/questionbank/model/QuestionFileLoader.java", start: 74, end: 84,
      prompt: "All six questions and all catalogue records from the file are now present. Press Load once more without changing anything. What status appears?",
      accept: ["DUPLICATE"],
      why: "Records were read, so the empty-record guard does not apply. Nothing new was added. The flag stays false, the status is `DUPLICATE` and the six rows stay in place."
    },
    {
      track: "Part B", file: "Part B/questionbank/controller/AddMcqController.java", start: 56, end: 72,
      prompt: "After loading the file, open Add MCQ. Reuse `lists.general.1.0100` with topic `lists`, CLO `L.O.3`, difficulty `easy`, marks `2`, stem `Pick one`, options Yes and No, and key A. Press Add. What happens?",
      choices: ["The existing question is replaced and the window closes", "INVALID appears because the stem changed", "DUPLICATE appears and the window closes", "DUPLICATE appears and the window stays open"],
      answer: 3,
      why: "The fields are valid, so the bank checks the ID and finds the existing question. Only `Status.OK` closes the stage. On failure the controller updates the dialog’s own status label."
    },
    {
      track: "Part B", file: "Part B/questionbank/model/McqQuestion.java", start: 8, end: 20,
      prompt: "Your professor points to `extends Question`. Which explanation best defends this choice over extending `LinkedList` or `TableView`?",
      choices: ["An MCQ is a question. It owns options, and a separate table displays questions.", "A question must inherit from its user interface to support selection.", "Only a LinkedList subclass can contain more than one option.", "Every model must extend an abstract class to appear in a JavaFX table."],
      answer: 0,
      why: "Inheritance expresses the kind of object. A private list models the options it has. Extending a list would expose operations such as `clear()`, and extending a table would couple the model to the JavaFX view."
    },
    {
      track: "Part B", file: "Part B/questionbank/model/QuestionBank.java", start: 127, end: 137,
      prompt: "The professor asks why a question cannot create a topic when its code is missing. Imagine a new, otherwise valid question with topic `gii` instead of `gui`. Which explanation matches the model?",
      choices: ["The question creates gii privately, so other questions cannot use it.", "The controller silently chooses the closest matching topic code.", "The course owns the shared topics. The bank returns INVALID for gii and stores nothing.", "A new ID always passes validation, so the bank stores the question without a topic."],
      answer: 2,
      why: "Topics are created on the course with their own titles. A question stores a code and relies on an existing entry. Rejecting the typo keeps the shared catalogue consistent."
    }
  ]
};
