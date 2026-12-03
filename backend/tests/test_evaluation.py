from app.evaluation import evaluate

def test_evaluation_reports_missed_case():
    result = evaluate()
    assert result["correct"] == 5
    assert result["total"] == 6
