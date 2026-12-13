package questionbank.model;

import java.util.List;

/**
 * The fields every question already had in Part A, moved up into one abstract class.
 * McqQuestion keeps the options and the key; TrueFalseQuestion keeps the answer.
 */
public abstract class Question {
    private final String id;
    private final String topicId;
    private final String cloId;
    private final String difficulty;
    private final int marks;
    private final String stem;

    protected Question(String id, String topicId, String cloId, String difficulty,
                       int marks, String stem) {
        this.id = id;
        this.topicId = topicId;
        this.cloId = cloId;
        this.difficulty = difficulty;
        this.marks = marks;
        this.stem = stem;
    }

    /** "MCQ" or "TF". */
    public abstract String typeName();

    /** The lines shown for this question. The correct line ends with " *". */
    public abstract List<String> options();

    public boolean hasId(String candidate) {
        return id.equals(candidate);
    }

    public boolean hasTopic(String candidate) {
        return topicId.equals(candidate);
    }

    public boolean hasClo(String candidate) {
        return cloId.equals(candidate);
    }

    public String getId() {
        return id;
    }

    public String getTopicId() {
        return topicId;
    }

    public String getCloId() {
        return cloId;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public int getMarks() {
        return marks;
    }

    public String getStem() {
        return stem;
    }
}
