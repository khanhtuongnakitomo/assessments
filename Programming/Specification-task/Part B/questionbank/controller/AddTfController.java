package questionbank.controller;

import javafx.beans.binding.Bindings;
import javafx.fxml.FXML;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.RadioButton;
import javafx.scene.control.TextField;
import javafx.stage.Stage;
import questionbank.model.QuestionBank;
import questionbank.model.Status;

/** The Add TF window. It stores one answer, true or false. */
public class AddTfController {
    @FXML private TextField qcodeField;
    @FXML private TextField cloField;
    @FXML private TextField topicField;
    @FXML private TextField difficultyField;
    @FXML private TextField marksField;
    @FXML private TextField stemField;
    @FXML private RadioButton trueRadio;
    @FXML private Button addButton;
    @FXML private Label statusLabel;

    private QuestionBank bank;
    private Stage stage;
    private boolean added;

    @FXML
    private void initialize() {
        // Rule: Add stays disabled until the qcode is non-empty and the stem has at least
        // 4 characters. Marks, difficulty and the topic/CLO lookup are checked only when
        // Add is pressed.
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
        String answer = trueRadio.isSelected() ? "true" : "false";
        Status status = bank.addTrueFalse(qcodeField.getText(), topicField.getText(),
                cloField.getText(), difficultyField.getText().trim(), marksField.getText(),
                stemField.getText(), answer);
        if (status == Status.OK) {
            added = true;
            stage.close();
        } else {
            statusLabel.setText(status.getText());
        }
    }
}
