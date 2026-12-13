import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public final class QuestionBank {
    private Course course;
    private final List<McqQuestion> questions;

    public QuestionBank() {
        this.questions = new ArrayList<>();
    }

    public Status addCourse(Course candidate) {
        if (course != null) {
            return Status.DUPLICATE;
        }
        course = candidate;
        return Status.OK;
    }

    public Status addTopic(Topic topic) {
        if (course == null) {
            return Status.INVALID;
        }
        return course.addTopic(topic);
    }

    public Status addClo(Clo clo) {
        if (course == null) {
            return Status.INVALID;
        }
        return course.addClo(clo);
    }

    public Status addQuestion(McqQuestion question) {
        if (course == null) {
            return Status.INVALID;
        }
        if (lookup(question.getId()) != null) {
            return Status.DUPLICATE;
        }
        if (course.lookupTopic(question.getTopicId()) == null
                || course.lookupClo(question.getCloId()) == null) {
            return Status.INVALID;
        }
        questions.add(question);
        return Status.OK;
    }

    public Course getCourse() {
        return course;
    }

    public McqQuestion lookup(String id) {
        for (McqQuestion question : questions) {
            if (question.hasId(id)) {
                return question;
            }
        }
        return null;
    }

    public Status removeTopic(String code) {
        if (course == null) {
            return Status.INVALID;
        }
        Topic topic = course.lookupTopic(code);
        if (topic == null) {
            return Status.NOT_FOUND;
        }
        for (McqQuestion question : questions) {
            if (question.hasTopic(code)) {
                return Status.INVALID;
            }
        }
        course.removeTopic(topic);
        return Status.OK;
    }

    public Status removeClo(String code) {
        if (course == null) {
            return Status.INVALID;
        }
        Clo clo = course.lookupClo(code);
        if (clo == null) {
            return Status.NOT_FOUND;
        }
        for (McqQuestion question : questions) {
            if (question.hasClo(code)) {
                return Status.INVALID;
            }
        }
        course.removeClo(clo);
        return Status.OK;
    }

    public Status removeQuestion(String id) {
        McqQuestion question = lookup(id);
        if (question == null) {
            return Status.NOT_FOUND;
        }
        questions.remove(question);
        return Status.OK;
    }

    public List<McqQuestion> getQuestions() {
        return Collections.unmodifiableList(questions);
    }
}
