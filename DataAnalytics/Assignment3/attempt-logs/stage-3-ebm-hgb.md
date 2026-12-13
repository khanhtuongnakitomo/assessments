# Stage 3 - Financial features and classifiers

## Stage 3A - EBM and HGB (FROZEN 2026-12-08)

## Decision and evidence

On 2026-12-08 the user handed off execution of the two proposed experiments. Stage 2 HGB reached 0.8535 five-fold accuracy. The EBM tests whether separate nonlinear feature effects and a small number of interactions can capture the observed changes in default rates. The HGB experiment tests the value of recovering some missing income information and explicitly representing risk bands. The previous log records the default-rate comparisons and masked-income experiment motivating these choices.

The scorecard hybrid is a reserve option at the user's request. CatBoost was considered. The two selected experiments test the financial representation and additive model structure directly.

## Evaluation and export

- Use five stratified outer folds with seed 42. Re-evaluate the fixed Stage 2 HGB control on the same rows.
- An inner stratified 75/25 split in each training fold selects the HGB treatment (income proxy, risk bands, or both) and EBM treatment (individual effects or three interactions). The control also receives an inner score for comparison.
- Fit the expense multiplier and supervised bin boundaries in the corresponding training partition. Keep original missingness flags. Use a fixed 0.50 threshold for all models.
- Report fold scores, pooled accuracy, precision, recall, F1, ROC-AUC, confusion matrices, and paired fixes and regressions against HGB. A family earns an export when fixes exceed regressions by at least 100 over the 20,000 validation predictions. The qualifying family repeats the variant selection on all training data before fitting the final classifier.
- Use the Colab CPU runtime and InterpretML. The notebook caches each completed outer family/fold in the runtime. Its final archive contains metrics and only qualifying Kaggle CSVs. Public Kaggle scores must be recorded separately after submission.

## Run log

| Date | Action | Outcome |
|---|---|---|
| 2026-12-08 | Saved the open Stage 2 notebook before editing. | Checked for Stage 2 result and export outputs on disk. Backed up the executed notebook and verified that all original stored outputs and Stage 1 cells survived the Stage 3 update. |
| 2026-12-08 | Added Stage 3 to the shared notebook and checked Python syntax. | Prepared for Colab. Desktop control stopped for the turn during a Firefox access check. The experiment had not started at this point. |
| 2026-12-08 | Started the prepared notebook in the existing Colab CPU session through Cursor. | Confirmed 20,000 labelled rows and 15,000 unknown rows. The dependency and model-definition cells completed. Fold 1 compared all HGB feature variants and began the outer validation fit. |
| 2026-12-08 | Verified the user's completed Colab output. | The output contained fold 5, the three pooled result lines and the end-of-bundle marker. The three confusion matrices each sum to 20,000. Their correct counts reproduce the paired gains and export decisions. The copied view truncated part of the encoded archive. |

## Five-fold results

| Model | Correct / 20,000 | Accuracy | F1 | ROC-AUC | Fixed vs control | Regressed vs control | Net |
|---|---:|---:|---:|---:|---:|---:|---:|
| Stage 2 HGB control | 17,070 | 0.85350 | 0.80138 | 0.86223 | 0 | 0 | 0 |
| HGB v3 | 17,099 | 0.85495 | 0.80360 | 0.86230 | 140 | 111 | +29 |
| EBM | 16,971 | 0.84855 | 0.79246 | 0.85876 | 399 | 498 | −99 |

HGB v3 improved accuracy in four of five outer folds. Its net gain of 29 fell 71 short of the 100 needed for export. EBM scored below the control on all five folds. Both challengers returned `eligible=False`. This run generated no Stage 3 submission CSV and consumed no Kaggle slot.

The complete results archive has since been verified in the saved notebook, including all 15 fold records, the pooled confusion matrices and the absence of qualifying CSVs.

## Stage 3B - CatBoost and risk-band SVM (FROZEN 2026-12-08)

On 2026-12-08 the user supplied the public scores for submissions 6–8 and requested a Stage 3 continuation for the two remaining slots. Stage 2 HGB leads the public scores at 0.86200 and remains the fixed classifier used for paired validation. The public leaderboard is not queried during training.

