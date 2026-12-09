# Stage 5 - Flagship: credit scorecard → Random Forest (FROZEN 2026-12-09)

## Goal
Build the "most proud" model with the most detailed explanation: a bank-style credit scorecard whose points feed a Random Forest. First understand the business problem and the data's breakpoints, then train and submit the hybrid as submission 13.

## Decisions (user, 2026-12-09)
| Decision | Reason |
|---|---|
| Direction **B**: the scorecard's score goes into the RF (stacking) | The user's explicit choice, made after Claude flagged that it breaks the earlier no-stacking rule. The exception covers this model only |
| This model should both compete and be the most thoroughly explained | "All model and this will be the most proud model and get the detailed explanation" |
| Set up and train locally, deliver the submission CSV | Same local workflow as Stage 4 |

Claude's own design choices (reported to the user):
- Exclude gender from the scorecard and the hybrid. Its IV is 0.0001, so this costs nothing, and gender is a protected attribute in lending.
- Fix the selection rule before the run.

## Business framing
A lender predicts whether an applicant will default. Variables map onto the "5 Cs of credit":
- **Character:** credit score, previous loans
- **Capacity:** debt-to-income, income, expenses, payment and loan ratios, years employed
- **Capital:** account balance, balance-to-loan
- **Conditions:** purpose, duration, region, date
- **Demographics:** age, gender, marital status, education, dependents

Banks use scorecards because they are transparent: each band earns points, and a decline can be explained ("debt-to-income above 45%"). Their weakness is that they are additive. The forest adds interactions.

## Breakpoint analysis (descriptive, all 20,000 rows) - results
Information value (IV < 0.02 = useless):

| Variable | IV | | Variable | IV |
|---|---:|---|---|---:|
| credit_score | 0.710 (very strong) | | num_prev_loans | 0.064 |
| debt_to_income_pct | 0.371 (strong) | | account_balance | 0.058 |
| loan_to_income | 0.207 | | loan_duration_months | 0.033 |
| balance_to_loan | 0.157 | | income | 0.030 |
| loan_amount | 0.143 | | monthly_expenses | 0.020 |
| years_employed | 0.128 | | all demographics, region, purpose, dates, employment status, education | ≤ 0.005 |
| payment_to_income | 0.107 | | **gender** | **0.0001** |

**The data follows round-number lending rules** (figure `01_default_rate_curves.png`):

| Variable | True steps | Default rate across the steps | Lending rule it matches |
|---|---|---|---|
| credit_score | **580** and **650** | about 72% → 42% → 22% (three flat levels) | FICO "poor" below 580. Just below 580: 73.4%; just above: 41.7% |
| debt_to_income_pct | **35%** and **45%** | about 29% → 47% → 68% | The 28/36 rule's 36% line; 43–45% limits |
| years_employed | **2 years** | 51% below → about 36% above (within ±1 year) | "2 years in the job" |
| num_prev_loans | **6** | about 35% → 46% | many previous loans |
| loan_to_income | about 0.8–1.2 | rises to about 74% above 1.2 | loan larger than annual income |

- Learned cuts at 580.5, 649.5, 34.9, 44.98 and 1.95 appeared in **5 of 5** fold-wise fits, so they are stable. Cuts such as 531.5, 595.5 and 616.5 fall inside flat stretches and are noise from forcing 6 bins (`breakpoint_stability.csv`).
- **Interaction** (`02_credit_x_dti_interaction.png`): the additive scorecard is right within ±0.02 in most cells. It under-predicts the middle credit band (580–650) combined with high DTI by up to +0.12, and over-predicts the worst corner (low credit and high DTI saturate near 0.87). This is the non-additive part the forest has to supply.
- **Missing values carry risk:** a missing account balance means 47.7% default vs 38.0%. Missing values get their own scorecard band.
- **Fairness:** gender, age, marital status and education carry no signal (IV ≤ 0.003), so excluding gender costs nothing.

## Run log
| Date | What | Notes |
|---|---|---|
| 2026-12-09 | Stage 4 frozen; live cell 5d added; Stage 5 cells added | Backup of the pre-Stage-5 notebook kept in Claude's scratchpad |
| 2026-12-09 | Quick-mode test on a copy (60 trees, fold 1 only) | 30 s, no warnings. Fold 1: points + WoE hybrid 0.852, points hybrid 0.850, WoE hybrid 0.847, scorecard 0.844, RF v2 (60 trees) 0.841 |
| 2026-12-09 | Full run (headless, local, whole notebook) | Finished in 22.4 min with no errors: nested comparison 20.6 min, final fit 1.6 min. Outputs were saved into the notebook; files and 6 figures are in `submission/stage5/` |
| 2026-12-09 | Submission file checked | `submission_13_scorecard_rf.csv`: 15,000 rows, correct header, row IDs identical to the sample, byte-identical to the candidate file |

