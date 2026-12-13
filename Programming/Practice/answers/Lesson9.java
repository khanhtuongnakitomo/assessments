// =====================================================================
// LESSON 9: JavaFX properties, listeners, bindings, observable lists
//           (no window needed: this runs in the terminal)
// In your code: Candidate's StringProperty/DoubleProperty, CandidateListController.show,
//   the extractor in CandidateList, bindBidirectional in CandidateController,
//   and the listeners/bindings in Part B MainController
// =====================================================================
// RUN:  .\run 9        (or:  javac Lesson9.java   then   java Lesson9)
// =====================================================================

import java.util.Locale;
import java.util.Objects;
import javafx.beans.Observable;
import javafx.beans.binding.Bindings;
import javafx.beans.property.DoubleProperty;
import javafx.beans.property.SimpleDoubleProperty;
import javafx.beans.property.SimpleStringProperty;
import javafx.beans.property.StringProperty;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;

public class Lesson9 {

    static int changes = 0;   // used in Task 2

    public static void main(String[] args) {
        // ---------- READ 1: a PROPERTY = a value that tells others when it changes ----------
        DoubleProperty score = new SimpleDoubleProperty(7.5);
        System.out.println("score.get() = " + score.get());

        // ---------- READ 2: LISTENER = "WHEN it changes, RUN this code" ----------
        score.addListener((obs, oldValue, newValue) ->
                System.out.println("  listener: score changed " + oldValue + " -> " + newValue));
        score.set(9.5);        // the listener prints

        // ---------- READ 3: BINDING = "this value is ALWAYS equal to that expression" ----------
        StringProperty label = new SimpleStringProperty();
        label.bind(Bindings.createStringBinding(
                () -> "score is " + score.get(),   // how to compute the value
                score));                           // what to WATCH: recompute when score changes
        System.out.println("label = " + label.get());
        score.set(6);
        System.out.println("label = " + label.get() + "   (nobody called setText, it updated itself)");
        // label.set("x") would CRASH now: a bound value can't be set. Call label.unbind() first.

        // ---------- READ 4: ObservableList, with and without an EXTRACTOR ----------
        ObservableList<DoubleProperty> plain = FXCollections.observableArrayList();
        ObservableList<DoubleProperty> watched =
                FXCollections.observableArrayList(p -> new Observable[] { p });  // the extractor
        DoubleProperty item = new SimpleDoubleProperty(1);
        plain.add(item);
        watched.add(item);
        plain.addListener((javafx.collections.ListChangeListener<DoubleProperty>) c ->
                System.out.println("  plain list noticed a change"));
        watched.addListener((javafx.collections.ListChangeListener<DoubleProperty>) c ->
                System.out.println("  watched list noticed a change INSIDE an item"));
        System.out.println("Changing the value inside the item:");
        item.set(2);   // only the watched list prints. That's why your list rows redraw.

        System.out.println();
        System.out.println("===== YOUR TASKS =====");
        DoubleProperty s1 = new SimpleDoubleProperty(8);
        DoubleProperty s2 = new SimpleDoubleProperty(7.5);
        DoubleProperty s3 = new SimpleDoubleProperty(9);
        StringProperty avgText = new SimpleStringProperty();

        // TASK 1: bind avgText so it ALWAYS shows (s1 x 2 + s2 + s3) / 4 with 2 decimals.
        //   Copy READ 3. Compute: String.format(Locale.US, "%.2f", (s1.get() * 2 + s2.get() + s3.get()) / 4.0)
        //   Watch: s1, s2, s3
        avgText.bind(Bindings.createStringBinding(
                () -> String.format(Locale.US, "%.2f", (s1.get() * 2 + s2.get() + s3.get()) / 4.0),
                s1, s2, s3));
        check("Task 1: average at the start", avgText.get(), "8.13");
        s2.set(9.5);
        check("Task 1: after subject 2 becomes 9.5", avgText.get(), "8.63");

        // TASK 2: add a listener to s1 that does  changes++  every time s1 changes.
        //   Copy READ 2, but the body is just:  changes++
        s1.addListener((obs, oldValue, newValue) -> changes++);
        s1.set(5);
        s1.set(6);
        check("Task 2: listener ran twice", changes, 2);

        // TASK 3: avgText is bound, so set() crashes. Unbind it FIRST, then set the text.
        //   This is what your show(null) does with the blue label.
        try {
            avgText.unbind();
            avgText.set("Select a candidate to see the score");
        } catch (RuntimeException e) {
            System.out.println("  CRASH: " + e.getMessage());
        }
        check("Task 3: label text after unbind", avgText.get(), "Select a candidate to see the score");

        // TASK 4: TWO-WAY binding, like your name fields in View/Update:
        //   fieldText.bindBidirectional(familyName);
        StringProperty fieldText = new SimpleStringProperty("Nguyen");
        StringProperty familyName = new SimpleStringProperty("Nguyen");
        fieldText.bindBidirectional(familyName);
        fieldText.set("Tran");                       // the user types in the field...
        check("Task 4: typing changes the model", familyName.get(), "Tran");
        familyName.set("Le");                        // the model changes...
        check("Task 4: model change shows in the field", fieldText.get(), "Le");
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
