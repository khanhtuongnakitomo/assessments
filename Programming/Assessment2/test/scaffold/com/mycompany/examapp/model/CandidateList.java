package com.mycompany.examapp.model;

import javafx.beans.*;
import javafx.collections.*;

// The list the main window shows. A row redraws when a name or a score changes.

public class CandidateList {
	private final ObservableList<Candidate> candidates = createCandidates();

	private ObservableList<Candidate> createCandidates() {
		// Fill: an ObservableList that redraws a row when the family name,
		// the middle name, the given name, or any of the three scores changes.
		return FXCollections.observableArrayList();
	}

	public static CandidateList sample() {
		// Fill: the three candidates the program opens with.
		// 1234 Nguyen Van An, scores 8, 7.5, 9.
		// 2201 Tran Thi Bich, scores 6.5, 8, 7.
		// 3310 Le Hoang Nam, scores 9, 9, 8.5.
		return new CandidateList();
	}

	public ObservableList<Candidate> getCandidates() {
		return candidates;
	}

	public boolean add(Candidate candidate) {
		// Fill: reject a null candidate.
		// Reject an id that find already returns.
		// Otherwise store the candidate and return true.
		return false;
	}

	private Candidate find(String id) {
		// Fill: the candidate with this id, or null when the id is new.
		return null;
	}
}
