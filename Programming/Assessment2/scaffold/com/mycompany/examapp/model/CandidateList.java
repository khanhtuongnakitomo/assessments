package com.mycompany.examapp.model;

import javafx.beans.*;
import javafx.collections.*;

// The list the main window shows. A row redraws when a name or a score changes.

public class CandidateList {
	private final ObservableList<Candidate> candidates = createCandidates();

	private ObservableList<Candidate> createCandidates() {
		// Fill: an ObservableList that redraws a row when the family name,
		// the middle name, the given name, or any of the three scores changes.

		return FXCollections.observableArrayList(c -> new Observable[] {
		        c.familyNameProperty(), c.middleNameProperty(), c.givenNameProperty(),
		        c.score1Property(), c.score2Property(), c.score3Property()
		});
	}

	public static CandidateList sample() {


		CandidateList list = new CandidateList();
		list.add(new Candidate("1234", "Nguyen", "Van", "An", 8, 7.5, 9));
		list.add(new Candidate("2201", "Tran", "Thi", "Bich", 6.5, 8, 7));
		list.add(new Candidate("3310", "Le", "Hoang", "Nam", 9, 9, 8.5));
		return list;
	}

	public ObservableList<Candidate> getCandidates() {
		return candidates;
	}

	public boolean add(Candidate candidate) {
		// Fill: reject a null candidate.
		// Reject an id that find already returns.
		// Otherwise store the candidate and return true.

		if (candidate == null) {
		    return false;
		}
		if (find(candidate.getId()) != null) {
		    return false;
		}
		candidates.add(candidate);
		return true;
	}

	private Candidate find(String id) {
		// Fill: the candidate with this id, or null when the id is new.
		
		for (Candidate c : candidates) {
		    if (c.getId().equals(id)) {
		        return c;
		    }
		}
		return null;
	}
}
