Object.assign(window.TERMS, {
  "=": [
    "Assignment",
    "Store the value on the right in the variable on the left. For an object, the stored value is a reference.",
    "`course = candidate` makes the bank refer to the course passed into `addCourse`."
  ],
  "==": [
    "Equality test",
    "Compare primitive values or check whether two references point to the same object. Use `equals` for the contents of strings.",
    "`course == null` asks whether the bank still has no course."
  ],
  "!=": [
    "Inequality test",
    "True when primitive values differ or when two references differ.",
    "`lookup(question.getId()) != null` means the bank found a question with that ID, so it rejects the duplicate."
  ],
  "!": [
    "Logical NOT",
    "Flip a boolean result. True becomes false and false becomes true.",
    "`!command.equals(\"course\")` is true for commands such as `find` and `add-mcq`."
  ],
  "||": [
    "Short-circuit OR",
    "At least one condition must be true. If the left side is true, Java skips the right side.",
    "When `sections.length != 3` is true, the parser can reject the line without risking an invalid access to `sections[2]`."
  ],
  "&&": [
    "Short-circuit AND",
    "Both conditions must be true. If the left side is false, Java skips the right side.",
    "In `running && input.hasNextLine()`, setting `running` to false stops the loop without asking the scanner for another line."
  ],
  "++": [
    "Increment",
    "Increase a numeric variable by one. When written after the variable, the expression gives the old value before the increase.",
    "The option loop runs `index++` after each pass to move to the next option."
  ],
  "+": [
    "Add or join",
    "This adds numbers. If either operand is a String, it joins their text instead.",
    "`'A' + index` uses numeric addition to work out an option label. `line + \" *\"` adds a star to a display string."
  ],
  "-": [
    "Subtract or negate",
    "Between numbers this subtracts the second value. Before a number it can make that number negative.",
    "`sections.length - 3` removes the header, stem and key from the count, leaving the number of options."
  ],
  "<": [
    "Less than or start of type arguments",
    "In a comparison this means strictly smaller. In a type such as `List<Option>` it opens the list of type arguments.",
    "`index < optionTexts.size()` stops the loop before it reaches the first invalid index."
  ],
  ">": [
    "Greater than or end of type arguments",
    "In a comparison this means strictly larger. In a type such as `List<Option>` it closes the list of type arguments.",
    "`key.charAt(0) > lastLabel` catches a key of C when the last available option is B."
  ],
  "<>": [
    "Diamond operator",
    "Ask the compiler to infer generic type arguments when constructing an object.",
    "When `new ArrayList<>()` is assigned to `List<McqQuestion> questions`, Java infers `McqQuestion` as the element type."
  ],
  "<=": [
    "Less than or equal",
    "True when the left value is smaller than or equal to the right value.",
    "`marks <= 0` rejects zero marks as well as negative values."
  ],
  ">=": [
    "Greater than or equal",
    "True when the left value is larger than or equal to the right value.",
    "Part B checks `letter >= 'A'` so A itself is a valid lower bound for an answer key."
  ],
  "?": [
    "Conditional expression",
    "Read `condition ? first : second` as a choice. Java evaluates only the first expression if the condition is true, or only the second if it is false.",
    "The file loader returns `added ? Status.OK : Status.DUPLICATE` after processing a nonempty set of records."
  ],
  "Scanner": [
    "Input reader",
    "A Java class that can read tokens or whole lines from an input source.",
    "Part A creates `new Scanner(System.in)` once and reads full lines so a course name can include spaces."
  ],
  "System": [
    "System utilities",
    "A Java class with shared access to the program’s standard streams and console.",
    "`System.console()` helps Part A choose whether to show the keyboard menu."
  ],
  "in": [
    "Standard input",
    "`System.in` is the program’s incoming byte stream. A terminal or a redirected file can supply it.",
    "When the sample file is redirected into Part A, the scanner reads its commands through `System.in`."
  ],
  "out": [
    "Standard output",
    "`System.out` is the stream used for the program’s ordinary results.",
    "`System.out.println(status.getText())` prints the exact status text that the marker compares."
  ],
  "err": [
    "Standard error",
    "`System.err` is a separate output stream that can carry prompts and diagnostics.",
    "The menu helper sends its labels to `System.err` so they stay separate from the results on standard output."
  ],
  "hasNextLine": [
    "Check for another line",
    "Ask whether the scanner can read another line without consuming it. The check may wait for input.",
    "When the command file ends, `input.hasNextLine()` returns false and the loop stops even without `exit`."
  ],
  "nextLine": [
    "Read a line",
    "Return the rest of the current line without its line ending and advance the scanner to the next line.",
    "`String line = input.nextLine()` reads an entire command, including the spaces inside a question stem."
  ],
  "split": [
    "Split by a pattern",
    "Use a regular expression to divide a String into an array of pieces. A negative limit keeps empty pieces at the end.",
    "`line.split(\"\\\\|\", -1)` cuts at literal pipes. The closing pipe on a course command leaves an empty last field."
  ],
  "matches": [
    "Match an entire pattern",
    "Check whether the whole String fits a regular expression, a pattern describing allowed text.",
    "`token.matches(\"[0-9]{1,9}\")` allows one to nine digits. A separate test rejects zero marks."
  ],
  "trim": [
    "Trim the edges",
    "Return a String with leading and trailing spaces and basic control characters removed. Spaces in the middle stay.",
    "When a title is entered as `\"  Linked lists  \"`, `trim()` gives `\"Linked lists\"`."
  ],
  "isEmpty": [
    "Check for zero length",
    "A String is empty when it contains no characters. A collection is empty when it has no elements.",
    "`line.trim().isEmpty()` also detects a line containing only ordinary spaces because trimming happens first."
  ],
  "length": [
    "Count positions",
    "Arrays have a `length` field. Strings have a `length()` method that counts UTF-16 code units.",
    "`sections.length` counts the pieces of a command. `key.length()` must be one for a single answer letter."
  ],
  "equals": [
    "Compare contents",
    "For Strings, this compares the exact sequence of characters, including upper and lower case.",
    "In `hasId`, `id.equals(candidate)` accepts another String containing Q1 and rejects q1."
  ],
  "charAt": [
    "Read one character",
    "Return the `char` at a zero-based position in a String. The position must exist.",
    "After checking the key’s length, `key.charAt(0)` obtains its first character for comparison with the allowed labels."
  ],
  "parseInt": [
    "Convert text to an integer",
    "`Integer.parseInt` converts decimal text to an `int`. Invalid text or a value outside the int range can cause a `NumberFormatException`.",
    "Part A checks for one to nine digits before calling `Integer.parseInt(token)`. Input `\"02\"` becomes the number 2."
  ],
  "enum": [
    "Named set of values",
    "Declare a type whose instances are a fixed set of named constants. An enum can also have fields, constructors and methods.",
    "`Status.NOT_FOUND` is a constant. Its `getText()` method supplies the exact output `NOT FOUND`."
  ],
  "try": [
    "Attempt a block of code",
    "Run code that may throw an exception. A `try` with resources also closes the declared resources automatically.",
    "Part B opens a `BufferedReader` in a `try` with resources, so the reader closes even if loading fails."
  ],
  "catch": [
    "Handle an exception",
    "Run this block if the associated `try` throws a matching exception. Execution skips the remaining statements in that try block.",
    "If reflection cannot find the terminal-check method, Part A catches `ReflectiveOperationException` and treats the available console as a keyboard."
  ],
  "throws": [
    "Declare possible exceptions",
    "A method uses this clause to tell callers which exceptions may escape. Callers must handle or declare checked exceptions.",
    "The loader overload that takes a reader declares `throws IOException`. The overload that opens the file catches it."
  ],
  "IOException": [
    "Input or output failure",
    "A checked exception that can signal a problem opening, reading or closing a file or stream.",
    "If reading the question file throws `IOException`, the outer loader returns `Status.NOT_FOUND`."
  ]
});
