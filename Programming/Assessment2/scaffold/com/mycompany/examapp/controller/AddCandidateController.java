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

		averageTf.setEditable(false);
		score1Tf.textProperty().addListener((obs, oldText, newText) -> updateAverage());
		score2Tf.textProperty().addListener((obs, oldText, newText) -> updateAverage());
		score3Tf.textProperty().addListener((obs, oldText, newText) -> updateAverage());
	}


	private void updateAverage() {
	    try {
	        double s1 = Double.parseDouble(score1Tf.getText().trim());
	        double s2 = Double.parseDouble(score2Tf.getText().trim());
	        double s3 = Double.parseDouble(score3Tf.getText().trim());
	        averageTf.setText(Candidate.format(Candidate.weighted(s1, s2, s3)));
	    } catch (NumberFormatException e) {
	        averageTf.setText("");
	    }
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
		
		
		String id = idTf.getText().trim();
		String family = familyTf.getText().trim();
		String middle = middleTf.getText().trim();
		String given = givenTf.getText().trim();
		
		if (!id.matches("[0-9]{4}")) {
		    messageLbl.setText("The id must be four digits.");
		    return;
		}
		if (family.isEmpty() || given.isEmpty()) {
		    messageLbl.setText("Enter a family name and a given name.");
		    return;
		}
		
		double s1, s2, s3;
		try {
		    s1 = Double.parseDouble(score1Tf.getText().trim());
		    s2 = Double.parseDouble(score2Tf.getText().trim());
		    s3 = Double.parseDouble(score3Tf.getText().trim());
		} catch (NumberFormatException e) {
		    messageLbl.setText("Each score must be a number.");
		    return;
		}
		
		if (!model.add(new Candidate(id, family, middle, given, s1, s2, s3))) {
		    messageLbl.setText("That id is already used.");
		    return;
		}
		stage.close();
	}
}
