package questionbank.model;

public final class Topic {
    private final String code;
    private final String title;

    public Topic(String code, String title) {
        this.code = code;
        this.title = title;
    }

    public boolean hasCode(String candidate) {
        return code.equals(candidate);
    }

    public String getCode() {
        return code;
    }

    public String getTitle() {
        return title;
    }

    public String toLine() {
        return code + " |" + title + "|";
    }
}
