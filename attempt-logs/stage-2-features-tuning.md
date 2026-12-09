# Stage 2 - Feature engineering and tuned tree models (FROZEN 2026-12-08)

## Goal
Beat the Stage 1 Random Forest (Kaggle public 0.82761) with better features and tuned tree models, choosing models on 5-fold CV, not on the public leaderboard.

## Plan / method (notebook cells 9–18)
| Cell | Content |
|---|---|
| 9 | Imports, stratified 5-fold splitter (`random_state=42`), xgboost check |
| 10 | Diagnostics: expenses/income ratio, employment status vs income, default rate when a value is missing vs present |
| 11 | `add_features()`: 5 missing flags, loan_to_income, expense_to_income (no ×12), monthly_payment, payment_to_income, balance_to_loan, app_month, app_weekday. Preprocessing for each model. Baseline RF re-scored on the same folds. |
| 12 | `run_stage2()`: RandomizedSearchCV (accuracy) → out-of-fold probabilities → threshold → hold-out check on the Stage 1 split |
| 13 | Model 6: Random Forest v2 (12 search tries) |
| 14 | Model 7: HistGradientBoosting (25 tries; native NaN and categories) |
| 15 | Model 8: XGBoost (20 tries) |
| 16 | Results table + best parameters |
| 17 | Top 15 feature importances (RF v2) |
| 18 | Submissions only for models with CV gain ≥ 0.005 over the baseline (`FORCE_SUBMIT` to override) |

## Why these methods (Claude's reasoning, 2026-12-08)
Each choice is tied to the Stage 1 evidence it rests on.

| Method | Why it was chosen | Evidence from Stage 1 / data |
|---|---|---|
| **Focus on Random Forest** | Best model so far, and a tree type suits this data | RF 0.828 > DT 0.811 > SVM 0.794 > MLP 0.786 > KNN 0.734; trees beat smooth-boundary models |
| **Ratio features** (loan/income, payment/income, balance/loan) | A tree splits one column at a time. "Loan is large for this income" needs many raw splits but only one split on a ratio. | A shallow tree is close to RF, so the signal is a few threshold rules, and ratios turn such rules into single splits |
| **expense/income without ×12** | Monthly expenses × 12 would often exceed income, which is implausible | First rows: expenses ≈ 20–33% of income, so it looks yearly. Checked over all rows in cell 10 |
| **Missing-value flags** | Median imputation hides which values were missing; a flag keeps that information in case it carries signal | 5–16% missing in 7 columns. Cell 10 tests whether default rate differs when a value is missing |
| **app_month, app_weekday** | Cheap to test; `application_date` was dropped in Stage 1 without testing | Expected weak; kept only if importance shows otherwise |
| **Stratified 5-fold CV on all 20k rows** for selection | Uses all data and gives a mean ± std instead of one noisy split | Kaggle public uses about 10.5k rows with about ±0.006 noise; one 80/20 split has similar noise |
| **Baseline RF re-scored on the same folds** | A fair comparison: same folds, only the features and parameters change | Hold-out 0.828 and CV are on different splits and can't be compared directly |
| **RandomizedSearchCV**, small n_iter | Covers the parameter space more efficiently than a full grid within the CPU budget | Colab CPU has about 2 cores; one RF fit takes about 50 s |
| **RF search space:** max_depth, min_samples_leaf, max_features | These control bias vs variance in a forest. `max_features` matters most: the default 'sqrt' sees about 4 of 18 features per split. | If 2–3 features dominate, many splits never see them, which is why 0.3 and 0.5 are tested |
| **Threshold from out-of-fold probabilities**, only moved if ≥ 0.002 better | All models predict fewer defaults than the actual rate; this tests whether that costs accuracy. The 0.002 margin avoids chasing noise. | Predicted default rate 0.25–0.36 vs actual 0.387 |
| **Gate: CV gain ≥ 0.005 to earn a submission** | Saves the daily submission quota for real improvements | 0.005 ≈ public-leaderboard noise; gains smaller than this can't be seen on Kaggle |
| **Hold-out check on the Stage 1 split** | Gives precision, recall, F1, ROC-AUC and a confusion matrix comparable with the Stage 1 table (the report needs at least 3 measures) | Same split as Stage 1 (asserted in cell 11) |

