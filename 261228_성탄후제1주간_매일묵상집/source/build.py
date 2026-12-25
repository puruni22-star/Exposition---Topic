# -*- coding: utf-8 -*-
"""사용법: python3 build.py 결과파일.html"""
import sys, html
from w1228 import DAYS, LECT
E=lambda s: html.escape(s, quote=False)
CSS=r"""
html{color-scheme:light}
:root{--ink:#1f2430;--ink2:#555d6e;--line:#e6e2d8;--paper:#fffdf8;--bg:#f6f3ec;--navy:#1d2a4d;--gold:#b8892d;--gold2:#f3e6c4;
 --mon:#6d3fd1;--mon-bg:#f1ecfd;--tue:#d4571a;--tue-bg:#fff3ea;--wed:#1b8a4a;--wed-bg:#ecf8f0;--thu:#2557c9;--thu-bg:#ecf2fe;--fri:#b07a06;--fri-bg:#fdf6e1}
*{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;scroll-padding-top:76px;-webkit-text-size-adjust:100%}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.85 'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif;word-break:keep-all;overflow-wrap:anywhere}
.serif,h1,h2,h3{font-family:'Noto Serif KR','Nanum Myeongjo','Batang',serif}
/* 상단 고정 내비게이션 */
nav.top{position:sticky;top:0;z-index:50;background:rgba(255,253,248,.94);backdrop-filter:saturate(1.4) blur(8px);-webkit-backdrop-filter:saturate(1.4) blur(8px);border-bottom:1px solid var(--line);box-shadow:0 2px 12px rgba(29,42,77,.06)}
nav.top .in{max-width:960px;margin:0 auto;display:flex;align-items:center;gap:.5rem;padding:.55rem .9rem}
nav.top .brand{flex:none;font:700 .82rem/1.2 'Noto Serif KR',serif;color:var(--navy);padding-right:.6rem;border-right:1px solid var(--line);white-space:nowrap}
nav.top .brand small{display:block;font:500 .68rem 'Noto Sans KR',sans-serif;color:var(--gold)}
nav.top .scroll{flex:1;display:flex;gap:.4rem;overflow-x:auto;scrollbar-width:thin;padding:.15rem .1rem .35rem}
nav.top .scroll::-webkit-scrollbar{height:5px}nav.top .scroll::-webkit-scrollbar-thumb{background:#d9cfb8;border-radius:9px}
nav.top a{flex:none;scroll-snap-align:start;display:inline-flex;align-items:center;gap:.35rem;min-height:40px;padding:.35rem .85rem;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink2);text-decoration:none;font-weight:700;font-size:.86rem;white-space:nowrap;transition:background .2s,color .2s,border-color .2s}
nav.top a i{width:.55rem;height:.55rem;border-radius:50%;background:var(--c,#c9c2b3)}
nav.top a:hover{border-color:var(--c,var(--gold));color:var(--ink)}
nav.top a.on{background:var(--c,var(--navy));border-color:var(--c,var(--navy));color:#fff}
nav.top a.on i{background:#fff}
nav.top a:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
#prog{position:absolute;left:0;bottom:-1px;height:3px;width:0;background:linear-gradient(90deg,var(--gold),#e0b55a)}
main{max-width:880px;margin:0 auto;padding:0 1.2rem 3rem}
section.page{background:var(--paper);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px rgba(29,42,77,.06);padding:3rem 3.6rem;margin:2rem 0}
@media (max-width:700px){section.page{padding:2rem 1.25rem;border-radius:14px;margin:1.2rem 0}body{font-size:17px}}
/* 표지 */
#cover{padding:0;overflow:hidden}
.hero{position:relative;background:radial-gradient(120% 90% at 80% 0%,#31508f 0%,#1b2950 55%,#121a33 100%);color:#fff;text-align:center;padding:3.4rem 1.5rem 3rem}
.hero:after{content:"";position:absolute;inset:auto 0 0 0;height:60px;background:linear-gradient(to bottom,transparent,rgba(0,0,0,.12))}
.hero svg{width:calc(100% + 3rem);height:auto;margin:-3.4rem -1.5rem 1.2rem;display:block}
.hero .kicker{display:inline-block;font-size:.85rem;letter-spacing:.08em;color:#f3d89a;border:1px solid rgba(243,216,154,.45);border-radius:999px;padding:.2rem .9rem;margin-bottom:1rem}
.hero h1{margin:.2rem 0 .4rem;font-size:clamp(1.9rem,5.4vw,2.8rem);line-height:1.25;text-wrap:balance;font-weight:800;letter-spacing:-.01em}
.hero .sub{font-size:1.15rem;color:#e7ebf7;margin:0}
.hero .sub b{color:#f3d89a}
.cover-body{padding:2.4rem 3.2rem 2.8rem}
@media (max-width:700px){.cover-body{padding:1.8rem 1.2rem}}
.meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:.7rem;margin:0 0 1.8rem}
.meta div{background:#faf6ec;border:1px solid var(--line);border-radius:12px;padding:.8rem 1rem;text-align:center}
.meta span{display:block;font-size:.78rem;color:var(--gold);font-weight:700}
.meta b{font-size:1.02rem}
.cover-quote{text-align:center;font-size:1.18rem;line-height:1.9;margin:1.6rem 0;padding:1.8rem 1.4rem;background:linear-gradient(180deg,#fbf8f1,#f6f0e2);border-top:2px solid var(--gold2);border-bottom:2px solid var(--gold2);border-radius:4px}
.cover-quote small{display:block;margin-top:.5rem;font-size:.92rem;color:var(--ink2);font-family:'Noto Sans KR',sans-serif}
.note{text-align:center;color:var(--ink2);font-size:.95rem}
h2.sec{font-size:1.25rem;margin:2.2rem 0 .8rem;color:var(--navy);display:flex;align-items:center;gap:.5rem}
h2.sec:before{content:"";width:6px;height:1.2em;border-radius:3px;background:var(--gold)}
.tbl{width:100%;border-collapse:separate;border-spacing:0;font-size:.95rem;border:1px solid var(--line);border-radius:12px;overflow:hidden}
.tbl th,.tbl td{padding:.7rem .75rem;border-bottom:1px solid var(--line);text-align:center;vertical-align:middle}
.tbl th{background:#f4efe2;color:var(--navy);font-weight:700}
.tbl tr:last-child td{border-bottom:0}
.tbl td a{color:inherit;text-decoration:none;font-weight:700}
.tbl td a:hover{text-decoration:underline}
.tbl .dot{display:inline-block;width:.6rem;height:.6rem;border-radius:50%;margin-right:.35rem;vertical-align:middle}
@media (max-width:600px){.tbl thead{display:none}.tbl tr{display:grid;grid-template-columns:1fr;padding:.6rem .8rem;border-bottom:1px solid var(--line)}.tbl td{border:0;padding:.15rem 0;text-align:left}.tbl td[data-l]:before{content:attr(data-l)" · ";color:var(--gold);font-weight:700;font-size:.8rem}}
.lect{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:.8rem}
.lect div{border:1px solid var(--line);border-radius:12px;padding:.9rem 1rem;background:#fff}
.lect h4{margin:0 0 .1rem;font-size:.92rem;color:var(--navy)}
.lect p{margin:0 0 .4rem;font-size:.78rem;color:var(--gold);font-weight:700}
.lect ul{margin:0;padding-left:1.05rem;font-size:.9rem;line-height:1.7}
.lect div.now{background:#fffaf0;border-color:var(--gold2)}
.wq{text-align:center;margin:1.8rem 0 0;color:var(--ink2);font-size:.98rem}
/* 요일 배너 */
.banner{position:relative;border-left:7px solid var(--c);background:var(--cb);border-radius:0 14px 14px 0;padding:1.2rem 1.5rem 1.15rem;margin:0 0 1.6rem}
.banner .day{display:inline-block;font-size:.8rem;font-weight:800;color:#fff;background:var(--c);border-radius:999px;padding:.1rem .75rem;margin-bottom:.4rem}
.banner h2{margin:0 0 .45rem;font-size:clamp(1.35rem,3.6vw,1.65rem);line-height:1.35;color:var(--c)}
.banner .info{margin:0;font-size:.92rem;color:var(--ink2)}
.banner .info strong{color:var(--c)}
.chips{display:flex;flex-wrap:wrap;gap:.35rem;margin:.55rem 0 0}
.chips span{font-size:.82rem;font-weight:700;background:#fff;border:1px solid var(--cl);color:var(--ink);padding:.12rem .6rem;border-radius:999px}
.keyv{margin:1rem 0 0;padding:.8rem 1rem;background:rgba(255,255,255,.75);border-radius:10px;font-size:1.06rem;line-height:1.7}
.keyv small{color:var(--ink2);font-size:.85rem;font-family:'Noto Sans KR',sans-serif}
.mon{--c:var(--mon);--cb:var(--mon-bg);--cl:#d8cbf6}.tue{--c:var(--tue);--cb:var(--tue-bg);--cl:#f7cdb4}.wed{--c:var(--wed);--cb:var(--wed-bg);--cl:#bfe6cd}.thu{--c:var(--thu);--cb:var(--thu-bg);--cl:#c6d6fb}.fri{--c:var(--fri);--cb:var(--fri-bg);--cl:#efd99a}
.withbible{margin:.55rem 0 0;font-size:.88rem;color:var(--ink2)}.withbible strong{color:var(--c)}
h3{font-size:1.2rem;margin:2rem 0 .7rem;color:#20283a;display:flex;align-items:center;gap:.45rem}
p{margin:0 0 1rem}

.hymn-box{background:#faf9f6;border-left:4px solid #d9d3c3;padding:1rem 1.3rem;margin:0 0 1.4rem;color:#444;border-radius:0 10px 10px 0}
.hymn-box strong{font-style:normal;color:#2b3246}
.hymn-box em{display:block;margin-top:.3rem;font-family:'Noto Serif KR',serif;color:#5a5f6b}
.hymn-end{margin:1.4rem 0 0}
.word-box{background:#fef6dc;border-left:4px solid #e0a10b;padding:1.1rem 1.4rem;margin:1.5rem 0;border-radius:0 12px 12px 0}
.word-box strong.t{display:block;font-size:1.08rem;color:#8a4b06;margin-bottom:.4rem}
.word-box b{color:#7a3e00}
.wesley-box{background:#f5f0ff;border-left:4px solid #7c3aed;padding:1.3rem 1.5rem;margin:1.6rem 0;border-radius:0 12px 12px 0}
.wesley-box strong.t{display:block;color:#4c1d95;font-size:1.06rem;margin-bottom:.6rem}
.wesley-box .quote-eng{font-style:italic;color:#5b5670;font-size:.93rem;line-height:1.7;margin-bottom:.7rem;font-family:Georgia,'Times New Roman',serif}
.wesley-box .quote-kor{font-weight:700;color:#2e2a3d;font-family:'Noto Serif KR',serif}
.wesley-box .exp{margin:0;border-top:1px dashed #d4c6f7;padding-top:.8rem}
.question-box{background:#eef4ff;padding:1.3rem 1.5rem;border-radius:12px;margin:1.6rem 0}
.question-box strong.t{color:#1e3a8a;font-size:1.06rem}
.question-box ol{margin:.6rem 0 0;padding-left:1.4rem}
.question-box li{margin-bottom:.55rem;font-weight:700;color:#1e3a8a}
.question-box li span{font-weight:400;color:#2a3140}
.action-box{background:#effbf3;border:1px solid #9fe0b6;padding:1.2rem 1.5rem;border-radius:12px;margin:1.6rem 0}
.action-box strong.t{color:#166534;font-size:1.06rem}
.prayer-box{background:#fff6ec;border:1px solid #f9cf9e;padding:1.3rem 1.5rem;border-radius:12px;margin:1.6rem 0 0}
.prayer-box strong.t{color:#9a3412;font-size:1.06rem}
.prayer-box p{font-family:'Noto Serif KR',serif;margin:.5rem 0 0;line-height:1.95}
.daynav{display:flex;justify-content:space-between;gap:.6rem;margin-top:1.6rem;flex-wrap:wrap}
.daynav a{display:inline-flex;align-items:center;min-height:44px;padding:.4rem 1rem;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--navy);text-decoration:none;font-weight:700;font-size:.9rem}
.daynav a:hover{border-color:var(--gold)}
/* 마침 */
#back{text-align:center}
#back h2{font-size:1.7rem;color:var(--navy);margin:.4rem 0 1rem}
.lead{color:var(--ink2);max-width:600px;margin:0 auto 2rem}
.invite{background:linear-gradient(135deg,#1d2a4d,#2f4a8a);color:#fff;border-radius:16px;padding:1.8rem 1.4rem;max-width:620px;margin:2rem auto}
.invite h3{justify-content:center;color:#f3d89a;margin:0 0 .6rem}
.invite p{margin:.2rem 0}
.sign{margin-top:2.4rem;font-family:'Noto Serif KR',serif;font-size:1.05rem}
.sign b{font-size:1.15rem}
footer{text-align:center;color:#8a8576;font-size:.85rem;padding:1rem 1rem 3rem}
#totop{position:fixed;right:1rem;bottom:1rem;width:48px;height:48px;border-radius:50%;border:0;background:var(--navy);color:#fff;font-size:1.2rem;box-shadow:0 6px 16px rgba(0,0,0,.2);cursor:pointer;opacity:0;pointer-events:none;transition:opacity .3s}
#totop.show{opacity:1;pointer-events:auto}
@page{size:A4;margin:14mm 15mm}
@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}nav.top,#totop,.daynav,footer{display:none}body{background:#fff;font-size:10.5pt;line-height:1.7}main{max-width:none;padding:0}section.page{box-shadow:none;border:0;border-radius:0;padding:0;margin:0;break-before:page;background:#fff}#cover{break-before:auto}.cover-body{padding:1.2rem 0 0}h2,h3{break-after:avoid}.banner,.hymn-box,.word-box,.question-box,.action-box,.prayer-box,.lect div,.tbl{break-inside:avoid}p{orphans:3;widows:3}}
"""
HERO_SVG='''<svg viewBox="0 0 880 330" role="img" aria-label="별빛이 성전을 비추는 성탄의 밤"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111a38"/><stop offset=".6" stop-color="#2c4685"/><stop offset="1" stop-color="#7c78a8"/></linearGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#fff3c9" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe3a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></radialGradient>
<linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeab5" stop-opacity=".5"/><stop offset="1" stop-color="#ffeab5" stop-opacity="0"/></linearGradient>
<linearGradient id="door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd987"/><stop offset="1" stop-color="#fff2cf"/></linearGradient>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2950" stop-opacity="0"/><stop offset="1" stop-color="#1b2950"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0h880v330H0z"/><g fill="#fff"><circle cx="341" cy="46" r="1.9" opacity="0.9"/><circle cx="59" cy="26" r="0.9" opacity="0.65"/><circle cx="606" cy="22" r="1.1" opacity="0.45"/><circle cx="98" cy="119" r="1.9" opacity="0.45"/><circle cx="256" cy="31" r="1.9" opacity="0.45"/><circle cx="856" cy="152" r="0.9" opacity="0.45"/><circle cx="655" cy="168" r="0.9" opacity="0.9"/><circle cx="609" cy="109" r="0.9" opacity="0.45"/><circle cx="57" cy="150" r="1.1" opacity="0.65"/><circle cx="439" cy="44" r="0.9" opacity="0.9"/><circle cx="325" cy="151" r="1.1" opacity="0.45"/><circle cx="605" cy="154" r="1.1" opacity="0.65"/><circle cx="109" cy="148" r="0.9" opacity="0.9"/><circle cx="71" cy="166" r="1.1" opacity="0.65"/><circle cx="706" cy="144" r="1.9" opacity="0.65"/><circle cx="486" cy="157" r="1.9" opacity="0.65"/><circle cx="316" cy="71" r="1.1" opacity="0.9"/><circle cx="808" cy="70" r="0.9" opacity="0.9"/><circle cx="317" cy="142" r="1.9" opacity="0.65"/><circle cx="756" cy="122" r="1.4" opacity="0.9"/><circle cx="84" cy="38" r="1.9" opacity="0.45"/><circle cx="785" cy="95" r="1.1" opacity="0.65"/><circle cx="441" cy="18" r="0.9" opacity="0.9"/><circle cx="596" cy="88" r="1.4" opacity="0.9"/><circle cx="368" cy="160" r="1.9" opacity="0.9"/><circle cx="826" cy="124" r="0.9" opacity="0.45"/><circle cx="286" cy="129" r="0.9" opacity="0.45"/><circle cx="758" cy="187" r="1.4" opacity="0.9"/><circle cx="601" cy="182" r="1.9" opacity="0.65"/><circle cx="743" cy="106" r="1.4" opacity="0.45"/><circle cx="482" cy="98" r="1.1" opacity="0.9"/><circle cx="129" cy="134" r="0.9" opacity="0.45"/><circle cx="796" cy="81" r="1.1" opacity="0.9"/><circle cx="263" cy="109" r="1.9" opacity="0.65"/><circle cx="92" cy="50" r="1.9" opacity="0.65"/><circle cx="572" cy="79" r="1.1" opacity="0.65"/><circle cx="573" cy="79" r="1.9" opacity="0.65"/><circle cx="709" cy="105" r="1.1" opacity="0.45"/><circle cx="94" cy="53" r="1.1" opacity="0.45"/><circle cx="684" cy="67" r="0.9" opacity="0.65"/><circle cx="861" cy="158" r="1.1" opacity="0.65"/><circle cx="298" cy="9" r="1.1" opacity="0.65"/><circle cx="557" cy="102" r="1.4" opacity="0.45"/><circle cx="717" cy="139" r="0.9" opacity="0.65"/><circle cx="808" cy="182" r="1.9" opacity="0.65"/><circle cx="418" cy="108" r="0.9" opacity="0.65"/><circle cx="659" cy="110" r="0.9" opacity="0.45"/><circle cx="78" cy="61" r="1.9" opacity="0.45"/><circle cx="122" cy="95" r="0.9" opacity="0.45"/><circle cx="10" cy="153" r="1.1" opacity="0.9"/><circle cx="113" cy="101" r="0.9" opacity="0.45"/><circle cx="222" cy="165" r="1.9" opacity="0.45"/><circle cx="659" cy="72" r="1.4" opacity="0.9"/><circle cx="382" cy="129" r="0.9" opacity="0.45"/><circle cx="509" cy="127" r="1.9" opacity="0.65"/><circle cx="329" cy="29" r="1.1" opacity="0.45"/><circle cx="777" cy="95" r="1.4" opacity="0.65"/><circle cx="858" cy="185" r="1.1" opacity="0.9"/><circle cx="33" cy="60" r="1.4" opacity="0.45"/><circle cx="716" cy="147" r="0.9" opacity="0.9"/><circle cx="315" cy="172" r="0.9" opacity="0.9"/><circle cx="277" cy="140" r="1.4" opacity="0.45"/><circle cx="374" cy="65" r="1.4" opacity="0.9"/><circle cx="238" cy="164" r="1.1" opacity="0.45"/><circle cx="847" cy="110" r="1.1" opacity="0.45"/><circle cx="540" cy="134" r="1.4" opacity="0.9"/><circle cx="39" cy="15" r="1.4" opacity="0.65"/><circle cx="275" cy="57" r="1.4" opacity="0.65"/><circle cx="837" cy="97" r="1.4" opacity="0.45"/><circle cx="235" cy="34" r="1.1" opacity="0.65"/></g>
<path fill="url(#ray)" d="M440 70L330 300h220z"/>
<circle cx="440" cy="72" r="105" fill="url(#gl)"/>
<path fill="#fff8df" d="M440 16l7 45 28-17-17 28 45 7-45 7 0 0-13 5-5 62-5-62-13-5-45-7 45-7-17-28 28 17z"/>
<path fill="#4c5d98" d="M0 238q110-52 230-22t210-6 220 2 220-18v136H0z"/>
<path fill="#33457c" d="M0 268q150-40 300-20t300-6 280 4v84H0z"/>
<g fill="#22315f"><path d="M40 262h52v44H40zM98 248h40v58H98zM146 268h60v38h-60zM212 256h42v50h-42zM628 258h46v48h-46zM682 270h58v36h-58zM746 246h40v60h-40zM792 264h54v42h-54z"/><path d="M98 248q20-24 40 0zM746 246q20-24 40 0z"/></g>
<g fill="#ffd987"><path d="M58 276h9v13h-9zM113 264h9v14h-9zM166 280h9v12h-9zM228 270h9v13h-9zM646 272h9v13h-9zM706 281h9v12h-9zM762 262h9v14h-9zM816 277h9v13h-9z"/></g>
<path fill="#e9d9b4" d="M340 206h200v92H340z"/><path fill="#cdb98d" d="M500 206h40v92h-40z"/>
<path fill="#f7ebcb" d="M328 206l112-46 112 46z"/><path fill="#dcc99c" d="M440 160l112 46H440z" opacity=".6"/>
<path fill="#c9a04b" d="M328 204h224v8H328z"/>
<path fill="url(#door)" d="M416 298v-46q24-28 48 0v46z"/>
<g fill="#fbf3dc"><path d="M352 212h16v86h-16zM384 212h16v86h-16zM480 212h16v86h-16zM512 212h16v86h-16z"/></g><g fill="#c7b283"><path d="M363 212h5v86h-5zM395 212h5v86h-5zM491 212h5v86h-5zM523 212h5v86h-5z"/></g>
<path fill="#bfa873" d="M322 298h236v7H322zM310 305h260v8H310z"/>
<path fill="#1f2c57" d="M0 312q440-14 880 0v18H0z"/><path fill="url(#fade)" d="M0 306h880v24H0z"/>
<path fill="#fff2cf" opacity=".32" d="M416 298h48l40 32H376z"/></svg>'''
def day_html(i,d):
    prev = DAYS[i-1] if i>0 else None; nxt = DAYS[i+1] if i<len(DAYS)-1 else None
    h=[f'<section class="page {d["color"]}" id="{d["id"]}" data-c="{d["color"]}">']
    h.append(f'<div class="banner"><h2>{E(d["wd"])} ({E(d["date"])}) - {E(d["title"])}</h2>'
             f'<p class="info"><strong>테마:</strong> {E(d["theme"])} ({E(d["theme_en"])})<br><strong>본문:</strong> {E(", ".join(d["refs"]))}</p>'
                          f'<p class="withbible"><strong>함께 읽는 매일성경:</strong> {E(d["with_"])}</p><p class="keyv serif">“{E(d["key"][0])}” <small>({E(d["key"][1])})</small></p></div>')
    no,name,ly=d['hymn_s']
    h.append(f'<div class="hymn-box"><strong>🎵 시작 찬송: 21세기 찬송가 {no}장 “{E(name)}”</strong><em>“{E(ly)}”</em></div>')
    h.append('<h3>📖 배경 이해하기</h3><div class="body">'+''.join(f'<p>{E(p)}</p>' for p in d['bg'])+'</div>')
    h.append(f'<div class="word-box"><strong class="t">📜 원문 들여다보기</strong>{d["orig"]}</div>')
    h.append('<h3>✍️ 말씀 묵상</h3><div class="body">'+''.join(f'<p>{E(p)}</p>' for p in d['med'])+'</div>')
    h.append(f'<div class="wesley-box"><strong class="t">⛪ 웨슬리 신학 코너 - {E(d["wes_title"])}</strong><p class="quote-eng">{E(d["wes_en"])}</p><p class="quote-kor">{E(d["wes_ko"])}</p><p class="exp">{E(d["wes"])}</p></div>')
    h.append('<div class="question-box"><strong class="t">💬 소그룹 나눔 질문</strong><ol>'+''.join(f'<li>[{E(a)}] <span>{E(b)}</span></li>' for a,b in d['qs'])+'</ol></div>')
    h.append(f'<div class="action-box"><strong class="t">🌱 오늘의 실천</strong><br>{E(d["action"])}</div>')
    h.append(f'<div class="prayer-box"><strong class="t">🙏 오늘의 기도</strong><p>{E(d["prayer"])}</p></div>')
    no,name=d['hymn_e']
    h.append(f'<div class="hymn-box hymn-end"><strong>🎵 마무리 찬송: 21세기 찬송가 {no}장 “{E(name)}”</strong></div>')
    h.append('<div class="daynav">'+(f'<a href="#{prev["id"]}">← {E(prev["nav"])}</a>' if prev else '<a href="#cover">← 표지</a>')+
             (f'<a href="#{nxt["id"]}">{E(nxt["nav"])} →</a>' if nxt else '<a href="#back">마침 →</a>')+'</div>')
    h.append('</section>'); return '\n'.join(h)