## Results (nested five-fold CV, threshold 0.5, same rows for every model)
| Model | Correct | Accuracy | F1 | ROC-AUC | Net vs RF v2 | Net vs HGB | McNemar p vs HGB |
|---|---:|---:|---:|---:|---:|---:|---:|
| RF v2 (Stage 2, as submitted) | 16,916 | 0.84580 | 0.791 | 0.861 | 0 | −147 | <0.001 |
| Scorecard alone | 16,931 | 0.84655 | 0.790 | 0.859 | +15 | −132 | <0.001 |
| RF + WoE (A) | 17,033 | 0.85165 | 0.799 | 0.861 | +117 | −30 | 0.20 |
| RF + points (B) | 17,110 | 0.85550 | 0.805 | 0.865 | +194 | +47 | 0.12 |
| **RF + points + WoE (A + B)** | **17,140** | **0.85700** | **0.807** | 0.864 | **+224** | **+77** | **0.0099** |
| Stage 2 HGB (local) | 17,063 | 0.85315 | 0.801 | 0.862 | +147 | 0 | |

- **Winner by the fixed rule: RF + points + WoE.**
  - It beats the HGB control in all 5 folds (0.85175 / 0.85600 / 0.85950 / 0.85525 / 0.86250 vs 0.8515 / 0.85275 / 0.85725 / 0.85075 / 0.8535).
  - It is the first model in the project to beat HGB significantly.
- **Forest settings chosen by out-of-bag accuracy** varied between max_features 0.3/0.5/0.7 and min_samples_leaf 3/5. Final: 0.3 and 3 (OOB 0.8557).
- **Unknown set:** 35.4% predicted defaults. It differs from the HGB submission on 552 rows and from RF v2 on 603.
- **The scorecard alone (0.8466) roughly ties RF v2 (0.8458)**, with 13 variables and a points table. A transparent bank-style model matches a 400-tree forest.

## Findings
1. **Representation beats algorithm, again.** Each step adds accuracy: RF v2 0.8458 → + WoE 0.8517 → + points 0.8555 → both 0.8570. The scorecard does the "bands and additive risk" job well, and the forest corrects it where risk is not additive (the credit 580–650 × high-DTI cells in figure 02).
2. **The forest leans on the scorecard.** Shuffling the points drops held-out accuracy by 0.32; every other single input drops it by 0.003 or less. The forest works as a correction layer on top of the scorecard.
3. **There is a ceiling around 0.86.** In `03_score_distribution.png`, a flat tail of defaulters sits at high scores and of repayers at low scores. This looks like random label noise added by the data generator. No model can fix those rows, which is why all the strong models sit at 0.85–0.86.
4. **Scorecard rough edges** (visible in `scorecard_points_table.csv`):
   - The credit bin 531–580 gets fewer points (−19) than the bin below 531 (−13). These two bins have the same true risk; the split is noise.
   - payment_to_income and monthly_expenses get small negative weights. They overlap with loan/income and monthly payment (collinearity).
   - These cost little accuracy but would be fixed in a production scorecard by forcing monotone bins at the round-number breakpoints (580/650, 35/45%, 2 years, 6 loans) and dropping redundant variables.
5. **Worked examples** (`worked_examples.csv`):
   - Row3561: 538 points, P(default) 0.02 → repay.
   - Row11626: 488 points, right on the 487-point 50% line; the forest says 0.50 → default.
   - Row9170: 435 points (low credit, DTI above 45%, 6+ previous loans) → P 0.99, default.

## Kaggle result
| # | File | CV | Kaggle public |
|---|---|---:|---:|
| 13 | `submission_13_scorecard_rf.csv` | 0.8570 | **0.85990** |

- **Below HGB (7) on the public board** (0.85990 vs 0.86200), although 13 beats HGB in CV by 77 rows (p = 0.0099).
- **The public gap is within chance.** The two files differ on 552 of 15,000 rows, about 386 of them in the public 70%. A 0.0021 gap is about 22 of those rows, and a split of 182 vs 204 has p ≈ 0.26. Five-fold CV on 20,000 labelled rows is the stronger evidence.
- **The user's verdict (2026-12-09):** "It does not flagship". They asked for one final model, so Stage 6 builds Scorecard v2 to fix the rough edges in finding 4.

## Freeze (2026-12-09)
- Stage 5 code cells were commented out with their recorded output; figures stay in `submission/stage5/figures`.
- The scorecard classes and helpers (`WoEBinner`, `Scorecard`, `s5_oof_scorecard`, `s5_rf_prep`, `s5_fit_rf`, data and fairness lists) moved unchanged to the new live cell **5e**. The only changes: the quick-mode switch was removed, and `s5_fit_rf` now accepts a grid and a tree count.
