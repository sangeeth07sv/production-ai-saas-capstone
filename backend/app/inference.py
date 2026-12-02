import re
LABELS={'Billing':{'invoice','refund','charged','payment'},'Access':{'login','password','locked','access'},'Technical':{'crash','bug','error','upload'}}
def route(text):
    words=set(re.findall(r'[a-z]+',text.lower()))
    ranked=sorted(((len(words & terms),label,sorted(words & terms)) for label,terms in LABELS.items()),reverse=True)
    score,label,evidence=ranked[0]
    return {'label':label if score>ranked[1][0] else 'Needs review','evidence':evidence if score>ranked[1][0] else []}
