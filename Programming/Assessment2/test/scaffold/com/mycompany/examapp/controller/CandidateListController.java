package com.mycompany.examapp.controller;

import au.edu.uts.ap.javafx.*;
import com.mycompany.examapp.model.*;
import javafx.beans.binding.*;
import javafx.event.*;
import javafx.fxml.*;
import javafx.scene.control.*;
import javafx.stage.*;

// Main window. The blue label follows the selected candidate's scores.

public class CandidateListController extends Controller<CandidateList> {
	@FXML
	private ListView<Candidate> candidatesLv;
	@FXML
	private Label formulaLbl;
	@FXML
	private Button viewBtn;

	public CandidateList getCandidateList() {
		return model;
	}

	private Candidate getSelected() {
		return candidatesLv.getSelectionModel().getSelectedItem();
	}

	@FXML
	private void initialize() {
		// Fill: when the selected row changes, call show with that candidate.
		// Call show once so the window starts with no selection.
	}

	private void show(Candidate candidate) {
		// Fill: View/Update is disabled when candidate is null.
		// The blue label then says "Select a candidate to see the score".
		// When a candidate is selected, the label shows candidate.formula().
		// The label must change when that candidate's scores change,
		// without closing the view window.
	}

	@FXML
	private void handleView(ActionEvent event) throws Exception {
		// Fill: do nothing when no row is selected.
		// Otherwise open /view/candidate.fxml on a new stage.
		// The model is the selected candidate. The title is View/Update.
	}

	@FXML
	private void handleAdd(ActionEvent event) throws Exception {
		// Fill: open /view/add_candidate.fxml on a new stage.
		// The model is this same candidate list. The title is Add Candidate.
	}
}
