window.TERMS = {
  'package': [
    'Package name',
    'Groups related types under a shared name. Different packages can have classes with the same short name.',
    'Part B puts the bank and question classes in `questionbank.model`.'
  ],
  'import': [
    'Use a short type name',
    'Lets this file refer to a type by its short name. The import itself creates no objects.',
    'After `import java.util.ArrayList;`, the bank can write `new ArrayList<>()`.'
  ],
  'class': [
    'Class declaration',
    'A class defines a type. Fields hold data and methods describe what objects of that type can do.',
    'The `Topic` class defines a code, a title and a method called `hasCode`.'
  ],
  'public': [
    'Public access',
    'Other classes can use this declaration wherever the enclosing type is accessible.',
    'Part B’s controller can call the model’s public `removeQuestion` method from a different package.'
  ],
  'private': [
    'Private access',
    'Keeps direct access inside the declaring class and its enclosing or nested classes.',
    'Part A’s `App` has to ask the bank for its course through `getCourse()`.'
  ],
  'protected': [
    'Package and subclass access',
    'Allows use in the same package and permits subclasses in other packages to access it under Java’s inheritance rules.',
    'The `McqQuestion` constructor calls the protected `Question` constructor with `super(...)`.'
  ],
  'static': [
    'Belongs to the class',
    'A static method needs no receiving object. A static field has one value shared across instances of the class.',
    'Java calls `App.main` before that method creates an `App` object.'
  ],
  'final': [
    'Restrict changes',
    'A final variable can be assigned only once. Its object may still change. A final class cannot be extended, and a final method cannot be overridden.',
    'Part A can call `questions.add(question)` even though the field always points to the same list.'
  ],
  'void': [
    'No result value',
    'A void method can perform actions and finish with a bare `return`. Its caller gets no result value.',
    'Part A’s `executeCommand` can print a status and return early when input is invalid.'
  ],
  'new': [
    'Create an object or array',
    'For a class, Java allocates an object, runs its constructor and gives back a reference. For an array, it creates the requested array.',
    'Each `new QuestionBank()` in Part A creates a separate bank with its own empty list.'
  ],
  'this': [
    'The current object',
    'Inside an instance method or constructor, `this` names the object whose code is running.',
    'In `this.code = code`, the left side is the Topic field. The right side is the incoming parameter.'
  ],
  'QuestionBank': [
    'Bank class and constructor',
    'The bank manages a course and its questions. A constructor has the class name and no return type. It sets up a new instance.',
    'Part A’s `public QuestionBank()` creates the question list and leaves the course empty until later.'
  ],
  'bank': [
    'Object reference',
    'A variable of type `QuestionBank` can refer to a bank object. Passing that reference to a method lets the method work on the same bank.',
    'In Part B, `load(bank)` can add questions to the bank already used by the main window.'
  ],
  'questions': [
    'An instance field',
    'A field is a variable declared in a class. Each bank has its own non-static field holding its question list.',
    'Part A stores MCQs in `questions`. Part B’s list can also hold true/false questions.'
  ],
  'App': [
    'Console application class',
    'This class reads commands, calls the model and displays results. Its constructor is private, so the class controls how it is created.',
    'In `App app = new App()`, the first App names the type, lowercase app is the local variable and new App() creates the object.'
  ],
  'main': [
    'Program entry point',
    'The Java 17 launcher starts the console program by calling `public static void main(String[] args)`.',
    'Part A’s `main` creates an App, checks the input mode and chooses which input loop to run.'
  ],
  'args': [
    'Command-line arguments',
    'This parameter is an array of strings supplied when launching the program. The name `args` is a convention.',
    'Running `java App` with a file piped in gives zero arguments. The commands arrive through `System.in`.'
  ],
  'null': [
    'No object',
    'A reference with this value points to no object. Calling an instance method through it throws a `NullPointerException`.',
    'A missing question makes `lookup` return `null`. The remove method checks this before acting.'
  ],
  'boolean': [
    'True or false',
    'A primitive type that stores one of two values directly. Conditions such as `if` and `while` use these values.',
    'Part A sets `running` to `false` on exit, so the input loop stops at its next check.'
  ],
  'int': [
    'Whole number',
    'A primitive type for signed 32-bit integers. The project separately checks which integers are acceptable as marks.',
    'A question stores its marks as an `int`. Zero fits the Java type but fails the positive-marks rule.'
  ],
  'char': [
    'Character value',
    "A primitive storing one UTF-16 code unit. A letter like `'A'` fits in one char. Arithmetic on a char and an int produces an int.",
    "For index 2, `(char) ('A' + index)` converts the numeric result back to the letter C."
  ],
  'String': [
    'Immutable text',
    'A String variable holds a reference to a text object. Once created, that object’s characters cannot change.',
    'The ID `"Q1"` is a String. The question uses `id.equals(candidate)` to compare its characters.'
  ],
  'List': [
    'Ordered collection interface',
    'A List describes the operations an ordered collection supports. The type inside angle brackets tells Java which elements belong in it.',
    'In Part A, `List<McqQuestion>` lets the compiler reject an attempt to add a Topic.'
  ],
  'ArrayList': [
    'Resizable list',
    'A concrete implementation of List backed by an array that grows when needed. Empty angle brackets let Java infer the element type.',
    'In Part A, the field type tells Java that `new ArrayList<>()` should hold MCQs.'
  ],
  'Collections': [
    'Collection helpers',
    'A Java utility class with static methods that work on collections. You call these methods through the class name.',
    'Part A’s bank calls `Collections.unmodifiableList(questions)` when exposing its list.'
  ],
  'unmodifiableList': [
    'Read-only list view',
    'Callers can read this view and see future changes to the original list. Trying to edit through the view throws `UnsupportedOperationException`.',
    'A saved view from `getQuestions()` shows one fewer item after the bank removes Q1.'
  ],
  'add': [
    'Append a list element',
    'On a mutable List, `add(item)` places an element at the end. A list allows duplicates, so the application must check its own uniqueness rules.',
    'Part A checks for a duplicate ID before it calls `questions.add(question)`.'
  ],
  'remove': [
    'Remove a list element',
    'For a mutable List, `remove(object)` deletes the first matching element. Passing an int instead selects a position.',
    'In Part A, the bank finds the MCQ first and passes that object to `questions.remove(question)`.'
  ],
  'size': [
    'Count the elements',
    'On a list, `size()` gives the current element count. The last valid index is one less than that count for a nonempty list.',
    'With three option texts, `index < optionTexts.size()` accepts indexes 0, 1 and 2.'
  ],
  'get': [
    'Read a list element',
    'For a list, `get(index)` retrieves a value at a position starting from zero. The element stays in the list.',
    'The first time the MCQ constructor calls `optionTexts.get(index)`, index is 0 and the label is A.'
  ],
  'if': [
    'Conditional branch',
    'Java runs the following block only if the condition in parentheses is true.',
    'When `course == null`, Part A’s `addTopic` returns `Status.INVALID` before it calls the course.'
  ],
  'else': [
    'Alternative branch',
    'This block runs when the corresponding `if` condition is false.',
    'Part A’s `main` calls `app.runCommandInput()` when `isKeyboard()` is false.'
  ],
  'for': [
    'Repeat a block',
    'An enhanced for loop takes each element in turn. A counting loop gives a starting value, a test and an update.',
    'The bank checks each question in order. The MCQ constructor counts from zero to assign letters to options.'
  ],
  'while': [
    'Loop while true',
    'Java checks the condition before every pass. A condition that is false at the start skips the whole loop.',
    'Part A’s command loop needs both `running` and another input line to continue.'
  ],
  'switch': [
    'Choose by value',
    'A switch checks one value against case labels and transfers control to the matching branch.',
    'Part A switches on the first word of a command to choose actions such as `find` or `remove`.'
  ],
  'case': [
    'A switch branch',
    'A label marks where to begin when the value matches. In this colon-style switch, execution can continue into the next case unless stopped.',
    'The `add-mcq` case calls `executeAddMcq(line)` and then uses `break`.'
  ],
  'default': [
    'Switch fallback',
    'This branch handles a value that matches none of the case labels.',
    'With a course already stored, the unknown command `LIST` reaches Part A’s default branch and prints `INVALID`.'
  ],
  'break': [
    'Leave a switch or loop',
    'An unlabeled break exits the nearest enclosing loop or switch. The method can keep running afterward.',
    'The `break` after `executeCourse(line)` prevents the next command handler from running.'
  ],
  'continue': [
    'Skip this loop pass',
    'Skips the rest of the current iteration and moves to the next loop step.',
    'A blank input line triggers `continue` in Part A, so the program looks for more input without executing a command.'
  ],
  'return': [
    'Finish the method',
    'Control goes back to the caller. A method with a result type also sends a value back.',
    'In `lookup`, `return question` stops the search on a match. The final `return null` runs only after a complete miss.'
  ]
};
