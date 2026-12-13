# Stage 6 - Final model: Scorecard v2 → hybrid (FROZEN 2026-12-10)

## Goal
The last Kaggle submission (14). Fix the rough edges of the Stage 5 scorecard and test whether the improved scorecard, fed into a Random Forest or into HGB, beats the Stage 5 flagship.

## Decisions (user, 2026-12-09)
- After 13 scored 0.85990 on the public board (HGB 7: 0.86200), the user said "It does not flagship. Give me another solution. This will be the final submission". Claude proposed Scorecard v2 and the user replied: "Replace it and train the last model for me. Give me the submission."
- The approval covers both candidates. Feeding the scorecard into HGB is a new stacking case; it is recorded in INSTRUCTIONS.md §5.
- **Rule fixed before the run (proposed by Claude, accepted with the plan):** the better candidate by nested CV becomes submission 14, but only if it gets more rows right than the flagship (17,140 = 0.85700). Otherwise nothing is written to `submission/`.

## Why each change (evidence from Stage 5)
| Change | Evidence |
|---|---|
| Monotone risk bands (pool-adjacent-violators on the tree bins; keep the original bins if forcing a direction loses > 20% IV) | Stage 5 points table: credit 531–580 got −19 points vs −13 below 531, although both bands default about 70–73% of the time. DTI 32–35 (25%) sat below ≤ 32 (30%). These are noise splits. |
| Readable breakpoints (move each cut to the roundest number that leaves every training row in its bin) | The report needs breakpoints a business reader recognises (580, 35%, 6 loans). The split is unchanged, so accuracy is unaffected. |
| Credit × DTI cell variable | Stage 5 figure 02: residual default rate up to +12 points in the mid-credit × high-DTI cells. The additive scorecard could not price this. |
| Only positive logistic weights (drop the most negative variable, refit) | Stage 5: payment_to_income and monthly_expenses got negative weights through collinearity with loan/income and monthly payment. |
| Candidate (b) HGB | HGB on its own is stronger than RF on its own (CV 0.8532 vs 0.8458). The scorecard might help it as much as it helped the forest. |

## Ideas considered and not used
- **More cell variables** (e.g. credit × years employed): Claude. Not used: only credit × DTI has documented evidence (figure 02). Adding more without evidence is a fishing trip on the same 20,000 rows.
- **Averaging the RF and HGB hybrids:** not used, because the no-blending rule still applies.
- **Choosing by the public leaderboard:** rejected. The public board's noise (±0.006) is larger than the gaps between the top models.

## Run log
| Date | What | Notes |
|---|---|---|
| 2026-12-09 | Stage 5 frozen; live cell 5e added; Stage 6 cells added | Backup of the pre-Stage-6 notebook kept in Claude's scratchpad |
| 2026-12-09 | Quick-mode test on a copy (fold 1 only, 60 trees, one setting per model) | 19 s, no errors. Fold 1: scorecard v2 0.84825 (v1 0.84400), RF hybrid 0.85675, HGB hybrid 0.85600, flagship 0.85175, HGB control 0.85150 |
| 2026-12-09 | Full run (headless, local, whole notebook) | Finished in 11.0 min with no errors: nested comparison 9.2 min, final fit 1.7 min. Outputs were saved into the notebook; files and 3 figures are in `submission/stage6/` |
| 2026-12-09 | Submission file checked | `submission_14_scorecard2_rf.csv`: 15,000 rows, correct header, row IDs identical to submission 13, byte-identical to the candidate file |

## Results (local run 2026-12-09, 11.0 min)

Nested five-fold CV, threshold 0.5, all models on the same 20,000 rows and folds. McNemar p-values are exact binomial tests on the rows where two models disagree.

