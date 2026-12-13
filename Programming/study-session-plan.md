# Study session plan: tonight, about 3 hours 40 minutes

Interview: Thursday 10 December, morning, 5 to 10 minutes. The lecturer asks you to **run your work, explain your code, and show you understand it**.

What they will ask about:

1. **The in-class test** (Candidates). It is finished.
2. **The assignment.** Part A is finished. Part B is partly done, so expect Part A first. Part B is a bonus if they ask about it.

How to use this plan:

- Keep two files open side by side: this plan and [interview-study-guide.md](Practice/interview-study-guide.md) (the "guide"). This plan tells you **what to do and when**. The guide holds the detailed answers.
- Every block ends with a **say-it-out-loud** test. Say the answer out loud, not in your head. In the interview you must talk, and talking is a different skill from reading.
- Don't try to understand every line. In 5 to 10 minutes they can only ask about 3 or 4 things. Aim to explain the **important lines** well.

---

## Timetable

| Time | Block | Goal |
|---|---|---|
| 0:00 – 0:15 | 0. Run everything | All three programs open on your laptop |
| 0:15 – 1:05 | 1. Java syntax crash course | You can read any line in your code out loud |
| 1:05 – 1:15 | Break | Walk, water, no phone |
| 1:15 – 1:55 | 2. In-class test | Explain every `Fill:` you wrote |
| 1:55 – 2:40 | 3. Part A | Trace one command from the keyboard to the output |
| 2:40 – 2:50 | Break | |
| 2:50 – 3:15 | 4. Part B (the parts that exist) | Explain abstract class, MVC, the table |
| 3:15 – 3:40 | 5. Mock interview | Answer 10 questions out loud, under a timer |
| After | Sleep | A tired brain explains badly. Stop by midnight. |

If you only have **2 hours**, do blocks 0, 1 (the first half), 2 and 5.

---

## Block 0: Run everything (15 min)

Do this first. If something won't run, you find out tonight and not in front of the lecturer.

Open PowerShell in each folder and run:

```powershell
cd "D:\Coding\University\assessments\Programming\Assessment2\scaffold"; .\run
```

```powershell
cd "D:\Coding\University\assessments\Programming\Specification-task\Part A"; .\run input
```

```powershell
cd "D:\Coding\University\assessments\Programming\Specification-task\Part B"; .\run
```

For the in-class test, click through the **Check** list on page 4 of `Assessment2\inclass-test.pdf` (select 1234, change subject 2 to 9.50, see 8.63, and so on). That list is probably exactly what the lecturer will click.

✅ Done when: all three open, and you clicked through the in-class Check list once.

---

## Block 1: Java syntax crash course, using your own code (50 min)

Goal: read a line and say what it does in English. Every example below is a real line from your project.

### 1.1 A class is a blueprint; an object is one thing built from it (10 min)

From [Candidate.java](Assessment2/scaffold/com/mycompany/examapp/model/Candidate.java):

```java
public class Candidate {                 // a blueprint called Candidate
    private final String id;             // a FIELD: data every candidate holds
    ...
    public Candidate(String id, ...) {   // the CONSTRUCTOR: runs when you write new Candidate(...)
        this.id = id;                    // "this.id" = my field; "id" = the value passed in
    }
}
```

and in [CandidateList.java:28](Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L28):

```java
new Candidate("1234", "Nguyen", "Van", "An", 8, 7.5, 9)   // build ONE object from the blueprint
```

| Word | Means |
|---|---|
| `class` | A blueprint |
| `new` | Build an object from the blueprint |
| `private` | Only this class may touch it (encapsulation) |
| `public` | Anyone may use it |
| `final` | Set once, never changed |
| `this.x` | The field `x` of *this* object |
| `String`, `int`, `double`, `boolean` | Text, whole number, decimal number, true/false |

### 1.2 Methods: a named action (10 min)

```java
public static double weighted(double score1, double score2, double score3) {
    return (score1 * 2 + score2 + score3) / 4.0;
}
```

Read it left to right: "a **public** method, **static** (no object needed), that **returns a double**, is named `weighted`, and takes three doubles."

- `return` hands the answer back and **stops the method**.
- `void` means it returns nothing.
- `static` belongs to the class. You call it as `Candidate.weighted(8, 7.5, 9)`. A non-static method needs an object: `candidate.getId()`.
- `/ 4.0`, not `/ 4`: with two whole numbers Java throws away the decimals (`7 / 2` is `3`). Using `4.0` keeps them.

### 1.3 Decisions and loops (10 min)

From [CandidateList.java:43-61](Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L43):

```java
if (candidate == null) {             // null = "no object at all"
    return false;
}
for (Candidate c : candidates) {     // FOR-EACH: "for every candidate c in the list..."
    if (c.getId().equals(id)) {      // .equals compares TEXT. Never use == for Strings.
        return c;
    }
}
return null;                         // looked at all of them, found none
```

Other forms you'll see:

```java
for (int index = 0; index < optionTexts.size(); index++) { ... }  // count 0, 1, 2 ... size-1
x == null ? "" : x                                                // short if: "if x is null use "", else x"
!                                                                 // NOT
&&   ||                                                           // AND   OR
switch (command) { case "list": ... break; default: ... }         // pick one branch by value
```

