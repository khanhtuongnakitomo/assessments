package com.mycompany.examapp;

import au.edu.uts.ap.javafx.*;
import com.mycompany.examapp.model.*;
import javafx.application.*;
import javafx.stage.*;

// Show the candidate list. The view is view/candidates.fxml.

public class CandidateApplication extends Application {
	public static void main(String[] args) {
		launch(args);
	}

	@Override
	public void start(Stage stage) throws Exception {
		// Fill: open /view/candidates.fxml on this stage.
		// The model is CandidateList.sample(). The title is Candidates.
		ViewLoader.showStage(CandidateList.sample(), "/view/candidates.fxml", "Candidates", stage);
	}
}
