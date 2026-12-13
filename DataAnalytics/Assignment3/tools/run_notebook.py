"""Execute the notebook headless with the Python 3 kernel and save outputs into it.
Usage (from the project folder): python tools/run_notebook.py ida_a3_26226403.ipynb .
Run on a copy to preserve the saved training outputs."""
import sys, time
import nbformat
from nbclient import NotebookClient
from nbclient.exceptions import CellExecutionError

nb_path, project_dir = sys.argv[1], sys.argv[2]
nb = nbformat.read(nb_path, as_version=4)
client = NotebookClient(nb, kernel_name="python3", timeout=None, resources={"metadata": {"path": project_dir}})
t0 = time.time()
status = "OK"
try:
    client.execute()
except CellExecutionError as exc:
    status = "FAILED: " + str(exc)[-3000:]
finally:
    nbformat.write(nb, nb_path)
    print(f"[{status}] saved {nb_path} after {(time.time() - t0) / 60:.1f} min", flush=True)
sys.exit(0 if status == "OK" else 1)