### 1.4 Lists and `<Type>` (5 min)

```java
private final List<McqQuestion> questions = new ArrayList<>();
```

"A list that holds only `McqQuestion` objects." The `<...>` is the type inside (called *generics*). Use `add`, `remove`, `get(i)`, `size()`.

`ObservableList` (JavaFX) is a list that **tells the screen when it changes**, so the window redraws by itself.

### 1.5 Inheritance (5 min)

From Part B [Question.java](Specification-task/Part%20B/questionbank/model/Question.java):

```java
public abstract class Question { ... }                // abstract: you can't write new Question()
public abstract String typeName();                    // no body: every subclass MUST write one
public class McqQuestion extends Question { ... }     // extends = "is a kind of"
super(id, topicId, ...);                              // call the parent's constructor
protected                                             // visible to subclasses only
```

and in the in-class test: `CandidateListController extends Controller<CandidateList>` means "is a Controller whose `model` is a CandidateList".

### 1.6 The JavaFX symbols that look scary (10 min)

| Code | Read it as |
|---|---|
| `@FXML private Button viewBtn;` | "The FXML file fills this field with the button that has `fx:id="viewBtn"`." |
| `(obs, oldC, newC) -> show(newC)` | A **lambda**: a mini-method with no name. "Given old and new values, run `show(newC)`." |
| `candidate::formula` | A **method reference**: "the `formula` method of that candidate", passed as a value. |
| `.addListener(...)` | "Whenever this changes, run this code." |
| `.bind(...)` | "This value always equals that expression." It updates by itself. |
| `.bindBidirectional(...)` | Two-way bind: change either side and the other follows. |
| `try { ... } catch (NumberFormatException e) { ... }` | "Try this; if it fails with that error, do this instead of crashing." |
| `instanceof` / `(ListCell<?>) node` | "Is it a ListCell?" / "Treat it as a ListCell." |

**Say it out loud** (do all 5 before the break):

