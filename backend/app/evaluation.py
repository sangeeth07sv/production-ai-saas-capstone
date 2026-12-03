from .inference import route

CASES = (
    ("refund invoice", "Billing"),
    ("password access", "Access"),
    ("crash during upload", "Technical"),
    ("invoice and login", "Needs review"),
    ("hello team", "Needs review"),
    ("my receipt is missing", "Billing"),
)

def evaluate():
    cases = [{"text": text, "expected": expected, "actual": route(text)["label"]}
             for text, expected in CASES]
    return {"correct": sum(row["expected"] == row["actual"] for row in cases),
            "total": len(cases), "cases": cases, "version": "synthetic-fixtures-v1"}