## Ideas considered and not used
| Idea | Raised by | Outcome | Reason |
|---|---|---|---|
| Soft-voting / stacking ensemble | Claude | **Rejected by user** | User: combining different models is "somewhat cheating" |
| HistGradientBoosting, XGBoost | Claude | Tested in Stage 2 | The user clarified that additional model families are eligible. See results below. |
| Seed / fold averaging | Claude | **Rejected by user** | User counts averaging copies of one model as an ensemble |
| Switch to GPU runtime | User | Not done | RF/HGB are CPU-only; data too small for a GPU; switching restarts the runtime |
| TabPFN (pre-trained tabular transformer) | Claude | Not used | Not one of the 5 types; needs a GPU; averages internally |
| SMOTE / resampling | Claude (as an anti-pattern) | Not used | 39/61 split isn't badly imbalanced; resampling usually lowers accuracy |
| Optuna (Bayesian tuning) | Claude | Not used yet | Would save time, but adds a dependency; RandomizedSearch is enough for now |
| Hybrid credit scorecard + HGB | User revisited the scorecard idea. Codex suggested HGB as its partner. | **Reserve option.** The user asked to note the idea. Both submission slots remain open. | If revisited, learn weight-of-evidence bins and logistic weights inside the training folds. Supply out-of-fold scorecard predictions to HGB and compare the scorecard, HGB and hybrid on identical outer folds. |
| Find the data generator's rules (default rate by feature bins, partial dependence) | Claude | Proposed for Stage 3 | Every model has AUC ≈ 0.86, so the limit is the information in the features, not the algorithm |

## Decisions (user)
| Date | Decision | Reason |
|---|---|---|
| 2026-12-08 | Stay on the Colab CPU runtime, no GPU | scikit-learn RF/HGB are CPU-only; with 20k rows a GPU gives no speed-up. Search sizes kept small for about 2 CPU cores. |
| 2026-12-08 | **No ensembles that combine different models** (voting/stacking/blending) | User considers them "somewhat cheating" for this exercise. Model 8 changed from a soft-voting ensemble to XGBoost alone. |
| 2026-12-08 | Freeze Stage 1 (commented out) and keep a log per stage | Keeps Run All from retraining old stages; keeps the history documented |
| 2026-12-08 | Additional model families may be considered. | The user corrected the earlier five-family attribution. The completed run includes both boosting models. |

## Debate / predictions before running (2026-12-08)
Written before the run so the results can confirm or refute them.

| Quantity | Prediction |
|---|---|
| Baseline RF 5-fold CV | 0.823–0.830 |
| RF v2 | +0.002 to +0.008 over baseline (may fail the gate) |
| HGB | +0.006 to +0.015, most likely best |
| XGBoost | within ±0.003 of HGB |
| Threshold | 0.5 or 0.45–0.48 |
| Top features | credit_score, debt_to_income_pct, income / loan_to_income, employment_status |
| Missing flags | about zero importance (missing values look random) |
| Best Kaggle public | about 0.835–0.845 |
| Chance at least one model passes the gate | about 60–65% |

**Arguments against the plan:**
- DTI may already contain what the ratios add.
- Missing flags are useless if values were blanked at random.
- Picking the best of many random settings overstates CV by about 0.002–0.004.
- HGB and XGBoost are near-duplicates.
- Label noise caps accuracy at about 0.85.

