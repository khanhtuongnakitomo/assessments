"""Figures for the Assignment 3 report (version 1).
Run from the project folder:  python report/build/make_figures.py
Every figure is computed from the project files (datasets, submission/stage*/ outputs)."""
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
from sklearn.metrics import roc_curve, roc_auc_score

ROOT = Path(".")
OUT = Path("report/build/figures")
OUT.mkdir(parents=True, exist_ok=True)

ACC = "#0a7d84"      # the one accent (validated against #8f959c: CVD dE 10.1, normal dE 15.3)
GREY = "#8f959c"
INK = "#16181b"
MUTE = "#5d636b"
RULE = "#e3e5e8"
plt.rcParams.update({
    "font.family": "Times New Roman", "font.size": 8.5, "axes.edgecolor": RULE, "axes.linewidth": 0.8,
    "axes.labelcolor": MUTE, "xtick.color": MUTE, "ytick.color": MUTE, "xtick.major.size": 0,
    "ytick.major.size": 0, "axes.grid": True, "grid.color": RULE, "grid.linewidth": 0.6,
    "axes.spines.top": False, "axes.spines.right": False, "axes.titlesize": 9,
    "axes.titleweight": "bold", "axes.titlecolor": INK, "axes.titlelocation": "left",
    "figure.dpi": 300, "savefig.dpi": 300, "savefig.bbox": "tight", "savefig.pad_inches": 0.04,
})

train = pd.read_csv(ROOT / "Assignment3-Loan-Dataset-1.csv")
y = train["loan_default"]
BASE = y.mean()


def binned(col, edges, min_n=50):
    g = train.groupby(pd.cut(train[col], edges, right=False), observed=True)["loan_default"].agg(["mean", "size"])
    g = g[g["size"] >= min_n]
    return np.array([iv.left for iv in g.index]), np.array([iv.right for iv in g.index]), g["mean"].values


def step_panel(ax, lefts, rights, rates, cuts, title, xlabel, cut_fmt, avg_right=False):
    xs = np.r_[lefts, rights[-1]]
    ax.step(xs, np.r_[rates, rates[-1]] * 100, where="post", color=ACC, lw=1.8)
    ax.axhline(BASE * 100, color=GREY, lw=0.9)
    ax.text(xs[-1] if avg_right else xs[0], BASE * 100 + 2, f"average {BASE * 100:.1f}%", color=MUTE, fontsize=7.5,
            ha="right" if avg_right else "left")
    for c in cuts:
        ax.axvline(c, color=INK, lw=0.7, ls=(0, (3, 3)))
        ax.text(c, 97, " " + cut_fmt(c), color=INK, fontsize=7.5, va="top")
    ax.set_ylim(0, 100)
    ax.set_yticks([0, 25, 50, 75, 100])
    ax.set_yticklabels([f"{v}%" for v in [0, 25, 50, 75, 100]])
    ax.set_title(title)
    ax.set_xlabel(xlabel)


# ---------- Figure 1: default rate steps ----------
fig, axes = plt.subplots(2, 2, figsize=(6.6, 4.6))
l, r, m = binned("credit_score", np.arange(340, 861, 20))
step_panel(axes[0, 0], l, r, m, [580, 650], "Credit score", "credit score (20-point bands)", lambda c: f"{c:.0f}")
l, r, m = binned("debt_to_income_pct", np.r_[np.arange(0, 70.1, 2.5), 100])
r[-1] = 72.5
step_panel(axes[0, 1], l, r, m, [35, 45], "Debt-to-income ratio", "DTI % (2.5-point bands; last band 70+)", lambda c: f"{c:.0f}%")
l, r, m = binned("years_employed", np.r_[np.arange(0, 12.1, 0.5), 50])
r[-1] = 12.5
step_panel(axes[1, 0], l, r, m, [2], "Years employed", "years (half-year bands; last band 12+)", lambda c: f"{c:.0f} years",
           avg_right=True)
pl = train.groupby("num_prev_loans")["loan_default"].mean()
step_panel(axes[1, 1], pl.index.values - 0.5, pl.index.values + 0.5, pl.values, [5.5], "Previous loans",
           "number of previous loans", lambda c: "6 or more")
fig.tight_layout(h_pad=1.6, w_pad=2.0)
fig.savefig(OUT / "fig1_steps.png")
plt.close(fig)

# ---------- Figure 2: credit x DTI heat table ----------
cx = pd.read_csv(ROOT / "submission/stage6/credit_x_dti_default_rate.csv", index_col=0)
pts = pd.read_csv(ROOT / "submission/stage6/scorecard_v2_points_table.csv")
cells = pts[pts["variable"] == "credit_score_x_debt_to_income_pct"]["rows"].values.reshape(5, 4)
vals = cx.values.astype(float)
cmap = LinearSegmentedColormap.from_list("teal", ["#f1f7f7", "#9fcfd1", ACC, "#04393d"])
fig, ax = plt.subplots(figsize=(5.2, 2.9))
ax.imshow(vals, cmap=cmap, vmin=0.1, vmax=0.95, aspect="auto")
ax.grid(False)
for s in ax.spines.values():
    s.set_visible(False)
