Object.assign(window.TERMS, {
  'abstract': [
    'Abstract class or method',
    'An abstract class cannot be instantiated directly. An abstract method declares behavior that a concrete subclass must supply.',
    '`Question` holds shared fields. Its subclasses each define `options()` to produce their own answer lines.'
  ],
  'extends': [
    'Inheritance',
    'A class uses this keyword to name its superclass. Objects of the subclass can be used wherever the superclass is expected.',
    '`McqQuestion extends Question` lets a single `TableView<Question>` display MCQs alongside true/false questions.'
  ],
  'super': [
    'Superclass access',
    '`super(...)` calls a superclass constructor. It initializes the inherited part of the same object.',
    '`TrueFalseQuestion` passes the six common values to `Question` before storing its own boolean answer.'
  ],
  'implements': [
    'Interface contract',
    'This keyword declares that a class fulfills an interface. A concrete class must provide or inherit all required methods.',
    'The project uses `List` as an interface. The library class `ArrayList` implements it, so a `List<Option>` field can hold an `ArrayList<Option>`.'
  ],
  'instanceof': [
    'Runtime type test',
    'Tests whether an object is compatible with a given type. The result is false for a null reference.',
    'You could test `question instanceof McqQuestion`. The controller can skip this test because `question.options()` already chooses the correct override.'
  ],
  '@Override': [
    'Compiler check',
    'Asks Java to verify that a method really overrides or implements a method from a parent type. A mistaken signature causes a compile error.',
    'Both question subclasses mark `typeName()` with `@Override`. A spelling mistake such as `typeNames()` would be caught.'
  ],
  '@FXML': [
    'FXML access',
    'Makes a field or method available to the FXML loader, even when it is private.',
    'The loader connects `fx:id="removeButton"` to the matching controller field and `#handleRemove` to the private action method.'
  ],
  '->': [
    'Lambda expression',
    'In a lambda, the left side names inputs. The right side gives the expression or code to run when the function is called.',
    '`question -> question.hasTopic(code)` tests one question at a time. A true result includes the row in the filter.'
  ],
  'Application': [
    'JavaFX application',
    'The JavaFX base class provides a lifecycle for starting and stopping a graphical application.',
    '`QuestionBankApp` extends `Application` and overrides `start(Stage stage)` to build its first window.'
  ],
  'launch': [
    'Start JavaFX',
    'Starts the JavaFX runtime, which creates the application and calls its lifecycle methods.',
    '`QuestionBankApp.main` passes the command-line arguments to `launch(args)`. JavaFX then calls `start` with the primary stage.'
  ],
  'Stage': [
    'Window',
    'A top-level JavaFX window. It holds a scene and has properties such as a title and an owner.',
    'JavaFX supplies the main stage. `newChildStage()` creates another window for an Add form.'
  ],
  'Scene': [
    'Window contents',
    'A scene contains the tree of visual elements displayed inside a window.',
    '`ViewLoader` takes the root loaded from FXML, builds `new Scene(root)` and attaches it to the stage.'
  ],
  'FXMLLoader': [
    'Layout loader',
    'Reads an FXML layout, creates controls and connects them to the controller named in the file.',
    '`ViewLoader.open` calls `loader.load()` to build the view and `loader.getController()` to retrieve its controller.'
  ],
  'initialize': [
    'Controller setup',
    'The FXML loader calls this method after creating the controller and injecting the named controls.',
    '`MainController.initialize()` wires columns and listeners. The application supplies the bank later through `setBank`.'
  ],
  'onAction': [
    'Action handler',
    'This FXML attribute specifies what to run when a control fires an action event.',
    '`onAction="#handleLoad"` connects the Load button to `MainController.handleLoad()`.'
  ],
  'TableView': [
    'Table of rows',
    'A control that displays a list of objects in rows. Its type parameter gives the type of one row’s item.',
    'Each row in `questionTable` represents a `Question`. The table receives the filtered list through `setItems`.'
  ],
  'TableColumn': [
    'Table column',
    'The first type parameter names the row object. The second names the kind of value displayed in this column.',
    '`TableColumn<Question, String>` uses a question as input and shows a string such as its ID or difficulty.'
  ],
  'setCellValueFactory': [
    'Choose a cell value',
    'Registers a function that returns an observable value for a column given a row’s data.',
    'The marks column reads `cell.getValue().getMarks()`, converts the number to a string and wraps it for JavaFX.'
  ],
  'ReadOnlyStringWrapper': [
    'Observable string',
    'Wraps a string in a JavaFX property that can expose a read-only view. Wrapping a getter result alone does not track future changes to that field.',
    'The type column wraps the result of `typeName()` so the table can use `MCQ` or `TF` as an observable string value.'
  ],
  'ObservableList': [
    'List with notifications',
    'An observable list can notify listeners when items are added, removed or replaced.',
    'When the bank removes a question, its list sends a change through the filtered view to the table.'
  ],
  'FXCollections': [
    'JavaFX collection utilities',
    'Provides static methods for creating observable collections and wrapping existing ones.',
    '`QuestionBank` creates its internal list with `FXCollections.observableArrayList()` and exposes it through a read-only wrapper.'
  ],
  'unmodifiableObservableList': [
    'Read-only live view',
    'Returns a wrapper that prevents direct list changes through that reference while still reporting changes to the original list.',
    'Code using `bank.getQuestions()` can observe a removal but must ask the bank to remove a question.'
  ],
  'FilteredList': [
    'Filtered view',
    'A live view of an observable source list that includes only items accepted by a rule called a predicate.',
    '`visibleQuestions` can show only `design` questions while the bank still holds every question.'
  ],
  'setPredicate': [
    'Set the filter rule',
    'Replaces the test used to decide which source items appear in the filtered view.',
    'When the topic field is cleared, `setPredicate(question -> true)` makes every stored row visible again.'
  ],
  'addListener': [
    'Watch for changes',
    'Registers code to run when an observed value changes. A change listener receives the property, its previous value and its new value.',
    'The topic field listener passes `newText` into `applyFilter` whenever the user edits the field.'
  ],
  'selectedItemProperty': [
    'Observable selection',
    'Gives access to the selection model’s current item as an observable property. Its value is null when no item is selected.',
    'The controller listens for the new question to update the details and also uses the property to disable Remove.'
  ],
  'bind': [
    'One-way binding',
    'Makes a target property follow a source value. JavaFX keeps the target in sync as the source changes.',
    'Remove’s disabled state follows the result of `selectedItemProperty().isNull()`.'
  ],
  'disableProperty': [
    'Disabled state',
    'Exposes the boolean setting for disabling a control. Setting it to true prevents user interaction.',
    'The Add button stays disabled while the trimmed qcode is empty or the trimmed stem has fewer than four characters.'
  ],
  'createBooleanBinding': [
    'Computed boolean',
    'Creates an observable true-or-false value using a computation and the properties that can change its result.',
    'The Add form lists qcode and stem as dependencies. Editing marks alone has no effect on whether the button is enabled.'
  ],
  'TextField': [
    'Single-line input',
    'A control for entering one line of text. `getText()` reads its value and `textProperty()` lets code observe edits.',
    'The topic field uses a listener for live filtering. The marks field is read when Add is pressed.'
  ],
  'ListView': [
    'List of visible items',
    'A control that displays items in a list. Its type parameter describes one item.',
    'The option list is a `ListView<String>`. Each item is a formatted answer line such as `B) false *`.'
  ],
  'setAll': [
    'Replace list contents',
    'Replaces all elements with the supplied items while keeping the same list object.',
    '`optionList.getItems().setAll(question.options())` removes the previous answer lines before displaying the selected question’s lines.'
  ],
  'ToggleGroup': [
    'Mutually exclusive choices',
    'Groups toggles so that selecting one deselects any other selected toggle in the group.',
    'The true and false radio buttons share `answerGroup`. The true button starts selected.'
  ],
  'WINDOW_MODAL': [
    'Block the owner window',
    'This modality prevents interaction with the owner window and its owner chain while the dialog is visible.',
    'An Add stage names the main window as its owner. The user must close the form before returning to the main table.'
  ],
  'showAndWait': [
    'Wait for a window to close',
    'Shows the stage and pauses the calling method until the stage is hidden. JavaFX continues processing events in the meantime.',
    'The main controller checks `wasAdded()` after the Add form closes. A duplicate leaves the form open for correction.'
  ]
});