COLORS={'mon':'#6d3fd1','tue':'#d4571a','wed':'#1b8a4a','thu':'#2557c9','fri':'#b07a06'}
nav=['<a href="#cover" data-t="cover"><i></i>표지</a>']+[f'<a href="#{d["id"]}" data-t="{d["id"]}" style="--c:{COLORS[d["color"]]}"><i></i>{E(d["nav"])}</a>' for d in DAYS]+['<a href="#back" data-t="back"><i></i>마침</a>']
toc=''.join(f'<tr><td data-l="요일"><span class="dot" style="background:{COLORS[d["color"]]}"></span><a href="#{d["id"]}">{E(d["wd"])} ({E(d["short"])})</a></td><td data-l="주제"><a href="#{d["id"]}">{E(d["title"])}</a></td><td data-l="본문">{E(d["toc"])}</td><td data-l="웨슬리 신학">{E(d["theme"])}</td></tr>' for d in DAYS)
lect=''.join(f'<div class="{"now" if i in (1,2) else ""}"><h4>{E(a)}</h4><p>{E(b)}</p><ul>'+''.join(f'<li>{E(x)}</li>' for x in xs)+'</ul></div>' for i,(a,b,xs) in enumerate(LECT))
doc=f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>성탄후 제1주간 매일 묵상집</title>
<meta name="claude:search" content="교회 소그룹을 위한 한 주간 매일 묵상 자료집입니다. 월요일부터 금요일까지 날짜별로 성경 배경, 원어 설명, 말씀 묵상, 웨슬리 신학, 나눔 질문, 실천, 기도문이 이어집니다. 상단 고정 날짜 탭을 눌러 각 날로 이동하며, 성탄 밤하늘 표지와 요일별 색 배너로 꾸민 인쇄용 문서입니다. 큐티 책자, 속회 교재와 비슷합니다.">
<meta name="description" content="기독교대한감리회 지석교회 성탄후 제1주간 매일 묵상집 (2026년 12월 28일 - 2027년 1월 1일)">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&family=Noto+Serif+KR:wght@500;700;800&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
<nav class="top" aria-label="날짜별 묵상 바로가기"><div class="in"><div class="brand">지석교회<small>성탄후 제1주간</small></div><div class="scroll" id="navs">{"".join(nav)}</div></div><div id="prog"></div></nav>
<main>
<section class="page" id="cover">
 <div class="hero">{HERO_SVG}
  <span class="kicker">기독교대한감리회 지석교회</span>
  <h1>성탄후 제1주간 매일 묵상집</h1>
  <p class="sub">평안히 보내고, <b>소망으로 맞이하는</b> 한 주</p>
 </div>
 <div class="cover-body">
  <div class="meta"><div><span>기간</span><b>2026년 12월 28일(월) ~<br>2027년 1월 1일(금)</b></div><div><span>교회</span><b>지석교회 ✝</b></div><div><span>담임목사</span><b>김태희 목사</b></div></div>
  <div class="cover-quote serif">“내 눈이 주의 구원을 보았사오니<br>이는 만민 앞에 예비하신 것이요”<small>(누가복음 2:30-31)</small></div>
  <p class="note"><em>이 자료는 지석교회 6개 속회의 소그룹 나눔과 성도님들의 매일 묵상을 위해 준비되었습니다.</em></p>
  <h2 class="sec">이번 주 묵상 차례</h2>
  <table class="tbl"><thead><tr><th>요일 (날짜)</th><th>주제</th><th>중심 본문</th><th>웨슬리 신학</th></tr></thead><tbody>{toc}</tbody></table>
  <h2 class="sec">이번 주간 성서정과 본문</h2>
  <div class="lect">{lect}</div>
  <p class="note" style="margin-top:1rem">개정공동성서정과 B년의 주일·매일 본문을 날짜별로 이었습니다. 각 날의 ‘함께 읽는 매일성경’은 『매일성경』 2026년 11·12월호의 본문인 이사야 40–66장에서 그날 말씀과 이어지는 구절을 고른 것입니다.</p>
  <p class="wq">“가장 좋은 것은, 하나님께서 우리와 함께 계신다는 것입니다.” — 존 웨슬리</p>
 </div>
