# Part A: every question the professor might ask, with answers

How to use this: open the file named in each question, **find the line yourself** (Ctrl+G in VS Code jumps to a line number), then read the answer out loud while pointing at it. ⭐ marks the questions most likely to come up.

All code is in `Specification-task\Part A`. Every "what happens if" answer in this file was checked by running the real program.

---

## 0. Running it

**Q0.1 ⭐ "Compile and run it with the sample input."**

PowerShell (prompt starts with `PS`):

```powershell
javac *.java
```
```powershell
Get-Content input.txt | java App
```

Command Prompt:

```
javac *.java
```
```
java App < input.txt
```

> "`javac *.java` compiles every Java file in this folder into `.class` files. `java App` runs the class that has `main`. The input file is fed in as if someone were typing it."

**Q0.2 "Run it so I can type myself."** Type `java App`. Menus appear. At `Choice:` type `course`, then `add`, and so on.

**Q0.3 "Why `App` and not `App.java` or `App.class`?"**
> "`java` takes a class name, not a file name. It finds `App.class` itself."

---

## 1. The big picture (say this in the first 30 seconds)

```
App  ── reads text, checks its shape, prints results
 │ has one
 ▼
QuestionBank ── has one ──► Course ── has many ──► Topic
     │                         └──── has many ──► Clo
     └── has many ──► McqQuestion ── has 2–4 ──► Option

Every change returns a Status: OK, DUPLICATE, NOT FOUND, INVALID
```

| File | Its one job |
|---|---|
| `App.java` | The only class that reads input and prints. Parses each line and calls the bank. |
| `QuestionBank.java` | Holds the course and the questions. Enforces the data rules. |
| `Course.java` | Code, name, language, plus its lists of topics and CLOs. |
| `Topic.java`, `Clo.java` | A code and a text. Can answer `hasCode`. |
| `McqQuestion.java` | One multiple-choice question and its options. |
| `Option.java` | One label (A to D) and its text. |
| `Status.java` | The four possible results. |

**Q1.1 ⭐ "Explain your design in one minute."**
> "App handles the text: reading, splitting and checking the shape of each command. The model (QuestionBank, Course, Topic, Clo, McqQuestion, Option) holds the data and enforces the rules, and returns a Status instead of printing. Everything is composition, 'has-a': the bank has a course and questions, the course has topics and CLOs, a question has options. A question refers to its topic and CLO by code, not by holding the object."

**Q1.2 "Is there any inheritance in Part A?"**
> "No. Nothing here is a *kind of* something else, so there's no `extends`. Inheritance only appears in Part B, where McqQuestion and TrueFalseQuestion both extend an abstract Question."

---

## 2. `App.java`: starting up

