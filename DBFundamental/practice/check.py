"""Ed-style checker for the practice exercises.

  python check.py                 check every exercise you have written an answer for
  python check.py w08_03          check one exercise
  python check.py w08             check every exercise of week 8
  python check.py --list          list exercises and your status
  python check.py --solution ID   show the model answer
  python check.py --new           (re)create blank answer files that are missing

Each exercise gets two ticks, like the real test:
  tick 1  your columns match (same number, same names, same order)
  tick 2  your rows match (same values; same order when the question asks for a sort)
Both ticks are needed for the marks.
"""
import csv, io, os, shutil, subprocess, sys
from pathlib import Path

from exercises import EXERCISES, BY_ID

HERE = Path(__file__).resolve().parent
ANSWERS = HERE / "answers"
PG_ENV = dict(os.environ, PGHOST="localhost", PGPORT="5432", PGUSER="postgres",
              PGCLIENTENCODING="UTF8")

GREEN, RED, DIM, END = "\033[32m", "\033[31m", "\033[2m", "\033[0m"
if os.name == "nt":
    os.system("")  # turn on colour codes in the Windows console


def psql_path():
    found = shutil.which("psql")
    if found:
        return found
    for v in ("18", "17", "16", "15"):
        p = Path(rf"C:\Program Files\PostgreSQL\{v}\bin\psql.exe")
        if p.exists():
            return str(p)
    sys.exit("psql not found. Run setup.ps1 first (see the guide).")


PSQL = psql_path()


def run_sql(db, sql):
    """Return (header, rows) or raise RuntimeError with the PostgreSQL error."""
    proc = subprocess.run([PSQL, "-X", "-q", "--csv", "-v", "ON_ERROR_STOP=1", "-d", db],
                          input=sql, capture_output=True, text=True, encoding="utf-8", env=PG_ENV)
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip() or "psql failed")
    out = proc.stdout.strip("\n")
    if not out:
        raise RuntimeError("Your query returned nothing to compare (is it a SELECT?).")
    # if several statements were run, keep only the last result
    blocks = [b for b in out.split("\n\n") if b.strip()]
    rows = list(csv.reader(io.StringIO(blocks[-1])))
    return rows[0], rows[1:]


def answer_file(ex):
    return ANSWERS / f"{ex['id']}.sql"


def strip_comments(text):
    return "\n".join(l for l in text.splitlines() if not l.strip().startswith("--")).strip()


def write_blank(ex):
    f = answer_file(ex)
    if f.exists():
        return
    ANSWERS.mkdir(exist_ok=True)
    order_note = "Row order matters (sorted question)." if ex["ordered"] else "Row order does not matter."
    f.write_text(f"-- {ex['id']}   database: {ex['db']}\n-- {ex['q']}\n-- {order_note}\n\n", encoding="utf-8")


def show_table(header, rows, limit=8):
    lines = [" | ".join(header)]
    lines += [" | ".join(r) for r in rows[:limit]]
    if len(rows) > limit:
        lines.append(f"... ({len(rows)} rows)")
    return "\n".join("        " + l for l in lines)


def check(ex, verbose=True):
    """Returns True (2 ticks), False (attempted, wrong) or None (not attempted)."""
    f = answer_file(ex)
    sql = strip_comments(f.read_text(encoding="utf-8")) if f.exists() else ""
    if not sql:
        if verbose:
            print(f"{DIM}{ex['id']}  not attempted  ({f.relative_to(HERE)}){END}")
        return None
    exp_h, exp_rows = run_sql(ex["db"], ex["sol"])
    try:
        got_h, got_rows = run_sql(ex["db"], sql)
    except RuntimeError as e:
        print(f"{RED}{ex['id']}  x x  error{END}\n        {e}")
        return False
    tick1 = [h.lower() for h in got_h] == [h.lower() for h in exp_h]
    if ex["ordered"]:
        tick2 = got_rows == exp_rows
    else:
        tick2 = sorted(got_rows) == sorted(exp_rows)
    t = lambda ok: f"{GREEN}v{END}" if ok else f"{RED}x{END}"
    print(f"{ex['id']}  {t(tick1)} {t(tick2)}  " + (f"{GREEN}correct{END}" if tick1 and tick2 else f"{RED}not yet{END}"))
    if verbose and not (tick1 and tick2):
        if not tick1:
            print(f"        columns expected: {', '.join(exp_h)}\n        columns you gave: {', '.join(got_h)}")
        if not tick2:
            hint = ""
            if sorted(got_rows) == sorted(exp_rows):
                hint = "  (right rows, wrong order: check ORDER BY)"
            print(f"        rows expected: {len(exp_rows)}, you returned: {len(got_rows)}{hint}")
            print("      your output:\n" + show_table(got_h, got_rows))
    return tick1 and tick2


def main(argv):
    if not argv:
        targets = [e for e in EXERCISES if answer_file(e).exists()
                   and strip_comments(answer_file(e).read_text(encoding="utf-8"))]
        if not targets:
            print("No answers written yet. Open practice\\answers\\w07_01.sql, write a query, then run: python check.py w07_01")
            return
    elif argv[0] == "--new":
        for e in EXERCISES:
            write_blank(e)
        print(f"Answer files are in {ANSWERS}")
        return
    elif argv[0] == "--solution":
        e = BY_ID[argv[1]]
        print(f"{e['id']} ({e['db']}): {e['q']}\n\n{e['sol']}\n")
        h, rows = run_sql(e["db"], e["sol"])
        print(show_table(h, rows, limit=40))
        return
    elif argv[0] == "--list":
        for e in EXERCISES:
            f = answer_file(e)
            status = "-" if not (f.exists() and strip_comments(f.read_text(encoding='utf-8'))) else "written"
            print(f"{e['id']}  {e['db']:8} {status:8} {e['q'][:80]}")
        return
    else:
        targets = [e for e in EXERCISES if e["id"].startswith(argv[0])]
        if not targets:
            sys.exit(f"No exercise matches {argv[0]!r}. Try: python check.py --list")
    results = [check(e) for e in targets]
    done = [r for r in results if r is not None]
    print(f"\n{sum(1 for r in done if r)}/{len(targets)} correct"
          + (f"  ({len(targets) - len(done)} not attempted)" if len(done) < len(targets) else ""))


if __name__ == "__main__":
    main(sys.argv[1:])
