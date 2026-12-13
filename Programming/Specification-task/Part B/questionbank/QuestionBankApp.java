package questionbank;

import javafx.application.Application;
import javafx.stage.Stage;
import questionbank.controller.MainController;
import questionbank.controller.ViewLoader;
import questionbank.model.QuestionBank;

/** The application class. It makes one empty bank and opens the main window on it. */
public class QuestionBankApp extends Application {

    @Override
    public void start(Stage stage) throws Exception {
        QuestionBank bank = new QuestionBank();
        MainController controller = ViewLoader.open(stage, "main.fxml", "QuestionBank");
        controller.setBank(bank);
        stage.show();
    }

    public static void main(String[] args) {
        launch(args);
    }
}
