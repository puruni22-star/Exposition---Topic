# -*- coding: utf-8 -*-
"""HTML 가이드 생성 (상단 고정 내비게이션): python3 src/build_html.py <출력.html>"""
import html
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content as C  # noqa: E402


def rich(text):
    t = html.escape(text)
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)


def block(b):
    k = b[0]
    if k == "p":
        return f"<p>{rich(b[1])}</p>"
    if k == "h":
        return f'<h3 class="sub">{rich(b[1])}</h3>'
    if k == "steps":
        lis = "".join(f"<li><span class='n'>{i:02d}</span><div>{rich(s)}</div></li>"
                      for i, s in enumerate(b[1], 1))
        return f'<ol class="steps">{lis}</ol>'
    if k == "bullets":
        return "<ul class='dots'>" + "".join(f"<li>{rich(s)}</li>" for s in b[1]) + "</ul>"
    if k == "table":
        th = "".join(f"<th>{html.escape(h)}</th>" for h in b[1])
        trs = "".join("<tr>" + "".join(f"<td>{rich(c)}</td>" for c in r) + "</tr>" for r in b[2])
        return f'<div class="tbl"><table><thead><tr>{th}</tr></thead><tbody>{trs}</tbody></table></div>'
    if k in ("tip", "note", "warn"):
        label = {"tip": "TIP", "note": "NOTE", "warn": "CAUTION"}[k]
        return (f'<aside class="call {k}"><div class="lab">{label}</div>'
                f"<h4>{rich(b[1])}</h4><p>{rich(b[2])}</p></aside>")
    raise ValueError(k)


