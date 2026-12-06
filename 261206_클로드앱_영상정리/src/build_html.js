// HTML 문서 생성 (상단 고정 내비게이션 포함)
// 사용: node build_html.js <출력경로.html>
const fs = require("fs");
const { meta, sections } = require("./content.js");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const br = (s) => esc(s).replace(/\n/g, "<br>");

const ICON = { tip: "💡", info: "ⓘ", key: "★" };

function block(b) {
  switch (b.t) {
    case "lead": return `<p class="lead">${br(b.text)}</p>`;
    case "p": return `<p>${br(b.text)}</p>`;
    case "h3": return `<h3>${esc(b.text)}</h3>`;
    case "steps":
      return `<ol class="steps">${b.items.map(([h, d], i) =>
        `<li><span class="step-n">${i + 1}</span><div><strong>${esc(h)}</strong><p>${br(d)}</p></div></li>`).join("")}</ol>`;
    case "bullets": return `<ul class="bullets">${b.items.map((x) => `<li>${br(x)}</li>`).join("")}</ul>`;
    case "prompt":
      return `<figure class="prompt"><figcaption><span class="dot"></span>${esc(b.label)}<button class="copy" type="button" aria-label="요청 문장 복사">복사</button></figcaption><blockquote>${br(b.text)}</blockquote></figure>`;
    case "note":
      return `<aside class="note note-${b.kind}"><div class="note-h"><span class="note-i" aria-hidden="true">${ICON[b.kind]}</span>${esc(b.title)}</div><p>${br(b.text)}</p></aside>`;
    case "stats":
      return `<div class="stats n${b.items.length}">${b.items.map(([v, l]) =>
        `<div class="stat"><div class="stat-v">${esc(v)}</div><div class="stat-l">${esc(l)}</div></div>`).join("")}</div>`;
    case "compare":
      return `<div class="compare"><div class="cmp cmp-old"><div class="cmp-h">${esc(b.left[0])}</div><ul>${b.left[1].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><div class="cmp-arrow" aria-hidden="true">→</div><div class="cmp cmp-new"><div class="cmp-h">${esc(b.right[0])}</div><ul>${b.right[1].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>`;
    case "table":
      return `<div class="tbl-wrap"><table><thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) =>
        `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    case "quote": return `<blockquote class="pull">${br(b.text)}</blockquote>`;
    case "check":
      return `<ul class="check">${b.items.map((x, i) =>
        `<li><label><input type="checkbox" data-k="c${i}"><span>${esc(x)}</span></label></li>`).join("")}</ul>`;
    case "glossary":
      return `<dl class="gloss">${b.items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
    default: throw new Error("unknown block " + b.t);
  }
}

const nav = sections.map((s) => `<a href="#${s.id}" data-id="${s.id}">${esc(s.nav)}</a>`).join("");
const toc = sections.map((s) => `<li><a href="#${s.id}"><span>${esc(s.num)}</span>${esc(s.title)}</a></li>`).join("");
const body = sections.map((s) => `
<section id="${s.id}" class="sec${s.id === "ministry" ? " sec-extra" : ""}">
  <header class="sec-h"><div class="sec-num">${esc(s.num)}</div><div><div class="sec-k">${esc(s.kicker)}</div><h2>${esc(s.title)}</h2></div></header>
  ${s.blocks.map(block).join("\n  ")}
</section>`).join("\n");

const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)} — Claude 앱 안내서</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
:root{
  --bg:#FAF8F4; --paper:#FFFFFF; --ink:#1F1E1C; --ink2:#4A4740; --mute:#8A857B; --line:#E7E2D8;
  --accent:#C2603E; --accent-d:#9E4529; --accent-t:#F6E6DE; --sage:#4F6B58; --sage-t:#E8EFE9;
  --sky:#3E5C7E; --sky-t:#E7EDF4; --gold:#B5862A; --gold-t:#F7EFD9;
  --nav-h:60px; --w:760px;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:calc(var(--nav-h) + 20px)}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;font-size:17.5px;line-height:1.85;letter-spacing:-0.01em;word-break:keep-all;-webkit-font-smoothing:antialiased}
a{color:inherit}

/* 상단 내비게이션 */
.topnav{position:sticky;top:0;z-index:50;height:var(--nav-h);background:rgba(250,248,244,.88);backdrop-filter:saturate(1.4) blur(14px);-webkit-backdrop-filter:saturate(1.4) blur(14px);border-bottom:1px solid var(--line)}
.topnav .in{max-width:1180px;margin:0 auto;height:100%;display:flex;align-items:center;gap:22px;padding:0 22px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:15px;text-decoration:none;white-space:nowrap}
.brand i{width:26px;height:26px;border-radius:8px;background:var(--accent);display:grid;place-items:center;color:#fff;font-style:normal;font-size:14px}
.links{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;flex:1;mask-image:linear-gradient(90deg,#000 92%,transparent)}
.links::-webkit-scrollbar{display:none}
.links a{flex:none;text-decoration:none;font-size:14px;font-weight:600;color:var(--ink2);padding:7px 11px;border-radius:999px;transition:background .2s,color .2s}
.links a:hover{background:#EFEAE0}
.links a.on{background:var(--ink);color:#fff}
.progress{position:absolute;left:0;bottom:-1px;height:2px;background:var(--accent);width:0;transition:width .1s linear}

/* 표지 */
.hero{position:relative;overflow:hidden;background:#1F1E1C;color:#F4EFE6}
.hero::before{content:"";position:absolute;inset:0;background:radial-gradient(900px 420px at 85% 10%,rgba(194,96,62,.55),transparent 60%),radial-gradient(700px 400px at 5% 100%,rgba(79,107,88,.45),transparent 60%)}
.hero .in{position:relative;max-width:1000px;margin:0 auto;padding:110px 24px 90px}
.hero .k{display:inline-block;font-size:13px;font-weight:700;letter-spacing:.12em;color:#F0B49C;border:1px solid rgba(240,180,156,.4);padding:6px 12px;border-radius:999px}
.hero h1{font-size:clamp(36px,6.4vw,68px);line-height:1.15;letter-spacing:-0.035em;margin:26px 0 18px;font-weight:800}
.hero h1 em{font-style:normal;color:#F0956F}
.hero .sub{font-size:clamp(17px,2.2vw,21px);color:#D9D2C5;max-width:640px;margin:0}
.hero .meta{display:flex;flex-wrap:wrap;gap:10px 26px;margin-top:44px;font-size:14px;color:#B7AFA2}
.hero .meta b{color:#F4EFE6;font-weight:600;margin-left:6px}
.hero .meta a{color:#F0B49C;text-decoration:none;border-bottom:1px solid rgba(240,180,156,.4)}

/* 본문 */
main{max-width:var(--w);margin:0 auto;padding:30px 24px 60px}
.toc{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:28px 30px;margin:-60px 0 40px;position:relative;box-shadow:0 20px 50px -30px rgba(31,30,28,.35)}
.toc h4{margin:0 0 12px;font-size:13px;letter-spacing:.14em;color:var(--mute);font-weight:700}
.toc ol{list-style:none;margin:0;padding:0;columns:2;column-gap:28px}
.toc li{break-inside:avoid}
.toc a{display:flex;gap:12px;text-decoration:none;font-size:15px;padding:7px 0;border-bottom:1px dashed var(--line);line-height:1.5}
.toc a:hover{color:var(--accent)}
.toc a span{color:var(--accent);font-weight:700;font-variant-numeric:tabular-nums;min-width:22px}
.editor{font-size:14.5px;color:var(--ink2);background:#F3EFE7;border-radius:14px;padding:16px 20px;margin:0 0 30px;line-height:1.75}

.sec{padding:64px 0 10px;border-top:1px solid var(--line)}
.sec:first-of-type{border-top:0;padding-top:20px}
.sec-h{display:flex;gap:20px;align-items:flex-start;margin-bottom:26px}
.sec-num{font-size:52px;font-weight:800;line-height:1;color:var(--accent);letter-spacing:-0.04em;min-width:70px;font-variant-numeric:tabular-nums}
.sec-k{font-size:12.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);margin:4px 0 6px}
h2{font-size:clamp(25px,3.6vw,32px);line-height:1.3;letter-spacing:-0.03em;margin:0;font-weight:800}
h3{font-size:20px;margin:40px 0 14px;letter-spacing:-0.02em;display:flex;align-items:center;gap:10px}
h3::before{content:"";width:16px;height:3px;border-radius:2px;background:var(--accent)}
p{margin:0 0 18px}
.lead{font-size:20px;line-height:1.8;color:var(--ink);font-weight:500;padding-left:18px;border-left:3px solid var(--accent)}

.steps{list-style:none;padding:0;margin:8px 0 26px;display:grid;gap:12px}
.steps li{display:flex;gap:16px;background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:18px 20px}
.step-n{flex:none;width:32px;height:32px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font-weight:700;font-size:15px;margin-top:2px}
.steps strong{display:block;font-size:17px;margin-bottom:2px}
.steps p{margin:0;color:var(--ink2);font-size:16px;line-height:1.75}

.bullets{padding:0;margin:0 0 22px;list-style:none}
.bullets li{position:relative;padding-left:22px;margin:8px 0}
.bullets li::before{content:"";position:absolute;left:4px;top:.75em;width:7px;height:7px;border-radius:50%;background:var(--accent)}

.prompt{margin:22px 0 28px;background:#262421;color:#F4EFE6;border-radius:18px;overflow:hidden;box-shadow:0 18px 40px -26px rgba(0,0,0,.6)}
.prompt figcaption{display:flex;align-items:center;gap:10px;padding:12px 18px;font-size:13px;font-weight:600;color:#B7AFA2;border-bottom:1px solid #3A3733}
.prompt .dot{width:9px;height:9px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 4px rgba(194,96,62,.25)}
.prompt .copy{margin-left:auto;background:transparent;border:1px solid #4A4640;color:#D9D2C5;font:inherit;font-size:12px;padding:4px 12px;border-radius:999px;cursor:pointer}
.prompt .copy:hover{border-color:var(--accent);color:#fff}
.prompt blockquote{margin:0;padding:20px 22px 22px;font-size:17px;line-height:1.8}

.note{border-radius:16px;padding:20px 22px;margin:24px 0;border:1px solid}
.note-h{display:flex;align-items:center;gap:9px;font-weight:800;margin-bottom:6px}
.note-i{width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font-size:13px;color:#fff}
.note p{margin:0;font-size:16.5px;line-height:1.8}
.note-key{background:var(--accent-t);border-color:#EBCDBE}.note-key .note-i{background:var(--accent)}.note-key .note-h{color:var(--accent-d)}
.note-info{background:var(--sky-t);border-color:#D2DDE9}.note-info .note-i{background:var(--sky)}.note-info .note-h{color:var(--sky)}
.note-tip{background:var(--sage-t);border-color:#D3E0D6}.note-tip .note-i{background:var(--sage)}.note-tip .note-h{color:var(--sage)}

.stats{display:grid;gap:12px;margin:26px 0}
.stats.n4{grid-template-columns:repeat(4,1fr)}.stats.n3{grid-template-columns:repeat(3,1fr)}
.stat{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:20px 16px;text-align:center}
.stat-v{font-size:24px;font-weight:800;letter-spacing:-0.03em;color:var(--accent);line-height:1.3}
.stat-l{font-size:13.5px;color:var(--mute);margin-top:4px}

.compare{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:stretch;margin:24px 0 10px}
.cmp{border-radius:16px;padding:18px 20px;border:1px solid var(--line)}
.cmp ul{margin:0;padding-left:18px;font-size:15.5px;line-height:1.75}
.cmp-h{font-size:13px;font-weight:800;letter-spacing:.08em;margin-bottom:8px}
.cmp-old{background:#F1EEE8;color:var(--ink2)}
.cmp-new{background:var(--paper);border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-t)}
.cmp-new .cmp-h{color:var(--accent)}
.cmp-arrow{display:grid;place-items:center;font-size:24px;color:var(--accent);font-weight:700}

.tbl-wrap{overflow-x:auto;margin:22px 0 28px;border-radius:16px;border:1px solid var(--line);background:var(--paper)}
table{width:100%;border-collapse:collapse;font-size:15.5px;line-height:1.6}
th{background:var(--ink);color:#fff;text-align:left;font-weight:700;padding:13px 16px;font-size:14px}
td{padding:13px 16px;border-top:1px solid var(--line);vertical-align:top}
tbody tr:nth-child(even) td{background:#FBF9F5}
td:first-child{font-weight:700;color:var(--ink)}

.pull{margin:34px 0;padding:6px 0 6px 26px;border-left:4px solid var(--accent);font-size:22px;line-height:1.6;font-weight:700;letter-spacing:-0.02em;color:var(--ink)}

.check{list-style:none;padding:0;margin:10px 0 26px;display:grid;gap:8px}
.check label{display:flex;gap:12px;align-items:flex-start;background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:12px 16px;cursor:pointer;font-size:16px;line-height:1.6;transition:background .2s}
.check input{appearance:none;flex:none;width:20px;height:20px;border:2px solid #C9C2B5;border-radius:6px;margin-top:2px;display:grid;place-items:center;cursor:pointer}
.check input:checked{background:var(--sage);border-color:var(--sage)}
.check input:checked::after{content:"✓";color:#fff;font-size:13px;font-weight:800}
.check input:checked+span{color:var(--mute);text-decoration:line-through}

.gloss{margin:10px 0 0;display:grid;gap:0;background:var(--paper);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.gloss div{display:grid;grid-template-columns:180px 1fr;gap:16px;padding:14px 20px;border-top:1px solid var(--line)}
.gloss div:first-child{border-top:0}
.gloss dt{font-weight:700;font-size:15.5px}
.gloss dd{margin:0;color:var(--ink2);font-size:15.5px;line-height:1.7}

.sec-extra{margin-top:50px;background:var(--paper);border:1px solid var(--line);border-radius:24px;padding:40px 34px 20px}
.sec-extra .sec-num{color:var(--sage)}
.sec-extra h3::before{background:var(--sage)}
.sec-extra th{background:var(--sage)}

footer{border-top:1px solid var(--line);margin-top:60px;padding:34px 24px 60px;text-align:center;color:var(--mute);font-size:13.5px;line-height:1.8}
footer a{color:var(--accent);text-decoration:none}
.totop{position:fixed;right:22px;bottom:22px;width:44px;height:44px;border-radius:50%;border:0;background:var(--ink);color:#fff;font-size:18px;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .3s;box-shadow:0 10px 24px -10px rgba(0,0,0,.5)}
.totop.show{opacity:1;pointer-events:auto}

@media (max-width:720px){
  body{font-size:16.5px}
  .brand span{display:none}
  .hero .in{padding:80px 20px 80px}
  .toc ol{columns:1}
  .toc{padding:22px}
  .stats.n4{grid-template-columns:repeat(2,1fr)}
  .stats.n3{grid-template-columns:1fr 1fr 1fr}
  .stat-v{font-size:19px}
  .sec-h{gap:14px}.sec-num{font-size:38px;min-width:50px}
  .compare{grid-template-columns:1fr}.cmp-arrow{transform:rotate(90deg);height:20px}
  .gloss div{grid-template-columns:1fr;gap:2px}
  .sec-extra{padding:30px 20px 10px}
  .lead{font-size:18px}.pull{font-size:19px}
}
@media print{
  .topnav,.totop,.prompt .copy{display:none}
  body{background:#fff;font-size:11pt}
  .hero{background:#1F1E1C !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sec{break-inside:auto}.steps li,.note,.prompt,.stat,table{break-inside:avoid}
  .toc{margin-top:20px;box-shadow:none}
}
</style>
</head>
<body>
<nav class="topnav" aria-label="문서 목차">
  <div class="in">
    <a class="brand" href="#top"><i>C</i><span>Claude 앱 안내서</span></a>
    <div class="links">${nav}</div>
  </div>
  <div class="progress" id="progress"></div>
</nav>

<header class="hero" id="top">
  <div class="in">
    <span class="k">${esc(meta.kicker)}</span>
    <h1>클로드가 <em>스타트업 1,000개</em>를<br>죽였다?</h1>
    <p class="sub">${esc(meta.subtitle)}</p>
    <div class="meta">
      <span>원본 영상<b><a href="${esc(meta.url)}" target="_blank" rel="noopener">${esc(meta.source)}</a></b></span>
      <span>정리<b>${esc(meta.date)}</b></span>
      <span>읽는 시간<b>${esc(meta.readTime)}</b></span>
    </div>
  </div>
</header>

<main>
  <div class="toc"><h4>CONTENTS</h4><ol>${toc}</ol></div>
  <p class="editor"><b>읽기 전에 —</b> ${esc(meta.editorNote)}</p>
  ${body}
</main>

<footer>
  원본 영상 · 「${esc(meta.sourceTitle)}」<br>
  ${esc(meta.source)} · <a href="${esc(meta.url)}" target="_blank" rel="noopener">${esc(meta.url)}</a><br>
  이 문서는 영상 내용을 읽기 쉽게 재구성한 해설본입니다.
</footer>
<button class="totop" id="totop" type="button" aria-label="맨 위로">↑</button>

<script>
(function(){
  var links=[].slice.call(document.querySelectorAll('.links a'));
  var map={};links.forEach(function(a){map[a.dataset.id]=a});
  var secs=[].slice.call(document.querySelectorAll('main section'));
  var bar=document.getElementById('progress'),top=document.getElementById('totop');
  function onScroll(){
    var y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;
    bar.style.width=(h>0?y/h*100:0)+'%';
    top.classList.toggle('show',y>600);
    var cur=null;secs.forEach(function(s){if(s.getBoundingClientRect().top<140)cur=s.id});
    links.forEach(function(a){a.classList.toggle('on',a.dataset.id===cur)});
    if(cur&&map[cur]){var l=map[cur],box=l.parentNode;var off=l.offsetLeft-box.clientWidth/2+l.clientWidth/2;if(Math.abs(box.scrollLeft-off)>40)box.scrollTo({left:off,behavior:'smooth'})}
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  top.addEventListener('click',function(){scrollTo({top:0,behavior:'smooth'})});
  document.querySelectorAll('.prompt .copy').forEach(function(b){
    b.addEventListener('click',function(){
      var t=b.closest('.prompt').querySelector('blockquote').innerText;
      (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='복사됨 ✓';setTimeout(function(){b.textContent='복사'},1600)},function(){b.textContent='복사 실패'});
    });
  });
  var store={};try{store=JSON.parse(localStorage.getItem('claude-app-check')||'{}')}catch(e){}
  document.querySelectorAll('.check input').forEach(function(c){
    c.checked=!!store[c.dataset.k];
    c.addEventListener('change',function(){store[c.dataset.k]=c.checked;try{localStorage.setItem('claude-app-check',JSON.stringify(store))}catch(e){}});
  });
})();
</script>
</body>
</html>
`;

const out = process.argv[2] || "out.html";
fs.writeFileSync(out, html);
console.log("written", out);
