package com.mycompany.examapp.controller;

import au.edu.uts.ap.javafx.*;
import com.mycompany.examapp.model.*;
import javafx.beans.binding.*;
import javafx.fxml.*;
import javafx.scene.control.*;

// View/Update. Name fields and score fields write straight into the selected candidate.

public class CandidateController extends Controller<Candidate> {
	@FXML
	private Label idLbl;
	@FXML
	private TextField familyTf;
	@FXML
	private TextField middleTf;
	@FXML
	private TextField givenTf;
	@FXML
	private TextField score1Tf;
	@FXML
	private TextField score2Tf;
	@FXML
	private TextField score3Tf;
	@FXML
	private TextField averageTf;

	public Candidate getCandidate() {
		return model;
	}

	@FXML
	private void initialize() {
		// Fill: show the id.
		// The three name fields read and write the candidate's name properties.
		// When a score field contains a number, store that number on the candidate.
		// Ignore text that is not a number, and keep the previous score.
		// The average field is not editable. It shows format(average())
		// and changes when any score changes.
	}
}
