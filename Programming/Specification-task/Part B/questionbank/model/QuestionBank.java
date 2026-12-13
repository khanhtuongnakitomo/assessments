package questionbank.model;

import javafx.collections.FXCollections;
import javafx.collections.ObservableList;

import java.util.ArrayList;
import java.util.List;

/**
 * The bank has one course and has the questions. The course has the topics and the CLOs.
 * The questions are kept in an ObservableList so the window's table can watch it.
 * This class never prints and never reads the keyboard; every change returns a Status.
 */
public class QuestionBank {
    private Course course;
    private final ObservableList<Question> questions;

    public QuestionBank() {
        this.questions = FXCollections.observableArrayList();
    }

    // ----- course, topics, CLOs -------------------------------------------------------

    public Status addCourse(String code, String language, String name) {
        if (!isToken(code) || !("en".equals(language) || "vi".equals(language)) || isBlank(name)) {
            return Status.INVALID;
        }
        if (course != null) {
            return Status.DUPLICATE;
        }
        course = new Course(code, name.trim(), language);
        return Status.OK;
    }

    public Status addTopic(String code, String title) {
        if (course == null || !isToken(code) || isBlank(title)) {
            return Status.INVALID;
        }
        return course.addTopic(new Topic(code, title.trim()));
    }

    public Status addClo(String code, String text) {
        if (course == null || !isToken(code) || isBlank(text)) {
            return Status.INVALID;
        }
        return course.addClo(new Clo(code, text.trim()));
    }

    public Status removeTopic(String code) {
        if (course == null) {
            return Status.INVALID;
        }
        for (Question question : questions) {
            if (question.hasTopic(code)) {
                return Status.INVALID;
            }
        }
        Topic topic = course.lookupTopic(code);
        if (topic == null) {
            return Status.NOT_FOUND;
        }
        course.removeTopic(topic);
        return Status.OK;
    }

    public Status removeClo(String code) {
        if (course == null) {
            return Status.INVALID;
        }
        for (Question question : questions) {
            if (question.hasClo(code)) {
                return Status.INVALID;
            }
        }
        Clo clo = course.lookupClo(code);
        if (clo == null) {
            return Status.NOT_FOUND;
        }
        course.removeClo(clo);
        return Status.OK;
    }

    public Course getCourse() {
        return course;
    }

    // ----- questions -------------------------------------------------------------------

    /**
     * Checks in the same order as Part A add-mcq: unusable input is INVALID, then a stored
     * id is DUPLICATE, then an unknown topic or CLO is INVALID, otherwise the question is added.
     * Blank option texts are not stored. The key is a letter from A to the last option.
     */
    public Status addMcq(String id, String topicId, String cloId, String difficulty,
                         String marksText, String stem, List<String> optionTexts, String key) {
        List<String> texts = new ArrayList<>();
        if (optionTexts != null) {
            for (String text : optionTexts) {
                if (!isBlank(text)) {
                    texts.add(text.trim());
                }
            }
        }
        int marks = parseMarks(marksText);
        String trimmedKey = key == null ? "" : key.trim();
        if (!hasUsableFields(id, topicId, cloId, difficulty, marks, stem)
                || texts.size() < 2 || texts.size() > 4 || !isKey(trimmedKey, texts.size())) {
            return Status.INVALID;
        }
        return store(new McqQuestion(id.trim(), topicId.trim(), cloId.trim(), difficulty,
                marks, stem.trim(), texts, trimmedKey));
    }

    /** Same checks as addMcq; the answer text must be true or false (any case). */
    public Status addTrueFalse(String id, String topicId, String cloId, String difficulty,
                               String marksText, String stem, String answerText) {
        int marks = parseMarks(marksText);
        String answer = answerText == null ? "" : answerText.trim();
        if (!hasUsableFields(id, topicId, cloId, difficulty, marks, stem)
                || !(answer.equalsIgnoreCase("true") || answer.equalsIgnoreCase("false"))) {
            return Status.INVALID;
        }
        return store(new TrueFalseQuestion(id.trim(), topicId.trim(), cloId.trim(), difficulty,
                marks, stem.trim(), answer.equalsIgnoreCase("true")));
    }

    private Status store(Question question) {
        if (lookup(question.getId()) != null) {
            return Status.DUPLICATE;
        }
        if (course == null || course.lookupTopic(question.getTopicId()) == null
                || course.lookupClo(question.getCloId()) == null) {
            return Status.INVALID;
        }
        questions.add(question);
        return Status.OK;
    }

    public Question lookup(String id) {
        for (Question question : questions) {
            if (question.hasId(id)) {
                return question;
            }
        }
        return null;
    }

    /** Removing a question leaves its topic and its CLO in the course. */
    public Status removeQuestion(String id) {
        Question question = lookup(id);
        if (question == null) {
            return Status.NOT_FOUND;
        }
        questions.remove(question);
        return Status.OK;
    }

    /** A read-only view of the live list. It changes when the bank changes. */
    public ObservableList<Question> getQuestions() {
        return FXCollections.unmodifiableObservableList(questions);
    }

    // ----- small parse helpers ----------------------------------------------------------

    private boolean hasUsableFields(String id, String topicId, String cloId, String difficulty,
                                    int marks, String stem) {
        return isToken(id) && isToken(topicId) && isToken(cloId) && isDifficulty(difficulty)
                && marks > 0 && !isBlank(stem);
    }

    public static boolean isDifficulty(String value) {
        return "easy".equals(value) || "medium".equals(value) || "hard".equals(value);
    }

    /** A code or id: non-empty after trimming and no spaces inside. */
    public static boolean isToken(String value) {
        return value != null && !value.trim().isEmpty() && !value.trim().matches(".*\\s.*");
    }

    private static boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    /** Whole number greater than 0, or 0 when the text is not usable. */
    private static int parseMarks(String text) {
        if (text == null || !text.trim().matches("[0-9]{1,9}")) {
            return 0;
        }
        return Integer.parseInt(text.trim());
    }

    private static boolean isKey(String key, int optionCount) {
        if (key.length() != 1) {
            return false;
        }
        char letter = key.charAt(0);
        return letter >= 'A' && letter < 'A' + optionCount;
    }
}
