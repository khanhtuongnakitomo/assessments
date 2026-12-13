package au.edu.uts.ap.javafx;

import java.io.*;
import javafx.fxml.*;
import javafx.scene.*;
import javafx.stage.*;

// Load one FXML file, inject its model and stage, then show the stage.

public class ViewLoader {
	public static <T> void showStage(T model, String fxml, String title, Stage stage)
			throws IOException {
		FXMLLoader loader = new FXMLLoader(Controller.class.getResource(fxml), null, null,
				type -> {
					try {
						@SuppressWarnings("unchecked")
						Controller<T> controller = (Controller<T>) type.getDeclaredConstructor().newInstance();
						controller.model = model;
						controller.stage = stage;
						return controller;
					} catch (Exception ex) {
						throw new RuntimeException(ex);
					}
				});
		Parent root = loader.load();
		stage.setTitle(title);
		stage.setScene(new Scene(root));
		stage.sizeToScene();
		stage.show();
	}
}
