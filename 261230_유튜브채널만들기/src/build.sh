#!/usr/bin/env bash
# 두 문서를 다시 만든다. 사용법: ./build.sh <PretendardVariable.ttf> <임시 폴더>
# 필요: node(docx, playwright), python(fonttools, brotli)
set -euo pipefail
cd "$(dirname "$0")"; FONT=$1; T=$2; N="유튜브채널만들기_내채널여는날"
cat content.js build_html.js art.js > "$T/chars.txt"
pyftsubset "$FONT" --text-file="$T/chars.txt" --unicodes=U+20-7E --flavor=woff2 --output-file="$T/font.woff2"
node build_html.js "../$N.html" "$T/font.woff2"
node shots.js "../$N.html" "$T"
node build_docx.js "../$N.docx" "$T"
python3 fix_docx.py "../$N.docx"
zip -qd "../$N.docx" '*/' 2>/dev/null || true
