import re
from w1228 import DAYS
T=dict(bg=1000,orig=500,med=1500,wes=700,prayer=500)
for d in DAYS:
    v=dict(bg=' '.join(d['bg']),orig=re.sub('<[^>]+>','',d['orig']),med=' '.join(d['med']),wes=d['wes_en']+d['wes_ko']+d['wes'],prayer=d['prayer'])
    print(d['nav'],{k:len(x) for k,x in v.items()}, 'wes_ko+exp',len(d['wes_ko']+d['wes']))
