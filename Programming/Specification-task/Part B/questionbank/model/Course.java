package questionbank.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public final class Course {
    private final String code;
    private final String name;
    private final String language;
    private final List<Topic> topics;
    private final List<Clo> clos;

    public Course(String code, String name, String language) {
        this.code = code;
        this.name = name;
        this.language = language;
        this.topics = new ArrayList<>();
        this.clos = new ArrayList<>();
    }

    public Topic lookupTopic(String code) {
        for (Topic topic : topics) {
            if (topic.hasCode(code)) {
                return topic;
            }
        }
        return null;
    }

    public Clo lookupClo(String code) {
        for (Clo clo : clos) {
            if (clo.hasCode(code)) {
                return clo;
            }
        }
        return null;
    }

    public Status addTopic(Topic topic) {
        if (lookupTopic(topic.getCode()) != null) {
            return Status.DUPLICATE;
        }
        topics.add(topic);
        return Status.OK;
    }

    public Status addClo(Clo clo) {
        if (lookupClo(clo.getCode()) != null) {
            return Status.DUPLICATE;
        }
        clos.add(clo);
        return Status.OK;
    }

    public boolean removeTopic(Topic topic) {
        return topics.remove(topic);
    }

    public boolean removeClo(Clo clo) {
        return clos.remove(clo);
    }

    public String getCode() {
        return code;
    }

    public String getName() {
        return name;
    }

    public String getLanguage() {
        return language;
    }

    public List<Topic> getTopics() {
        return Collections.unmodifiableList(topics);
    }

    public List<Clo> getClos() {
        return Collections.unmodifiableList(clos);
    }

    public String toLine() {
        return code + " " + language + " |" + name + "|";
    }
}
