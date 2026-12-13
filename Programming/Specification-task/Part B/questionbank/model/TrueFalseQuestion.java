package questionbank.model;

import java.util.ArrayList;
import java.util.List;

/** A true/false question. It stores only which of the two is right. */
public class TrueFalseQuestion extends Question {
    private final boolean answer;

    public TrueFalseQuestion(String id, String topicId, String cloId, String difficulty,
                             int marks, String stem, boolean answer) {
        super(id, topicId, cloId, difficulty, marks, stem);
        this.answer = answer;
    }

    @Override
    public String typeName() {
        return "TF";
    }

    /** Always A) true then B) false, with the star on the stored answer. */
    @Override
    public List<String> options() {
        List<String> lines = new ArrayList<>();
        lines.add("A) true" + (answer ? " *" : ""));
        lines.add("B) false" + (answer ? "" : " *"));
        return lines;
    }

    public boolean getAnswer() {
        return answer;
    }
}
