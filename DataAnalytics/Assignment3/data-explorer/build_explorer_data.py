"""Aggregate the A3 loan data into JSON for the data explorer page.
Usage: python build_explorer_data.py <train.csv> <unknown.csv> <out.json>"""
import json, sys
import numpy as np
import pandas as pd
from scipy.stats import chi2_contingency

train_path, unknown_path, out_path = sys.argv[1:4]
tr = pd.read_csv(train_path)
un = pd.read_csv(unknown_path)
Y = tr["loan_default"].astype(int).to_numpy()
BASE = float(Y.mean())


def derive(df):
    df = df.copy()
    d = pd.to_datetime(df["application_date"], errors="coerce")
    df["application_month"] = d.dt.month
    df["application_weekday"] = d.dt.dayofweek
    inc = df["income"].replace(0, np.nan)
    loan = df["loan_amount"].replace(0, np.nan)
    dur = df["loan_duration_months"].replace(0, np.nan)
    df["loan_to_income"] = df["loan_amount"] / inc
    df["expense_to_income"] = df["monthly_expenses"] / inc
    df["monthly_payment"] = df["loan_amount"] / dur
    df["payment_to_income"] = df["monthly_payment"] * 12 / inc
    df["balance_to_loan"] = df["account_balance"] / loan
    return df


tr, un = derive(tr), derive(un)

GROUPS = {
    "Repayment capacity": ["income", "monthly_expenses", "account_balance", "debt_to_income_pct",
                           "years_employed", "employment_status"],
    "Credit history": ["credit_score", "num_prev_loans"],
    "The loan": ["loan_amount", "loan_duration_months", "loan_purpose"],
    "Applicant profile": ["age", "gender", "num_dependents", "education_level", "marital_status", "region"],
    "Timing": ["application_year", "application_month", "application_weekday"],
    "Derived ratios (engineered, not in the raw file)": ["loan_to_income", "expense_to_income", "monthly_payment",
                                                         "payment_to_income", "balance_to_loan"],
}
ORDER = {
    "education_level": ["High School", "Bachelor", "Master", "PhD"],
    "application_weekday": list(range(7)),
}
WEEKDAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
CATEGORICAL = ["gender", "employment_status", "education_level", "loan_purpose", "region", "marital_status"]
ATTRS = [a for g in GROUPS.values() for a in g]
NUMERIC = [a for a in ATTRS if a not in CATEGORICAL]


def r(x, k=4):
    return None if x is None or not np.isfinite(x) else round(float(x), k)


def lab(u):
    return str(int(u)) if float(u).is_integer() else fmt(u)


def fmt(v):
    a = abs(v)
    if a >= 1e6: return f"{v/1e6:.2g}M"
    if a >= 1e4: return f"{v/1e3:.0f}k"
    if a >= 1e3: return f"{v/1e3:.1f}k"
    if a >= 10: return f"{v:.0f}"
    if a >= 1: return f"{v:.1f}"
    return f"{v:.2g}"


def iv_of(codes, y, k):
    """Information value with 0.5 smoothing; codes -1 excluded."""
    m = codes >= 0
    n = np.bincount(codes[m], minlength=k)
    b = np.bincount(codes[m], weights=y[m], minlength=k)
    g = n - b
    bs = (b + .5) / (b.sum() + .5 * k)
    gs = (g + .5) / (g.sum() + .5 * k)
    return float(((bs - gs) * np.log(bs / gs)).sum())


def numeric_profile(col):
    s, su = tr[col].astype(float), un[col].astype(float)
    v = s.to_numpy()
    present = np.isfinite(v)
    vals = v[present]
    uniq = np.unique(vals)
    skew = float(pd.Series(vals).skew())
    if len(uniq) <= 15:
        kind = "discrete"
        edges = None
        labels = [WEEKDAY[int(u)] if col == "application_weekday" else lab(u) for u in uniq]
        code = lambda x: np.where(np.isfinite(x), np.searchsorted(uniq, np.nan_to_num(x, nan=-1e18)), -1)
        k = len(uniq)
    else:
        lo, hi = np.quantile(vals, [.005, .995])
        logb = skew > 1.5 and vals.min() > 0
        kind = "log-spaced bins" if logb else "equal-width bins"
        nb = 30
        edges = np.geomspace(lo, hi, nb + 1) if logb else np.linspace(lo, hi, nb + 1)
        k = nb
        def code(x):
            c = np.clip(np.searchsorted(edges, x, side="right") - 1, 0, nb - 1)
            return np.where(np.isfinite(x), c, -1)
        labels = [f"{fmt(edges[i])}–{fmt(edges[i+1])}" for i in range(nb)]
        labels[0] = "≤ " + fmt(edges[1])
        labels[-1] = "≥ " + fmt(edges[-2])
    ct, cu = code(v), code(su.to_numpy())
    n = np.bincount(ct[ct >= 0], minlength=k)
    d = np.bincount(ct[ct >= 0], weights=Y[ct >= 0], minlength=k)
    nu = np.bincount(cu[cu >= 0], minlength=k)
    bins = [{"label": labels[i], "n": int(n[i]), "d": int(d[i]), "nu": int(nu[i])} for i in range(k)]
    miss = ~present
    missing = {"n": int(miss.sum()), "d": int(Y[miss].sum()), "nu": int((~np.isfinite(su.to_numpy())).sum())}
    # IV on deciles + missing
    q = pd.qcut(s, 10, labels=False, duplicates="drop")
    qc = q.fillna(q.max() + 1).astype(int).to_numpy()
    iv = iv_of(qc, Y, qc.max() + 1)
    q1, q3 = np.quantile(vals, [.25, .75])
    lf, uf = q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)
    out_mask = present & ((v < lf) | (v > uf))
    corr = float(np.corrcoef(vals, Y[present])[0, 1])
    return {
        "type": "numeric", "binning": kind, "bins": bins, "missing": missing,
        "stats": {"n": int(present.sum()), "mean": r(vals.mean()), "median": r(np.median(vals)),
                  "sd": r(vals.std(ddof=1)), "min": r(vals.min()), "max": r(vals.max()), "q1": r(q1), "q3": r(q3),
                  "skew": r(skew, 2), "iv": r(iv), "r": r(corr, 3),
                  "outliers": int(out_mask.sum()),
                  "outlier_rate": r(Y[out_mask].mean()) if out_mask.any() else None,
                  "unknown_mean": r(np.nanmean(su)), "unknown_median": r(np.nanmedian(su))},
    }


