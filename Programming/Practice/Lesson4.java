// =====================================================================
// LESSON 4: Classes and objects (blueprint and the things built from it)
// In your code: Topic.java, Clo.java, McqQuestion.java (Part A), Candidate.java
// =====================================================================
// RUN:  .\run 4        (or:  javac Lesson4.java   then   java Lesson4)
// =====================================================================

import java.util.Locale;
import java.util.Objects;

// ---------- READ 1: a CLASS is a blueprint. This one describes "a topic". ----------
class Topic {
    private final String code;   // FIELD = data every topic holds.
    private final String text;   //   private = only Topic itself may touch it (encapsulation)
                                 //   final   = set once in the constructor, never changed

    // CONSTRUCTOR: same name as the class, no return type. Runs when you write  new Topic(...)
    Topic(String code, String text) {
        this.code = code;        // this.code = MY field.   code = the value passed in.
        this.text = text;
    }

    // GETTER: others may READ the field, but can't change it.
    String getCode() {
        return code;
    }

    // "Tell, don't ask": the object answers a question about itself.
    boolean hasCode(String candidate) {
        return code.equals(candidate);
    }

    String toLine() {
        return code + " " + text;
    }
}

// ---------- YOUR CLASS: finish it with the tasks below ----------
class Student {
    private final String id;
    private final String name;
    private double score;        // NOT final: a score can change (like in the View/Update window)

    // TASK 1: finish the constructor: store id, name and score in the fields (use this.).
    Student(String id, String name, double score) {
        this.id = id; this.name = name; this.score = score;
    }

    String getId() {
        return id;
    }

    String getName() {
        return name;
    }

    double getScore() {
        return score;
    }

    // TASK 2: true when this student's id equals candidate. (Strings: use .equals)
    boolean hasId(String candidate) {
        if(candidate.equals(id)){
            return true;
        }
        return false;
    }

    // TASK 3: a SETTER: change the score to newScore.
    void setScore(double newScore) {
        score=newScore;
    }

    // TASK 4: the line "1234 - An : 8.13"   (score with 2 decimals, Lesson 1 READ 3)
    String toLine() {

        return id+ " - " + name + " : " + String.format(Locale.US,"%.2f",score);
    }
}

public class Lesson4 {

    public static void main(String[] args) {
        // ---------- READ 2: new = build one object from the blueprint ----------
        Topic lists = new Topic("lists", "Lists and arrays");
        Topic design = new Topic("design", "System design");   // a second, separate object
        System.out.println(lists.toLine());
        System.out.println(design.toLine());
        System.out.println("lists.hasCode(\"lists\")  = " + lists.hasCode("lists"));
        System.out.println("lists.hasCode(\"design\") = " + lists.hasCode("design"));
        // lists.code = "x";   <- would NOT compile: code is private. That is encapsulation.

        System.out.println();
        System.out.println("===== YOUR TASKS =====");
        Student an = new Student("1234", "An", 8.125);
        check("Task 1: id stored", an.getId(), "1234");
        check("Task 1: name stored", an.getName(), "An");
        check("Task 1: score stored", an.getScore(), 8.125);
        check("Task 2: hasId(\"1234\")", an.hasId("1234"), true);
        check("Task 2: hasId(\"2201\")", an.hasId("2201"), false);
        an.setScore(9.5);
        check("Task 3: setScore(9.5)", an.getScore(), 9.5);
        check("Task 4: toLine()", new Student("2201", "Bich", 7).toLine(), "2201 - Bich : 7.00");

        // TASK 5: build a Topic object with code "oop" and text "Objects".
        Topic mine = new Topic("oop","Objects");
        check("Task 5: your Topic", mine == null ? null : mine.toLine(), "oop Objects");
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
