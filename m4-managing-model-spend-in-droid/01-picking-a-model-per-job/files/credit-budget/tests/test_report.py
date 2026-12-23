from credit_budget.report import load_results, total_credits


def test_totals_by_job():
    results = load_results("samples")
    totals = total_credits(results, "job")
    assert totals["nightly-review"] == 44000


def test_totals_by_model():
    results = load_results("samples")
    totals = total_credits(results, "model")
    assert totals["claude-opus-5-5"] == 113500
