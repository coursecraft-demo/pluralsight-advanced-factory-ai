"""Read saved droid exec results and total their credits."""
import json
from collections import defaultdict
from pathlib import Path


def load_results(folder):
    """Read every <job>--<model>.json result in folder."""
    results = []
    for path in sorted(Path(folder).glob("*.json")):
        job, model = path.stem.split("--", 1)
        data = json.loads(path.read_text())
        credits = data["usage"]["factory_credits"]
        results.append({"job": job, "model": model, "credits": credits})
    return results


def total_credits(results, key):
    """Sum the credits of results grouped by key ("job" or "model")."""
    totals = defaultdict(int)
    for result in results:
        totals[result[key]] += result["credits"]
    return dict(totals)
