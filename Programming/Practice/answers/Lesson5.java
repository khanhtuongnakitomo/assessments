// =====================================================================
// LESSON 5: Lists and enums (a class that HAS a list of other objects)
// In your code: QuestionBank and Course (Part A), Status.java, CandidateList.add/find
// =====================================================================
// RUN:  .\run 5        (or:  javac Lesson5.java   then   java Lesson5)
// =====================================================================

import java.util.ArrayList;
import java.util.Collections;
import java.util.ConcurrentModificationException;
import java.util.List;
import java.util.Objects;

// ---------- READ 1: an ENUM = a fixed set of named values ----------
// Yours is called Status. A typo like Result.OKK won't even compile, which is safer than text.
enum Result { OK, DUPLICATE, NOT_FOUND, INVALID }

class Clo {
    private final String code;
    private final String text;

    Clo(String code, String text) {
        this.code = code;
        this.text = text;
    }

    String getCode() {
        return code;
    }

    boolean hasCode(String candidate) {
        return code.equals(candidate);
    }
}

// Like your Course: it HAS a list of CLOs. This is called COMPOSITION ("has-a").
class Catalogue {
    // READ 2: List<Clo> = a list that can only hold Clo objects. The <...> says what's inside.
    //         new ArrayList<>() makes an empty list.
    private final List<Clo> clos = new ArrayList<>();

    int size() {
        return clos.size();
    }

    // TASK 1: loop through clos. Return the Clo whose hasCode(code) is true, or null.
    Clo lookup(String code) {
        for (Clo clo : clos) {
            if (clo.hasCode(code)) {
                return clo;
            }
        }
        return null;
    }

    // TASK 2: if lookup(clo.getCode()) already finds one, return Result.DUPLICATE.
    //         Otherwise clos.add(clo) and return Result.OK.
    Result add(Clo clo) {
        if (lookup(clo.getCode()) != null) {
            return Result.DUPLICATE;
        }
        clos.add(clo);
        return Result.OK;
    }

    // TASK 3: find it FIRST with lookup. Not found: Result.NOT_FOUND.
    //         Found: clos.remove(thatClo) and return Result.OK.
    //         (Never remove inside a for-each loop: see READ 4.)
    Result remove(String code) {
        Clo clo = lookup(code);
        if (clo == null) {
            return Result.NOT_FOUND;
        }
        clos.remove(clo);
        return Result.OK;
    }

    // TASK 4: return a READ-ONLY view so nobody outside can add to the list:
    //         Collections.unmodifiableList(clos)
    List<Clo> getClos() {
        return Collections.unmodifiableList(clos);
    }
}

public class Lesson5 {

    public static void main(String[] args) {
        // ---------- READ 3: list basics ----------
        List<String> names = new ArrayList<>();
        names.add("A");
        names.add("B");
        names.add("C");
        names.add("D");
        System.out.println("names = " + names + ", size = " + names.size()
                + ", first = " + names.get(0) + ", has B? " + names.contains("B"));

        // ---------- READ 4: never remove inside a for-each loop ----------
        try {
            for (String n : names) {
                if (n.equals("A")) {
                    names.remove(n);   // changing the list while the loop walks it...
                }
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("...crashes with ConcurrentModificationException."
                    + " So: find first, remove after the loop.");
        }

        System.out.println();
        System.out.println("===== YOUR TASKS =====");
        Catalogue c = new Catalogue();
        check("Task 2: first add", c.add(new Clo("L.O.1", "Design classes")), Result.OK);
        check("Task 2: same code again", c.add(new Clo("L.O.1", "Something else")), Result.DUPLICATE);
        check("Task 2: list size", c.size(), 1);
        check("Task 1: lookup(\"L.O.1\") found", c.lookup("L.O.1") != null, true);
        check("Task 1: lookup(\"zzz\") not found", c.lookup("zzz") == null, true);
        check("Task 3: remove(\"zzz\")", c.remove("zzz"), Result.NOT_FOUND);
        check("Task 3: remove(\"L.O.1\")", c.remove("L.O.1"), Result.OK);
        check("Task 3: list size after remove", c.size(), 0);
        boolean blocked;
        try {
            c.getClos().add(new Clo("hack", "added from outside"));
            blocked = false;
        } catch (UnsupportedOperationException e) {
            blocked = true;
        }
        check("Task 4: outside code can't add", blocked, true);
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
