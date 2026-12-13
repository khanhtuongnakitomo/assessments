// =====================================================================
// LESSON 2: Methods (a named action you can call again and again)
// In your code: Candidate.weighted, Candidate.format, Candidate.fullName,
//               and the "4 digits" check in AddCandidateController
// =====================================================================
// RUN:  .\run 2        (or:  javac Lesson2.java   then   java Lesson2)
// =====================================================================

import java.util.Locale;
import java.util.Objects;

public class Lesson2 {

    // ---------- READ 1: the parts of a method ----------
    //
    //   public static double weighted(double s1, double s2, double s3) {
    //     |      |      |      |        |
    //     |      |      |      |        +-- PARAMETERS: the inputs, each with its type
    //     |      |      |      +----------- NAME
    //     |      |      +------------------ RETURN TYPE: what comes back (void = nothing)
    //     |      +------------------------- static: belongs to the class, no object needed
    //     +-------------------------------- public: anyone may call it
    //
    //   return = hand the answer back AND stop the method right there.
    //   { } = the body: the code that runs when you call the method.

    static int twice(int x) {              // takes an int, gives an int back
        return x * 2;
    }

    static void sayHello(String name) {    // void: does something, gives nothing back
        System.out.println("Hello " + name);
    }

    // ===== YOUR TASKS: replace the line under each TASK so the method works =====

    // TASK 1: the weighted average. Subject 1 counts twice. Divide by 4.0.
    static double weighted(double s1, double s2, double s3) {
        double average = (s1*2+s2+s3)/4;
        return average;
    }

    // TASK 2: two decimals with a dot, so 8.125 gives "8.13". (Lesson 1, READ 3)
    static String format(double value) {
        String out = String.format(Locale.US, "%.2f", value);
        return out;
    }

    // TASK 3: join family + " " + middle + " " + given.
    //   BUT when middle is empty, skip it, so there is no double space.
    //   Hint: middle.isEmpty() is true when middle is "".
    //   Hint: you can have two return lines: one inside an if, one after it.
    static String fullName(String family, String middle, String given) {
        if(middle.isEmpty()){
            middle=" ";
            return family+middle+given;
        }
        return family+ " " + middle + " " + given;
    }

    // TASK 4: true when id is exactly four digits, like "4402".
    //   Hint: id.matches("[0-9]{4}")   [0-9] = one digit, {4} = exactly four of them.
    static boolean isFourDigits(String id) {
        boolean out = id.matches("[0-9]{4}");
        return out;
    }

    public static void main(String[] args) {
        // ---------- READ 2: calling a method = its name + (the inputs) ----------
        System.out.println("twice(21) = " + twice(21));
        sayHello("An");

        System.out.println();
        System.out.println("===== YOUR TASKS =====");
        check("Task 1: weighted(8, 7.5, 9)", weighted(8, 7.5, 9), 8.125);
        check("Task 1: weighted(5, 5, 5)", weighted(5, 5, 5), 5.0);
        check("Task 2: format(8.125)", format(8.125), "8.13");
        check("Task 2: format(8.625)", format(8.625), "8.63");
        check("Task 2: format(7)", format(7), "7.00");
        check("Task 3: fullName(\"Nguyen\", \"Van\", \"An\")", fullName("Nguyen", "Van", "An"), "Nguyen Van An");
        check("Task 3: fullName(\"Do\", \"\", \"Lan\")", fullName("Do", "", "Lan"), "Do Lan");
        check("Task 4: isFourDigits(\"4402\")", isFourDigits("4402"), true);
        check("Task 4: isFourDigits(\"44\")", isFourDigits("44"), false);
        check("Task 4: isFourDigits(\"12a4\")", isFourDigits("12a4"), false);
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
