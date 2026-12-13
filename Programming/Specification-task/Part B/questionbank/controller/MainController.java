package questionbank.controller;

import javafx.beans.property.ReadOnlyStringWrapper;
import javafx.collections.transformation.FilteredList;
import javafx.fxml.FXML;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.ListView;
import javafx.scene.control.TableColumn;
import javafx.scene.control.TableView;
import javafx.scene.control.TextField;
import javafx.stage.Modality;
import javafx.stage.Stage;
import questionbank.model.Question;
import questionbank.model.QuestionBank;
import questionbank.model.QuestionFileLoader;
import questionbank.model.Status;

import java.io.IOException;

/**
 * Reads the main window and calls the bank. It keeps no copy of the questions: the table
 * shows a FilteredList that wraps the bank's own ObservableList.
 */
public class MainController {
    @FXML private TextField topicField;
    @FXML private TableView<Question> questionTable;
    @FXML private TableColumn<Question, String> qcodeColumn;
    @FXML private TableColumn<Question, String> cloColumn;
    @FXML private TableColumn<Question, String> typeColumn;
    @FXML private TableColumn<Question, String> topicColumn;
    @FXML private TableColumn<Question, String> difficultyColumn;
    @FXML private TableColumn<Question, String> marksColumn;
    @FXML private Label stemLabel;
    @FXML private ListView<String> optionList;
    @FXML private Button removeButton;
    @FXML private Label statusLabel;

    private QuestionBank bank;
    private FilteredList<Question> visibleQuestions;

    @FXML
    private void initialize() {
        qcodeColumn.setCellValueFactory(
                cell -> new ReadOnlyStringWrapper(cell.getValue().getId()));
        cloColumn.setCellValueFactory(
                cell -> new ReadOnlyStringWrapper(cell.getValue().getCloId()));
        typeColumn.setCellValueFactory(
                cell -> new ReadOnlyStringWrapper(cell.getValue().typeName()));
        topicColumn.setCellValueFactory(
                cell -> new ReadOnlyStringWrapper(cell.getValue().getTopicId()));
        difficultyColumn.setCellValueFactory(
                cell -> new ReadOnlyStringWrapper(cell.getValue().getDifficulty()));
        marksColumn.setCellValueFactory(
                cell -> new ReadOnlyStringWrapper(String.valueOf(cell.getValue().getMarks())));
        questionTable.setPlaceholder(new Label("No questions"));

        // The stem and the option lines follow the selected row.
        questionTable.getSelectionModel().selectedItemProperty()
                .addListener((observable, oldQuestion, newQuestion) -> showQuestion(newQuestion));

        // Remove is disabled while no row is selected.
        removeButton.disableProperty().bind(
                questionTable.getSelectionModel().selectedItemProperty().isNull());

        // The table follows the topic field as the text changes. Empty shows every question.
        topicField.textProperty().addListener(
                (observable, oldText, newText) -> applyFilter(newText));

        showQuestion(null);
        statusLabel.setText("");
    }

    /** Called once by the application class with the one bank of this run. */
    public void setBank(QuestionBank bank) {
        this.bank = bank;
        this.visibleQuestions = new FilteredList<>(bank.getQuestions(), question -> true);
        questionTable.setItems(visibleQuestions);
        applyFilter(topicField.getText());
    }

    private void applyFilter(String text) {
        if (visibleQuestions == null) {
            return;
        }
        String code = text == null ? "" : text.trim();
        if (code.isEmpty()) {
            visibleQuestions.setPredicate(question -> true);
        } else {
            // Case-sensitive: the topic code must match exactly.
            visibleQuestions.setPredicate(question -> question.hasTopic(code));
        }
    }

    private void showQuestion(Question question) {
        if (question == null) {
            stemLabel.setText("");
            optionList.getItems().clear();
        } else {
            stemLabel.setText(question.getStem());
            optionList.getItems().setAll(question.options());
        }
    }

    @FXML
    private void handleLoad() {
        showStatus(new QuestionFileLoader().load(bank).getText());
    }

    @FXML
    private void handleRemove() {
        Question selected = questionTable.getSelectionModel().getSelectedItem();
        if (selected == null) {
            showStatus(Status.NOT_FOUND.getText());
            return;
        }
        showStatus(bank.removeQuestion(selected.getId()).getText());
    }

    @FXML
    private void handleAddMcq() {
        try {
            Stage stage = newChildStage();
            AddMcqController controller = ViewLoader.open(stage, "add_mcq.fxml", "Add MCQ");
            controller.setUp(bank, stage);
            stage.showAndWait();
            if (controller.wasAdded()) {
                showStatus(Status.OK.getText());
            }
        } catch (IOException exception) {
            showStatus(exception.getMessage());
        }
    }

    @FXML
    private void handleAddTf() {
        try {
            Stage stage = newChildStage();
            AddTfController controller = ViewLoader.open(stage, "add_tf.fxml", "Add TF");
            controller.setUp(bank, stage);
            stage.showAndWait();
            if (controller.wasAdded()) {
                showStatus(Status.OK.getText());
            }
        } catch (IOException exception) {
            showStatus(exception.getMessage());
        }
    }

    private Stage newChildStage() {
        Stage stage = new Stage();
        stage.initOwner(questionTable.getScene().getWindow());
        stage.initModality(Modality.WINDOW_MODAL);
        return stage;
    }

    private void showStatus(String text) {
        statusLabel.setText(text);
    }
}