CSS = r"""
:root{--ink:#1f232b;--navy:#14233f;--accent:#d95d39;--muted:#6b7280;--line:#e7e2da;
--paper:#fbfaf7;--soft:#f4f1ec;--tip:#2f8f7a;--note:#3b5b92;--nav-h:60px}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:calc(var(--nav-h) + 16px)}
body{margin:0;background:var(--paper);color:var(--ink);
font-family:"Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;
font-size:17px;line-height:1.8;word-break:keep-all;-webkit-font-smoothing:antialiased}
a{color:inherit}
/* 상단 내비 */
.nav{position:fixed;inset:0 0 auto 0;height:var(--nav-h);z-index:20;display:flex;align-items:center;
gap:28px;padding:0 max(24px,calc((100vw - 1120px)/2));background:rgba(251,250,247,.86);
backdrop-filter:saturate(1.4) blur(14px);-webkit-backdrop-filter:saturate(1.4) blur(14px);
border-bottom:1px solid transparent;transition:border-color .2s}
.nav.scrolled{border-color:var(--line)}
.brand{font-weight:800;color:var(--navy);text-decoration:none;letter-spacing:-.02em;white-space:nowrap}
.brand b{color:var(--accent)}
.links{display:flex;gap:4px;margin-left:auto;overflow-x:auto;scrollbar-width:none}
.links::-webkit-scrollbar{display:none}
.links a{font-size:14.5px;font-weight:600;color:var(--muted);text-decoration:none;padding:7px 12px;
border-radius:999px;white-space:nowrap;transition:background .15s,color .15s}
.links a:hover{color:var(--navy);background:var(--soft)}
.links a.on{color:#fff;background:var(--navy)}
.links a .num{opacity:.55;margin-right:5px;font-variant-numeric:tabular-nums}
.progress{position:absolute;left:0;bottom:-1px;height:2px;background:var(--accent);width:0}
/* 히어로 */
.hero{min-height:88vh;display:flex;align-items:center;padding:calc(var(--nav-h) + 40px) 24px 64px;
background:radial-gradient(1200px 600px at 85% 10%,#f3e4dc 0,transparent 60%),
radial-gradient(900px 500px at 0% 100%,#e4ebf3 0,transparent 55%),var(--paper)}
.hero .in{max-width:1120px;margin:0 auto;width:100%}
.eyebrow{font-size:13px;font-weight:700;letter-spacing:.18em;color:var(--accent)}
.hero h1{font-size:clamp(42px,7vw,84px);line-height:1.08;letter-spacing:-.045em;color:var(--navy);
margin:18px 0 22px;font-weight:800}
.hero h1 span{display:block}
.hero .sub{font-size:clamp(19px,2.2vw,24px);color:#3a404c;margin:0 0 26px;font-weight:500}
.hero .lead{max-width:620px;color:var(--muted);margin:0 0 40px}
.cta{display:inline-flex;align-items:center;gap:10px;background:var(--navy);color:#fff;text-decoration:none;
padding:14px 24px;border-radius:999px;font-weight:700;font-size:15px;transition:transform .15s,background .15s}
.cta:hover{background:var(--accent);transform:translateY(-1px)}
/* 개요 카드 */
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:-40px 0 0}
.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:26px 22px;text-decoration:none;
transition:transform .2s,box-shadow .2s}
.card:hover{transform:translateY(-4px);box-shadow:0 18px 40px -22px rgba(20,35,63,.35)}
.card .n{font-size:30px;font-weight:800;color:var(--accent);letter-spacing:-.03em}
.card h3{margin:8px 0 6px;font-size:18px;color:var(--navy);letter-spacing:-.02em}
.card p{margin:0;font-size:14.5px;line-height:1.65;color:var(--muted)}
.quick{margin:56px 0 0;background:var(--navy);color:#fff;border-radius:22px;padding:34px 36px}
.quick h2{margin:0 0 18px;font-size:15px;letter-spacing:.14em;color:#f0b49f;font-weight:700}
.quick dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px 28px;margin:0}
.quick dt{font-size:13px;color:#a9b4c8}.quick dd{margin:2px 0 0;font-weight:700;font-size:16px}
/* 본문 */
main{padding:40px 0 40px}
section.ch{max-width:760px;margin:0 auto;padding:96px 24px 24px}
.kick{font-size:13px;font-weight:700;letter-spacing:.16em;color:var(--accent)}
.kick span{color:var(--muted);font-weight:500;letter-spacing:.02em;margin-left:8px}
section.ch h2{font-size:clamp(30px,4.2vw,42px);letter-spacing:-.035em;line-height:1.2;color:var(--navy);margin:10px 0 18px}
.bar{width:48px;height:4px;border-radius:4px;background:var(--accent);margin:0 0 28px}
.intro{font-size:19px;color:#3a404c;line-height:1.85;margin:0 0 20px}
h3.sub{font-size:21px;color:var(--navy);letter-spacing:-.02em;margin:48px 0 14px;display:flex;align-items:center;gap:10px}
h3.sub::before{content:"";width:6px;height:20px;border-radius:3px;background:var(--accent)}
p{margin:0 0 16px}
strong{color:var(--navy);font-weight:700}
.steps{list-style:none;padding:0;margin:8px 0 24px;counter-reset:s}
.steps li{display:flex;gap:18px;padding:16px 0;border-bottom:1px solid var(--line)}
.steps li:last-child{border-bottom:0}
.steps .n{flex:none;width:38px;height:38px;border-radius:12px;background:var(--soft);color:var(--accent);
font-weight:800;display:grid;place-items:center;font-size:14px;margin-top:2px}
.dots{padding:0;margin:0 0 24px;list-style:none}
.dots li{position:relative;padding-left:22px;margin:0 0 10px}
.dots li::before{content:"";position:absolute;left:4px;top:.75em;width:7px;height:7px;border-radius:50%;background:var(--accent)}
.tbl{overflow-x:auto;margin:8px 0 28px;border:1px solid var(--line);border-radius:14px;background:#fff}
table{border-collapse:collapse;width:100%;font-size:15.5px;line-height:1.6}
th{background:var(--navy);color:#fff;text-align:left;font-weight:700;padding:13px 18px;font-size:14px;white-space:nowrap}
td{padding:13px 18px;border-top:1px solid var(--line);vertical-align:top}
td:first-child{font-weight:700;color:var(--navy);white-space:nowrap}
tbody tr:nth-child(even) td{background:#faf8f5}
.call{border-radius:16px;padding:22px 26px;margin:28px 0;border-left:5px solid}
.call .lab{font-size:11.5px;font-weight:800;letter-spacing:.16em}
.call h4{margin:4px 0 6px;font-size:17.5px;color:var(--navy)}
.call p{margin:0;font-size:16px}
.call.tip{background:#eaf4f1;border-color:var(--tip)}.call.tip .lab{color:var(--tip)}
.call.note{background:#eef2f8;border-color:var(--note)}.call.note .lab{color:var(--note)}
.call.warn{background:#fcefea;border-color:var(--accent)}.call.warn .lab{color:var(--accent)}
details{border-bottom:1px solid var(--line);padding:4px 0}
summary{cursor:pointer;list-style:none;padding:16px 36px 16px 0;font-weight:700;color:var(--navy);position:relative}
summary::-webkit-details-marker{display:none}
summary::before{content:"Q";color:var(--accent);font-weight:800;margin-right:12px}
summary::after{content:"+";position:absolute;right:6px;top:12px;font-size:22px;color:var(--muted);transition:transform .2s}
details[open] summary::after{transform:rotate(45deg)}
details p{padding:0 0 12px 26px;color:#3a404c}
.gloss{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin:8px 0 28px}
.gloss div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px 20px}
.gloss dt{font-weight:800;color:var(--navy)}.gloss dd{margin:4px 0 0;font-size:15px;color:var(--muted);line-height:1.65}
.closing{max-width:760px;margin:80px auto 0;padding:0 24px}
.closing blockquote{margin:0;padding:40px 36px;background:var(--soft);border-radius:22px;font-size:19px;
line-height:1.85;color:var(--navy);font-weight:500}
footer{max-width:760px;margin:0 auto;padding:40px 24px 80px;font-size:13.5px;color:var(--muted);line-height:1.7}
.top{position:fixed;right:22px;bottom:22px;width:46px;height:46px;border-radius:50%;background:var(--navy);
color:#fff;display:grid;place-items:center;text-decoration:none;opacity:0;pointer-events:none;transition:opacity .2s;
box-shadow:0 10px 24px -10px rgba(20,35,63,.6)}
.top.show{opacity:1;pointer-events:auto}
@media (max-width:900px){.cards{grid-template-columns:repeat(2,1fr)}.brand .long{display:none}}
@media (max-width:560px){body{font-size:16px}td:first-child{white-space:normal}td,th{padding:11px 13px}table{font-size:14.5px}.cards{grid-template-columns:1fr;margin-top:-24px}
.gloss{grid-template-columns:1fr}.links a .num{display:none}.nav{gap:12px}
.quick{padding:26px 22px}section.ch{padding-top:72px}}
@media print{.nav,.top,.cta{display:none}.hero{min-height:auto;padding-top:40px}
section.ch{break-before:page;padding-top:24px}html{scroll-padding-top:0}}
"""