</section>
{"".join(day_html(i,d) for i,d in enumerate(DAYS))}
<section class="page" id="back">
 <h2>이 한 주를 마치며</h2>
 <p class="lead">라헬의 눈물 곁에서 시작한 한 주가 모든 눈물을 닦아 주시는 하나님의 약속에 이르렀습니다. 먼저 찾아오신 은혜로 위로받고, 자녀로 불리고, 새 생명을 얻고, 빛을 따라 걸어, 이제 가장 작은 이웃의 문 앞에 섰습니다. 지석교회 모든 성도님이 2026년을 평안히 보내고 2027년을 소망으로 맞이하시기를 축복합니다.</p>
 <div class="wesley-box" style="text-align:center;max-width:600px;margin:0 auto">
  <p class="quote-eng">“The best of all is, God is with us!”</p>
  <p class="quote-kor" style="font-size:1.15rem">“가장 좋은 것은, 하나님께서 우리와 함께 계신다는 것입니다!”</p>
  <p style="margin:0;color:#6b6480;font-size:.92rem">— 존 웨슬리의 임종 고백 (1791)</p>
 </div>
 <div class="invite"><h3>새해 첫 주일, 기쁨으로 뵙겠습니다!</h3><p>2027년 1월 3일은 새해 첫 주일입니다.<br>말씀이 육신이 되어 우리 가운데 거하신 주님을<br>지석교회에서 함께 예배합시다.</p></div>
 <p class="sign">기독교대한감리회 <b>지석교회</b><br>담임목사 <b>김태희</b> 드림</p>
