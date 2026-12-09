# Instructions: how this project is run

UTS 31250 Introduction to Data Analytics, Assignment 3. Student ID 26226403.
This is the working rulebook for the project. Results and decisions for each stage are in the stage logs listed below.

## 1. Files

| File | What it is |
|---|---|
| `ida_a3_26226403.ipynb` | The one notebook. It is a deliverable. |
| `INSTRUCTIONS.md` | This file: workflow rules and an index of the stages |
| `attempt-logs/handout-01-baseline.md` | Hand-over notes written at the end of Stage 1 (task, Kaggle format, data facts) |
| `attempt-logs/handout-02-final-models.md` | **Latest hand-over (2026-12-09):** every submission, open items, report material. Read this after this file. |
| `attempt-logs/stage-N-*.md` | One log per stage: plan, decisions, run log, findings, Kaggle scores |
| `submission/` | Local copies of every submitted CSV, plus `submission/stageN/` outputs (`submissions/` with an s is an empty leftover) |
| `tools/run_notebook.py` | Runs the notebook headless on the local kernel and saves the outputs |
| `Assignment3-*.csv / .pdf`, `task-context` | Data, brief and marking criteria (do not edit) |

## 2. Stage workflow (rules)

1. **One stage at a time.** Each stage is a block of cells under a `# Stage N - ... (ACTIVE)` heading.
2. **Setup cells are always live.** Cells 1–5b load the data, build baseline preprocessing and define submission helpers. Cell 5c defines the shared financial features, metrics and fixed HGB control for Stage 3B. Cell 5d holds shared Stage 4 definitions (folds, engineered features, preprocessors); cell 5e holds the Stage 5 scorecard classes.
3. **Freezing a stage.** When a stage is finished (results read, Kaggle scores recorded):
   - its results table goes into the stage's markdown heading cell, with the date and `FROZEN`
   - every code cell of the stage is commented out, with the recorded output pasted as comments, so Run All does not retrain it
   - anything later stages need from it is moved into a live setup cell first (5b–5e; Stage 5's code went to 5e)
   - the stage log in `attempt-logs/` is completed
4. **Frozen stages are never edited again.** New ideas go into a new stage.
5. **Each stage log records:**
   - the goal and plan
   - **why each method was chosen**, linked to evidence from earlier stages or the data
   - ideas considered and not used, who raised them, and why they were rejected
   - the user's decisions, with the reason for each
   - a run log (date, what was run, runtime, problems)
   - results and Kaggle scores
   - findings and what goes into the next stage

## 3. Running the notebook (local, from Stage 4 on)

Stages 1–3B ran on Colab. From 2026-12-08 (Stage 4) the notebook runs **locally**.

1. Kernel: **Python (IDA A2)**, i.e. `D:\Code\School\DA\.venv` (Python 3.14.5, pandas 3.1.1, scikit-learn 1.9.1). The notebook metadata points to it. The machine has 12 CPU cores.
2. Cell 3 finds the CSVs in the project folder (`.`), so no upload is needed.
3. **Claude can execute the notebook itself** with `tools/run_notebook.py` (headless, `nbclient` on the same kernel), which saves the outputs into the `.ipynb`. A full run takes about 11 min while Stage 6 is live. Test new stages on a copy in quick mode first (`S6_QUICK=1`, `S6_DIR` = scratch folder). The user can also Run All in VS Code.
4. **Don't keep the notebook open in VS Code while Claude edits or runs it.** If it is open, use *File: Revert File* afterwards and never save an old tab. Saving an old tab overwrites Claude's changes. This happened on 2026-12-08 and lost the first Stage 2 draft.
5. New outputs go to `submission/` (Kaggle CSVs) and `submission/stageN/` (logs, metrics, out-of-fold probabilities).
6. **Version drift.** Local scikit-learn 1.9.1 differs from Colab's 1.6.1. The Stage 2 HGB control gives 17,063 correct locally vs 17,070 on Colab, and a local refit differs from `submission_7_hgb.csv` on 89 of 15,000 rows. Submitted files are therefore the record. The final `ida_a3_26226403.csv` must be a **byte copy of the submitted file the user picks as their best model**, never a refit. Not decided yet (2026-12-09): 14 is best by CV, 7 is best on the public board.

## 4. Kaggle rules

- File format: header `row ID,Predicted-Loan-Default`, ids `Row0`..`Row14999` in the unknown file's original order, values 0/1. `check_submission()` asserts this.
- Display name: `UTS_31250_26226403`.
- The metric behaves like accuracy. The public score uses about 70% of the test rows, with about ±0.006 noise.
- **Models are chosen on 5-fold CV, not the public leaderboard.** A new model is submitted only if its CV accuracy beats the reference by at least 0.005, unless it is forced for the report.
- There is a daily submission limit. The report needs a Kaggle score for **every** model described, so plan submissions over several days.

## 5. Standing decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-08 | Train on Colab (via VS Code), no local Python setup | User's choice |
| 2026-12-08 | Colab CPU runtime, no GPU | scikit-learn trees are CPU-only; data is too small for a GPU to help |
| 2026-12-08 | **No ensembles that combine different models** (voting, stacking, blending). Exceptions: the scorecard hybrids of Stages 5 and 6 (2026-12-09 rows below) | User considers them "somewhat cheating" for this exercise. Single models like RF/boosting are fine. |
| 2026-12-08 | Finished stages are frozen (commented out) and never edited | Keeps Run All fast and the history honest |
| 2026-12-08 | Cover the five required model families and consider additional families for the remaining submissions. | The user clarified that the five-family limit was attributed to them in error. The assignment brief allows additional classifiers with an explanation. |
| 2026-12-08 | No seed or fold averaging either | User counts averaging copies of one model as an ensemble. Random Forest is allowed only because the brief names it. |
| 2026-12-08 | Don't edit the notebook while a run is in progress | An open, running tab overwrites outside edits when saved |
| 2026-12-08 | **Run locally from Stage 4 on** (kernel Python (IDA A2)); Claude runs the notebook and reports when finished | User's choice; the local machine is far faster than the 2-core Colab CPU |
| 2026-12-08 | **Two Kaggle submissions remain** (11 and 12). Both go to tuned required families (Stage 4), chosen by a rule fixed before the run | DT, KNN and MLP had only untuned Stage 1 versions; another HGB variant would gain less than the leaderboard noise |
| 2026-12-09 | **Stacking allowed for one model only: the flagship credit scorecard → Random Forest** (scorecard points computed out-of-fold and fed to the forest). Gender is excluded from it | The user chose direction B and wants this as the "most proud" model with the most detailed explanation. The general no-voting/blending rule and the no-seed-averaging rule still apply to everything else |
| 2026-12-09 | Two final models after Stage 4; the scorecard → RF hybrid (Stage 5) is the first | User's plan |
| 2026-12-09 | **Stage 6 is the last Kaggle submission (14): Scorecard v2 feeding a Random Forest or HGB.** The stacking exception now also covers scorecard → HGB. Rule fixed before the run: the better candidate by nested CV is submitted only if it beats the flagship's 17,140 correct rows | User: "Replace it and train the last model for me", after 13 scored 0.85990 on the public board |
| 2026-12-09 | **Modelling finished; no more Kaggle submissions planned after 14.** Recommended final Kaggle selection: 14 + 7 (user to confirm and tick on Kaggle) | 14 is best by CV; 7 is a different family with the best public score. 13 is too close to 14 to hedge |

## 6. Stage index

| Stage | Log | Status | Best CV | Best Kaggle public |
|---|---|---|---|---|
| 1 - Baseline (5 required models) | `attempt-logs/stage-1-baseline.md` | Frozen 2026-12-08 | n/a (hold-out 0.828) | 0.82761 (Random Forest) |
| 2 - Feature engineering + RF v2, HGB and XGBoost | `attempt-logs/stage-2-features-tuning.md` | Frozen 2026-12-08. Scores recorded from the user's Kaggle screenshot. | 0.8535 (HGB) | 0.86200 (HGB) |
| 3A - EBM and HGB financial features | `attempt-logs/stage-3-ebm-hgb.md` | Frozen 2026-12-08. Neither candidate qualified. | 0.85495 (HGB v3) | No submission |
| 3B - CatBoost and financial risk-band SVM | `attempt-logs/stage-3-ebm-hgb.md` | Frozen 2026-12-08. Submitted at the user's request (both missed the export rule). | 0.84800 (CatBoost) | 0.85123 (CatBoost), 0.84857 (band SVM) |
| 4 - Tuned KNN, MLP, Decision Tree (nested CV, local) | `attempt-logs/stage-4-tuned-required.md` | Frozen 2026-12-09 | 0.8344 (DT v2), 0.7853 (KNN v2), 0.7836 (MLP v2, not submitted) | 0.84057 (DT v2), 0.77409 (KNN v2) |
| 5 - Flagship: credit scorecard → Random Forest, breakpoint analysis (local) | `attempt-logs/stage-5-scorecard-rf.md` | Frozen 2026-12-09 | 0.8570 (RF + scorecard points + WoE; beats HGB in all 5 folds, McNemar p = 0.0099) | 0.85990 |
| 6 - Final model: Scorecard v2 (monotone bands, credit × DTI cells, positive weights) → RF or HGB (local) | `attempt-logs/stage-6-scorecard-v2.md` | Run complete 2026-12-09 (11.0 min, local). File 14 ready; freeze after the Kaggle score comes in. | **0.8597** (scorecard v2 → RF; +54 vs flagship 13, p = 0.014; +131 vs HGB, p < 0.001) | pending |

## 7. Current status and next steps (updated 2026-12-09)

Full details are in `attempt-logs/handout-02-final-models.md`.

1. **Waiting on the user:** the Kaggle public score of submission 14. Then record it and freeze Stage 6 (same procedure as Stages 4 and 5).
2. **The user decides:**
   - the final Kaggle selection (recommended 14 + 7)
   - which submitted file becomes `ida_a3_26226403.csv` (a byte copy)
3. **Then the report** (`ida_a3_26226403.pdf`, about 15 pages) must cover:
   - every model with its parameters, CV and Kaggle score
   - the best model compared with at least 3 evaluation measures
   - the scorecard and breakpoint story
   - a code appendix
   - the GenAI statement
