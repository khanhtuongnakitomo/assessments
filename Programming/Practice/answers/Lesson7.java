// =====================================================================
// LESSON 7: Inheritance: abstract, extends, super, @Override, polymorphism
// In your code: Part B Question.java, McqQuestion.java, TrueFalseQuestion.java,
//               and Controller<X> in the in-class test
// =====================================================================
// RUN:  .\run 7        (or:  javac Lesson7.java   then   java Lesson7)
// =====================================================================

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

// ---------- READ 1: an ABSTRACT class: shared parts, but you can't build one directly ----------
abstract class Question {
    private final String id;      // fields EVERY question has live here, written once
    private final int marks;

    // protected = only child classes may call this constructor
    protected Question(String id, int marks) {
        this.id = id;
        this.marks = marks;
    }

    // abstract method: NO body. Every child class MUST write its own version.
    public abstract String typeName();

    public String getId() {
        return id;
    }

    // A normal method that USES the abstract one. It works for every kind of question.
    public String summary() {
        return id + " " + typeName() + " " + marks;
    }
}

// ---------- READ 2: extends = "is a kind of" ----------
class Mcq extends Question {           // an Mcq IS A Question
    private final String key;

    Mcq(String id, int marks, String key) {
        super(id, marks);              // super(...) = run the PARENT's constructor. Must be first.
        this.key = key;                // then store this class's own field
    }

    @Override                          // "I am writing my own version of a parent's method"
    public String typeName() {
        return "MCQ";
    }
}

// ---------- YOUR CHILD CLASS ----------
class TrueFalse extends Question {     // a TrueFalse IS A Question too
    private final boolean answer;

    // TASK 1: call super(id, marks) FIRST, then store answer in this.answer
    TrueFalse(String id, int marks, boolean answer) {
        super(id, marks);
        this.answer = answer;
    }

    // TASK 2: return "TF"
    @Override
    public String typeName() {
        return "TF";
    }

    // TASK 3: return the answer as text: "true" or "false".
    //   Hint: String.valueOf(answer)
    public String answerText() {
        return String.valueOf(answer);
    }
}

public class Lesson7 {

    // TASK 4: count how many questions in the list have typeName() equal to type.
    static int countType(List<Question> questions, String type) {
        int count = 0;
        for (Question q : questions) {
            if (q.typeName().equals(type)) {
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        // ---------- READ 3: POLYMORPHISM ----------
        // One list of type Question can hold BOTH kinds.
        List<Question> all = new ArrayList<>();
        all.add(new Mcq("lists.general.1", 2, "A"));
        all.add(new TrueFalse("design.isa.1", 1, true));
        all.add(new Mcq("lists.general.2", 3, "B"));
        for (Question q : all) {
            // The loop doesn't know which kind q is. Java picks the right typeName() at run time.
            System.out.println(q.summary());
        }
        // new Question("x", 1);   <- would NOT compile: Question is abstract.

        System.out.println();
        System.out.println("===== YOUR TASKS =====");
        TrueFalse tf = new TrueFalse("design.isa.1", 1, true);
        check("Task 1: id passed up to the parent", tf.getId(), "design.isa.1");
        check("Task 2: typeName()", tf.typeName(), "TF");
        check("Task 2: summary() uses your typeName", tf.summary(), "design.isa.1 TF 1");
        check("Task 3: answerText()", tf.answerText(), "true");
        check("Task 4: count MCQ", countType(all, "MCQ"), 2);
        check("Task 4: count TF", countType(all, "TF"), 1);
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