for i in range(5):
    for j in range(4):
        v = vals[i, j]
        col = "white" if v > 0.5 else INK
        ax.text(j, i - 0.12, f"{v * 100:.0f}%", ha="center", va="center", fontsize=9, fontweight="bold", color=col)
        ax.text(j, i + 0.25, f"n = {cells[i, j]:,}", ha="center", va="center", fontsize=6.8, color=col)
ax.set_xticks(range(4))
ax.set_xticklabels(["≤ 12%", "12–35%", "35–45%", "> 45%"])
ax.set_yticks(range(5))
ax.set_yticklabels(["≤ 580", "581–616", "617–649", "650–662", "> 662"])
ax.set_xlabel("debt-to-income band")
ax.set_ylabel("credit score band")
ax.xaxis.set_label_position("top")
ax.xaxis.tick_top()
ax.set_xticks(np.arange(-.5, 4), minor=True)
ax.set_yticks(np.arange(-.5, 5), minor=True)
ax.grid(which="minor", color="white", linewidth=2)
ax.tick_params(which="minor", length=0)
fig.savefig(OUT / "fig2_credit_dti.png")
plt.close(fig)

# ---------- Figure 3: calibration of the final model (label noise) ----------
z6 = np.load(ROOT / "submission/stage6/stage6_oof_probabilities.npz")
yy = z6["y"]
assert (yy == y.values).all()
p = z6["rf_card2"]
edges = np.linspace(0, 1, 11)
idx = np.clip(np.digitize(p, edges) - 1, 0, 9)
obs = np.array([yy[idx == k].mean() for k in range(10)])
cnt = np.array([(idx == k).sum() for k in range(10)])
mid = (edges[:-1] + edges[1:]) / 2
fig, ax = plt.subplots(figsize=(4.6, 3.0))
ax.plot([0, 1], [0, 1], color=GREY, lw=0.9)
ax.text(0.62, 0.55, "perfect calibration", color=MUTE, fontsize=7.5, rotation=33)
ax.plot(mid, obs, color=ACC, lw=1.8, marker="o", ms=5, mec="white", mew=1.2)
ax.text(0.09, 0.035, f"{obs[0] * 100:.0f}% of the 'safest' band still default (n = {cnt[0]:,})", fontsize=7.5, color=INK)
ax.plot([0.05, 0.09], [obs[0] - 0.02, 0.055], color=MUTE, lw=0.7)
ax.text(0.86, 0.955, f"{(1 - obs[-1]) * 100:.0f}% of the 'riskiest' band still repay (n = {cnt[-1]:,})", fontsize=7.5, color=INK,
        ha="right")
ax.plot([0.87, 0.95], [0.965, obs[-1] + 0.02], color=MUTE, lw=0.7)
ax.set_xlim(0, 1)
ax.set_ylim(0, 1)
ax.set_xlabel("predicted probability of default (out-of-fold, bands of 0.1)")
ax.set_ylabel("observed default rate")
ax.set_xticks(np.linspace(0, 1, 6))
ax.set_yticks(np.linspace(0, 1, 6))
ax.set_yticklabels([f"{v:.0%}" for v in np.linspace(0, 1, 6)])
fig.savefig(OUT / "fig3_calibration.png")
plt.close(fig)

# ---------- Figure 4: all submissions, validation vs Kaggle ----------
models = [
    (1, "Decision tree (baseline)", .811, .81409), (2, "KNN (baseline)", .734, .73761), (3, "Random forest (baseline)", .8235, .82761),
    (4, "SVM, RBF (baseline)", .794, .78314), (5, "Neural network (baseline)", .786, .78171), (6, "Random forest v2", .8457, .85590),
    (7, "HistGradientBoosting", .8535, .86200), (8, "XGBoost", .8492, .85561), (9, "CatBoost", .8480, .85123),
    (10, "Risk-band linear SVM", .8437, .84857), (11, "KNN v2 (tuned)", .7853, .77409), (12, "Decision tree v2 (tuned)", .8344, .84057),
    (13, "Scorecard → random forest", .8570, .85990), (14, "Scorecard v2 → random forest", .8597, .86123)]
fig, ax = plt.subplots(figsize=(6.6, 3.9))
for k, (n, name, v, kg) in enumerate(models):
    yk = len(models) - 1 - k
    ax.plot([min(v, kg), max(v, kg)], [yk, yk], color=GREY, lw=0.8, zorder=1)
    ax.scatter(v, yk, s=30, facecolor="white", edgecolor=ACC, lw=1.3, zorder=3)
    ax.scatter(kg, yk, s=30, color=ACC, zorder=3, edgecolor="white", lw=1)
ax.set_yticks(range(len(models)))
ax.set_yticklabels([f"{n:>2}  {name}" for n, name, *_ in models][::-1], color=INK)
for lab in ax.get_yticklabels():
    if lab.get_text().strip().startswith(("14", "7 ")):
        lab.set_fontweight("bold")
