"""Build the report PDF from report.html.
Run from the project folder:  python report/build/build_report.py
Steps: fill the code appendix and points table, print with headless Edge, find each heading's page,
fill the contents page numbers, print again."""
import html
import json
import re
import subprocess
import sys
from pathlib import Path

import pandas as pd
from pypdf import PdfReader

PROJECT = Path(".").resolve()
BUILD = PROJECT / "report/build"
OUT_PDF = PROJECT / "report/ida_a3_26226403.pdf"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

# ---------- code appendix ----------
nb = json.load(open(PROJECT / "ida_a3_26226403.ipynb", encoding="utf-8"))
cells = {c.get("id"): c for c in nb["cells"]}
APPENDIX = [
    ("c01-env", "Setup. Environment and the RETRAIN switch"), ("c02-imports", "Setup. Imports"), ("c03-load", "Setup. Load data"),
    ("c04-overview", "Setup. Class balance and missing values"), ("c06-prep", "Setup. Baseline preprocessing and the 80/20 split"),
    ("10db1b7d", "Setup. Shared helpers and submission checks"), ("c05c-financial", "Setup. Financial features and evaluation metrics"),
    ("c05d-shared", "Setup. Shared folds and feature engineering"),
    ("c05e-scorecard", "Setup. Scorecard classes (WoE binning, scorecard, out-of-fold points, forest tuning)"),
    ("c08-models", "Stage 1. The five required classifiers on an 80/20 hold-out"), ("c10-submit", "Stage 1. Refit and write submissions 1–5"),
    ("s6-setup", "Stage 6. Scorecard v2 and the two hybrid candidates"), ("s6-compare", "Stage 6. Nested five-fold comparison"),
    ("s6-final", "Stage 6. Final model, submission 14 and explanation outputs"),
    ("final-files", "Final. The best local and best Kaggle submission files"),
]


def original_code(cell):
    lines = "".join(cell["source"]).split("\n")
    return "\n".join(l for l in lines if not l.startswith("%%retrain")).rstrip()


code_html = []
for cid, title in APPENDIX:
    code_html.append(f"<h3>{html.escape(title)}</h3><pre>{html.escape(original_code(cells[cid]))}</pre>")
CODE = "\n".join(code_html)

# ---------- points table ----------
pts = pd.read_csv(PROJECT / "submission/stage6/scorecard_v2_points_table.csv")
NAMES = {"credit_score_x_debt_to_income_pct": "credit × DTI cell", "credit_score": "credit score", "debt_to_income_pct": "DTI %",
         "loan_to_income": "loan / income", "balance_to_loan": "balance / loan", "years_employed": "years employed",
         "monthly_payment": "monthly payment", "num_prev_loans": "previous loans", "account_balance": "account balance",
         "loan_duration_months": "loan duration (months)"}


def band(text):
    t = str(text).replace("credit_score:", "credit").replace("debt_to_income_pct:", "DTI").replace("<=", "≤")
    t = re.sub(r"3\.399e\+04", "33,990", t)
    return t


rows = []
last = None
for _, r in pts.iterrows():
    name = NAMES.get(r["variable"], r["variable"]) if r["variable"] != last else ""
    last = r["variable"]
    rows.append(f"<tr><td>{html.escape(name)}</td><td>{html.escape(band(r['bin']))}</td><td class='n'>{int(r['rows']):,}</td>"
                f"<td class='n'>{r['default_rate']:.1%}</td><td class='n'>{r['woe']:.2f}</td><td class='n'>{int(r['points'])}</td></tr>")
POINTS = ("<table style='break-inside:auto'><thead><tr><th>Variable</th><th>Band</th><th class='n'>Rows</th><th class='n'>Default rate</th>"
          "<th class='n'>WoE</th><th class='n'>Points</th></tr></thead><tbody>" + "".join(rows) + "</tbody></table>")

# ---------- contents ----------
src = (BUILD / "report.html").read_text(encoding="utf-8")
heads = re.findall(r'<h([23]) id="(\w+)"[^>]*>(.*?)</h\1>', src)
heads = [(lvl, hid, re.sub(r"<[^>]+>", "", txt).replace("&amp;", "&")) for lvl, hid, txt in heads]


def toc(pages):
    out = []
    for lvl, hid, txt in heads:
        cls = " class='sub'" if lvl == "3" else ""
        out.append(f"<li{cls}><span class='t'>{html.escape(txt)}</span><span class='d'></span><span>{pages.get(hid, '')}</span></li>")
    return "\n".join(out)


def render(pages):
    page = src.replace("{{TOC}}", toc(pages)).replace("{{CODE}}", CODE).replace("{{POINTS}}", POINTS)
    out_html = BUILD / "report_built.html"
    out_html.write_text(page, encoding="utf-8")
    OUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([EDGE, "--headless", "--disable-gpu", "--no-pdf-header-footer", "--run-all-compositor-stages-before-draw",
                    "--virtual-time-budget=5000", f"--print-to-pdf={OUT_PDF}", out_html.as_uri()],
                   check=True, capture_output=True, timeout=180)


def norm(t):
    return re.sub(r"\s+", " ", t).strip().lower()


render({hid: "0" for _, hid, _ in heads})
reader = PdfReader(str(OUT_PDF))
texts = [norm(p.extract_text() or "") for p in reader.pages]
pages, start = {}, 2                                      # pages 1-2 hold the title page and the contents
for lvl, hid, txt in heads:
    key = norm(txt)[:38]
    for i in range(start, len(texts)):
        if key in texts[i]:
            pages[hid] = str(i + 1)
            start = i
            break
    else:
        print("heading not found:", txt, file=sys.stderr)
render(pages)
n = len(PdfReader(str(OUT_PDF)).pages)
body_end = int(pages.get("sa", n + 1)) - 1
print(f"{OUT_PDF} | {n} pages | report body (title to references) ends on page {body_end}")
print(pages)
