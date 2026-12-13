# Stage 1 - Baseline (FROZEN 2026-12-08)

## Goal
Train the 5 required classifiers with one simple, shared pipeline. Get a hold-out score and a Kaggle score for each, to serve as the reference for later stages.

## Plan / method
- Drop `application_date`; `application_year` already holds the year.
- Numeric columns: median imputation + StandardScaler.
- Categorical columns: missing values become a `'Missing'` category, then one-hot encoding (`handle_unknown='ignore'`).
- Stratified 80/20 hold-out, `random_state=42`.
- Submission: refit on all 20k rows, predict the unknown set, run the format checks.

## Decisions (user)
| Decision | Reason |
|---|---|
| Run on Colab inside VS Code, not a local venv | User's environment choice |
| Submit all 5 baseline models to Kaggle | The report needs a Kaggle score for every model |
| Ignore `image.png` (`ID,TARGET` template) | It is Kaggle's generic template, not this competition's format |

## Run log
| Date | What | Notes |
|---|---|---|
| 2026-12-08 | First Run All on Colab | CPU runtime (no GPU detected). SVM was the slowest at about 20s. All asserts passed. |
| 2026-12-08 | 5 Kaggle submissions | All accepted. Used the whole daily quota. |
| 2026-12-08 | Re-run of Stage 1 by the user | Same results. Saving this tab overwrote the first Stage 2 draft, which was then rebuilt. |
| 2026-12-08 | Stage frozen | Code cells 6–8 commented out; shared definitions moved to cell 5b |

## Results
| Model | Parameters | Hold-out acc | Precision | Recall | F1 | ROC-AUC | Kaggle public |
|---|---|---|---|---|---|---|---|
| Decision Tree | max_depth=8, min_samples_leaf=20 | 0.811 | 0.783 | 0.707 | 0.743 | 0.846 | 0.81409 |
| KNN | n_neighbors=15 | 0.734 | 0.755 | 0.462 | 0.573 | 0.785 | 0.73761 |
| **Random Forest** | 300 trees, min_samples_leaf=5 | **0.828** | 0.816 | 0.716 | 0.762 | 0.861 | **0.82761** |
| SVM | RBF, C=1, gamma='scale' | 0.794 | 0.782 | 0.648 | 0.709 | 0.836 | 0.78314 |
| MLP | (64, 32), early_stopping | 0.786 | 0.768 | 0.642 | 0.699 | 0.835 | 0.78171 |

- Majority-class accuracy: 0.613.
- Predicted default rate on the unknown set: DT 0.320, KNN 0.248, RF 0.324, SVM 0.312, MLP 0.364. The actual training rate is 0.387.
- Files: `submission/submission_1_decision_tree.csv` … `submission_5_neural_net.csv`.

## Findings
1. **Tree models win.** A depth-8 tree (0.811) is close to a 300-tree forest (0.828), so a few threshold-style rules drive default.
2. **SVM and MLP lose to plain trees.** The boundary is not smooth; tree-based methods suit this data.
3. **KNN is weak (0.738).** One-hot columns mixed with scaled numbers distort its distances.
4. **ROC-AUC is about 0.86 for the good models.** The remaining errors are probably noise in the data (FN 440 > FP 250 for RF).
5. **All models predict fewer defaults than the actual rate.** Not necessarily wrong for accuracy; to be tested with threshold tuning.
6. **Kaggle public score ≈ hold-out accuracy (±0.01).** The metric behaves like accuracy.

## Data notes found in this stage
- **`monthly_expenses` is about 20–33% of `income`** in the first rows. It looks like a yearly figure, so expenses×12 / income would be wrong. To be checked in Stage 2, cell 10.
- **Some rows are inconsistent:** e.g. an Unemployed applicant with 233k income, a PhD at 23, a Retired person with 0 years employed. The data looks synthetic with noise, so there is an accuracy ceiling.
- **`debt_to_income_pct` ≠ loan / income.** It measures existing debt.
- **The missing rates (5–16%) are suspiciously neat**, which suggests values were blanked at random.

## Carried into Stage 2
Feature engineering (ratios, missing flags, date parts); gradient boosting; 5-fold CV selection; threshold tuning on out-of-fold predictions. Still to do later: tune the 4 weaker required models (DT, KNN, SVM, MLP) for the report.
