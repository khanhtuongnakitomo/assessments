package questionbank.model;

public final class Option {
    private final String label;
    private final String text;

    public Option(String label, String text) {
        this.label = label;
        this.text = text;
    }

    public String getLabel() {
        return label;
    }

    public String getText() {
        return text;
    }
}
