package questionbank.model;

public enum Status {
    OK("OK"),
    DUPLICATE("DUPLICATE"),
    NOT_FOUND("NOT FOUND"),
    INVALID("INVALID");

    private final String text;

    Status(String text) {
        this.text = text;
    }

    public String getText() {
        return text;
    }
}
