package questionbank.model;

public final class Clo {
    private final String code;
    private final String statement;

    public Clo(String code, String statement) {
        this.code = code;
        this.statement = statement;
    }

    public boolean hasCode(String candidate) {
        return code.equals(candidate);
    }

    public String getCode() {
        return code;
    }

    public String getStatement() {
        return statement;
    }

    public String toLine() {
        return code + " |" + statement + "|";
    }
}