</section>
</main>
<footer>지석교회 성탄후 제1주간 매일 묵상집 · 2026. 12. 28. ~ 2027. 1. 1.<br>성경 인용은 개역개정을 바탕으로 하였으며, 찬송은 21세기 찬송가 번호입니다.</footer>
<button id="totop" aria-label="맨 위로">↑</button>
<script>
{{
const links=[...document.querySelectorAll('#navs a')], secs=links.map(a=>document.getElementById(a.dataset.t)), prog=document.getElementById('prog'), top=document.getElementById('totop');
function setOn(id){{links.forEach(a=>{{const on=a.dataset.t===id;a.classList.toggle('on',on);if(on){{const s=a.parentElement;const l=a.offsetLeft-s.clientWidth/2+a.clientWidth/2;s.scrollTo({{left:l,behavior:'smooth'}});}}}});}}
let cur='',lock=0,tgt=null;
function onScroll(){{if(tgt){{const h=document.documentElement.scrollHeight-innerHeight;prog.style.width=(h>0?scrollY/h*100:0)+'%';
  const r=document.getElementById(tgt).getBoundingClientRect().top;
  if(Math.abs(r-parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop||0))<6||innerHeight+scrollY>=document.documentElement.scrollHeight-2||Date.now()>lock)tgt=null;else return;}}const y=window.scrollY+110;let id=secs[0].id;for(const s of secs){{if(s.offsetTop<=y)id=s.id;}}
 if(id!==cur){{cur=id;setOn(id);}}
 const h=document.documentElement.scrollHeight-innerHeight;prog.style.width=(h>0?scrollY/h*100:0)+'%';top.classList.toggle('show',scrollY>600);}}
addEventListener('scroll',onScroll,{{passive:true}});addEventListener('resize',onScroll);onScroll();
links.forEach(a=>a.addEventListener('click',()=>{{cur=a.dataset.t;setOn(cur);tgt=cur;lock=Date.now()+5000;}}));
['wheel','touchmove','keydown'].forEach(ev=>addEventListener(ev,()=>{{tgt=null;}},{{passive:true}}));
top.addEventListener('click',()=>scrollTo({{top:0,behavior:'smooth'}}));
}}
</script>
</body>
</html>'''
open(sys.argv[1],'w',encoding='utf-8').write(doc); print(len(doc))
