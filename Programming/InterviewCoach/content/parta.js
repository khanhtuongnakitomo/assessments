window.COACH.push(
  {
    id: "part-a-flow",
    track: "Part A",
    title: "Follow a console command",
    intro: "Imagine the marker feeds your program a file. Trace one line from the scanner to the exact text the marker receives.",
    file: "Part A/App.java", start: 47, end: 55,
    points: [
      ["Choose an input path", "`main` builds one `App` with a bank and a `Scanner` on `System.in`. When `isKeyboard()` is true the app shows a menu. Otherwise it reads commands directly."],
      ["Read the loop aloud", "While the app is running and another line exists, read that line. A blank line hits `continue`, which skips the rest of this iteration. The next check still happens."],
      ["Route the command", "`executeCommand` checks for `exit` before requiring a course. Then a `switch` on the first word selects a handler. With a course stored, `find Q9` looks up Q9 and prints its details or `NOT FOUND`."],
      ["Separate output streams", "`MenuOutput` sends results to `System.out`. Keyboard prompts and menus use `System.err`. The marker compares standard output, including spaces. An empty list prints zero lines."],
      ["Test one change", "In piped input, `exit now` stops the run because its first word is `exit`. The word `quit` is a menu choice and earns `INVALID` in a command file."]
    ],
    questions: [
      {
        prompt: "A file contains a blank line followed by a valid course command. What would replacing `continue` with `break` on line 51 do?",
        choices: ["Skip only the blank line", "Print INVALID and read the course", "Leave the loop before reading the course", "Read the blank line twice"],
        answer: 2,
        why: "`break` ends the nearest loop. In the current code, `continue` returns to the loop condition so the course line can still be read."
      },
      {
        prompt: "A fresh run receives `find Q1` as its first piped command. What one status does it print?",
        file: "Part A/App.java", start: 299, end: 314,
        accept: ["INVALID"],
        why: "No course exists. The guard on line 310 returns before the switch can call `printQuestion`. Once a course exists, a missing Q1 instead produces `NOT FOUND`."
      },
      {
        prompt: "In a piped file the first line is `exit now` and the second is `course 48024 en |Programming 2|`. How many lines reach standard output? Enter a number.",
        file: "Part A/App.java", start: 500, end: 511,
        accept: ["0", "zero"],
        why: "`words[0]` is `exit`. The app sets `running` to false and returns without printing. The loop stops before the course command."
      },
      {
        prompt: "With a course stored, an unsuccessful `find Q9` sends `Status.NOT_FOUND` to the output helper. Which line reaches standard output?",
        file: "Part A/Status.java", start: 1, end: 16,
        choices: ["NOT_FOUND", "NOT FOUND", "Status.NOT_FOUND", "Nothing, because it goes to System.err"],
        answer: 1,
        why: "`NOT_FOUND` names an enum constant. Its `getText()` returns `NOT FOUND` with a space, and `MenuOutput.status` prints that string to `System.out`."
      }
    ],
    oral: [
      {
        prompt: "Walk me through this loop with a blank line, a command, then `exit`. What if the file ends without `exit`?",
        criteria: [
          "Distinguish checking for a line from consuming it.",
          "Explain why a blank line has no output.",
          "Trace a nonblank line into executeCommand.",
          "Explain both stopping conditions."
        ],
        sample: "The scanner checks whether there is a line before nextLine reads it. A blank line hits continue, so nothing is printed. I pass each other line to executeCommand. An exit command sets running to false, so the next loop test stops immediately. Even without exit, hasNextLine becomes false at the end of the file."
      },
      {
        prompt: "The professor sees `println` in all three methods. Why are the streams different, and who decides what status to print?",
        file: "Part A/App.java", start: 579, end: 591,
        criteria: [
          "Identify the stream used for status and data.",
          "Identify the stream used for menus and prompts.",
          "Connect this split to exact output comparison.",
          "Give a concrete example of a model result reaching the output helper."
        ],
        sample: "Status and list lines go to standard output, the stream the marker compares. The menu and prompts go to standard error, and piped mode skips the menu entirely. For example, the bank returns a status when I remove a question. App passes it to the output helper, which prints the status text. That keeps printing out of the bank."
      }
    ]
  },
  {
    id: "part-a-parsing",
    track: "Part A",
    title: "Parse text without losing fields",
    intro: "Take apart `course 48024 en |Programming 2|`. A name can contain spaces. The final pipe matters even though nothing follows it.",
    file: "Part A/App.java", start: 472, end: 489,
    points: [
      ["Two kinds of separators", "`split` takes a regular expression. In Java source, `\"\\\\|\"` supplies the regex `\\|`, which matches a literal pipe. The header uses `\"\\\\s+\"` to split on runs of whitespace."],
      ["Preserve the empty tail", "The limit `-1` keeps trailing empty strings. A valid course line yields three sections. Index 0 holds the header, index 1 holds the name and index 2 holds an empty string after the closing pipe."],
      ["Reject malformed lines safely", "Java checks `||` from the left. If the length is wrong, the rest is skipped, so `sections[2]` cannot trigger an out-of-bounds error on a short line. A failed parse returns `null`."],
      ["Track the returned array", "For a course the parser returns name, code, language. The caller reorders them to match `new Course(code, name, language)`. For a topic or CLO the parser returns just code and text."]
    ],
    questions: [
      {
        prompt: "For `add-topic lists |Linked lists|`, how many elements are in `sections` immediately after line 473? Enter a number.",
        accept: ["3", "three"],
        why: "There is a header, a title and an empty trailing string. The final pipe produces that third element because the split uses a negative limit."
      },
      {
        prompt: "For `course 48024 vi |Lap trinh 2|`, which array does `parseClosingTextCommand` return when given `\"course\"` and `3` as its other arguments?",
        choices: ["[48024, vi, Lap trinh 2]", "[Lap trinh 2, 48024, vi]", "[course, 48024, vi]", "[48024, Lap trinh 2, vi]"],
        answer: 1,
        why: "`text` holds the trimmed name. The course branch puts it first, followed by `header[1]` and `header[2]`. The constructor receives a different order in `executeCourse`."
      },
      {
        prompt: "A classmate changes `||` on line 474 to a single `|`. What happens for the malformed line `course 48024 en`?",
        choices: ["Returns null safely", "Accepts the course with an empty name", "Fails to compile because | cannot compare booleans", "Throws ArrayIndexOutOfBoundsException"],
        answer: 3,
        why: "With boolean operands a single `|` evaluates both sides. There is only one section, so accessing index 2 fails. The original `||` skips that access when the length is wrong."
      },
      {
        prompt: "Given `splitWords(\"  add-clo    L.O.3  \")`, what exact text is in the returned array at index 1?",
        file: "Part A/App.java", start: 505, end: 511,
        accept: ["L.O.3", "\"L.O.3\""],
        why: "`trim()` removes outer spaces. The regex groups the spaces between words into one separator. Index 0 is `add-clo` and index 1 is `L.O.3`, including both dots."
      }
    ],
    oral: [
      {
        prompt: "Explain both backslashes and the `-1` on line 473. Predict what breaks if I remove the second argument.",
        criteria: [
          "Explain how Java turns two source backslashes into one.",
          "Explain why the regex must escape a literal pipe.",
          "Explain how the negative limit preserves the trailing empty string.",
          "Predict the rejection of a valid course line without that limit."
        ],
        sample: "There are two steps. Java turns the two backslashes into one, then the regex uses that backslash to match a literal pipe. A bare pipe would mean alternatives. The minus one keeps the empty field after the final pipe. Without it a valid course line gives only two sections, so this three-section check rejects it."
      },
      {
        prompt: "Explain why `course 48024 english |Programming 2|` fails even when a course already exists. Where would a valid second course stop?",
        file: "Part A/App.java", start: 388, end: 399,
        criteria: [
          "Identify the parser result and the role of fields[2].",
          "Name both accepted language codes.",
          "Explain why invalid input wins before the duplicate check.",
          "Explain why a valid second course cannot replace the first."
        ],
        sample: "The line has the right shape. The value at index two is the language. Only en and vi pass the exact string comparisons. English spelled out gives INVALID and the early return skips the duplicate check. A valid second course gets as far as the existing-course check, prints DUPLICATE and leaves the original course alone."
      }
    ]
  },
  {
    id: "part-a-mcq",
    track: "Part A",
    title: "Validate a new MCQ",
    intro: "Predict which check wins when several things are wrong. The specification sets a precise order for rejecting commands.",
    file: "Part A/App.java", start: 430, end: 444,
    points: [
      ["Count the pieces", "Line 420 splits at pipes. The sections contain a six-word header starting with `add-mcq`, the stem, two to four options and the key. Subtract three from the section count to get the option count."],
      ["Reject bad fields in App", "The stem and each option must survive trimming. Difficulty must be `easy`, `medium` or `hard`. This parser accepts one to nine digits for marks, converts them to an integer and rejects a result of zero."],
      ["Keep the key in range", "For three options, the last label is `(char) ('A' + 3 - 1)`, which is C. A one-character key must be in the range A through C. The constructor labels the options in their input order."],
      ["Check the stored data next", "With a course present, `QuestionBank.addQuestion` checks the ID before looking up the topic and CLO. A repeated ID gives `DUPLICATE` even with an unknown topic. Only a successful check appends the question."]
    ],
    questions: [
      {
        prompt: "For `add-mcq Q7 lists L.O.3 easy 2 |Pick one| Red|Green|Blue |B`, what number does `optionCount` hold?",
        accept: ["3", "three"],
        why: "The six sections are header, stem, Red, Green, Blue and key. Subtracting the three non-option sections gives three options."
      },
      {
        prompt: "`parseMarks` receives `\"1000000000\"`. This number fits into an int. What value does this method return?",
        file: "Part A/App.java", start: 464, end: 470,
        choices: ["1000000000", "1", "0", "It throws NumberFormatException"],
        answer: 2,
        why: "`matches` checks the entire token. Ten digits exceed this implementation’s nine-digit limit, so it returns zero before parsing. The limit prevents overflow but also excludes some valid int values."
      },
      {
        prompt: "A course and Q1 already exist. The topic `missing` does not. What status is printed for `add-mcq Q1 missing L.O.3 easy 0 |Pick| A|B |A`?",
        accept: ["INVALID"],
        why: "Zero marks fail in `App` before the question reaches the bank. No lookup runs. Changing the marks to 2 would expose the duplicate ID next."
      },
      {
        prompt: "A course and Q1 already exist. The topic `missing` does not. What does the bank return for a well-formed Q1 with that topic and valid marks?",
        file: "Part A/QuestionBank.java", start: 35, end: 48,
        choices: ["DUPLICATE", "INVALID", "NOT FOUND", "OK"],
        answer: 0,
        why: "The course exists, so the first guard passes. The ID lookup finds Q1. The immediate return prevents the topic and CLO checks from running."
      }
    ],
    oral: [
      {
        prompt: "Here the options are Yes and No and the key is C. Walk through the loop and the key check. Why cast to `char` and subtract one?",
        file: "Part A/App.java", start: 445, end: 461,
        criteria: [
          "Identify the section indexes skipped by the options loop.",
          "Explain the trim and empty-option guard.",
          "Explain the integer arithmetic and cast back to a character.",
          "Calculate B as the last label and predict INVALID before storage."
        ],
        sample: "The loop starts at index two to skip the header and stem. It stops before the last section, the key. Each option is trimmed and an empty one ends the command. A starts at offset zero, so two options put the last label one step after A. The arithmetic gives an int and the cast converts it to B. C is too high, so App prints INVALID before building the question."
      },
      {
        prompt: "Suppose the course exists. Where are malformed input, a duplicate ID and a missing CLO detected? Why does the order matter?",
        file: "Part A/QuestionBank.java", start: 35, end: 48,
        criteria: [
          "Give a field error that stops the command in App.",
          "Describe the bank’s ID check and DUPLICATE return.",
          "Describe the required topic and CLO lookups.",
          "Explain when the list changes and give a case where order changes the result."
        ],
        sample: "App checks the command first. Zero marks would give INVALID before the bank sees anything. For a well-formed question the bank looks for the ID first, so a duplicate wins even if the CLO is missing. For a new ID it requires both the topic and CLO to exist. Only then does it add to the list and return OK. The first failing check determines what the user sees."
      }
    ]
  },
  {
    id: "part-a-removal",
    track: "Part A",
    title: "Find a question and protect its topic",
    intro: "In the supplied sample, `remove-topic lists` fails once and succeeds later. Explain what changed in the bank between those commands.",
    file: "Part A/QuestionBank.java", start: 63, end: 78,
    points: [
      ["Ask each object", "`lookup(id)` visits questions in order and calls `hasId(id)`. It returns the first matching object or `null` after the loop. A miss checks every question. Course lookups follow the same pattern with `hasCode`."],
      ["Show the right detail", "`list` prints a summary for each question in insertion order. `find Q1` prints Q1’s details, including option texts joined by pipes. When no match exists, App prints `NOT FOUND`."],
      ["Protect shared data", "A question stores topic and CLO codes. Removing a referenced topic would leave the question pointing to a missing entry. The bank checks every question until one reports `hasTopic(code)`. A single match blocks removal."],
      ["Trace the state", "Removing Q1 deletes only that question. Its topic and CLO remain available to other questions. Both entries can be removed separately once no question uses them."]
    ],
    questions: [
      {
        prompt: "Q1 and Q2 are the only stored questions, in that order. For `lookup(\"Q9\")`, how many times is `hasId` called? Enter a number.",
        file: "Part A/QuestionBank.java", start: 54, end: 61,
        accept: ["2", "two"],
        why: "Neither ID matches. The enhanced for loop asks both questions before returning `null`. A match on Q1 would have returned after one check."
      },
      {
        prompt: "Q1 has options Yes and No and key A. Which ending does a successful `find Q1` print after the stem’s closing pipe and the following space?",
        file: "Part A/McqQuestion.java", start: 75, end: 87,
        choices: ["A", "Yes | No |A", "A) Yes * B) No", "Yes|No |A"],
        answer: 3,
        why: "`find` uses `toDetailLine()`. There is a leading space, then `String.join(\"|\", texts)` with no spaces inside the join, then a space and `|A`. The summary used by `list` omits option texts."
      },
      {
        prompt: "Q1 and Q2 both use `lists`. After a successful `remove Q1`, what status does `remove-topic lists` print?",
        accept: ["INVALID"],
        why: "Q2 still uses the topic, so the loop returns `INVALID`. Removing just one user of a shared topic does not make it safe to delete."
      },
      {
        prompt: "Q1 is the only question using `lists`. Start with both stored. Predict the statuses for `remove-topic lists`, `remove Q1`, `remove-topic lists`, then `remove-topic lists` again.",
        choices: ["INVALID → OK → OK → NOT FOUND", "INVALID → OK → NOT FOUND → NOT FOUND", "OK → OK → NOT FOUND → NOT FOUND", "INVALID → OK → INVALID → INVALID"],
        answer: 0,
        why: "The first removal is blocked. Removing Q1 leaves the topic in place. The next command removes that unused topic. The final lookup cannot find it."
      }
    ],
    oral: [
      {
        prompt: "Why does `removeTopic` belong in the bank when the course owns the topic list? Explain each way this method can return.",
        criteria: [
          "Describe which object holds the questions and which holds the topics.",
          "Distinguish the missing-course and missing-topic results.",
          "Explain why one matching question blocks removal.",
          "Describe the successful removal through the course."
        ],
        sample: "The course owns the topics, but the bank can also see which questions use them. With no course the operation is INVALID. If the course exists but the topic is missing, it returns NOT FOUND. Any question naming the topic makes removal INVALID because its code would point nowhere. If none does, the bank asks the course to remove the topic and returns OK."
      },
      {
        prompt: "Explain this lookup line by line. What bug would we introduce by returning `null` after the first failed comparison inside the loop?",
        file: "Part A/QuestionBank.java", start: 54, end: 61,
        criteria: [
          "Describe the enhanced for loop and the hasId comparison.",
          "Explain what is returned on a match.",
          "Explain the empty-list and no-match cases.",
          "Use a second stored question to demonstrate the proposed bug."
        ],
        sample: "The loop takes each stored question and asks it whether its ID matches. A match immediately returns that question object. If there are no questions or none matches, execution reaches the null return after the loop. Moving that return to the first mismatch would miss Q2 whenever Q1 came first, because we would stop before asking Q2."
      }
    ]
  }
);