| Model | Correct | Accuracy | F1 | ROC-AUC | Net vs flagship 13 | McNemar p vs 13 | Net vs HGB 7 | McNemar p vs 7 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Scorecard v1 alone (Stage 5) | 16,931 | 0.84655 | 0.790 | 0.859 | −209 | <0.001 | −132 | <0.001 |
| Scorecard v2 alone | 16,916 | 0.84580 | 0.788 | 0.859 | −224 | <0.001 | −147 | <0.001 |
| HGB (Stage 2, local) | 17,063 | 0.85315 | 0.801 | 0.862 | −77 | 0.0099 | 0 | |
| Flagship 13 (scorecard → RF) | 17,140 | 0.85700 | 0.807 | 0.864 | 0 | | +77 | 0.0099 |
| (b) Scorecard v2 → HGB | 17,173 | 0.85865 | 0.809 | 0.862 | +33 | 0.15 | +110 | <0.001 |
| **(a) Scorecard v2 → Random Forest, submission 14** | **17,194** | **0.85970** | **0.811** | **0.865** | **+54** | **0.014** | **+131** | **<0.001** |

Fold accuracies:
- (a): 0.8590, 0.8640, 0.8585, 0.85575, 0.86125
- flagship 13: 0.85175, 0.8560, 0.8595, 0.85525, 0.8625
- HGB 7: 0.8515, 0.85275, 0.85725, 0.85075, 0.8535

(a) beats HGB in all five folds and the flagship in three of the five.

- **Winner by the fixed rule: (a).** 17,194 correct beats the flagship's 17,140, so the file was written to `submission/submission_14_scorecard2_rf.csv`.
- **Final forest:** 400 trees, max_features 0.7, min_samples_leaf 5, chosen by out-of-bag accuracy (OOB 0.8599).
- **Unknown set:** 35.6% predicted defaults. It differs from submission 13 on 303 rows and from HGB 7 on 535.
- **Scorecard v2:** 10 variables, all with positive weights. Income, payment/income and loan amount were dropped for negative weights.
  - Breakpoints are round and monotone: credit 580 / 616 / 649 / 662, DTI 35 / 45, previous loans 1 / 2 / 5 / 6 / 8.
  - The credit × DTI cell variable has the largest weight. Credit ≤ 580 with DTI above 35% defaults 86–88% of the time.
- **The v2 scorecard is not more accurate on its own** (16,916 vs 16,931 correct) **but is a better input to the forest** (+54 rows). Its cell variable is the second most important input of the hybrid, after the points: shuffling it costs 0.0063 accuracy.

## Findings
1. **Cleaner bands help the hybrid more than they help the scorecard.**
   - Merging noise bins and dropping wrong-sign variables leaves the scorecard's own accuracy unchanged (−15 rows, within noise).
   - The points it produces are a smoother, less noisy summary, and the forest corrects around them better (+54 rows over the flagship).
2. **The interaction is real and large.** In the credit × DTI cells:
   - Credit ≤ 580 with DTI over 35% defaults 86–88% of the time, against about 66% when DTI is ≤ 35%.
   - Credit above 662 with DTI over 45% defaults about 50% of the time, against about 15% at low DTI.
   - An additive scorecard underprices these cells. This is the "breakpoints combine" story for the report.
3. **HGB gains from the scorecard too** (17,063 → 17,173, +110), but less than the forest. Boosting already builds interactions step by step; the forest, which splits on random subsets of columns, gains more from a ready-made risk summary.
4. **The ceiling remains about 0.86.** The improvement is real in CV (p = 0.014 vs 13, p < 0.001 vs HGB) but small next to the public board's noise (±0.006). Kaggle may not rank 14 above 7 or 13.

**Kaggle public:** submission 14 = **0.86123** (recorded 2026-12-10 from the user's Kaggle screenshot).
- It beats the Stage 5 flagship 13 (0.85990), the same order as CV.
- It is 0.00077 below HGB 7 (0.86200). On about 10,500 public rows that is roughly 8 rows, far inside the board's ±0.006 noise. Nested CV over 20,000 rows favours 14 by 131 rows (p < 0.001, better in all five folds).
- Stage 6 was frozen on 2026-12-10: cells s6-setup, s6-compare and s6-final are commented out with their recorded output (figures stay in `submission/stage6/figures`). No live cell was added, because nothing later uses Stage 6 code.
