package questionbank.model;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

/**
 * Reads data/questions.txt into a bank. Each record goes through the same bank method
 * that the add forms use, so the refuse rules are the same. A bad record is skipped.
 * Load does not clear the bank first. This class does not print.
 *
 * NOT FOUND - the file cannot be opened
 * INVALID   - the file has no COURSE, TOPIC, CLO or QUESTION record
 * OK        - the course, or at least one topic, CLO or question, was added
 * DUPLICATE - records were seen but nothing new was added
 */
public class QuestionFileLoader {
    public static final String RESOURCE = "/data/questions.txt";
    public static final String FILE = "data/questions.txt";

    private static final String[] COURSE_FIELDS = { "code", "name", "language" };
    private static final String[] TOPIC_FIELDS = { "code", "title" };
    private static final String[] CLO_FIELDS = { "code", "text" };
    private static final String[] QUESTION_FIELDS = {
        "qcode", "topic", "clo", "difficulty", "marks", "type", "choice", "choice!"
    };

    /** Tries the classpath resource first, then the file in the working directory. */
    public Status load(QuestionBank bank) {
        InputStream stream = QuestionFileLoader.class.getResourceAsStream(RESOURCE);
        try {
            if (stream == null) {
                Path path = Paths.get(FILE);
                if (!Files.isRegularFile(path)) {
                    return Status.NOT_FOUND;
                }
                stream = Files.newInputStream(path);
            }
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(stream, StandardCharsets.UTF_8))) {
                return load(reader, bank);
            }
        } catch (IOException exception) {
            return Status.NOT_FOUND;
        }
    }

    /** Reads every record from the reader into the bank. */
    public Status load(BufferedReader reader, QuestionBank bank) throws IOException {
        List<Record> records = new ArrayList<>();
        Record current = null;
        String line = reader.readLine();
        while (line != null) {
            String trimmed = line.trim();
            if (!trimmed.isEmpty() && !trimmed.startsWith("#")) {
                String kind = trimmed.toUpperCase();
                if (kind.equals("COURSE") || kind.equals("TOPIC") || kind.equals("CLO")
                        || kind.equals("QUESTION")) {
                    current = new Record(kind);
                    records.add(current);
                } else if (current != null) {
                    current.addLine(trimmed);
                }
            }
            line = reader.readLine();
        }
        if (records.isEmpty()) {
            return Status.INVALID;
        }
        boolean added = false;
        for (Record record : records) {
            if (store(record, bank) == Status.OK) {
                added = true;
            }
        }
        return added ? Status.OK : Status.DUPLICATE;
    }

    private Status store(Record record, QuestionBank bank) {
        if (record.isBroken()) {
            return Status.INVALID;
        }
        switch (record.getKind()) {
            case "COURSE":
                return bank.addCourse(record.get("code"), record.get("language"),
                        record.get("name"));
            case "TOPIC":
                return bank.addTopic(record.get("code"), record.get("title"));
            case "CLO":
                return bank.addClo(record.get("code"), record.get("text"));
            default:
                return storeQuestion(record, bank);
        }
    }

    private Status storeQuestion(Record record, QuestionBank bank) {
        String type = record.get("type");
        List<String> choices = record.getChoices();
        List<Boolean> marked = record.getMarked();
        int markedCount = 0;
        int markedIndex = -1;
        for (int index = 0; index < marked.size(); index++) {
            if (marked.get(index)) {
                markedCount++;
                markedIndex = index;
            }
        }
        if (type == null || markedCount != 1) {
            return Status.INVALID;
        }
        if (type.equalsIgnoreCase("MCQ")) {
            if (choices.size() != 4) {
                return Status.INVALID;
            }
            String key = String.valueOf((char) ('A' + markedIndex));
            return bank.addMcq(record.get("qcode"), record.get("topic"), record.get("clo"),
                    record.get("difficulty"), record.get("marks"), record.getStem(), choices, key);
        }
        if (type.equalsIgnoreCase("TF")) {
            if (choices.size() != 2 || !isTrueFalsePair(choices)) {
                return Status.INVALID;
            }
            return bank.addTrueFalse(record.get("qcode"), record.get("topic"), record.get("clo"),
                    record.get("difficulty"), record.get("marks"), record.getStem(),
                    choices.get(markedIndex));
        }
        return Status.INVALID;
    }

    private boolean isTrueFalsePair(List<String> choices) {
        String first = choices.get(0);
        String second = choices.get(1);
        return (first.equalsIgnoreCase("true") && second.equalsIgnoreCase("false"))
                || (first.equalsIgnoreCase("false") && second.equalsIgnoreCase("true"));
    }

    /** One record of the file: its kind, its named fields, its choices and its stem lines. */
    private static final class Record {
        private final String kind;
        private final List<String> names;
        private final List<String> values;
        private final List<String> choices;
        private final List<Boolean> marked;
        private final List<String> stemLines;
        private boolean broken;

        private Record(String kind) {
            this.kind = kind;
            this.names = new ArrayList<>();
            this.values = new ArrayList<>();
            this.choices = new ArrayList<>();
            this.marked = new ArrayList<>();
            this.stemLines = new ArrayList<>();
            this.broken = false;
        }

        private void addLine(String line) {
            int colon = line.indexOf(':');
            String name = colon < 0 ? "" : line.substring(0, colon).trim().toLowerCase();
            if (colon >= 0 && isFieldName(name)) {
                String value = line.substring(colon + 1).trim();
                if (name.equals("choice") || name.equals("choice!")) {
                    choices.add(value);
                    marked.add(name.equals("choice!"));
                } else if (names.contains(name)) {
                    broken = true;
                } else {
                    names.add(name);
                    values.add(value);
                }
            } else if (kind.equals("QUESTION")) {
                stemLines.add(line);
            } else {
                broken = true;
            }
        }

        private boolean isFieldName(String name) {
            String[] allowed;
            if (kind.equals("COURSE")) {
                allowed = COURSE_FIELDS;
            } else if (kind.equals("TOPIC")) {
                allowed = TOPIC_FIELDS;
            } else if (kind.equals("CLO")) {
                allowed = CLO_FIELDS;
            } else {
                allowed = QUESTION_FIELDS;
            }
            for (String field : allowed) {
                if (field.equals(name)) {
                    return true;
                }
            }
            return false;
        }

        private String get(String name) {
            int index = names.indexOf(name);
            return index < 0 ? null : values.get(index);
        }

        private String getKind() {
            return kind;
        }

        private boolean isBroken() {
            return broken;
        }

        private List<String> getChoices() {
            return choices;
        }

        private List<Boolean> getMarked() {
            return marked;
        }

        /** Several stem lines are one stem, joined by a single space. */
        private String getStem() {
            return String.join(" ", stemLines);
        }
    }
}
