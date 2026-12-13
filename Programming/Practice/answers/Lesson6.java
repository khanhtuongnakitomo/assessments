// =====================================================================
// LESSON 6: Reading a command: trim, split, switch, turning text into numbers
// In your code: App.executeCommand, App.parseClosingTextCommand,
//               App.executeAddMcq and App.parseMarks (Part A)
// =====================================================================
// RUN:  .\run 6        (or:  javac Lesson6.java   then   java Lesson6)
// =====================================================================

import java.util.Objects;

public class Lesson6 {

    // TASK 1: the first word of the line, e.g. "  add-mcq Q1 lists" gives "add-mcq".
    //   Hint: line.trim().split("\\s+")[0]
    //   \\s+ means "one or more spaces". [0] takes the first piece.
    static String firstWord(String line) {
        return line.trim().split("\\s+")[0];
    }

    // TASK 2: how many pieces you get when you cut the line at every |
    //   Hint: line.split("\\|", -1).length
    static int countPieces(String line) {
        return line.split("\\|", -1).length;
    }

    // TASK 3: the text between the first two bars, without spaces at the ends.
    //   "add-topic lists |Lists and arrays|"  gives  "Lists and arrays"
    //   Hint: piece number [1] of the split, then .trim()
    static String textBetweenBars(String line) {
        return line.split("\\|", -1)[1].trim();
    }

    // TASK 4: like your parseMarks. If token is not 1 to 9 digits, return 0.
    //   Otherwise return Integer.parseInt(token).
    //   Hint: if (!token.matches("[0-9]{1,9}")) { return 0; }    (! means NOT)
    static int parseMarks(String token) {
        if (!token.matches("[0-9]{1,9}")) {
            return 0;
        }
        return Integer.parseInt(token);
    }

    // TASK 5: a switch. "list" gives "show all", "find" gives "show one",
    //   "remove" gives "delete one", anything else gives "INVALID".
    //   Copy the shape of READ 4 below.
    static String describe(String command) {
        switch (command) {
            case "list":
                return "show all";
            case "find":
                return "show one";
            case "remove":
                return "delete one";
            default:
                return "INVALID";
        }
    }

    public static void main(String[] args) {
        // ---------- READ 1: trim removes spaces at both ends ----------
        String line = "   course 48024 en |Programming 2|   ";
        System.out.println("[" + line.trim() + "]");

        // ---------- READ 2: split cuts text into an array of pieces ----------
        // "\\|" because | alone means OR in a pattern. The \\ says "I mean the real | character".
        // -1 keeps empty pieces at the END. Without it, a missing piece would silently vanish.
        String[] pieces = line.trim().split("\\|", -1);
        System.out.println("pieces.length = " + pieces.length);    // 3
        for (int i = 0; i < pieces.length; i++) {
            System.out.println("  pieces[" + i + "] = [" + pieces[i] + "]");
        }
        // pieces[2] is EMPTY: that's how your code checks nothing comes after the closing |

        // add-mcq: header | stem | option | option | ... | key
        //   so the number of options = pieces - 3
        String mcq = "add-mcq Q1 lists L.O.3 easy 2 |What stores items?| ArrayList|HashMap|Set |A";
        System.out.println("add-mcq pieces = " + mcq.split("\\|", -1).length
                + ", so options = " + (mcq.split("\\|", -1).length - 3));

        // ---------- READ 3: text to number ----------
        int n = Integer.parseInt("42");       // "42" (text) becomes 42 (number)
        double d = Double.parseDouble("7.5"); // "7.5" becomes 7.5
        System.out.println(n + 1 + " and " + (d + 1));
        // Integer.parseInt("abc") would CRASH (NumberFormatException). Lesson 8 shows the fix.

        // ---------- READ 4: switch = pick one branch by value ----------
        String command = "list";
        switch (command) {
            case "list":
                System.out.println("switch picked: list");
                break;                        // break = leave the switch
            default:
                System.out.println("switch picked: something else");
                break;
        }

        System.out.println();
        System.out.println("===== YOUR TASKS =====");
        check("Task 1: firstWord", firstWord("  add-mcq Q1 lists"), "add-mcq");
        check("Task 2: course line", countPieces("course 48024 en |Programming 2|"), 3);
        check("Task 2: add-mcq with 3 options", countPieces("add-mcq Q1 lists L.O.3 easy 2 |stem| A|B|C |A"), 6);
        check("Task 3: textBetweenBars", textBetweenBars("add-topic lists |Lists and arrays|"), "Lists and arrays");
        check("Task 4: parseMarks(\"2\")", parseMarks("2"), 2);
        check("Task 4: parseMarks(\"abc\")", parseMarks("abc"), 0);
        check("Task 4: parseMarks(\"-3\")", parseMarks("-3"), 0);
        check("Task 4: parseMarks(\"12345678901\") (too long)", parseMarks("12345678901"), 0);
        check("Task 5: describe(\"find\")", describe("find"), "show one");
        check("Task 5: describe(\"remove\")", describe("remove"), "delete one");
        check("Task 5: describe(\"dance\")", describe("dance"), "INVALID");
        summary();
    }

    // ===== The marker for your tasks. You don't need to change anything below. =====
    static int tasksPassed = 0, tasksTotal = 0;

    static void check(String task, Object got, Object expected) {
        tasksTotal++;
        if (Objects.equals(got, expected)) {
            tasksPassed++;
            System.out.println("[PASS] " + task);
        } else {
            System.out.println("[TODO] " + task + "   expected: " + expected + "   you have: " + got);
        }
    }

    static void summary() {
        System.out.println();
        System.out.println(tasksPassed + " / " + tasksTotal + " tasks passed."
                + (tasksPassed == tasksTotal ? "  Lesson done! Go to the next one." : "  Keep going."));
    }
}
