# 실행 파일만으로 다시 짓는 AI

크래프트 애니싱(Craft Anything) 소개 영상의 영어 스크립트를 우리말 안내서로 다시 정리한 문서입니다.

| 파일 | 내용 |
|---|---|
| `실행파일만으로다시짓는AI.docx` | Word 문서 (A4) |
| `실행파일만으로다시짓는AI.html` | 상단 네비게이션이 있는 HTML 문서 (파일 하나로 열림) |
| `src/content.js` | 두 문서가 함께 쓰는 원고 |

다시 만들기 (Node, `docx` 패키지, Python 3 필요):

```sh
node src/build_html.js 실행파일만으로다시짓는AI.html src
node src/build_docx.js 실행파일만으로다시짓는AI.docx src/cover.png src/pages.json
python3 src/finish_docx.py 실행파일만으로다시짓는AI.docx
```

원고 길이가 달라지면 `src/pages.json`의 차례 쪽번호도 고칩니다. HTML에 내장한 글꼴은 Pretendard(SIL OFL 1.1)에서 사용한 글자만 뽑은 것입니다.