def categorical_profile(col):
    s = tr[col].astype(object).where(tr[col].notna(), None)
    su = un[col].astype(object).where(un[col].notna(), None)
    cats = ORDER.get(col) or sorted(s.dropna().unique(), key=lambda c: -(s == c).sum())
    bins = []
    for c in cats:
        m = (s == c).to_numpy()
        bins.append({"label": str(c), "n": int(m.sum()), "d": int(Y[m].sum()), "nu": int((su == c).sum())})
    miss = s.isna().to_numpy()
    missing = {"n": int(miss.sum()), "d": int(Y[miss].sum()), "nu": int(su.isna().sum())}
    codes = s.map({c: i for i, c in enumerate(cats)}).fillna(len(cats)).astype(int).to_numpy()
    iv = iv_of(codes, Y, len(cats) + 1)
    table = np.array([[b["n"] - b["d"], b["d"]] for b in bins])
    p = float(chi2_contingency(table)[1])
    return {"type": "categorical", "binning": "ordered categories" if col in ORDER else "categories, largest first",
            "bins": bins, "missing": missing,
            "stats": {"n": int((~miss).sum()), "mode": bins[int(np.argmax([b["n"] for b in bins]))]["label"],
                      "levels": len(cats), "iv": r(iv), "chi2_p": r(p, 4)}}


profiles = {a: (categorical_profile(a) if a in CATEGORICAL else numeric_profile(a)) for a in ATTRS}


# ---- pair grids: quintiles (or categories / few values) + Missing ----
def coarse(col):
    s = tr[col]
    if col in CATEGORICAL:
        cats = [b["label"] for b in profiles[col]["bins"]]
        codes = s.map({c: i for i, c in enumerate(cats)})
        labels = cats
    else:
        v = s.astype(float)
        uniq = np.unique(v.dropna())
        if len(uniq) <= 7:
            codes = v.map({u: i for i, u in enumerate(uniq)})
            labels = [WEEKDAY[int(u)] if col == "application_weekday" else lab(u) for u in uniq]
        else:
            q, edges = pd.qcut(v, 5, labels=False, retbins=True, duplicates="drop")
            codes = q
            labels = [f"{fmt(edges[i])}–{fmt(edges[i+1])}" for i in range(len(edges) - 1)]
    has_missing = s.isna().any()
    codes = codes.fillna(len(labels)).astype(int).to_numpy()
    if has_missing:
        labels = labels + ["Missing"]
    return codes, labels


COARSE = {a: coarse(a) for a in ATTRS}
pairs = {}
for i, a in enumerate(ATTRS):
    for b in ATTRS[i + 1:]:
        ca, la = COARSE[a]
        cb, lb = COARSE[b]
        idx = ca * len(lb) + cb
        n = np.bincount(idx, minlength=len(la) * len(lb))
        d = np.bincount(idx, weights=Y, minlength=len(la) * len(lb))
        pairs[f"{a}|{b}"] = {"n": n.astype(int).tolist(), "d": d.astype(int).tolist()}
coarse_labels = {a: COARSE[a][1] for a in ATTRS}

# ---- correlation matrix (numeric + target), pairwise complete ----
cm_cols = NUMERIC + ["loan_default"]
corr = tr[cm_cols].astype(float).corr().round(3)
corr_out = {"cols": cm_cols, "r": corr.to_numpy().tolist()}

# ---- scatter sample ----
rng = np.random.default_rng(42)
idx = rng.choice(len(tr), 4000, replace=False)
sample = {"y": Y[idx].tolist()}
for a in NUMERIC:
    col = tr[a].astype(float).to_numpy()[idx]
    sample[a] = [None if not np.isfinite(x) else float(f"{x:.4g}") for x in col]

# ---- overview ----
complete = tr[[c for c in tr.columns if c in ATTRS and c in pd.read_csv(train_path, nrows=1).columns]].notna().all(axis=1)
overview = {"rows": len(tr), "unknown_rows": len(un), "defaults": int(Y.sum()), "base": r(BASE),
            "complete_rows": int(complete.sum()), "duplicates": int(tr.duplicated().sum()),
            "date_min": str(pd.to_datetime(tr["application_date"]).min().date()),
            "date_max": str(pd.to_datetime(tr["application_date"]).max().date())}

json.dump({"overview": overview, "groups": GROUPS, "profiles": profiles, "pairs": pairs,
           "coarse": coarse_labels, "corr": corr_out, "sample": sample, "categorical": CATEGORICAL},
          open(out_path, "w", encoding="utf-8"), separators=(",", ":"), allow_nan=False)
print("ok", overview, "pairs", len(pairs))
for a in sorted(ATTRS, key=lambda a: -profiles[a]["stats"]["iv"])[:8]:
    print(a, profiles[a]["stats"]["iv"])
