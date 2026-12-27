"""사용법: python3 finish_docx.py 문서.docx
한글과 숫자·영문 사이에 자동으로 벌어지는 틈을 없애고 압축 구조를 정리한다."""
import sys, zipfile
f = sys.argv[1]
with zipfile.ZipFile(f) as z:
    items = [(n, z.read(n)) for n in z.namelist() if not n.endswith("/")]
old = "<w:pPrDefault/>"
new = '<w:pPrDefault><w:pPr><w:autoSpaceDE w:val="0"/><w:autoSpaceDN w:val="0"/></w:pPr></w:pPrDefault>'
with zipfile.ZipFile(f, "w", zipfile.ZIP_DEFLATED) as z:
    for n, d in items:
        if n == "word/styles.xml":
            t = d.decode("utf-8")
            assert old in t
            d = t.replace(old, new).encode("utf-8")
        z.writestr(n, d)
