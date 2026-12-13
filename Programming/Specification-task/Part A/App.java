import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public final class App {
    private final QuestionBank bank;
    private final Scanner input;
    private final MenuOutput output;
    private Menu menu;
    private boolean running;

    private App() {
        this.bank = new QuestionBank();
        this.input = new Scanner(System.in);
        this.output = new MenuOutput();
        this.menu = Menu.BANK;
        this.running = true;
    }

    public static void main(String[] args) {
        App app = new App();
        if (isKeyboard()) {
            app.runMenuInput();
        } else {
            app.runCommandInput();
        }
    }

    /**
     * True when a person is typing at a terminal, false when a file is piped in.
     * From Java 22, System.console() is not null even for a pipe, so isTerminal()
     * is asked when that method exists.
     */
    private static boolean isKeyboard() {
        java.io.Console console = System.console();
        if (console == null) {
            return false;
        }
        try {
            Object answer = console.getClass().getMethod("isTerminal").invoke(console);
            return Boolean.TRUE.equals(answer);
        } catch (ReflectiveOperationException exception) {
            return true;
        }
    }

    private void runCommandInput() {
        while (running && input.hasNextLine()) {
            String line = input.nextLine();
            if (line.trim().isEmpty()) {
                continue;
            }
            executeCommand(line);
        }
    }

    private void runMenuInput() {
        showMenu();
        while (running) {
            String line = readPrompt("Choice");
            if (line == null) {
                break;
            }
            if (line.isEmpty()) {
                showSeparatorAndMenu();
                continue;
            }
            if (isExitLine(line)) {
                running = false;
                continue;
            }
            String[] words = splitWords(line);
            if (words.length == 1 && isChoice(words[0])) {
                performChoice(words[0]);
            } else {
                executeCommand(line);
            }
            if (running) {
                showSeparatorAndMenu();
            }
        }
    }

    private boolean isChoice(String word) {
        if (menu == Menu.BANK) {
            return word.equals("course") || word.equals("quit");
        }
        if (menu == Menu.COURSE) {
            return word.equals("add") || word.equals("list") || word.equals("remove")
                    || word.equals("find") || word.equals("select") || word.equals("x")
                    || word.equals("quit");
        }
        if (menu == Menu.SELECTED_COURSE) {
            return word.equals("topic") || word.equals("clo") || word.equals("question")
                    || word.equals("x") || word.equals("quit");
        }
        return word.equals("add") || word.equals("list") || word.equals("remove")
                || word.equals("find") || word.equals("x") || word.equals("quit");
    }

    private void performChoice(String choice) {
        if (choice.equals("quit")) {
            running = false;
            return;
        }
        if (menu == Menu.BANK) {
            menu = Menu.COURSE;
            return;
        }
        if (menu == Menu.COURSE) {
            performCourseChoice(choice);
            return;
        }
        if (menu == Menu.SELECTED_COURSE) {
            if (choice.equals("topic")) {
                menu = Menu.TOPIC;
            } else if (choice.equals("clo")) {
                menu = Menu.CLO;
            } else if (choice.equals("question")) {
                menu = Menu.QUESTION;
            } else if (choice.equals("x")) {
                menu = Menu.COURSE;
            }
            return;
        }
        if (choice.equals("x")) {
            menu = Menu.SELECTED_COURSE;
        } else if (choice.equals("add")) {
            performCatalogAdd();
        } else if (choice.equals("list")) {
            performCatalogList();
        } else if (choice.equals("remove")) {
            performCatalogRemove();
        } else if (choice.equals("find")) {
            performCatalogFind();
        }
    }

    private void performCourseChoice(String choice) {
        if (choice.equals("x")) {
            menu = Menu.BANK;
        } else if (choice.equals("add")) {
            String code = readPrompt("course-code");
            String language = readPrompt("language en|vi");
            String name = readPrompt("course-name");
            if (code != null && language != null && name != null) {
                executeCommand("course " + code + " " + language + " |" + name + "|");
            }
        } else if (choice.equals("list")) {
            Course course = bank.getCourse();
            if (course == null) {
                output.status(Status.NOT_FOUND);
            } else {
                output.line(course.toLine());
            }
        } else if (choice.equals("remove")) {
            output.status(Status.INVALID);
        } else if (choice.equals("find")) {
            String code = readPrompt("course-code");
            if (code != null) {
                Course course = bank.getCourse();
                if (course != null && course.getCode().equals(code)) {
                    output.line(course.toLine());
                } else {
                    output.status(Status.NOT_FOUND);
                }
            }
        } else if (choice.equals("select")) {
            String code = readPrompt("course-code");
            if (code != null) {
                Course course = bank.getCourse();
                if (course != null && course.getCode().equals(code)) {
                    menu = Menu.SELECTED_COURSE;
                } else {
                    output.status(Status.NOT_FOUND);
                }
            }
        }
    }

    private void performCatalogAdd() {
        if (menu == Menu.TOPIC) {
            String code = readPrompt("topic-code");
            String title = readPrompt("title");
            if (code != null && title != null) {
                executeCommand("add-topic " + code + " |" + title + "|");
            }
            return;
        }
        if (menu == Menu.CLO) {
            String code = readPrompt("clo-code");
            String text = readPrompt("text");
            if (code != null && text != null) {
                executeCommand("add-clo " + code + " |" + text + "|");
            }
            return;
        }
        if (menu == Menu.QUESTION) {
            performQuestionAdd();
        }
    }

    private void performQuestionAdd() {
        String id = readPrompt("question-id");
        String topic = readPrompt("topic-id");
        String clo = readPrompt("clo-id");
        String difficulty = readPrompt("difficulty easy|medium|hard");
        String marks = readPrompt("marks");
        String stem = readPrompt("stem");
        if (id == null || topic == null || clo == null || difficulty == null
                || marks == null || stem == null) {
            return;
        }
        List<String> options = new ArrayList<>();
        while (options.size() < 4) {
            String option = readPrompt("option");
            if (option == null) {
                return;
            }
            if (option.isEmpty()) {
                break;
            }
            options.add(option);
        }
        String key = readPrompt("key");
        if (key == null) {
            return;
        }
        StringBuilder command = new StringBuilder("add-mcq ")
                .append(id).append(' ').append(topic).append(' ').append(clo).append(' ')
                .append(difficulty).append(' ').append(marks).append(" |").append(stem).append('|');
        for (String option : options) {
            command.append(' ').append(option).append('|');
        }
        command.append(' ').append(key);
        executeCommand(command.toString());
    }

    private void performCatalogList() {
        if (menu == Menu.TOPIC) {
            executeCommand("list-topic");
        } else if (menu == Menu.CLO) {
            executeCommand("list-clo");
        } else if (menu == Menu.QUESTION) {
            executeCommand("list");
        }
    }

    private void performCatalogRemove() {
        if (menu == Menu.TOPIC) {
            String code = readPrompt("topic-code");
            if (code != null) {
                executeCommand("remove-topic " + code);
            }
        } else if (menu == Menu.CLO) {
            String code = readPrompt("clo-code");
            if (code != null) {
                executeCommand("remove-clo " + code);
            }
        } else if (menu == Menu.QUESTION) {
            String id = readPrompt("question-id");
            if (id != null) {
                executeCommand("remove " + id);
            }
        }
    }

    private void performCatalogFind() {
        if (menu == Menu.TOPIC) {
            String code = readPrompt("topic-code");
            if (code != null) {
                Course course = bank.getCourse();
                Topic topic = course == null ? null : course.lookupTopic(code);
                if (topic == null) {
                    output.status(Status.NOT_FOUND);
                } else {
                    output.line(topic.toLine());
                }
            }
        } else if (menu == Menu.CLO) {
            String code = readPrompt("clo-code");
            if (code != null) {
                Course course = bank.getCourse();
                Clo clo = course == null ? null : course.lookupClo(code);
                if (clo == null) {
                    output.status(Status.NOT_FOUND);
                } else {
                    output.line(clo.toLine());
                }
            }
        } else if (menu == Menu.QUESTION) {
            String id = readPrompt("question-id");
            if (id != null) {
                printQuestion(id);
            }
        }
    }

    private void executeCommand(String sourceLine) {
        String line = sourceLine.trim();
        if (line.isEmpty()) {
            return;
        }
        if (isExitLine(line)) {
            running = false;
            return;
        }
        String[] words = splitWords(line);
        String command = words[0];
        if (!command.equals("course") && bank.getCourse() == null) {
            output.status(Status.INVALID);
            return;
        }
        switch (command) {
            case "course":
                executeCourse(line);
                break;
            case "add-topic":
                executeAddTopic(line);
                break;
            case "add-clo":
                executeAddClo(line);
                break;
            case "add-mcq":
                executeAddMcq(line);
                break;
            case "list-topic":
                if (line.equals("list-topic")) {
                    for (Topic topic : bank.getCourse().getTopics()) {
                        output.line(topic.toLine());
                    }
                } else {
                    output.status(Status.INVALID);
                }
                break;
            case "list-clo":
                if (line.equals("list-clo")) {
                    for (Clo clo : bank.getCourse().getClos()) {
                        output.line(clo.toLine());
                    }
                } else {
                    output.status(Status.INVALID);
                }
                break;
            case "list":
                if (line.equals("list")) {
                    for (McqQuestion question : bank.getQuestions()) {
                        output.line(question.toSummaryLine());
                    }
                } else {
                    output.status(Status.INVALID);
                }
                break;
            case "find":
                if (words.length == 2) {
                    printQuestion(words[1]);
                } else {
                    output.status(Status.INVALID);
                }
                break;
            case "remove-topic":
                if (words.length == 2) {
                    output.status(bank.removeTopic(words[1]));
                } else {
                    output.status(Status.INVALID);
                }
                break;
            case "remove-clo":
                if (words.length == 2) {
                    output.status(bank.removeClo(words[1]));
                } else {
                    output.status(Status.INVALID);
                }
                break;
            case "remove":
                if (words.length == 2) {
                    output.status(bank.removeQuestion(words[1]));
                } else {
                    output.status(Status.INVALID);
                }
                break;
            default:
                output.status(Status.INVALID);
                break;
        }
    }

    private void executeCourse(String line) {
        String[] fields = parseClosingTextCommand(line, "course", 3);
        if (fields == null || !(fields[2].equals("en") || fields[2].equals("vi"))) {
            output.status(Status.INVALID);
            return;
        }
        if (bank.getCourse() != null) {
            output.status(Status.DUPLICATE);
            return;
        }
        output.status(bank.addCourse(new Course(fields[1], fields[0], fields[2])));
    }

    private void executeAddTopic(String line) {
        String[] fields = parseClosingTextCommand(line, "add-topic", 2);
        if (fields == null) {
            output.status(Status.INVALID);
            return;
        }
        output.status(bank.addTopic(new Topic(fields[0], fields[1])));
    }

    private void executeAddClo(String line) {
        String[] fields = parseClosingTextCommand(line, "add-clo", 2);
        if (fields == null) {
            output.status(Status.INVALID);
            return;
        }
        output.status(bank.addClo(new Clo(fields[0], fields[1])));
    }

    private void executeAddMcq(String line) {
        String[] sections = line.split("\\|", -1);
        if (sections.length < 5 || sections.length > 7) {
            output.status(Status.INVALID);
            return;
        }
        String[] header = splitWords(sections[0].trim());
        if (header.length != 6 || !header[0].equals("add-mcq")) {
            output.status(Status.INVALID);
            return;
        }
        String id = header[1];
        String topic = header[2];
        String clo = header[3];
        String difficulty = header[4];
        int marks = parseMarks(header[5]);
        String stem = sections[1].trim();
        int optionCount = sections.length - 3;
        String key = sections[sections.length - 1].trim();
        if (id.isEmpty() || topic.isEmpty() || clo.isEmpty() || stem.isEmpty() || marks <= 0
                || !(difficulty.equals("easy") || difficulty.equals("medium")
                || difficulty.equals("hard")) || optionCount < 2 || optionCount > 4
                || key.length() != 1) {
            output.status(Status.INVALID);
            return;
        }
        List<String> optionTexts = new ArrayList<>();
        for (int index = 2; index < sections.length - 1; index++) {
            String option = sections[index].trim();
            if (option.isEmpty()) {
                output.status(Status.INVALID);
                return;
            }
            optionTexts.add(option);
        }
        char lastLabel = (char) ('A' + optionCount - 1);
        if (key.charAt(0) < 'A' || key.charAt(0) > lastLabel) {
            output.status(Status.INVALID);
            return;
        }
        McqQuestion question = new McqQuestion(id, topic, clo, difficulty, marks, stem,
                optionTexts, key);
        output.status(bank.addQuestion(question));
    }

    /** Returns the marks as a number, or 0 when the token is not a plain whole number. */
    private static int parseMarks(String token) {
        if (!token.matches("[0-9]{1,9}")) {
            return 0;
        }
        return Integer.parseInt(token);
    }

    private String[] parseClosingTextCommand(String line, String expectedCommand, int wordCount) {
        String[] sections = line.split("\\|", -1);
        if (sections.length != 3 || !sections[2].trim().isEmpty()) {
            return null;
        }
        String[] header = splitWords(sections[0].trim());
        if (header.length != wordCount || !header[0].equals(expectedCommand)) {
            return null;
        }
        String text = sections[1].trim();
        if (text.isEmpty()) {
            return null;
        }
        if (expectedCommand.equals("course")) {
            return new String[] { text, header[1], header[2] };
        }
        return new String[] { header[1], text };
    }

    private void printQuestion(String id) {
        McqQuestion question = bank.lookup(id);
        if (question == null) {
            output.status(Status.NOT_FOUND);
        } else {
            output.line(question.toDetailLine());
        }
    }

    private boolean isExitLine(String line) {
        String[] words = splitWords(line.trim());
        return words.length > 0 && words[0].equals("exit");
    }

    private String[] splitWords(String value) {
        String trimmed = value.trim();
        if (trimmed.isEmpty()) {
            return new String[0];
        }
        return trimmed.split("\\s+");
    }

    private String readPrompt(String label) {
        System.err.print(label + ": ");
        System.err.flush();
        if (!input.hasNextLine()) {
            running = false;
            return null;
        }
        return input.nextLine().trim();
    }

    private void showMenu() {
        if (menu == Menu.BANK) {
            Course course = bank.getCourse();
            output.menu("QuestionBank Menu");
            output.menu("course: " + (course == null ? "none" : course.toLine()));
            output.menu("course");
            output.menu("quit");
            return;
        }
        if (menu == Menu.COURSE) {
            output.menu("Course Menu");
            output.menu("add");
            output.menu("list");
            output.menu("remove");
            output.menu("find");
            output.menu("select");
            output.menu("x");
            output.menu("quit");
            return;
        }
        if (menu == Menu.SELECTED_COURSE) {
            output.menu("Course Menu");
            output.menu(bank.getCourse().toLine());
            output.menu("topic");
            output.menu("clo");
            output.menu("question");
            output.menu("x");
            output.menu("quit");
            return;
        }
        String title = menu == Menu.TOPIC ? "Topic Menu"
                : menu == Menu.CLO ? "CLO Menu" : "Question Menu";
        output.menu(title);
        output.menu("add");
        output.menu("list");
        output.menu("remove");
        output.menu("find");
        output.menu("x");
        output.menu("quit");
    }

    private void showSeparatorAndMenu() {
        output.menu("------------------------------------------------------------");
        output.menu("");
        showMenu();
    }

    private enum Menu {
        BANK,
        COURSE,
        SELECTED_COURSE,
        TOPIC,
        CLO,
        QUESTION
    }

    private static final class MenuOutput {
        private void status(Status status) {
            System.out.println(status.getText());
        }

        private void line(String value) {
            System.out.println(value);
        }

        private void menu(String value) {
            System.err.println(value);
        }
    }
}
