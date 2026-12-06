# 에어로밴드 미디 기타 사용 가이드

원본: AeroBand 공식 영상 「AeroBand MIDI Guitar Tutorial」 (https://www.youtube.com/watch?v=QCb4OEC3uHE)

| 파일 | 내용 |
|---|---|
| `에어로밴드_미디기타_사용가이드.docx` | Word 문서 (표지·차례·4개 장·FAQ·용어, A4 11쪽) |
| `에어로밴드_미디기타_사용가이드.html` | HTML 문서 (상단 고정 내비게이션, 모바일 대응) |
| `src/content.py` | 원고 데이터 (두 문서 공용) |
| `src/build_docx.py`, `src/build_html.py` | 생성 스크립트 |

다시 생성하기 (Python + `python-docx` 필요):

```sh
cd aeroband_guide
python3 src/build_docx.py "에어로밴드_미디기타_사용가이드.docx"
python3 src/build_html.py "에어로밴드_미디기타_사용가이드.html"
```