1. Read [CandidateList.java:38-51](Assessment2/scaffold/com/mycompany/examapp/model/CandidateList.java#L38) line by line in English.
2. Why `/ 4.0` and not `/ 4`?
3. What is the difference between `==` and `.equals` for Strings?
4. What does `private final` mean on a field?
5. What does `(obs, oldC, newC) -> show(newC)` mean?

---

## Block 2: The in-class test (40 min)

The lecturer will most likely start here, because it's the test you wrote.

**Trick:** `Assessment2\test\scaffold` holds the shorter original files you were given, and `Assessment2\scaffold` holds your finished files. The difference between them is **exactly what you wrote**. Search for `Fill:` in `Assessment2\scaffold`: each one is a piece you must explain.

Work through this table. For each row, open the code, read it, then **close it and explain it out loud in 2 sentences**.

| Your code | Your 2-sentence explanation |
|---|---|
| `format`: `String.format(Locale.US, "%.2f", value)` | `%.2f` = two decimal places. `Locale.US` forces a dot, because a Vietnamese-locale laptop would print `8,13`. |
| `weighted`: `(s1 * 2 + s2 + s3) / 4.0` | Subject 1 counts twice, so the total weight is 4. `4.0` stops integer division. |
| `fullName` | Joins family, middle, given. If middle is empty it skips it, so there's no double space. |
| `sample` | Builds a new list and adds the three candidates from the paper. |
| `add` and `find` | `find` loops through the list comparing ids with `.equals`. `add` refuses `null` or an id that `find` already returns. |
| The **extractor** in `createCandidates` | A normal list only notices add and remove. The extractor also watches names and scores inside each candidate, so the row redraws when you edit a score. |
| `initialize` listener + `show(null)` | When the selection changes, call `show`. Calling `show(null)` at the start puts the window in the "nothing selected" state. |
| `show`: `unbind`, then `bind(createStringBinding(...))` | The blue label is bound to the selected candidate's formula and recomputes when any score changes. You must unbind first, because a bound label can't be `setText`. |
| The mouse event filter | Clicking the empty area of the list has no list cell under it, so the selection is cleared. |
| `handleView` / `handleAdd` | Open a new window through `ViewLoader`, passing the selected candidate or the same list as the model. |
| Add window validation | Checks in the paper's order: id is 4 digits, names, scores are numbers, then duplicate id. Shows the message and stays open; closes only on success. |

Then read section 5 of the guide.

**Practice the maths** (they love this): 8 × 2 + 7.5 + 9 = 32.5, and 32.5 / 4 = 8.125 → **8.13**. With subject 2 = 9.5: 34.5 / 4 = 8.625 → **8.63**.

**Say it out loud:** "Walk me through what happens when I change subject 2 to 9.50 in the View window." *(Answer: the text field listener parses the number and sets `score2`. The extractor makes the list row redraw. The binding on the blue label recomputes the formula. The average field's binding recomputes too. Nobody calls refresh.)*

---

## Block 3: Part A, the console program (45 min)

### 3.1 The map (10 min)

Read guide sections 2 and 3.1. Then draw this from memory on paper:

```
App (reads lines, prints)  ──calls──>  QuestionBank  ──has──>  Course ──has──> Topics, CLOs
                                            └──has──> list of McqQuestion ──has──> Options
Every change returns a Status: OK, DUPLICATE, NOT FOUND, INVALID
```

### 3.2 Trace one line by hand (25 min)

This is the most valuable exercise tonight. Take this command:

```
add-mcq Q1 lists L.O.3 easy 2 |What stores items?| ArrayList|HashMap |A
```

Follow it with your finger through the code:

1. [App.executeCommand](Specification-task/Part%20A/App.java#L299): trims the line, takes the first word `add-mcq`, checks a course exists, and the `switch` calls `executeAddMcq`.
2. [App.executeAddMcq](Specification-task/Part%20A/App.java#L419):
   - `line.split("\\|", -1)` cuts at every `|`. Write down the 5 pieces on paper.
   - Pieces − 3 = 2 options. The header has 6 words. Marks `2` is a number above 0. `easy` is allowed. The key `A` is between `A` and `B`.
   - It builds `new McqQuestion(...)` and calls `bank.addQuestion(question)`.
3. [QuestionBank.addQuestion](Specification-task/Part%20A/QuestionBank.java#L35): no course → INVALID; id already there → DUPLICATE; unknown topic or CLO → INVALID; otherwise add → OK.
4. App prints the status.

Now change one thing and predict the output: marks `0`? key `C`? the same command twice? topic `zzz`? Then check your prediction by typing it into `.\run`.

### 3.3 The "why" rules (10 min)

Read guide section 3.5 and the first 8 questions of section 6. The ones they ask most:

- **Why does the model return `Status` instead of printing?** So the same bank works in the console and in a window.
- **Why find first and remove after the loop?** Removing inside a for-each throws `ConcurrentModificationException`.
- **Why can't you remove a topic that's in use?** A question would point at a topic that no longer exists.

**Say it out loud:** explain the add-mcq check order (INVALID shape → DUPLICATE → INVALID topic/CLO → OK) and **why** the first check lives in `App` and the rest in `QuestionBank`.

---

## Block 4: Part B, only what exists (25 min)

The requirement says: if Part 2 isn't finished, they assess Part 1 first. So learn Part B well enough to talk about it for 2 minutes, not more.

1. **Abstract class** (8 min). Open [Question.java](Specification-task/Part%20B/questionbank/model/Question.java). Say: "The six fields both question types share moved up into an abstract class. `McqQuestion` and `TrueFalseQuestion` extend it and each writes its own `typeName()` and `options()`. That's polymorphism: the table calls `typeName()` without knowing the type."
2. **MVC** (7 min). Guide section 4.2. Model = data and rules, View = FXML layout, Controller = reads fields, calls the model, shows the result.
3. **The table updates by itself** (10 min). Open [MainController.java:75-93](Specification-task/Part%20B/questionbank/controller/MainController.java#L75). The table shows a `FilteredList` that wraps the bank's `ObservableList`. Typing in the topic field changes the filter's predicate, which hides rows without deleting them.

Be honest about what is unfinished. "I finished Part A and part of Part B; this is what works" is far better than bluffing.

---

## Block 5: Mock interview (25 min)

Set a 5-minute timer. Answer each question out loud, standing up if you can. If you freeze, look at the guide, then try again without it.

1. Run the in-class test and show me the Check list.
2. Why `Locale.US` in `format`?
3. What does the extractor in `CandidateList` do, and what breaks without it?
4. How does the blue label update while the View window is still open?
5. Show me how `find` works. Why `.equals`, not `==`?
6. Run Part A with the sample input. What does `NOT FOUND` mean?
7. Walk me through `add-mcq`. What gets checked first?
8. Why does `McqQuestion` *have* a list of options instead of *extending* a list?
9. Why is `Question` abstract?
10. **Live change** (practise one from guide section 7): for example, make the in-class test print 1 decimal place instead of 2. *(Answer: change `"%.2f"` to `"%.1f"` in `format`, recompile, run.)*

Do the round twice. The second time should be faster and calmer.

---

## Heads-up: things you may not know

- **The spec PDF is password-protected.** I couldn't open `Specification-task\docs\assignment-spec-en.pdf`, so this plan is built from your code, the in-class test paper and your existing guide. Before the interview, open the spec yourself and check the Part B sections you didn't finish, so you know what's missing and can say it clearly.
- **They will test understanding, not just running.** Lecturers often ask for a small live change, or "what happens if I delete this line?". That's why block 1 and the hand-trace in block 3 matter more than memorising answers.
- **Run everything on the laptop you'll bring.** JavaFX setup issues (`JavaFX runtime components are missing`) are the most common way a demo fails. Block 0 catches that.
- **One quirk in Part B Add MCQ:** if you fill options A, B and D and leave C blank, D's text becomes option C. Know this in case they try it (guide section 7).
- **I didn't run any of the programs.** I only read the code, so block 0 is your real check that everything still works.
