# Handout 02 - All models trained; next is the Kaggle wrap-up and the report (2026-12-09)

Hand-over notes so a new session can continue straight away. Read `INSTRUCTIONS.md` first (rules, standing decisions, stage index), then this file. Task, deliverables and data facts are in `handout-01-baseline.md`.

## Where things stand
- **Modelling is finished.** Stage 6 (submission 14) was the last Kaggle submission the user planned ("This will be the final submission").
- Stages 1–5 are frozen. **Stage 6 is run but not frozen**: it waits for the Kaggle public score of 14.
- The notebook `ida_a3_26226403.ipynb` (51 cells) was run headless on 2026-12-09 with no errors. Its Stage 6 cells hold live outputs.
  - Setup cells: 1–5e.
  - Cell 5d: shared Stage 4 definitions.
  - Cell 5e: the Stage 5 scorecard classes.

## Every submission
| # | File | Model | CV accuracy | Kaggle public |
|---|---|---|---:|---:|
| 1 | submission_1_decision_tree.csv | Decision Tree (baseline) | | 0.81409 |
| 2 | submission_2_knn.csv | KNN (baseline) | | 0.73761 |
| 3 | submission_3_random_forest.csv | Random Forest (baseline) | hold-out 0.828 | 0.82761 |
| 4 | submission_4_svm.csv | SVM (baseline) | | 0.78314 |
| 5 | submission_5_neural_net.csv | MLP (baseline) | | 0.78171 |
| 6 | submission_6_rf_v2.csv | RF v2 (engineered features, tuned) | 0.8457 | 0.85590 |
| 7 | submission_7_hgb.csv | HistGradientBoosting | 0.8535 | **0.86200** (best public) |
| 8 | submission_8_xgb.csv | XGBoost | 0.8492 | 0.85561 |
| 9 | submission_9_catboost.csv | CatBoost | 0.8480 | 0.85123 |
| 10 | submission_10_band_svm.csv | Financial risk-band linear SVM | 0.8437 | 0.84857 |
| 11 | submission_11_knn_v2.csv | KNN v2 (nested CV) | 0.7853 | 0.77409 |
| 12 | submission_12_dt_v2.csv | Decision Tree v2 (nested CV) | 0.8344 | 0.84057 |
| 13 | submission_13_scorecard_rf.csv | Credit scorecard → Random Forest (Stage 5) | 0.8570 | 0.85990 |
| 14 | submission_14_scorecard2_rf.csv | **Scorecard v2 → Random Forest (Stage 6, flagship)** | **0.8597** (best CV) | pending |

CV numbers from Stage 2 on use the same 5 folds (StratifiedKFold, shuffle, seed 42). Stages 4–6 use nested CV.

## Open items, in order
1. **The user submits 14 and sends the public score.** Then:
   - record it in the Stage 6 markdown cell, `attempt-logs/stage-6-scorecard-v2.md` and the stage index
   - freeze Stage 6 (comment out cells s6-setup, s6-compare and s6-final with their recorded output; nothing later needs their code)
   - mark the title-cell row as frozen
2. **Kaggle final selection** (the user ticks this on Kaggle). Claude recommended **14 + 7**: 14 is best by CV, and 7 is a different model family with the best public score. 13 is too close to 14 (303 rows differ) to be a useful hedge.
3. **Final deliverable CSV** `ida_a3_26226403.csv`: a **byte copy** of the submitted file the user picks as their best model, never a refit (`INSTRUCTIONS.md` §3.6). The user has not decided yet.
   - 14 is the best model by CV.
   - 7 has the best public score.
   - The brief asks for "the best model on Kaggle", so ask the user which reading they want.
4. **Report** `ida_a3_26226403.pdf`, about 15 pages. It needs:
   - the problem
   - preprocessing
   - the approach
   - every model with its parameters and results, and its Kaggle score
   - the best model compared with ≥ 3 evaluation measures
   - a code appendix
   - a GenAI statement with prompt and output screenshots
5. **Optional:** the evaluation tools are already computed per stage (accuracy, precision, recall, F1, ROC-AUC, confusion matrix, McNemar tests, fold accuracies). A single comparison table and figure across all models can be built from the stage CSVs.

## Material for the report (all on disk)
- **Business story and breakpoints:**
  - `attempt-logs/stage-5-scorecard-rf.md` (business framing, information value, breakpoints, fairness)
  - `submission/stage5/` (information_value.csv, breakpoint_stability.csv, industry_rule_check.csv, figures 01–06)
- **Flagship (Stage 6):**
  - `attempt-logs/stage-6-scorecard-v2.md`
  - `submission/stage6/`:
    - stage6_cv_summary.csv, stage6_fold_accuracy.csv
    - scorecard_v2_points_table.csv, breakpoints_v1_vs_v2.csv
    - credit_x_dti_default_rate.csv, permutation_importance.csv, worked_examples.csv
    - figures 07 (risk bands), 08 (credit × DTI cells) and 09 (permutation importance)
- **Out-of-fold probabilities** for every Stage 2–6 model: `submission/stage4/stage4_oof_probabilities.npz`, `submission/stage5/stage5_oof_probabilities.npz`, `submission/stage6/stage6_oof_probabilities.npz`. Use them for ROC curves and confusion matrices.
- **Key findings:**
  - Representation beats algorithm: the scorecard features lift a plain RF from 0.846 to 0.860.
  - The risk breakpoints are round numbers: credit score 580/650, DTI 35/45, about 2 years employed, 6 previous loans, loan/income 0.8/1.2.
  - Credit × DTI is strongly non-additive: credit ≤ 580 with DTI > 35% defaults 86–88% of the time.
  - Demographics carry no signal (information value ≤ 0.005). Gender is excluded for fairness.
  - Label noise caps every strong model at about 0.86.
  - Public-board gaps under about 0.006 are noise.

## Things a new session must know
- **Run notebooks with:**
  `D:/Code/School/DA/.venv/Scripts/python.exe tools/run_notebook.py ida_a3_26226403.ipynb .`
  (kernel `ida-a2`; a whole-notebook run takes about 11 min because Stage 6 is still live).
- **Notebook and Stage 5/6 backups are in Claude's temporary scratchpad and may be gone.** A full pre-Stage-6 copy is not in the project.
- **The user sometimes has the notebook open in VS Code.** Remind them to use *Revert File* after Claude writes it.
- **The `submissions/` folder** (with an s) is an empty leftover from 2026-12-08. The real folder is `submission/`.