**Q2.1 ⭐ "Where does the program start? Walk me through it."**
Look at: `main`, [App.java:20-27](../Specification-task/Part%20A/App.java#L20)
> "`main` creates an App: its constructor (line 12) makes a new QuestionBank, a Scanner on the keyboard and starts at the BANK menu. Then `isKeyboard()` decides. When a person is typing, it calls `runMenuInput()` and shows menus. When a file is piped in, it calls `runCommandInput()`, with no menus."

**Q2.2 "What does `isKeyboard` do, and why is it so complicated?"**
Look at: [App.java:34-45](../Specification-task/Part%20A/App.java#L34)
> "`System.console()` is `null` when input is piped, so that returns false. But from Java 22, the console isn't `null` even for a pipe. So if the console exists, I call its `isTerminal()` method by name, using reflection, because that method only exists from Java 22. On Java 17 that method doesn't exist, so the `ReflectiveOperationException` is caught and it returns true."

**Q2.3 "What's `runCommandInput` doing?"**
Look at: [App.java:47-55](../Specification-task/Part%20A/App.java#L47)
> "While the program is running and there's another line, read it, skip it if blank (`continue` jumps to the next loop round), otherwise pass it to `executeCommand`."

**Q2.4 "Why is `main` static but everything else isn't?"**
> "`main` runs before any object exists, so it must be static. It then creates one App object, and everything else is an instance method that uses that App's fields: the bank, the scanner, the menu."

**Q2.5 "What's `running`?"**
> "A `boolean` field. The loops keep going while it's true. `exit`, `quit` or running out of input sets it to false."

---

## 3. `App.executeCommand`: one line in, one result out

**Q3.1 ⭐ "Line 1 of the input, `add-topic lists |Too soon|`, prints INVALID. Show me why."**
Look at: [App.java:310-313](../Specification-task/Part%20A/App.java#L310)
> "If the command isn't `course` and the bank has no course yet, print INVALID and `return`. Everything else belongs to a course, so it can't come first."

**Q3.2 ⭐ "How does a line reach the right method?"**
Look at: [App.java:299-386](../Specification-task/Part%20A/App.java#L299)
> "Trim the line. Skip it if empty. If it's `exit`, stop. Split it into words, and the first word is the command. A `switch` on it calls the matching method. `default` catches anything unknown and prints INVALID. Each `case` ends with `break`, otherwise Java would carry on into the next case."

**Q3.3 "Does `exit` work before a course exists?"**
> "Yes. `isExitLine` is checked at line 304, *before* the course check at line 310."

**Q3.4 "What does `exit now` do?"** (checked: it exits)
> "It exits. `isExitLine` only looks at the first word."

**Q3.5 "I type `LIST` in capitals."** (checked: INVALID)
> "INVALID. `switch` on a String uses `equals`, which is case-sensitive, so `LIST` matches no case and goes to `default`."

**Q3.6 "I type `list extra`."** (checked: INVALID)
Look at: [App.java:345-353](../Specification-task/Part%20A/App.java#L345)
> "INVALID. `list` must be the whole line: `line.equals("list")`."

**Q3.7 "I type `find` with no id. Or `remove-topic` with no code."** (checked: both INVALID)
Look at: [App.java:354-381](../Specification-task/Part%20A/App.java#L354)
> "Those cases need exactly 2 words (`words.length == 2`). One word is INVALID."

**Q3.8 "What does `splitWords` do?"**
Look at: [App.java:505-511](../Specification-task/Part%20A/App.java#L505)
> "It trims, returns an empty array for blank text, otherwise splits on `\\s+`, meaning one or more spaces. So extra spaces between words don't matter."

---

## 4. `course`, `add-topic`, `add-clo`: the closing-bar commands

**Q4.1 ⭐ "Explain `parseClosingTextCommand`."**
Look at: [App.java:472-489](../Specification-task/Part%20A/App.java#L472)
> "It's shared by `course`, `add-topic` and `add-clo`. It splits at `|` with `-1`, and there must be exactly 3 pieces, the last one empty, meaning nothing follows the closing bar. The header must have the right word count and the right command word. The text in the middle, trimmed, must not be empty. It returns the useful pieces, or `null` meaning INVALID."

**Q4.2 ⭐ "Why `"\\|"` and why `-1`?"**
> "`split` takes a regular expression, and in a regex a bare `|` means OR. `\\|` means a real bar character. (Two backslashes because in Java text `\\` stands for one `\`.) `-1` keeps empty pieces at the end. Without it, `course 48024 en |Programming 2|` would give 2 pieces, not 3, and I couldn't check that nothing follows the last bar."

**Q4.3 "Line 2, `course 48024 en`, is INVALID. Why?"**
> "No bars, so `split` gives 1 piece, not 3. The method returns `null`, which means INVALID."

**Q4.4 "Line 3, `course 48024 english |Programming 2|`, is INVALID. Why?"**
Look at: [App.java:390](../Specification-task/Part%20A/App.java#L390)
> "The shape is fine, but the language must be `en` or `vi`."

**Q4.5 "Line 5, a second course, is DUPLICATE. Where?"**
Look at: [App.java:394-397](../Specification-task/Part%20A/App.java#L394) and [QuestionBank.java:13-19](../Specification-task/Part%20A/QuestionBank.java#L13)
> "The bank holds one course. If one exists, it's DUPLICATE. The bank checks too, so it's protected even if someone calls it directly."

**Q4.6 "A second course with a wrong language, `course 48024 fr |X|`?"** (checked: INVALID)
> "INVALID, not DUPLICATE. The language check (line 390) comes before the duplicate check (line 394): bad input is rejected before looking at stored data."

**Q4.7 "`add-topic x |a|b|`?"** (checked: INVALID) > "4 pieces, not 3."

**Q4.8 "`add-topic x |text| junk`?"** (checked: INVALID) > "The last piece is `junk`, not empty."

**Q4.9 "`add-topic    oop   |   Objects   |`, with lots of spaces?"** (checked: OK, and stored as `oop |Objects|`)
> "OK. `splitWords` ignores extra spaces, and the text is trimmed."

**Q4.10 "Why does `parseClosingTextCommand` return the course pieces in a different order?"**
Look at: [App.java:485-488](../Specification-task/Part%20A/App.java#L485)
> "For `course` it returns `{name, code, language}`, so `executeCourse` uses `fields[1]` as the code, `fields[0]` as the name and `fields[2]` as the language when building `new Course(code, name, language)`."

---

## 5. ⭐⭐ `add-mcq`: the big one

Look at: `executeAddMcq`, [App.java:419-462](../Specification-task/Part%20A/App.java#L419), then `addQuestion`, [QuestionBank.java:35-48](../Specification-task/Part%20A/QuestionBank.java#L35)

**Q5.1 ⭐⭐ "Walk me through `add-mcq Q1 lists L.O.3 easy 2 |Which?| ArrayList|LinkedList|HashMap |A`."**
> 1. "Split at bars: `[header, stem, ArrayList, LinkedList, HashMap, A]`, 6 pieces. It must be 5 to 7."
> 2. "The header must be exactly 6 words: `add-mcq Q1 lists L.O.3 easy 2`."
> 3. "The number of options is pieces − 3 = 3. The key is the last piece, `A`."
> 4. "Shape checks: nothing empty, marks > 0, a valid difficulty, 2 to 4 options, a key of one character, no blank option, and the key between A and the last label."
> 5. "Build `new McqQuestion(...)` and call `bank.addQuestion`."
> 6. "The bank checks: is there a course? Is the id already used (DUPLICATE)? Do the topic and CLO exist (INVALID)? Then it adds the question and returns OK."

**Q5.2 ⭐ "Why is 'pieces − 3' the number of options?"**
> "Three pieces aren't options: the header, the stem and the key."

**Q5.3 ⭐⭐ "What's the order of the checks, and why?"**
> "First INVALID for bad shape, then DUPLICATE, then INVALID for an unknown topic or CLO, then OK. The shape checks are in App because they're about the typed text. The data checks are in the bank because they need stored data. So the model never parses text."

**Q5.4 ⭐ "Q1 exists. I add Q1 again with an unknown topic `zzz`."** (checked: DUPLICATE)
> "DUPLICATE. The id check (QuestionBank line 39) comes before the topic check (line 42)."

**Q5.5 ⭐ "Q1 exists. I add Q1 again with marks 0."** (checked: INVALID)
> "INVALID. Marks are a shape check in App, which runs before the bank ever sees the duplicate."

**Q5.6 "Line 12, topic `missing`, and line 13, CLO `L.O.9`: why INVALID?"**
Look at: [QuestionBank.java:42-45](../Specification-task/Part%20A/QuestionBank.java#L42)
> "`course.lookupTopic` or `lookupClo` returns `null`, so INVALID. A question can only point at a topic and CLO that exist."

**Q5.7 "Line 14, marks 0. And marks `abc`? And `1234567890`?"** (checked: all INVALID)
Look at: `parseMarks`, [App.java:465-470](../Specification-task/Part%20A/App.java#L465)
> "`parseMarks` only accepts 1 to 9 digits (`[0-9]{1,9}`), otherwise it returns 0, and 0 fails `marks <= 0`. Nine digits is the most an `int` can always hold, so `Integer.parseInt` can never overflow or crash."

**Q5.8 "Marks `007`?"** (checked: OK, stored and printed as `7`)
> "OK. It matches the pattern, and `parseInt` turns it into 7."

**Q5.9 "Why is `parseMarks` static?"**
> "It doesn't use any field of the App. It only turns text into a number, so it's a plain helper."

**Q5.10 "Line 15, difficulty `tricky`?"**
Look at: [App.java:439-440](../Specification-task/Part%20A/App.java#L439)
> "INVALID. It must equal easy, medium or hard."

**Q5.11 ⭐ "Line 16, key C with only options Yes and No. Why INVALID?"**
Look at: [App.java:454-458](../Specification-task/Part%20A/App.java#L454)
> "The last allowed label is `(char) ('A' + optionCount - 1)`, which is `'B'` for 2 options. A `char` is a number underneath (A = 65), so `'A' + 1` is `'B'`, and I can compare with `<` and `>`. C is past B, so it's INVALID."

**Q5.12 "Key `a` in lowercase? Key `AB`?"** (checked: both INVALID)
> "`a` is outside A to B, because lowercase letters have different numbers. `AB` fails `key.length() != 1`."

**Q5.13 "One option? Five options?"** (checked: both INVALID)
> "With 1 option it's 4 pieces; with 5 options it's 8 pieces. Both are outside 5 to 7 (line 421), and the option count must be 2 to 4 (line 440)."

**Q5.14 "A blank option like `A||B`?"** (checked: INVALID)
Look at: [App.java:446-453](../Specification-task/Part%20A/App.java#L446)
> "The loop over the option pieces finds an empty one and returns INVALID."

**Q5.15 "An empty stem like `| |`?"** (checked: INVALID) > "`stem.isEmpty()` after trim."

**Q5.16 "Seven words in the header?"** (checked: INVALID) > "`header.length != 6`."

**Q5.17 "Two options with the same text, `A|A`?"** (checked: OK)
> "Accepted. Nothing checks for duplicate option text. If you want it, I'd add a check in the option loop."

**Q5.18 "What does `(char) ('A' + index)` mean in McqQuestion?"**
Look at: [McqQuestion.java:25-28](../Specification-task/Part%20A/McqQuestion.java#L25)
> "Option 0 gets A, 1 gets B, and so on. `'A' + index` is a number; `(char)` turns it back into a letter; `String.valueOf` makes it a String. The labels are made by the question itself, so they can't be wrong."

---

## 6. `list`, `find`, `remove`

**Q6.1 "Show me `list-topic`."**
Look at: [App.java:327-335](../Specification-task/Part%20A/App.java#L327) and [Topic.java:22-24](../Specification-task/Part%20A/Topic.java#L22)
> "Loop over the course's topics and print each `toLine()`: the code, then the title between bars."

**Q6.2 ⭐ "`list` vs `find Q1`: why are the outputs different?"**
Look at: [McqQuestion.java:75-87](../Specification-task/Part%20A/McqQuestion.java#L75)
> "`list` prints `toSummaryLine()`, with no options. `find` prints `toDetailLine()`, which adds every option text joined with `|` using `String.join`."

**Q6.3 "`find Q9`?"**
Look at: `printQuestion`, [App.java:491-498](../Specification-task/Part%20A/App.java#L491)
> "`bank.lookup` returns `null`, so it prints NOT FOUND."

**Q6.4 ⭐ "Line 25: `remove-topic lists` is INVALID. Why?"**
Look at: `removeTopic`, [QuestionBank.java:63-78](../Specification-task/Part%20A/QuestionBank.java#L63)
> "First, does the topic exist? If not, NOT FOUND. Then I ask every question `hasTopic(code)`. Q1 uses `lists`, so it's INVALID: removing it would leave Q1 pointing at nothing. After `remove Q1`, nobody uses it, so line 28 returns OK."

**Q6.5 "`remove-topic nope`?"** (checked: NOT FOUND) > "It doesn't exist. The NOT FOUND check comes first."

**Q6.6 ⭐ "Why does `removeQuestion` look the question up first instead of removing it inside a loop?"**
Look at: [QuestionBank.java:97-104](../Specification-task/Part%20A/QuestionBank.java#L97)
> "Removing from a list during a for-each loop throws `ConcurrentModificationException`, because the loop notices the list changed underneath it. So `lookup` finds the question (and its loop finishes), then `questions.remove(question)` runs outside any loop."

**Q6.7 "`removeTopic` has a for-each loop. Why doesn't it crash?"**
> "That loop only reads the questions; it doesn't change the list. The topic is removed from a *different* list (the course's topics), after the loop."

**Q6.8 "Why does `Course.removeTopic` take a Topic and not a code?"**
Look at: [Course.java:54-56](../Specification-task/Part%20A/Course.java#L54)
> "The bank already found the Topic object with `lookupTopic`, so it passes that object, and `List.remove(object)` removes it."

---

## 7. `QuestionBank`, `Course`, `Topic`, `Clo`, `Option`

**Q7.1 ⭐ "What does `lookup` do? Why `null`?"**
Look at: [QuestionBank.java:54-61](../Specification-task/Part%20A/QuestionBank.java#L54)
> "A linear search: for each question, if `hasId(id)`, return it. If the loop ends with no match, return `null`, meaning 'no such question'. The caller checks for `null`."

**Q7.2 ⭐ "Why `question.hasId(id)` and not `question.getId().equals(id)`?"**
> "'Tell, don't ask': the object answers a question about itself. The bank doesn't need to know how a question stores its id."

**Q7.3 "Why does `addTopic` in QuestionBank just call `course.addTopic`?"**
Look at: [QuestionBank.java:21-26](../Specification-task/Part%20A/QuestionBank.java#L21)
> "Topics belong to the course. The bank checks there is a course, then lets the course decide (Course line 38: duplicate or add)."

**Q7.4 ⭐ "Why does a question store `topicId` (a String) instead of a `Topic` object?"**
> "The topic belongs to the course catalogue and is shared by many questions. The question only refers to it by code, the bank checks the code exists when adding, and the remove-topic rule stops it disappearing while in use."

**Q7.5 ⭐ "Why are all fields `private`? Why `final`?"**
> "`private` is encapsulation: nobody outside can break a rule, like setting marks to −1, so every change has to go through a method that checks it. `final` means the value is set once in the constructor and never changes. That's safe, and it shows the field is fixed. `course` in QuestionBank isn't final, because it starts `null` and is set later."

**Q7.6 ⭐ "What does `Collections.unmodifiableList` give you?"**
Look at: [QuestionBank.java:106-108](../Specification-task/Part%20A/QuestionBank.java#L106), [Course.java:74-80](../Specification-task/Part%20A/Course.java#L74), [McqQuestion.java:67-69](../Specification-task/Part%20A/McqQuestion.java#L67)
> "A read-only view of the real list. App can loop over it, but `add` or `remove` throws `UnsupportedOperationException`. So the only way to add is `addQuestion`, with its checks."

**Q7.7 "Why are the classes `final` (`public final class Topic`)?"**
> "Nobody may extend them. They aren't designed to be inherited from."

**Q7.8 "Why ArrayList and not LinkedList?"**
> "ArrayList gets an item by index in O(1), constant time; LinkedList is O(n). Here we mostly add at the end and loop through, and ArrayList is the standard default for that."

**Q7.9 "What is `Option` for? Why not just a list of Strings?"**
Look at: [Option.java](../Specification-task/Part%20A/Option.java)
> "An option is a label plus a text, and keeping them together in one object means they can't get out of step."

---

## 8. `Status` and output

**Q8.1 ⭐ "What's `Status`? Why does `NOT_FOUND` print with a space?"**
Look at: [Status.java](../Specification-task/Part%20A/Status.java)
> "An enum: a fixed set of 4 named values. It's safer than Strings, because a typo won't compile. Each value carries its printed text through a constructor. A Java name can't contain a space, so `NOT_FOUND` stores `"NOT FOUND"`."

**Q8.2 ⭐ "Why does the bank return a Status instead of printing?"**
> "The model never prints, only App does. The same bank could work in a window, which is exactly what Part B does: it shows the Status on a label."

**Q8.3 "What's `MenuOutput`? Why are menus on `System.err`?"**
Look at: [App.java:579-591](../Specification-task/Part%20A/App.java#L579)
> "A small helper inside App. Results and lists go to `System.out`; menus and prompts go to `System.err`. A marker comparing the output only reads `System.out`, so the menu text never breaks the comparison."

**Q8.4 "What are `Menu` and `MenuOutput` declared inside App?"**
> "Nested types, private to App, because nothing else needs them. `Menu` is an enum for which menu screen you're on."

---

## 9. The menus (keyboard mode)

**Q9.1 "How do the menus work?"**
Look at: `runMenuInput`, [App.java:57-82](../Specification-task/Part%20A/App.java#L57) and `performChoice`, [App.java:101-137](../Specification-task/Part%20A/App.java#L101)
> "A `Menu` field remembers the current screen. A single word that's a valid choice for that screen (`isChoice`) moves between menus or asks for details with `readPrompt`. The details are joined into the same command text and sent to `executeCommand`."

**Q9.2 ⭐ "Why do the menus build a command string instead of calling the bank directly?"**
Look at: [App.java:143-147](../Specification-task/Part%20A/App.java#L143)
> "So there's one path, and every rule is written once. Typed commands and menu actions go through the same checks."

**Q9.3 "Can I type a full command at a menu?"**
> "Yes. Anything that isn't a menu choice goes straight to `executeCommand` (line 76)."

**Q9.4 "Course → `remove`?"**
Look at: [App.java:156-157](../Specification-task/Part%20A/App.java#L156)
> "Always INVALID. The bank holds exactly one course, and it can't be removed."

**Q9.5 "What's `StringBuilder` in `performQuestionAdd`?"**
Look at: [App.java:229-236](../Specification-task/Part%20A/App.java#L229)
> "A text you can keep appending to with `.append(...)`. It's more efficient than gluing many Strings with `+`. `toString()` gives the final text."

---

## 10. General Java questions they might throw in

| Question | Short answer |
|---|---|
| `==` vs `.equals` for Strings? | `==` asks "same object?"; `equals` asks "same text?". Always use `equals` for text. |
| What is `null`? | "No object". Returned when a lookup finds nothing. |
| What is `this.id = id`? | `this.id` is the field; `id` is the constructor's input. |
| What is a constructor? | Runs on `new`, sets up the fields, has no return type. |
| What's `List<McqQuestion>`? | A list that may only hold McqQuestion objects (generics). |
| `continue` vs `break`? | `continue` skips to the next loop round; `break` leaves the loop (or a `switch`). |
| What's an exception? | An error object that's thrown. `try`/`catch` handles it instead of crashing. |
| What's a regex? | A text pattern. `[0-9]{1,9}` means 1 to 9 digits; `\\s+` means one or more spaces. |

---

## 11. Live changes they might ask for (practise at least 2, then undo them)

| Request | Change | Test with |
|---|---|---|
| "Allow up to 5 options" | [App.java:421](../Specification-task/Part%20A/App.java#L421): `> 7` becomes `> 8`; [line 440](../Specification-task/Part%20A/App.java#L440): `optionCount > 4` becomes `> 5` | an add-mcq with A to E |
| "Add difficulty `expert`" | [Line 439-440](../Specification-task/Part%20A/App.java#L439): add `\|\| difficulty.equals("expert")` | `... expert 2 ...` |
| "Accept language `fr`" | [Line 390](../Specification-task/Part%20A/App.java#L390): add `\|\| fields[2].equals("fr")` | `course 1 fr \|X\|` |
| "Make commands case-insensitive" | [Line 309](../Specification-task/Part%20A/App.java#L309): `String command = words[0].toLowerCase();` | `LIST` |
| "Make removing a missing question INVALID" | [QuestionBank.java:100](../Specification-task/Part%20A/QuestionBank.java#L100): `Status.INVALID` | `remove Q9` |
| "Print how many questions there are" | Add a `case "count": output.line(String.valueOf(bank.getQuestions().size())); break;` | `count` |

After each change: `javac *.java`, run it, check the result, **undo**, then compile again.

---

## Heads-up: things you may not know

- **"Case-sensitive" applies everywhere.** Commands, difficulty, language, ids and codes: `Lists` is not `lists`. If the professor types something in capitals and gets INVALID, that's why.
- **The duplicate check can hide a bad topic.** Re-adding an existing id with an unknown topic gives DUPLICATE, not INVALID (Q5.4). That's by design, but it's the question most likely to catch you out.
- **Duplicate option texts are accepted** (Q5.17). If asked, say where you'd add the check.
- **There's no way to remove the course or edit anything.** Only add, list, find and remove exist. Editing a question means remove, then add again.
- **Remember to compile again after every change.** `java App` runs the old `.class` file until you run `javac` again.