JS = r"""
const nav=document.querySelector('.nav'),bar=document.querySelector('.progress'),top_=document.querySelector('.top');
const links=[...document.querySelectorAll('.links a')];
let last=-1;const secs=links.map(a=>document.querySelector(a.getAttribute('href')));
function onScroll(){const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
nav.classList.toggle('scrolled',y>8);top_.classList.toggle('show',y>600);
bar.style.width=(h>0?y/h*100:0)+'%';
let cur=-1;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.35)cur=i});
links.forEach((a,i)=>a.classList.toggle('on',i===cur));
if(cur>=0&&cur!==last){last=cur;const box=document.querySelector('.links'),a=links[cur];
box.scrollTo({left:a.offsetLeft-(box.clientWidth-a.offsetWidth)/2,behavior:'smooth'});}}
addEventListener('scroll',onScroll,{passive:true});onScroll();
"""


def build(out):
    nav_items = [(ch["id"], ch["num"], ch["nav"]) for ch in C.CHAPTERS]
    nav_items.append(("faq", "+", "FAQ·용어"))
    nav = "".join(f'<a href="#{i}"><span class="num">{n}</span>{t}</a>' for i, n, t in nav_items)

    cards = "".join(
        f'<a class="card" href="#{C.CHAPTERS[k]["id"]}"><div class="n">{n}</div><h3>{html.escape(t)}</h3>'
        f"<p>{html.escape(d)}</p></a>" for k, (n, t, d) in enumerate(C.OVERVIEW))
    quick = "".join(f"<div><dt>{html.escape(a)}</dt><dd>{html.escape(b)}</dd></div>" for a, b in C.QUICK)

    chapters = ""
    for ch in C.CHAPTERS:
        body = "\n".join(block(b) for b in ch["blocks"])
        chapters += (f'<section class="ch" id="{ch["id"]}"><div class="kick">CHAPTER {ch["num"]}'
                     f'<span>{html.escape(ch["kicker"])}</span></div><h2>{html.escape(ch["title"])}</h2>'
                     f'<div class="bar"></div><p class="intro">{rich(ch["intro"])}</p>{body}</section>')

    faq = "".join(f"<details><summary>{html.escape(q)}</summary><p>{rich(a)}</p></details>" for q, a in C.FAQ)
    gloss = "".join(f"<div><dt>{html.escape(a)}</dt><dd>{html.escape(b)}</dd></div>" for a, b in C.GLOSSARY)

    page = f"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(C.TITLE)}</title>
<meta name="description" content="{html.escape(C.SUBTITLE)} — {html.escape(C.TITLE)}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<style>{CSS}</style></head>
<body>
<nav class="nav" aria-label="목차"><a class="brand" href="#top">Aero<b>Band</b> <span class="long">기타 가이드</span></a>
<div class="links">{nav}</div><div class="progress"></div></nav>

<header class="hero" id="top"><div class="in">
<div class="eyebrow">{html.escape(C.EYEBROW)}</div>
<h1><span>에어로밴드</span><span>미디 기타 사용 가이드</span></h1>
<p class="sub">{html.escape(C.SUBTITLE)}</p>
<p class="lead">{rich(C.LEAD)}</p>
<a class="cta" href="#{C.CHAPTERS[0]['id']}">가이드 시작하기 →</a>
</div></header>

<div class="wrap"><div class="cards">{cards}</div>
<div class="quick"><h2>한눈에 보는 핵심 조작</h2><dl>{quick}</dl></div></div>

<main>{chapters}
<section class="ch" id="faq"><div class="kick">APPENDIX<span>막힐 때 펼쳐 보세요</span></div>
<h2>자주 묻는 질문</h2><div class="bar"></div>{faq}
<h3 class="sub">알아 두면 편한 용어</h3><dl class="gloss">{gloss}</dl></section>
</main>

<div class="closing"><blockquote>{rich(C.CLOSING)}</blockquote></div>
<footer>원본 · {html.escape(C.SOURCE)}<br>{html.escape(C.NOTE_ON_SOURCE)}<br>{html.escape(C.EDITION)}</footer>
<a class="top" href="#top" aria-label="맨 위로">↑</a>
<script>{JS}</script>
</body></html>"""
    with open(out, "w", encoding="utf-8") as f:
        f.write(page)
    print("saved", out)


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else "guide.html")
