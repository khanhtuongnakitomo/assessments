package questionbank.controller;

import javafx.beans.binding.Bindings;
import javafx.fxml.FXML;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.TextField;
import javafx.stage.Stage;
import questionbank.model.QuestionBank;
import questionbank.model.Status;

import java.util.ArrayList;
import java.util.List;

/** The Add MCQ window. It does not create topics or CLOs; the bank refuses unknown ones. */
public class AddMcqController {
    @FXML private TextField qcodeField;
    @FXML private TextField cloField;
    @FXML private TextField topicField;
    @FXML private TextField difficultyField;
    @FXML private TextField marksField;
    @FXML private TextField stemField;
    @FXML private TextField optionAField;
    @FXML private TextField optionBField;
    @FXML private TextField optionCField;
    @FXML private TextField optionDField;
    @FXML private TextField keyField;
    @FXML private Button addButton;
    @FXML private Label statusLabel;

    private QuestionBank bank;
    private Stage stage;
    private boolean added;

    @FXML
    private void initialize() {
        // Rule: Add stays disabled until the qcode is non-empty and the stem has at least
        // 4 characters. Marks, difficulty, key and the topic/CLO lookup are checked only
        // when Add is pressed.
        addButton.disableProperty().bind(Bindings.createBooleanBinding(
                () -> qcodeField.getText().trim().isEmpty()
                        || stemField.getText().trim().length() < 4,
                qcodeField.textProperty(), stemField.textProperty()));
        statusLabel.setText("");
    }

    public void setUp(QuestionBank bank, Stage stage) {
        this.bank = bank;
        this.stage = stage;
    }

    public boolean wasAdded() {
        return added;
    }

    @FXML
    private void handleAdd() {
        List<String> options = new ArrayList<>();
        options.add(optionAField.getText());
        options.add(optionBField.getText());
        options.add(optionCField.getText());
        options.add(optionDField.getText());
        Status status = bank.addMcq(qcodeField.getText(), topicField.getText(),
                cloField.getText(), difficultyField.getText().trim(), marksField.getText(),
                stemField.getText(), options, keyField.getText());
        if (status == Status.OK) {
            added = true;
            stage.close();
        } else {
            statusLabel.setText(status.getText());
        }
    }
}
