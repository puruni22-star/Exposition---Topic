"""Word가 한글과 영문·숫자 사이에 자동으로 넣는 간격을 끈다 (예: 'AI 로' -> 'AI로')."""
import os, re, sys, zipfile
p = sys.argv[1]; t = p + '.tmp'
with zipfile.ZipFile(p) as a, zipfile.ZipFile(t, 'w', zipfile.ZIP_DEFLATED) as b:
    for i in a.infolist():
        d = a.read(i)
        if i.filename == 'word/styles.xml':
            s = d.decode()
            s, n = re.subn(r'(<w:pPrDefault><w:pPr>)', r'\1<w:autoSpaceDE w:val="0"/><w:autoSpaceDN w:val="0"/>', s, count=1)
            assert n == 1
            d = s.encode()
        b.writestr(i.filename, d)
os.replace(t, p)
