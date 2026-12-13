package au.edu.uts.ap.javafx;

import javafx.stage.*;

// ViewLoader injects the model and the stage into these fields before the window opens.

public abstract class Controller<X> {
	protected X model;
	protected Stage stage;
}