ax.set_xlim(0.72, 0.875)
ax.grid(axis="y", visible=False)
ax.scatter([], [], s=30, facecolor="white", edgecolor=ACC, lw=1.3, label="validation accuracy (hold-out or 5-fold CV)")
ax.scatter([], [], s=30, color=ACC, label="Kaggle public score")
ax.legend(loc="lower left", frameon=False, fontsize=7.5, handletextpad=0.3)
ax.set_xlabel("accuracy")
fig.savefig(OUT / "fig4_models.png")
plt.close(fig)

# ---------- Figure 5: ROC curves and fold accuracy ----------
z4 = np.load(ROOT / "submission/stage4/stage4_oof_probabilities.npz")
fig, (a1, a2) = plt.subplots(1, 2, figsize=(6.8, 3.0), gridspec_kw={"width_ratios": [1, 1.25]})
curves = [("14 Scorecard v2 → RF", z6["rf_card2"], ACC, "-", 1.8), ("7 HGB", z6["hgb_control"], GREY, "-", 1.2),
          ("12 Decision tree v2", z4["dt_v2"], GREY, (0, (4, 2)), 1.2), ("11 KNN v2", z4["knn_v2"], GREY, (0, (1, 1.5)), 1.3)]
a1.plot([0, 1], [0, 1], color=RULE, lw=0.8)
for name, prob, col, ls, lw in curves:
    fpr, tpr, _ = roc_curve(yy, prob)
    a1.plot(fpr, tpr, color=col, ls=ls, lw=lw, label=f"{name}  (AUC {roc_auc_score(yy, prob):.3f})")
a1.set_xlim(0, 1)
a1.set_ylim(0, 1)
a1.set_xlabel("false positive rate")
a1.set_ylabel("true positive rate")
a1.set_title("ROC curves (out-of-fold)")
a1.legend(loc="lower right", frameon=False, fontsize=6.6, handlelength=2.2)
folds = pd.read_csv(ROOT / "submission/stage6/stage6_fold_accuracy.csv", index_col=0)
x = np.arange(1, 6)
lines = [("rf_card2", "14 Scorecard v2 → RF", ACC, "-", 1.8), ("flagship_13", "13 Scorecard → RF", GREY, (0, (4, 2)), 1.2),
         ("hgb_control", "7 HGB", GREY, "-", 1.2)]
for col, name, c, ls, lw in lines:
    a2.plot(x, folds[col].values, color=c, ls=ls, lw=lw, marker="o", ms=3.5, mec="white", mew=0.8)
    a2.text(5.12, folds[col].values[-1], name, color=INK, fontsize=7, va="center")
a2.set_xlim(0.8, 6.6)
a2.set_xticks(x)
a2.set_xticklabels([f"fold {i}" for i in x])
a2.set_ylim(0.848, 0.866)
a2.set_yticks([0.850, 0.855, 0.860, 0.865])
a2.set_ylabel("accuracy")
a2.set_title("Accuracy in each outer fold")
fig.tight_layout(w_pad=2.2)
fig.savefig(OUT / "fig5_roc_folds.png")
plt.close(fig)

# ---------- Figure 6: information value ----------
bp = pd.read_csv(ROOT / "submission/stage6/breakpoints_v1_vs_v2.csv", index_col=0)
iv5 = pd.read_csv(ROOT / "submission/stage5/information_value.csv", index_col=0)
rows = [(v, bp.loc[v, "iv_v2"], bool(bp.loc[v, "in_scorecard_v2"])) for v in bp.index]
rows += [(v, iv5.loc[v, "IV"], False) for v in ["marital_status", "region", "employment_status", "education_level", "loan_purpose", "gender"]]
rows.sort(key=lambda t: t[1])
fig, ax = plt.subplots(figsize=(6.2, 4.4))
names = [r[0] for r in rows]
ax.barh(range(len(rows)), [r[1] for r in rows], color=[ACC if r[2] else GREY for r in rows], height=0.62)
for k, (n, v, used) in enumerate(rows):
    ax.text(v + 0.006, k, f"{v:.3f}" if v >= 0.01 else f"{v:.4f}", va="center", fontsize=7, color=MUTE,
            bbox=dict(facecolor="white", edgecolor="none", pad=0.6), zorder=4)
ax.set_yticks(range(len(rows)))
ax.set_yticklabels(names, color=INK, fontsize=7.5)
for t, lab in [(0.1, "0.1: medium from here"), (0.3, "0.3: strong from here")]:
    ax.axvline(t, color=MUTE, lw=0.6, ls=(0, (3, 3)))
    ax.text(t + 0.006, len(rows) - 0.6, lab, fontsize=6.8, color=MUTE, va="bottom")
ax.grid(axis="y", visible=False)
ax.set_xlim(0, 0.8)
ax.set_xlabel("information value (IV)")
from matplotlib.patches import Patch
ax.legend(handles=[Patch(color=ACC, label="in scorecard v2"), Patch(color=GREY, label="not used (too weak, or negative weight)")],
          loc="lower right", frameon=False, fontsize=7.5)
fig.savefig(OUT / "fig6_iv.png")
plt.close(fig)
print("figures written to", OUT)
