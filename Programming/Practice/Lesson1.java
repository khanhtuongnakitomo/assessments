// =====================================================================
// LESSON 1: Variables, types, maths and printing
// In your code: Candidate.weighted and Candidate.format (in-class test)
// =====================================================================
// HOW TO RUN (terminal open in the Practice folder):
//   .\run 1                 <- shortcut: compiles AND runs this lesson
// The two real commands it types for you:
//   javac Lesson1.java      <- 1. COMPILE: checks the code, makes Lesson1.class
//   java Lesson1            <- 2. RUN: just the class name, no .java, no .class
//
// WHAT TO DO: read the READ parts, then fix every TASK until all say [PASS].
// =====================================================================

import java.util.Locale;
import java.util.Objects;

public class Lesson1 {

    public static void main(String[] args) {

        // ---------- READ 1: a variable = a named box with a type ----------
        String family = "Nguyen";   // String  = text. Always in "double quotes".
        int marks = 2;              // int     = whole number
        double score = 7.5;         // double  = decimal number
        boolean passed = true;      // boolean = true or false
        char label = 'A';           // char    = ONE character, in 'single quotes'

        // Every statement ends with a semicolon ;
        // System.out.println(...) prints one line. + glues pieces of text together.
        System.out.println("family=" + family + " marks=" + marks + " score=" + score
                + " passed=" + passed + " label=" + label);

        // ---------- READ 2: the integer division trap ----------
        System.out.println("7 / 2   = " + (7 / 2));    // 3   int / int: the decimals are THROWN AWAY
        System.out.println("7 / 2.0 = " + (7 / 2.0));  // 3.5 one side is a double: decimals kept
        // That is why your weighted() divides by 4.0 and not by 4.

        // ---------- READ 3: printing with 2 decimals ----------
        // "%.2f" means: a decimal number (f) with 2 digits after the point.
        // Locale.US means: use a DOT. A Vietnamese laptop would print 8,13 without it.
        System.out.println(String.format(Locale.US, "%.2f", 8.125));  // 8.13

        System.out.println();
        System.out.println("===== YOUR TASKS =====");

        // TASK 1: total = subject1 x 2 + subject2 + subject3, for the scores 8, 7.5 and 9.
        //         Replace the 0 with the maths. In Java, multiply is *  (not x).
        
        double total = 8*2  + 7.5 + 9;
        check("Task 1: total", total, 32.5);

        // TASK 2: average = total divided by 4. Remember the trap in READ 2!
        double average = total/4;
        check("Task 2: average", average, 8.125);

        // TASK 3: turn average into text with 2 decimals and a dot (see READ 3).
        String text = String.format(Locale.US, "%.2f", average);
        check("Task 3: text", text, "8.13");

        // TASK 4: PREDICT without running: what number does 9 / 4 give in Java?
        int prediction = 2;
        check("Task 4: 9 / 4 in Java", prediction, 9 / 4);

        // TASK 5: make the String idText hold the text 1234.
        //         (An id is text, not a number, so an id like "0042" keeps its zeros.)
        String idText = "1234";
        check("Task 5: idText", idText, "1234");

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
