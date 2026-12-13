package questionbank.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** A multiple-choice question. It has 2-4 options; the key is the letter of the right one. */
public class McqQuestion extends Question {
    private final List<Option> optionList;
    private final String key;

    public McqQuestion(String id, String topicId, String cloId, String difficulty,
                       int marks, String stem, List<String> optionTexts, String key) {
        super(id, topicId, cloId, difficulty, marks, stem);
        this.key = key;
        this.optionList = new ArrayList<>();
        for (int index = 0; index < optionTexts.size(); index++) {
            String label = String.valueOf((char) ('A' + index));
            this.optionList.add(new Option(label, optionTexts.get(index)));
        }
    }

    @Override
    public String typeName() {
        return "MCQ";
    }

    @Override
    public List<String> options() {
        List<String> lines = new ArrayList<>();
        for (Option option : optionList) {
            String line = option.getLabel() + ") " + option.getText();
            if (option.getLabel().equals(key)) {
                line = line + " *";
            }
            lines.add(line);
        }
        return lines;
    }

    public List<Option> getOptions() {
        return Collections.unmodifiableList(optionList);
    }

    public String getKey() {
        return key;
    }
}
