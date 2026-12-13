import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public final class McqQuestion {
    private final String id;
    private final String topicId;
    private final String cloId;
    private final String difficulty;
    private final int marks;
    private final String stem;
    private final List<Option> options;
    private final String key;

    public McqQuestion(String id, String topicId, String cloId, String difficulty,
                       int marks, String stem, List<String> optionTexts, String key) {
        this.id = id;
        this.topicId = topicId;
        this.cloId = cloId;
        this.difficulty = difficulty;
        this.marks = marks;
        this.stem = stem;
        this.key = key;
        this.options = new ArrayList<>();
        for (int index = 0; index < optionTexts.size(); index++) {
            String label = String.valueOf((char) ('A' + index));
            this.options.add(new Option(label, optionTexts.get(index)));
        }
    }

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

    public List<Option> getOptions() {
        return Collections.unmodifiableList(options);
    }

    public String getKey() {
        return key;
    }

    public String toSummaryLine() {
        return id + " MCQ " + topicId + " " + cloId + " " + difficulty + " " + marks
                + " |" + stem + "| " + key;
    }

    public String toDetailLine() {
        List<String> texts = new ArrayList<>();
        for (Option option : options) {
            texts.add(option.getText());
        }
        return id + " MCQ " + topicId + " " + cloId + " " + difficulty + " " + marks
                + " |" + stem + "| " + String.join("|", texts) + " |" + key;
    }
}
