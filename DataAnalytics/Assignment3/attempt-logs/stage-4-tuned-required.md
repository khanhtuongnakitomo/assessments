# Stage 4 - Tuned required classifiers: KNN, MLP, Decision Tree (FROZEN 2026-12-09)

## Goal
Use the last two Kaggle submissions on the report's biggest gap. KNN, the neural network and the decision tree only had untuned Stage 1 versions (Kaggle public 0.73761, 0.78171, 0.81409). The brief rewards trying different settings for each method and choosing the best in a principled way.

## Decisions (user)
| Date | Decision | Reason |
|---|---|---|
| 2026-12-08 | Run locally from now on (kernel Python (IDA A2), `D:\Code\School\DA\.venv`) | User's choice. 12 cores; 5-fold HGB CV takes 7 s vs minutes on Colab |
| 2026-12-08 | Two submissions remain; Claude prepares the plan, runs the stage and reports when finished | User handed off execution ("handle the problem for me and running") |

Assumptions Claude made because the user had not answered yet (see the last section):
- "2 more submissions" means the total left, not just today's quota.
- Boosting stays allowed as the final model, following INSTRUCTIONS.md (HGB is already submitted).

## Why each method (Claude's reasoning, with evidence)
| Method | Why | Evidence |
|---|---|---|
| Spend both slots on required families, none on HGB variants | Four challengers in a row lost to HGB (HGB v3 +29 net, EBM −99, CatBoost −110, band SVM −197). All strong models sit at ROC-AUC ≈ 0.86 | Stage 3 logs |
| Nested CV (outer = the Stage 2–3 folds, inner = 3-fold RandomizedSearchCV) | Stage 2 searched and scored on the same folds, which overstates CV by about 0.002–0.004. Nested CV is affordable locally | Stage 2 "arguments against the plan" |
| Re-score each Stage 1 model on the same folds | Gains must be measured on identical rows; Stage 1 only had an 80/20 hold-out | Stage 1 log |
| KNN: log1p on money columns, mutual-information selection (k 5–30) inside the pipeline, tune k / weights / metric | KNN weighs every column equally in its distance; one-hot columns and skewed scales hurt it most. Selecting inside the pipeline avoids selection leakage | Stage 1 finding 3 (KNN 0.734) |
| MLP: log1p, standard vs normal-quantile scaling, tune size / alpha / learning rate / batch, early stopping, one seed | Gradient training is sensitive to skewed inputs and needs tuned regularisation. One seed because the user rules out seed averaging | Stage 1 MLP 0.786; INSTRUCTIONS standing decisions |
| DT: ratio features + tuned depth, leaf size, criterion, `ccp_alpha` | Ratios turn "loan is large for this income" into one split; pruning controls overfitting | Stage 1 finding 1; Stage 2 ratio features |
| Fixed 0.5 threshold | Stage 2–3 never found a better cut for accuracy | Stage 2 results (threshold 0.50 for all) |

## Submission rule (fixed before the run)
A family is eligible if:
- its nested-CV accuracy beats its own Stage 1 version by at least 0.005, and
- its predicted default rate on the unknown set is between 0.30 and 0.40.

The two eligible families with the largest gain become `submission_11_*` and `submission_12_*`. Final parameters come from the same search, run on all 20,000 rows with the five outer folds. The third family is reported as a tuning study (and submitted later if a slot appears).

## Ideas considered and not used
| Idea | Raised by | Outcome | Reason |
|---|---|---|---|
| Another HGB/boosting variant for a slot | Claude | Not used | Expected gain is below the ±0.006 public noise |
| Tuned RBF SVM | Claude | Not used | The risk-band SVM (0.8437 CV, 0.84857 public) already gives SVM a tuned version |
| HGB v3 submission (+29 net) | Claude | Not used | The gain is within noise |
| Seed averaging for MLP | Claude | Not used | The user counts it as an ensemble |

## Run log
| Date | What | Notes |
|---|---|---|
| 2026-12-08 | Smoke test of setup cells 1–5c on the local kernel | 13.5 s. HGB control 17,063/20,000 locally (Colab 17,070); local refit vs `submission_7_hgb.csv`: 14,911/15,000 rows agree |
| 2026-12-08 | Quick-mode test of Stage 4 on a copy (2 search tries, fold 1 only) | Whole pipeline ran in 37 s, including refits, format checks and the selection rule |
| 2026-12-08 | Stage 3B frozen, Stage 4 cells added, notebook kernel set to Python (IDA A2) | Backup of the pre-Stage-4 notebook kept in Claude's scratchpad |
| 2026-12-08 | Full Stage 4 run (headless, local, whole notebook) | Finished in 5.7 min with no errors (nested CV 4.0 min, final refits 1.7 min). Outputs were saved into the notebook. Files are in `submission/stage4/` |
| 2026-12-08 | Files checked | `submission_11_knn_v2.csv` and `submission_12_dt_v2.csv`: 15,000 rows, correct header, row IDs identical to the sample. Each is byte-identical to its candidate file |

## Results
Nested five-fold CV, threshold 0.5, all models on the same 20,000 rows. The HGB control is the local re-run (17,063 correct; 17,070 on Colab).