| Candidate | Experiment and reason |
|---|---|
| CPU CatBoost | Compare depth 4 with 500 boosting iterations against depth 6 with 650. Stage 2 favored boosted trees. CatBoost's symmetric trees provide a different treatment of feature interactions. Use four categorical columns natively with explicit missing categories, plus financial values, ratios and missingness. |
| Risk-band linear SVM | Encode numeric predictors as cumulative threshold indicators with supervised splits learned on the fitting partition. Compare additive indicators against three prespecified pairwise interactions. This gives the margin-based classifier a representation suited to the abrupt observed changes in credit score, debt-to-income and employment tenure. |

Both candidates estimate the missing-income multiplier on the fitting rows. The family and its two settings are fixed before the run. Each outer fold uses the same stratified inner 75/25 split for variant selection. Fit the selected variant on the full outer training partition and report performance on the held-out fold. Compare both candidates with the Stage 2 HGB on identical rows. Band-SVM uses its native zero decision-margin cutoff, represented as a score of 0.5.

Keep the existing export requirement of 100 net additional correct classifications across 20,000 labelled rows. Refit qualifying families on all labelled rows and validate their 15,000 predictions against the sample format. If both qualifying families predict identical labels on every unknown row, keep one CSV. The notebook prints the run directory and writes a ZIP with the metrics and qualifying files. The scorecard hybrid remains a reserve option.

**Run log, 2026-12-08.** The Colab CPU run completed all five folds in 237.92 seconds. The archive is saved in `submission/stage3b_results.zip`.

**Preparation checks.** The notebook passed format and Python syntax checks. Synthetic data exercised both SVM variants and the HGB control with missing values and unseen categories. Simulated validation scores checked the 99/100 boundary, zero and two qualifying exports, duplicate suppression and recovery of sample-aligned CSVs from the ZIP.

### Paired five-fold results

| Model | Correct / 20,000 | Accuracy | F1 | ROC-AUC | Fixed vs HGB | Regressed vs HGB | Net |
|---|---:|---:|---:|---:|---:|---:|---:|
| Stage 2 HGB control | 17,070 | 0.85350 | 0.80138 | 0.86223 | 0 | 0 | 0 |
| CatBoost | 16,960 | 0.84800 | 0.79167 | 0.86042 | 340 | 450 | −110 |
| Risk-band linear SVM | 16,873 | 0.84365 | 0.78537 | 0.85836 | 467 | 664 | −197 |

Both candidates scored below HGB on all five folds. Neither reached the 100 additional correct predictions needed for automatic export. The archive contains only `stage3b_results.json`. The user subsequently requested Kaggle-format predictions for both candidates. Their public leaderboard scores are pending.

The requested Colab refit selected the medium CatBoost and the additive risk-band SVM. Each model trained on all 20,000 labeled rows. The local files `submission/submission_9_catboost.csv` and `submission/submission_10_band_svm.csv` match the Colab checksums and the sample's 15,000 ordered IDs. CatBoost predicted 5,152 defaults and the SVM predicted 5,186. The files differ on 714 rows.

### Kaggle public scores and freeze (2026-12-08)

The user's Kaggle screenshot shows both files complete:

| # | File | CV accuracy | Kaggle public | Public − CV |
|---|---|---:|---:|---:|
| 9 | `submission_9_catboost.csv` | 0.84800 | 0.85123 | +0.003 |
| 10 | `submission_10_band_svm.csv` | 0.84365 | 0.84857 | +0.005 |

**Findings.**
- The Kaggle ranking of all five Stage 2–3 submissions matches their CV ranking: HGB > RF v2 ≈ XGBoost > CatBoost > band SVM. The only swap is RF v2 and XGBoost, which are 0.0003 apart on Kaggle. This supports choosing models on 5-fold CV instead of the leaderboard.
- Public scores are 0.003–0.010 above CV for every submission. Expect the private score to sit nearer CV.
- Both files missed the paired export rule and were submitted only so the report has a Kaggle score for every described model. The report should say so.

**Freeze.** The notebook's Stage 3B code cells are commented out with their recorded Colab output. The base64 archive output was removed (it held CSV copies already saved in `submission/`). The Stage 3B markdown now holds the results table with the Kaggle scores. Work continues in Stage 4 (`stage-4-tuned-required.md`), which runs locally.
