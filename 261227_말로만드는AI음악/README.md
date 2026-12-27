# 말로 만드는 AI 음악

유튜브 채널 ‘시니어 제이린’의 영상(https://youtu.be/2MISJYer0eI)을 쉬운 글로 다시 정리한 안내서입니다.

| 파일 | 내용 |
|---|---|
| `말로만드는AI음악.docx` | Word 문서 (A4) |
| `말로만드는AI음악.html` | 상단 네비게이션이 있는 HTML 문서 (파일 하나로 열림) |
| `src/content.js` | 두 문서가 함께 쓰는 원고 |

다시 만들기 (Node, `docx` 패키지, Python 3 필요):

```sh
node src/build_html.js 말로만드는AI음악.html src
node src/build_docx.js 말로만드는AI음악.docx src/cover.png src/pages.json
python3 src/finish_docx.py 말로만드는AI음악.docx
```

원고 길이가 달라지면 `src/pages.json`의 차례 쪽번호도 고칩니다. HTML에 내장한 글꼴은 Pretendard(SIL OFL 1.1)에서 사용한 글자만 뽑은 것입니다.