| Model | Correct | Accuracy | Precision | Recall | F1 | ROC-AUC | Gain vs Stage 1 | Fixed / regressed vs HGB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Stage 2 HGB control | 17,063 | 0.85315 | 0.842 | 0.764 | 0.801 | 0.862 | | 0 / 0 |
| KNN Stage 1 | 14,485 | 0.72425 | 0.725 | 0.462 | 0.564 | 0.772 | | 694 / 3,272 |
| **KNN v2** | 15,706 | 0.78530 | 0.774 | 0.628 | 0.694 | 0.830 | **+0.0611** | 460 / 1,817 |
| MLP Stage 1 | 15,492 | 0.77460 | 0.740 | 0.644 | 0.688 | 0.817 | | 558 / 2,129 |
| MLP v2 | 15,671 | 0.78355 | 0.756 | 0.649 | 0.699 | 0.815 | +0.0090 | 599 / 1,991 |
| DT Stage 1 | 16,171 | 0.80855 | 0.799 | 0.675 | 0.732 | 0.832 | | 412 / 1,304 |
| **Decision tree v2** | 16,688 | 0.83440 | 0.817 | 0.736 | 0.775 | 0.847 | **+0.0259** | 307 / 682 |

Outer-fold accuracies:
- KNN v2: 0.7855, 0.7885, 0.7770, 0.7948, 0.7808
- MLP v2: 0.7835, 0.7885, 0.7775, 0.7825, 0.7858
- DT v2: 0.8365, 0.8355, 0.8305, 0.8345, 0.8350

Parameters chosen inside the outer folds:
- **KNN:** k = 35 with 6 features in three folds, with k = 54 / 12 features and k = 114 / 8 features in the others. Distance weighting was chosen in every fold, Manhattan distance in four of five.
- **MLP:** varied between (64,), (64, 32) and (64, 64, 32). Quantile scaling was never chosen.
- **DT:** the same in all five folds: entropy, depth 12, leaf 5, ccp_alpha 0.001. This shows the tree's tuning is stable.

Final models (the same search on all 20,000 rows):

| Family | Final parameters | 5-fold CV of final search | Unknown default rate | Rows differing from HGB submission | File |
|---|---|---:|---:|---:|---|
| KNN v2 | 6 MI-selected features, k=35, distance, p=1 | 0.7873 | 0.325 | 2,037 | `submission_11_knn_v2.csv` |
| Decision tree v2 | entropy, depth 12, leaf 5, ccp_alpha 0.001 | 0.8344 | 0.352 | 698 | `submission_12_dt_v2.csv` |
| MLP v2 | (64, 64, 32), alpha 0.0023, lr 0.0012, batch 128, StandardScaler | 0.7845 | 0.325 | 1,868 | `stage4/candidate_mlp_v2.csv` (not submitted) |

**Selection rule outcome.** All three were eligible. KNN v2 (+0.061) and DT v2 (+0.026) had the largest gains and were selected, as the rule fixed before the run required. MLP v2 (+0.009) is reported as a tuning study.

**Kaggle public (2026-12-09, user screenshot):** submission 11 KNN v2 = **0.77409**; submission 12 decision tree v2 = **0.84057**.

## Findings
1. **Representation matters more than algorithm.** The smooth-boundary models stop at about 0.78–0.79 even when tuned (KNN 0.785, MLP 0.784; Stage 1 RBF SVM 0.794 hold-out). The tree models reach 0.83–0.85. The linear SVM reached 0.844 only once it was given threshold indicators (Stage 3B). The signal is made of steps (for example, debt-to-income at 35%), which trees find directly.
2. **KNN gained the most (+0.061)** from feature selection. With only 6 of about 45 columns, the distance stops being dominated by irrelevant one-hot columns. This confirms Stage 1 finding 3.
3. **A single pruned tree comes within 0.019 of HGB** (0.8344 vs 0.8532), with readable rules. This is useful for the "how it solved the problem" part of the report.
4. **The MLP barely improved (+0.009).** With 20k noisy rows and a stepwise signal, extra capacity doesn't help. A possible next idea (no slot left): give the MLP the Stage 3B threshold indicators.
5. **Nested-CV scores of the Stage 1 models are slightly lower than their old hold-out scores** (KNN 0.724 vs 0.734, MLP 0.775 vs 0.786, DT 0.809 vs 0.811). One 80/20 split is noisy, so the report should quote the CV numbers.

## Open questions for the user
1. Is "2 more submissions" the total left, or today's quota (Kaggle resets at 00:00 UTC = 11:00 Sydney)?
2. Confirm boosting is allowed as the final model. The memory note and INSTRUCTIONS.md disagree.

## Kaggle scores and freeze (2026-12-09)
| # | Model | Nested CV | Kaggle public | Public − CV |
|---|---|---:|---:|---:|
| 11 | KNN v2 | 0.7853 | 0.77409 | **−0.011** |
| 12 | Decision tree v2 | 0.8344 | 0.84057 | +0.006 |

- **The decision tree went from 0.81409 to 0.84057 on Kaggle (+0.026)**, matching its CV gain.
- **KNN v2 went from 0.73761 to 0.77409 (+0.036).** It is the first model whose public score fell below its CV: every other model scored 0.003–0.010 above. That is about 2 standard errors. Stage 5 checks which 6 features it used and whether they shift between the training and unknown sets.
- Answers to the open questions: the user went on to plan two more final models, starting with the scorecard → RF hybrid (Stage 5).

**Freeze.** The Stage 4 code cells are commented out with their recorded output. The shared definitions (`s4_features`, the preprocessing helpers, `CV_OUTER`) moved to the new live cell 5d first.
