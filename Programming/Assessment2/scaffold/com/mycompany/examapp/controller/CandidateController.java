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

		idLbl.setText(model.getId());

		familyTf.textProperty().bindBidirectional(model.familyNameProperty());
		middleTf.textProperty().bindBidirectional(model.middleNameProperty());
		givenTf.textProperty().bindBidirectional(model.givenNameProperty());

		score1Tf.setText(Candidate.format(model.getScore1()));
		score2Tf.setText(Candidate.format(model.getScore2()));
		score3Tf.setText(Candidate.format(model.getScore3()));
		
		score1Tf.textProperty().addListener((obs, oldText, newText) -> {
		    try {
		        model.setScore1(Double.parseDouble(newText.trim()));
		    } catch (NumberFormatException e) {
		        
		    }
		});
		score2Tf.textProperty().addListener((obs, oldText, newText) -> {
		    try {
		        model.setScore2(Double.parseDouble(newText.trim()));
		    } catch (NumberFormatException e) {
		    }
		});
		score3Tf.textProperty().addListener((obs, oldText, newText) -> {
		    try {
		        model.setScore3(Double.parseDouble(newText.trim()));
		    } catch (NumberFormatException e) {
		    }
		});
		

		averageTf.setEditable(false);
		averageTf.textProperty().bind(Bindings.createStringBinding(
		        () -> Candidate.format(model.average()),
		        model.score1Property(), model.score2Property(), model.score3Property()));
	}
}
