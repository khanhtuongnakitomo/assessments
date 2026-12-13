package questionbank;

/**
 * Plain main class that starts the JavaFX application. Starting through a class that does
 * not extend Application avoids the "JavaFX runtime components are missing" error when
 * the program is run from the class path (for example from an IDE).
 */
public class Launcher {
    public static void main(String[] args) {
        QuestionBankApp.main(args);
    }
}
