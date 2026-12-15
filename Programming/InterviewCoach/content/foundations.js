window.COACH.push(
  {
    id: 'bank-constructor',
    track: 'Java',
    title: 'Build a question bank',
    intro: 'Picture the instant before the first command arrives. What exists after Java runs `QuestionBank bank = new QuestionBank()`?',
    file: 'Part A/QuestionBank.java',
    start: 5,
    end: 11,
    points: [
      ['Class and object', 'The class defines the data and operations of a bank. Each `new QuestionBank()` creates a separate object. The variable `bank` holds a reference to that object.'],
      ['Who can access what?', '`public` lets other classes use the bank and call its constructor. Its `private` fields keep callers from directly replacing the course or question list. A `final` class cannot be extended.'],
      ['The constructor', '`QuestionBank()` has the class name and no return type. Java runs it during construction. Here `this` refers to the bank being created. It gets a fresh, empty list.'],
      ['An empty bank', '`course` is a reference field. Its default value is `null`, meaning no course yet. A later command supplies the actual course. The list already exists, so its size is zero.'],
      ['Two uses of final', 'On the field, `final` allows one assignment of the list reference. The bank can still add and remove questions. On the class, `final` prevents a subclass.']
    ],
    questions: [
      {
        prompt: 'Immediately after `QuestionBank b = new QuestionBank()`, what does `b.getCourse()` return? Type the Java value.',
        accept: ['null'],
        why: 'Java gives the reference field `course` its default value. The constructor only initializes `questions`. The getter returns the field directly.'
      },
      {
        prompt: 'Which statement would compile inside a new instance method of this bank, given a valid `McqQuestion q`?',
        choices: ['`questions = new ArrayList<>();`', '`questions.add(q);`', '`questions = null;`', '`questions = this.questions;`'],
        answer: 1,
        why: 'Calling `add` changes the existing list. Every other choice assigns the field again, even the self-assignment. Java rejects those assignments to the initialized final field.'
      },
      {
        prompt: 'Suppose line 9 becomes `public void QuestionBank() {`. What happens when you compile?',
        choices: [
          'It compiles and creates a bank with a null list.',
          'It fails because a method can never have the same name as its class.',
          'It fails because this becomes a method, leaving the final field without valid initialization.',
          'It compiles because a constructor may declare void.'
        ],
        answer: 2,
        why: 'With `void`, this is an ordinary method. It cannot initialize this blank final field there, and the implicit no-argument constructor would leave the field unassigned.'
      },
      {
        prompt: 'Suppose `a` is a bank and `QuestionBank b = a`. Which expression proves the two variables refer to the same object?',
        choices: ['`a == b`', '`a.getCourse() == b.getCourse()`', '`a.getQuestions().size() == b.getQuestions().size()`', '`a.getClass() == b.getClass()`'],
        answer: 0,
        why: 'Assignment copies the reference. For objects, `==` compares identity. Two separate empty banks could also have the same course value, size and class.'
      }
    ],
    oral: [
      {
        prompt: 'Walk me through lines 5–11. Which parts define the class, which parts describe each object, and what happens when I call `new`?',
        criteria: [
          'Explain public access and why the class cannot be extended.',
          'Identify the two private fields as state belonging to each bank.',
          'Recognize the constructor by its name and absence of a return type.',
          'Explain that `this` is the current object and it receives a fresh empty list.',
          'Distinguish the fixed list reference from its changeable contents.'
        ],
        sample: 'Other classes can use QuestionBank, but they cannot extend it. Each bank has a private course reference and a private list of MCQs. The block named QuestionBank has no return type, so it is the constructor. When I use new, it gives this particular bank its own empty ArrayList. The final field keeps pointing at that list while its contents can change.'
      },
      {
        file: 'Part A/QuestionBank.java',
        start: 5,
        end: 19,
        prompt: 'Why leave `course` unassigned in the constructor? Suppose I put a placeholder Course there. Trace the first real call to `addCourse`.',
        criteria: [
          'Identify `null` as the initial value of the reference field.',
          'Explain that a course arrives later with its actual details.',
          'Trace the non-null guard to `DUPLICATE` with a placeholder.',
          'Explain why the real course would never be assigned in that call.'
        ],
        sample: 'The course details come from input later, so I use the default null to represent an empty slot. Normally the first call stores the candidate and returns OK. A placeholder would already make course non-null. The guard would return DUPLICATE before the assignment, rejecting the first real course.'
      }
    ]
  },
  {
    id: 'main-and-methods',
    track: 'Java',
    title: 'Read a method call',
    intro: 'Start at `main` and follow the dot in `app.runCommandInput()`. Knowing which object receives a call helps you explain where the program keeps its state.',
    file: 'Part A/App.java',
    start: 12,
    end: 27,
    points: [
      ['The entry point', 'In this Java 17 project, the launcher calls `public static void main(String[] args)`. A static method belongs to the class and can run before we create an App. `void` means the method returns no value.'],
      ['Arguments and input', '`String[] args` is an array of command-line arguments. This code reads commands through a separate `Scanner` connected to standard input. Piping a text file supplies that input.'],
      ['One receiver', '`App app = new App()` creates an instance and stores its reference in a local variable. The private constructor is accessible here because `main` is inside App. The calls beginning with `app.` operate on that instance.'],
      ['Values and references', '`running` stores a primitive boolean value, either `true` or `false`. The `bank` field holds an object reference. In a constructor like `Topic(String code, String title)`, `this.code = code` copies the parameter into the current object’s field.']
    ],
    questions: [
      {
        prompt: 'Why can `main` invoke `new App()` when the constructor is private?',
        choices: ['The launcher ignores access controls.', 'Any static method can call any private constructor.', 'The call is inside App itself.', 'The `new` operator makes constructors public.'],
        answer: 2,
        why: 'Private access permits this call within App. A separate top-level class trying to call this constructor directly would get a compile-time error.'
      },
      {
        prompt: 'Inside `main`, replace `app.runCommandInput()` with just `runCommandInput()`. The method is declared `private void runCommandInput()`. What happens?',
        choices: ['It runs on the last App created.', 'Compilation fails because there is no implicit App instance in a static method.', 'It calls the constructor again.', 'It compiles and throws a null pointer exception.'],
        answer: 1,
        why: 'An instance method needs a receiver. A static context has no `this`. The variable `app` supplies the object whose fields the method uses.'
      },
      {
        prompt: 'Run `java App` with a file piped to standard input and no command-line arguments. What integer is `args.length`?',
        accept: ['0'],
        why: 'The pipe provides data to `System.in`. Only command-line arguments after the class name populate `args`, so the array has length zero.'
      },
      {
        file: 'Part A/Topic.java',
        start: 1,
        end: 8,
        prompt: 'In `this.code = code`, what does each side mean?',
        choices: ['Both names refer to the parameter.', 'The left is a class-wide static field and the right is a local copy.', 'The left is the parameter and the right is the field.', 'The left is the current Topic’s field and the right is the constructor parameter.'],
        answer: 3,
        why: 'The parameter shadows the field name. `this.code` selects the field explicitly. Writing `code = code` would leave the final field uninitialized.'
      }
    ],
    oral: [
      {
        prompt: 'Read the signature of `main` aloud. Why does it immediately create an App, and what does the next branch decide?',
        criteria: [
          'Explain public access and the static entry point.',
          'Explain `void` and the string array parameter.',
          'Identify per-instance state created in the constructor.',
          'Connect the input mode to the method called on `app`.'
        ],
        sample: 'The Java launcher can call this public static method without an App instance. It receives a string array of command-line arguments and returns no value. I then create the App that owns the bank, scanner and menu state. If isKeyboard returns true I run the menu on that App. Otherwise I run its command reader.'
      },
      {
        file: 'Part A/App.java',
        start: 5,
        end: 18,
        prompt: 'Point to one primitive and one reference field. If I could create two App instances inside this class, would changing one bank automatically change the other?',
        criteria: [
          'Identify `running` as a primitive boolean.',
          'Identify `bank` as a reference to a QuestionBank object.',
          'Explain that instance fields belong to each App.',
          'Point out the separate `new QuestionBank()` call per construction.'
        ],
        sample: 'Running directly stores true or false. Bank holds a reference to a QuestionBank object. Those are instance fields, so each App gets its own slots. The constructor creates a new bank on each call. Changing one bank therefore leaves the other bank alone.'
      }
    ]
  },
  {
    id: 'matching-ids',
    track: 'Java',
    title: 'Find a question by ID',
    intro: 'Imagine the bank contains Q1, Q2 and Q3 in order. Follow one lookup and decide precisely when Java leaves the loop.',
    file: 'Part A/QuestionBank.java',
    start: 54,
    end: 61,
    points: [
      ['Read the signature', '`lookup` takes a String and returns a reference to an McqQuestion. A method with a reference return type can also return `null`. Here that means no question matched.'],
      ['Follow the loop', 'Read `for (McqQuestion question : questions)` as “for each question in the list.” Each pass uses the next stored reference. The first `return` exits the entire method immediately.'],
      ['Compare the text', 'The bank asks each question to check its own ID. In McqQuestion, `id.equals(candidate)` compares characters with case preserved. On two String references, `==` checks whether both refer to exactly the same object.'],
      ['Trace a miss', 'A search for Q9 checks all three questions and then returns `null`. A caller should check for that value before trying to call methods on the result. A full scan takes linear time, written `O(n)` for n questions with fixed-length IDs.']
    ],
    questions: [
      {
        prompt: 'The bank holds Q1, Q2, Q3, Q4 in that order. How many calls to `hasId` are made by `lookup("Q3")`? Type a number.',
        accept: ['3'],
        why: 'Q1 and Q2 fail. Q3 matches and `return question` exits the method, so Q4 is never tested.'
      },
      {
        file: 'Part A/McqQuestion.java',
        start: 31,
        end: 37,
        prompt: 'The stored ID is `"Q1"`. In order, what do `hasId(new String("Q1"))` and `hasId("q1")` return?',
        choices: ['true, true', 'false, false', 'false, true', 'true, false'],
        answer: 3,
        why: '`String.equals` accepts a separate object with the same characters. Lowercase q differs from uppercase Q, so the second comparison fails.'
      },
      {
        prompt: 'A student moves `return null` just inside the loop after the `if`, leaving no return after the loop. What happens first?',
        choices: ['Compilation fails because an empty list could reach the end without returning.', 'Every lookup returns null.', 'The loop checks all questions in reverse.', 'Only a search for the first question works.'],
        answer: 0,
        why: 'The compiler must see a return on every reachable path that completes this non-void method. With an empty list the body never runs. Even adding a fallback after the loop would still leave an early exit on the first miss.'
      },
      {
        prompt: 'The bank contains no Q9. What happens if the caller immediately evaluates `bank.lookup("Q9").getId()`?',
        choices: ['The expression returns the text Q9.', 'The expression returns null.', 'Calling `getId()` throws a NullPointerException.', 'The compiler inserts a missing-ID check.'],
        answer: 2,
        why: 'The lookup returns null. The caller then tries to invoke an instance method on that null reference. Store the result and check it before calling `getId()`.'
      }
    ],
    oral: [
      {
        prompt: 'Explain this loop to me. For a bank holding Q1 and Q2, trace `lookup("Q2")` and then `lookup("Q9")`. Do I get a copy on a hit?',
        criteria: [
          'Describe the enhanced for loop in list order.',
          'Explain the delegation to `hasId`.',
          'Explain that the existing Q2 reference is returned immediately.',
          'Trace the miss to the final `return null`.'
        ],
        sample: 'Each pass gives me a reference to the next stored question. I ask that question whether its ID matches. Q1 says false and Q2 says true, so I return the existing Q2 reference immediately. For Q9 both checks fail and I reach the return null after the loop.'
      },
      {
        file: 'Part A/McqQuestion.java',
        start: 31,
        end: 41,
        prompt: 'Why do the three checks use `equals`? Give an example where switching to `==` could break duplicate detection. Why keep these checks here?',
        criteria: [
          'Explain case-sensitive String content comparison.',
          'Explain reference identity with `==`.',
          'Give a same-text, distinct-object example and its effect on duplicates.',
          'Explain why the question owns its own comparison rules.'
        ],
        sample: 'I need an exact character match including case. Two input lines can give me separate String objects both spelling Q1. Double equals compares their identities and could miss the duplicate. String equals compares the text. Keeping these checks in McqQuestion lets the bank ask for a match without duplicating how each field is compared.'
      }
    ]
  },
  {
    id: 'lists-and-ownership',
    track: 'Java',
    title: 'Protect a collection',
    intro: 'A course has topics and a question has options. See how Java describes those relationships and how a bank lets callers read its questions safely.',
    file: 'Part A/QuestionBank.java',
    start: 97,
    end: 108,
    points: [
      ['Has-a and is-a', 'A question has options. It stores them in a field. Inheritance would mean a question is a kind of option or list, which makes no sense for this model. A question also stores codes for its existing topic and course learning outcome (CLO).'],
      ['Interface and implementation', '`List<McqQuestion>` describes an ordered list with a specific element type. `new ArrayList<>()` creates the concrete list. Java infers the element type from the declaration, catching attempts to add a Topic at compile time.'],
      ['Find, then remove', '`lookup` finishes searching before the bank changes the list. A missing ID returns the enum value `Status.NOT_FOUND`. A hit removes the matching object and returns `Status.OK`. The caller handles display.'],
      ['A read-only view', '`Collections.unmodifiableList` gives callers a view of the same data. Attempts to modify the list through that view throw `UnsupportedOperationException`. Later changes made through the bank remain visible. This protects the list structure without copying its elements.']
    ],
    questions: [
      {
        file: 'Part A/QuestionBank.java',
        start: 5,
        end: 11,
        prompt: 'Which type can Java infer for the empty angle brackets on line 10?',
        choices: ['`Topic`', '`List<McqQuestion>`', '`McqQuestion`', '`QuestionBank`'],
        answer: 2,
        why: 'The target field is a list whose elements are McqQuestion references. The diamond in the constructor call lets Java infer that element type.'
      },
      {
        prompt: 'A caller saves `var view = bank.getQuestions()` while Q1 and Q2 are stored. Then `bank.removeQuestion("Q1")` succeeds. What number does `view.size()` return now?',
        accept: ['1'],
        why: 'The saved reference points to a live unmodifiable view. Removing Q1 through the bank changes the backing list and leaves only Q2 visible.'
      },
      {
        prompt: 'A caller tries `bank.getQuestions().clear()` on a populated bank. What happens?',
        choices: ['It compiles and throws UnsupportedOperationException.', 'The private field causes a compilation error.', 'It silently clears only a separate copy.', 'It removes every question from the bank.'],
        answer: 0,
        why: '`clear` is part of the List interface, so the call compiles. The wrapper rejects the change at runtime. The bank still contains all its questions.'
      },
      {
        file: 'Part A/McqQuestion.java',
        start: 24,
        end: 29,
        prompt: 'For three supplied option texts, which pair describes the last loop pass? Give the index and generated label.',
        choices: ['3 and C', '2 and B', '3 and D', '2 and C'],
        answer: 3,
        why: 'The indexes are 0, 1 and 2. Adding 2 to the character value of A produces an integer. The cast back to `char` gives C, and `String.valueOf` turns that character into a String.'
      }
    ],
    oral: [
      {
        prompt: 'The list field is already private and final. Why wrap it again in `getQuestions()`? What could go wrong if I returned the list directly?',
        criteria: [
          'Explain what private access protects.',
          'Explain that final prevents reassigning the field.',
          'Give a concrete way a caller could bypass bank rules with a direct reference.',
          'Distinguish a live unmodifiable view from a snapshot.'
        ],
        sample: 'Private hides the field and final keeps its reference fixed. Returning the raw list would still give callers a way to add a duplicate or clear the bank directly. This wrapper blocks edits through the getter. Callers can still see later additions and removals made by the bank because it is a live view.'
      },
      {
        file: 'Part A/McqQuestion.java',
        start: 17,
        end: 29,
        prompt: 'Why create Option objects here but keep just a topic code? Would extending a list class be a good way to represent the MCQ?',
        criteria: [
          'Explain that the question has options and is not itself a list.',
          'Connect each input text and generated letter to a new Option.',
          'Explain that topics already belong to the course and can be shared.',
          'Explain that a question refers to a topic by its code.'
        ],
        sample: 'An MCQ has options, so I keep a list inside it. Extending a list would make every question usable as a list and expose operations unrelated to the question. I create an Option for each supplied text and give it a letter in order. The course already owns its topics. Several questions can use the same topic by storing its code.'
      }
    ]
  }
);