## Run log
| Date | What | Notes |
|---|---|---|
| 2026-12-08 | First Stage 2 draft added to the notebook | **Lost:** the user re-ran Stage 1 in an open VS Code tab and saved it, which overwrote the file. Rebuilt the same day. Lesson: use *Revert File* before running after Claude edits (see INSTRUCTIONS.md §3). |
| 2026-12-08 | Stage 2 rebuilt, Stage 1 frozen, shared cell 5b added | Not yet run |
| 2026-12-08 | Run All started (CPU runtime) | Cell 13 (RF v2) took over 28 min, not the 10–15 min estimated: 66 forest fits × about 50 s ÷ 2 cores. User asked about switching to GPU; answer was no (RF/HGB are CPU-only; switching would restart the runtime). |
| 2026-12-08 | Completed run inspected in the open Cursor notebook | Cells 11–18 contained results and three prediction files had been exported. At inspection the on-disk notebook lacked these outputs. |
| 2026-12-08 | Recorded Kaggle public scores for submissions 6–8 and froze Stage 2. | The user's Kaggle screenshot shows all three filenames and their completed scores. Model 7 (HGB) led at 0.86200. |

## Results
Validation metrics came from the completed Colab notebook. CV gives the mean and standard deviation across five folds. The hold-out rows also participated in parameter selection. Kaggle public scores for models 6–8 came from the user's submission screenshot.

| # | Model | CV acc | Threshold | Hold-out acc | F1 | ROC-AUC | Kaggle public |
|---|---|---|---|---|---|---|---|
| ref | Baseline RF (Stage 1) | 0.8235 ± 0.0026 | 0.50 | 0.828 | 0.762 | 0.861 | 0.82761 |
| 6 | RF v2 | 0.8457 ± 0.0019 | 0.50 | 0.8530 | 0.8043 | 0.8718 | 0.85590 |
| 7 | HGB | 0.8535 ± 0.0013 | 0.50 | 0.8652 | 0.8206 | 0.8723 | **0.86200** |
| 8 | XGBoost | 0.8492 ± 0.0026 | 0.50 | 0.8562 | 0.8062 | 0.8716 | 0.85561 |

## Findings
HGB led this run by 0.0043 CV accuracy over XGBoost and by 0.0078 over RF v2. All three models kept a threshold of 0.50. HGB and XGBoost differed on 400 of the 15,000 unknown rows. Their predictions alone cannot identify which model got those rows right.

## Carried into Stage 3
The original Stage 3 plan below proposed variants of the other four required models. Its score ranges were forecasts.

| Model | Technique | Expected |
|---|---|---|
| Decision Tree | ratio features + `ccp_alpha` pruning tuned with CV | 0.811 → about 0.815–0.825 |
| SVM | log-transform skewed money columns + C/gamma on a log grid (search on a 10k sample) | 0.783 → about 0.80–0.82 |
| MLP | log transform + tune size, alpha, learning rate | 0.782 → about 0.80–0.82 |
| KNN | top 6–10 features from RF + larger k + distance weighting | 0.738 → about 0.78–0.80 |

**Two remaining submissions, brainstorming only (2026-12-08).** Codex proposes testing an Explainable Boosting Machine on financial inputs and ratios, comparing individual feature effects with a few pairwise interactions. A second candidate keeps the Stage 2 HGB as a control and tests better financial inputs: an expense-based estimate where income is missing, followed by recomputation of loan-to-income, and risk bands for variables with abrupt changes in observed default rates. Estimate the income multiplier and any label-informed cuts within training folds. Compare the two feature changes separately and together. Use matched five-fold accuracy against the strongest reference before spending a slot. The scorecard hybrid remains a reserve option.

- In the labelled CSV, observed defaults rose from 26.1% among 394 rows with debt-to-income from 34% to below 35%, to 47.8% among 335 rows from 35% to below 36%. This motivates testing step effects. The rates describe the training data.
- A masked-income check used complete even-positioned training rows to estimate median income and the median income/expenses multiplier (4.268), then predicted income on 8,520 complete odd-positioned rows. Median absolute percentage error was 38.4% for median income and 19.9% for expenses times the multiplier. Expenses are observed for 1,129 training rows and 783 unknown rows with missing income. Classification gains still need five-fold validation.
