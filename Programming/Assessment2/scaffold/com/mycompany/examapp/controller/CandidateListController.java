package com.mycompany.examapp.controller;

import au.edu.uts.ap.javafx.*;
import com.mycompany.examapp.model.*;
import javafx.beans.binding.*;
import javafx.event.*;
import javafx.fxml.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.input.*;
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
		candidatesLv.getSelectionModel().selectedItemProperty()
		        .addListener((obs, oldC, newC) -> show(newC));
		show(null);

		candidatesLv.addEventFilter(MouseEvent.MOUSE_PRESSED, e -> {
		    Node node = e.getPickResult().getIntersectedNode();
		    while (node != null && !(node instanceof ListCell)) {
		        node = node.getParent();
		    }
		    if (node == null || ((ListCell<?>) node).isEmpty()) {
		        candidatesLv.getSelectionModel().clearSelection();
		    }
		});
	}

	private void show(Candidate candidate) {
		// Fill: View/Update is disabled when candidate is null.
		// The blue label then says "Select a candidate to see the score".
		// When a candidate is selected, the label shows candidate.formula().
		// The label must change when that candidate's scores change,
		// without closing the view window.
		
		viewBtn.setDisable(candidate == null);
		formulaLbl.textProperty().unbind();
		if (candidate == null) {
		    formulaLbl.setText("Select a candidate to see the score");
		} else {
		    formulaLbl.textProperty().bind(Bindings.createStringBinding(
		            candidate::formula,
		            candidate.score1Property(), candidate.score2Property(), candidate.score3Property()));
		}
	}

	@FXML
	private void handleView(ActionEvent event) throws Exception {
		// Fill: do nothing when no row is selected.
		// Otherwise open /view/candidate.fxml on a new stage.
		// The model is the selected candidate. The title is View/Update.


		Candidate selected = getSelected();
		if (selected == null) {
		    return;
		}
		ViewLoader.showStage(selected, "/view/candidate.fxml", "View/Update", new Stage());
	}
	

	@FXML
	private void handleAdd(ActionEvent event) throws Exception {
		// Fill: open /view/add_candidate.fxml on a new stage.
		// The model is this same candidate list. The title is Add Candidate.

		ViewLoader.showStage(model, "/view/add_candidate.fxml", "Add Candidate", new Stage());
	}
}
