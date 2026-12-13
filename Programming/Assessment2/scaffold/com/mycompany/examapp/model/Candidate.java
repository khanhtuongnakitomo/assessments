package com.mycompany.examapp.model;

import java.util.*;
import javafx.beans.property.*;

// One candidate. The list row is toString.
// Subject 1 has weight 2. Subject 2 and subject 3 have weight 1. 

public class Candidate {
	private final String id;
	private final StringProperty familyName = new SimpleStringProperty();
	private final StringProperty middleName = new SimpleStringProperty();
	private final StringProperty givenName = new SimpleStringProperty();
	private final DoubleProperty score1 = new SimpleDoubleProperty();
	private final DoubleProperty score2 = new SimpleDoubleProperty();
	private final DoubleProperty score3 = new SimpleDoubleProperty();

	public Candidate(String id, String familyName, String middleName, String givenName,
			double score1, double score2, double score3) {
		this.id = id;
		this.familyName.set(familyName);
		this.middleName.set(middleName == null ? "" : middleName);
		this.givenName.set(givenName);
		this.score1.set(score1);
		this.score2.set(score2);
		this.score3.set(score3);
	}

	public static String format(double value) {
		// Fill: two digits after the decimal point. The decimal point is a dot.
		// 8.125 prints as 8.13.
		return String.format(Locale.US, "%.2f", value);
	}

	public static double weighted(double score1, double score2, double score3) {
		// Fill: weighted average. Subject 1 has weight 2. Subject 2 and 3 have weight 1.
		// Divide by 4.

		return (score1 * 2 + score2 + score3) / 4.0;
	}

	public String getId() {
		return id;
	}

	public String getFamilyName() {
		return familyName.get();
	}

	public void setFamilyName(String familyName) {
		this.familyName.set(familyName);
	}

	public StringProperty familyNameProperty() {
		return familyName;
	}

	public String getMiddleName() {
		return middleName.get();
	}

	public void setMiddleName(String middleName) {
		this.middleName.set(middleName == null ? "" : middleName);
	}

	public StringProperty middleNameProperty() {
		return middleName;
	}

	public String getGivenName() {
		return givenName.get();
	}

	public void setGivenName(String givenName) {
		this.givenName.set(givenName);
	}

	public StringProperty givenNameProperty() {
		return givenName;
	}

	public double getScore1() {
		return score1.get();
	}

	public void setScore1(double score1) {
		this.score1.set(score1);
	}

	public DoubleProperty score1Property() {
		return score1;
	}

	public double getScore2() {
		return score2.get();
	}

	public void setScore2(double score2) {
		this.score2.set(score2);
	}

	public DoubleProperty score2Property() {
		return score2;
	}

	public double getScore3() {
		return score3.get();
	}

	public void setScore3(double score3) {
		this.score3.set(score3);
	}

	public DoubleProperty score3Property() {
		return score3;
	}

	public double average() {
		return weighted(getScore1(), getScore2(), getScore3());
	}

	public String fullName() {
		// Fill: family name, then middle name, then given name.
		// An empty middle name adds no extra space.
		// Nguyen, Van, An is Nguyen Van An. Do and Lan, with no middle name, is Do Lan.
		String middle = getMiddleName() == null ? "" : getMiddleName().trim();
		if (middle.isEmpty()) {
		    return getFamilyName() + " " + getGivenName();
		}
		return getFamilyName() + " " + middle + " " + getGivenName();
	}

	public String formula() {
		// Fill: (score1 x 2 + score2 + score3)/4 = average
		// Print every number with format. Example:
		// (8.00 x 2 + 7.50 + 9.00)/4 = 8.13

		return "(" + format(getScore1()) + " x 2 + " + format(getScore2())
		        + " + " + format(getScore3()) + ")/4 = " + format(average());
	}

	@Override
	public String toString() {
		// Fill: the list row.
		// id - full name : score1, score2, score3 => average
		// Print every number with format. An empty middle name adds no extra space.
		// Example: 1234 - Nguyen Van An : 8.00, 7.50, 9.00 => 8.13

		return id + " - " + fullName() + " : "
		        + format(getScore1()) + ", " + format(getScore2()) + ", " + format(getScore3())
		        + " => " + format(average());
	}
}
