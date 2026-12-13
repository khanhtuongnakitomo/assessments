// =====================================================================
// LESSON 8: try/catch, lambdas ( -> ) and method references ( :: )
// In your code: the score fields in CandidateController (try/catch),
//   every listener  (obs, oldC, newC) -> show(newC),
//   the Part B filter  question -> question.hasTopic(code),
//   and  candidate::formula  in CandidateListController
// =====================================================================
// RUN:  .\run 8        (or:  javac Lesson8.java   then   java Lesson8)
// =====================================================================

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.function.Function;
import java.util.function.Predicate;

public class Lesson8 {

    // TASK 1: turn text into a double. If the text is not a number, give back oldValue.
    //   This is EXACTLY what your View/Update score field does with "abc".
    //   Copy the shape of READ 1.
    static double parseOr(String text, double oldValue) {
        try {
            return Double.parseDouble(text);     // fails: "abc" is not a number
        } catch (NumberFormatException e) {
            return oldValue;
        }
    }

    // READ (helper you use in Task 3): counts the items where the test says true.
    static int countMatching(List<String> items, Predicate<String> test) {
        int count = 0;
        for (String item : items) {
            if (test.test(item)) {     // runs YOUR lambda on this item
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        // ---------- READ 1: try/catch = "try this; if it fails, do that instead of crashing" ----------
        double score = 7.5;
        try {
            score = Double.parseDouble("abc");     // fails: "abc" is not a number
        } catch (NumberFormatException e) {
            System.out.println("Not a number, so the score stays " + score);
        }

        // ---------- READ 2: a LAMBDA = a mini-method with no name ----------
        //   x -> x * 2              "given x, give back x * 2"
        //   (a, b) -> a + b          two inputs need brackets
        //   (obs, oldC, newC) -> show(newC)    your listener: 3 inputs, uses only newC
        Function<Integer, Integer> twice = x -> x * 2;
        System.out.println("twice.apply(21) = " + twice.apply(21));

        // Predicate = a lambda that answers true or false (your FilteredList uses one)
        Predicate<String> isEasy = d -> d.equals("easy");
        System.out.println("isEasy.test(\"easy\") = " + isEasy.test("easy"));

        List<String> levels = new ArrayList<>(List.of("easy", "hard", "easy", "medium"));
        levels.removeIf(d -> d.equals("easy"));    // removeIf runs the lambda on every item
        System.out.println("after removeIf: " + levels);

        // ---------- READ 3: METHOD REFERENCE ( :: ) = "use that method as the lambda" ----------
        //   String::length   is the same as   s -> s.length()
        //   candidate::formula   is the same as   () -> candidate.formula()
        Function<String, Integer> len = String::length;
        System.out.println("len.apply(\"lists\") = " + len.apply("lists"));

        System.out.println();
        System.out.println("===== YOUR TASKS =====");
        check("Task 1: parseOr(\"9.5\", 7.5)", parseOr("9.5", 7.5), 9.5);
        check("Task 1: parseOr(\"abc\", 7.5)", parseOr("abc", 7.5), 7.5);

        // TASK 2: a lambda that is true when d equals "hard"
        Predicate<String> isHard = d -> false;
        check("Task 2: isHard.test(\"hard\")", isHard.test("hard"), true);
        check("Task 2: isHard.test(\"easy\")", isHard.test("easy"), false);

        // TASK 3: a lambda that is true when the text is LONGER than 4 characters
        //   Hint: s.length() > 4
        Predicate<String> longWord = s -> false;
        check("Task 3: long words", countMatching(List.of("easy", "medium", "hard", "lists"), longWord), 2);

        // TASK 4: a method reference to String's toUpperCase method (String::toUpperCase)
        Function<String, String> upper = s -> s;
        check("Task 4: upper.apply(\"mcq\")", upper.apply("mcq"), "MCQ");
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