// Concepts that span multiple lines, searchable from the glossary.
Object.assign(window.TERMS,{
  MVC:["Model, view, controller","Separate stored data and rules from the controls the user sees. A controller connects user actions to model operations and view updates.","The Remove button in `main.fxml` calls `MainController.handleRemove`. The controller asks `QuestionBank` to remove an ID and shows the result."],
  Encapsulation:["Control access to state","A class decides which operations callers may use to inspect or change its data.","The bank’s private list is exposed through a read-only view. To change it, callers use bank methods that enforce the rules."],
  Abstraction:["Expose a common contract","Callers depend on what an operation promises, leaving the implementation to the object providing it.","A controller asks any `Question` for its `options()` without needing to know how the answer is stored."],
  Polymorphism:["One call, different behavior","An overridden instance method is selected at runtime according to the actual object behind a reference.","The same `question.options()` call formats an MCQ’s option list or a true/false question’s boolean answer."],
  Composition:["Ownership and has-a relationships","One object contains parts that it owns. They help it do its job without forcing it to inherit their public operations.","An MCQ creates the Option objects it owns. A course topic is separate, so an MCQ only stores the topic’s code."],
  Overloading:["Choose a signature","Methods share a name but have different parameter lists. The compiler selects the applicable signature from the arguments.","The loader provides `load(bank)` and `load(reader, bank)`. They take different numbers of arguments."],
  Overriding:["Provide a subclass implementation","A subclass supplies its own implementation of an inherited instance method with a matching signature.","`TrueFalseQuestion.options()` implements the abstract method from `Question`. The compiler checks the `@Override` annotation."],
  Generics:["Type parameters","A type argument tells the compiler what element type a collection accepts and returns.","`List<McqQuestion>` holds MCQs in Part A. In Part B, `ObservableList<Question>` accepts both concrete question types."],
  MCQ:["Multiple-choice question","A question with a stem, several answer choices and one correct key in this assignment.","A question with three options can use A, B or C as its key. D would refer to a missing option."],
  CLO:["Course learning outcome","An ability the course expects students to develop. Each question names an existing outcome by its code.","In the supplied Part B file, `L.O.3` is about storing many items in a list. A question referring to it prevents its removal."]
});
