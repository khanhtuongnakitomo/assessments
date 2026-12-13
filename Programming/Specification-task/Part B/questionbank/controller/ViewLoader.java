package questionbank.controller;

import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.stage.Stage;

import java.io.IOException;
import java.net.URL;

/** Loads an FXML view from /questionbank/view/, puts it on a stage and returns its controller. */
public class ViewLoader {
    private static final String VIEW_FOLDER = "/questionbank/view/";

    public static <T> T open(Stage stage, String fxmlName, String title) throws IOException {
        URL location = ViewLoader.class.getResource(VIEW_FOLDER + fxmlName);
        if (location == null) {
            throw new IOException("View not found: " + VIEW_FOLDER + fxmlName);
        }
        FXMLLoader loader = new FXMLLoader(location);
        Parent root = loader.load();
        stage.setTitle(title);
        stage.setScene(new Scene(root));
        T controller = loader.getController();
        return controller;
    }
}
