from app.inference import route

def test_routing():
    assert route("refund invoice")["label"]=="Billing"
    assert route("hello there")["label"]=="Needs review"
