package com.mycompany.examapp.controller;

import au.edu.uts.ap.javafx.*;
import com.mycompany.examapp.model.*;
import javafx.event.*;
import javafx.fxml.*;
import javafx.scene.control.*;

// Add one candidate, then close. Cancel closes without adding.

public class AddCandidateController extends Controller<CandidateList> {
	@FXML
	private TextField idTf;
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
	@FXML
	private Label messageLbl;

	public CandidateList getCandidateList() {
		return model;
	}

	@FXML
	private void initialize() {
		// Fill: the average field is not editable.
		// When all three score fields contain numbers, show format(weighted(...)).
		// Otherwise leave the average field empty.
	}

	@FXML
	private void handleCancel(ActionEvent event) {
		stage.close();
	}

	@FXML
	private void handleAdd(ActionEvent event) {
		// Fill: trim every field. The middle name may be empty.
		// If the id is not four digits, set the message to "The id must be four digits."
		// If the family name or the given name is empty, set the message to
		// "Enter a family name and a given name."
		// If a score is not a number, set the message to "Each score must be a number."
		// If add returns false, set the message to "That id is already used."
		// On success, close this window. The new row appears in the list.
	}
}
