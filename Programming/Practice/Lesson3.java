// =====================================================================
// LESSON 3: if / else, loops, == versus equals, null
// In your code: CandidateList.find, QuestionBank.lookup (Part A),
//               the easy/medium/hard check in App.executeAddMcq
// =====================================================================
// RUN:  .\run 3        (or:  javac Lesson3.java   then   java Lesson3)
// =====================================================================

import java.util.Objects;

public class Lesson3 {

    // READ: an ARRAY is a fixed row of boxes.
    //   ids[0] is the first box, ids[1] the second.  ids.length = how many boxes.
    static String[] ids = {"1234", "2201", "3310"};
    static double[] scores = {8.0, 7.5, 9.0};

    // TASK 1: true only for "easy", "medium" or "hard".
    //   Use .equals("...") and || which means OR.
    static boolean isDifficulty(String text) {
        boolean out = false;
        if(text.equals("easy") || text.equals("hard") || text.equals("medium") ){
            return true;
        }
        return false;
    }

    // TASK 2: give back the position of id inside ids, or -1 when it isn't there.
    //   Use a counting loop:   for (int i = 0; i < ids.length; i++) { ... ids[i] ... }
    static int indexOf(String id) {
        for(int i = 0; i <ids.length; i++){
            if(id.equals(ids[i])){
                return i;
            }
        }
        return -1;
    }

    // TASK 3: count how many scores are >= limit.
    //   Use a for-each loop:   for (double s : scores) { ... }
    //   count++ adds 1 to count.
    static int countAtLeast(double limit) {
        int count=0;
        for(int i = 0; i < scores.length; i++){
            if(scores[i] >= limit){
                count++;
            }
        }
        return count;
    }

    // TASK 4: give back "none" when name is null, otherwise the name itself.
    //   null = "no object at all". Test it with  name == null
    //   (checking null is the ONE place where == is right for objects).
    static String safe(String name) {
        if(name == null){
            return ;
        }
        return name;
    }

    public static void main(String[] args) {
        // ---------- READ 1: == versus equals ----------
        String a = "1234";
        String b = new String("1234");          // same text, but a DIFFERENT object
        System.out.println("a == b      -> " + (a == b));      // false: "are they the SAME object?"
        System.out.println("a.equals(b) -> " + a.equals(b));   // true : "is the TEXT the same?"
        // Rule: for Strings ALWAYS use .equals

        // ---------- READ 2: if / else if / else ----------
        double s = 8.13;
        if (s >= 8.5) {
            System.out.println("high");
        } else if (s >= 7) {
            System.out.println("good");      // this one runs
        } else {
            System.out.println("low");
        }
        //  ==  equal    !=  not equal    >=  at least    &&  AND    ||  OR    !  NOT

        // ---------- READ 3: the two loops ----------
        for (int i = 0; i < 3; i++) {        // start at 0; keep going while i < 3; add 1 each time
            System.out.println("counting loop: i = " + i);
        }
        for (String id : ids) {              // "for every id in ids"
            System.out.println("for-each loop: id = " + id);
        }

        // ---------- READ 4: short if (the ternary  ? : ) ----------
        String result = s >= 5 ? "pass" : "fail";   // if s >= 5 then "pass" else "fail"
        System.out.println(result);

        System.out.println();
        System.out.println("===== YOUR TASKS =====");
        check("Task 1: isDifficulty(\"easy\")", isDifficulty("easy"), true);
        check("Task 1: isDifficulty(\"hard\")", isDifficulty("hard"), true);
        check("Task 1: isDifficulty(\"Easy\")", isDifficulty("Easy"), false);
        check("Task 2: indexOf(\"2201\")", indexOf("2201"), 1);
        check("Task 2: indexOf(\"9999\")", indexOf("9999"), -1);
        check("Task 3: countAtLeast(8)", countAtLeast(8), 2);
        check("Task 3: countAtLeast(10)", countAtLeast(10), 0);
        check("Task 4: safe(null)", safe(null), "none");
        check("Task 4: safe(\"An\")", safe("An"), "An");

        // TASK 5: PREDICT, then write true or false: does  "abc" == new String("abc")  give true?
        boolean prediction = true;
        check("Task 5: prediction", prediction, "abc" == new String("abc"));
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
