# Handout 01 — Baseline complete (2026-12-08)

Purpose: hand-over notes so a new session can continue straight into Stage 2 (maximising the score).

## Task
UTS 31250 Introduction to Data Analytics, Assignment 3. Binary classification of `loan_default` (1 = default, 0 = no).

- Train: `Assignment3-Loan-Dataset-1.csv` (20,000 rows, 19 features + target)
- Predict: `Assignment3-Unknown-Dataset-1.csv` (15,000 rows, no target, no ID column)
- Column definitions: `Assignment3-Dataset-Attribute-Description.pdf`
- Brief: `task-context`; grading: `Assignment3-Marking-Criteria.pdf`

Deliverables (separate files, no zip; student ID 26226403):
- `ida_a3_26226403.pdf` — report, ~15 pages, Times New Roman/Arial 11–12 pt
- `ida_a3_26226403.ipynb` — notebook
- `ida_a3_26226403.csv` — predictions of the best model on Kaggle

The report must include:
- the problem
- preprocessing
- the approach
- all classifiers with their parameters and results
- the best classifier, compared with at least 3 evaluation measures
- the Kaggle score of ALL models
- the best model by Kaggle score
- a code appendix
- a GenAI statement with prompt and output screenshots and a justification for each use

Required minimum models: Decision Tree, KNN, Random Forest, SVM, Neural Network. Extra models are allowed if they are described in the report.

## Kaggle
- Submission format (verified, all 5 accepted): header `row ID,Predicted-Loan-Default`; ids `Row0`..`Row14999` in the unknown file's original row order; values 0/1 (not probabilities).
- Ignore `image.png`: it is Kaggle's generic `ID,TARGET` template, not this competition.
- Metric: not stated, but Kaggle scores match hold-out ACCURACY within ~0.01, so treat it as accuracy.
- Leaderboard split: the public score uses ~70% of test rows (~10,500). The final private score uses the other ~30% (~4,500, hidden).
  - Private accuracy noise is about ±0.006 (1 standard error), so models within ~0.01 of each other publicly are effectively tied.
  - Select models on 5-fold CV over all 20k rows, not on public-score gains.
- There is a daily submission limit. 5 were used on 2026-12-08. Submit only the strongest candidates.
- Display name must be `UTS_31250_26226403`.

## Environment / workflow
- Notebook `ida_a3_26226403.ipynb` runs on the user's **Colab connection inside VS Code**. This is the user's choice: do NOT set up a local venv or install packages on the PC.
- Claude cannot execute Colab cells. Claude edits the cells; the user clicks Run All and saves (Ctrl+S); Claude reads the saved outputs from the .ipynb.
- CSVs are uploaded to Colab `/content`. Outputs are written to `/content/submissions/`.
  - These are lost when the runtime disconnects.
  - Browser download doesn't fire in VS Code: download via the Colab sidebar panel.
- The runtime reported `GPU: none` (CPU only) even though a T4 was intended. Switch the runtime type if a GPU is needed (only useful for XGBoost/LightGBM GPU or PyTorch).
- Colab versions: Python 3.13, pandas 2.2.3, scikit-learn 1.6.1.
- The PC has Python 3.14 + uv but no scikit-learn. Do not use it for training (see above).

## Data facts
- Default rate 38.7% (7,733 / 20,000). Majority-class accuracy = 0.613.
- Missing values (train / unknown are similar):

  | Column | Missing |
  |---|---|
  | education_level | 16% |
  | marital_status | 12% |
  | monthly_expenses | 9% |
  | years_employed | 8% |
  | account_balance | 7% |
  | income | 6% |
  | num_dependents | 5% |

- Never drop rows from the unknown set: it would misalign the Row IDs.
- Oddity: `monthly_expenses × 12` is often greater than `income`, so the units are unclear (the PDF says income is "annual or monthly"). Be careful with ratio features and mention this in the report.
- `application_year` duplicates the year in `application_date`.
- The data contains no negative values and no extreme ages or credit scores.

## Stage 1 — baseline (done)
Pipeline:
- Drop `application_date`.
- Numeric columns: median imputation + StandardScaler.
- Categorical columns: fill missing with a `'Missing'` category + one-hot encoding (`handle_unknown='ignore'`).
- Stratified 80/20 hold-out, `random_state=42`.
- For submission: refit on all 20k rows, predict the unknown set, and run the format asserts against the sample file.

| Model | Params | Hold-out acc | F1 | ROC-AUC | Kaggle public |
|---|---|---|---|---|---|
| Decision Tree | max_depth=8, min_samples_leaf=20 | 0.811 | 0.743 | 0.846 | 0.81409 |
| KNN | k=15 | 0.734 | 0.573 | 0.785 | 0.73761 |
| Random Forest | 300 trees, min_samples_leaf=5 | 0.828 | 0.762 | 0.861 | **0.82761** |
| SVM | RBF, C=1, gamma=scale | 0.794 | 0.709 | 0.836 | 0.78314 |
| MLP | (64,32), early_stopping | 0.786 | 0.699 | 0.835 | 0.78171 |

Submission files: `submission_1_decision_tree.csv` … `submission_5_neural_net.csv`.

## Observations → Stage 2 plan (maximise score)
1. **All models under-predict defaults.** They predict 25–36% defaults against 38.7% actual, with recall 0.46–0.72. Tune the decision threshold and class weights for accuracy.
2. **A shallow tree nearly matches the forest**, so a few strong threshold-style features probably drive default. Prioritise feature engineering:
   - loan / income
   - expenses×12 / income
   - loan / duration (a monthly payment estimate)
   - balance / loan
   - missing-value flags
   - application month / weekday
   - credit-score bands
3. Add gradient boosting (HistGradientBoosting / XGBoost / LightGBM) and Logistic Regression as an interpretable reference.
4. Tune each model with stratified 5-fold CV (GridSearch/RandomizedSearch), and keep parameter tables for the report.
5. Choose the final model on its CV estimate, not on the public leaderboard.
6. Keep notes for the GenAI statement. This session used Claude Code for:
   - reading the brief and planning
   - writing the notebook code
   - interpreting results
   - writing these hand-over notes
