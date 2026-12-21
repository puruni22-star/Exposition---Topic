import sys,os
B=sys.argv[1]; out=sys.argv[2]
r=lambda p:open(os.path.join(B,p),encoding='utf-8').read()
h=r('app/app.html')
safe=lambda s:s.replace('</','<\\/')
for k,v in [('/*CSS*/',r('app/app.css')),('/*DATA*/',safe(r('data.json'))),('/*KOREAD*/',safe(r('app/koread.js'))),('/*SCRIPT*/',safe(r('app/script.js'))),('/*APP*/',safe(r('app/app.js')))]:
    assert k in h,k; h=h.replace(k,v,1)
os.makedirs(os.path.dirname(out),exist_ok=True)
open(out,'w',encoding='utf-8').write(h); print(out,len(h.encode())//1024,'KB')
