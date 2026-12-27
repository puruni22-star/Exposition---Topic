// 사용법: node build_html.js 출력.html [글꼴폴더]  (글꼴폴더에 r.woff2 가 있으면 본문에 내장)
const fs=require('fs'),D=require('./content');
const out=process.argv[2],fd=process.argv[3];
const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const m=s=>e(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
const mic='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
const sayB=k=>`<figure class="say"><figcaption>${mic}이렇게 말해 보세요</figcaption><blockquote>${e(D.say[k])}</blockquote><button type="button" class="copy">복사</button></figure>`;
const B={
 p:b=>`<p>${m(b[1])}</p>`, lead:b=>`<p class="lead">${m(b[1])}</p>`, h:b=>`<h3>${e(b[1])}</h3>`,
 steps:b=>`<ol class="steps">${b[1].map(x=>`<li><span>${m(x)}</span></li>`).join('')}</ol>`,
 list:b=>`<ul class="list">${b[1].map(x=>`<li>${m(x)}</li>`).join('')}</ul>`,
 say:b=>sayB(b[1]),
 reply:b=>`<div class="reply"><h4>${e(b[1])}</h4>${b[2][0][0]?`<dl>${b[2].map(r=>`<div><dt>${e(r[0])}</dt><dd>${e(r[1])}</dd></div>`).join('')}</dl>`:b[2].map(r=>`<p>${e(r[1])}</p>`).join('')}</div>`,
 tip:b=>`<aside class="tip"><b>도움말</b><p>${m(b[1])}</p></aside>`,
 note:b=>`<aside class="note"><b>편집자 주</b><p>${m(b[1])}</p></aside>`,
 table:b=>`<div class="tw" ><table class="c${b[1].length}"><thead><tr>${b[1].map(x=>`<th scope="col">${e(x)}</th>`).join('')}</tr></thead><tbody>${b[2].map(r=>`<tr>${r.map((c,i)=>i?`<td data-l="${e(b[1][i])}">${m(c)}</td>`:`<th scope="row">${m(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`,
 phrases:b=>b[1].map(([t,ks])=>`<h3>${t}</h3>${ks.map(sayB).join('')}`).join(''),
};
const sec=c=>`<section id="${c.id}"${c.num?' class="ch"':''}><header>${c.num?`<span class="num">${c.num}</span>`:''}<div>${c.appendix?`<p class="ap">${c.appendix}</p>`:''}<h2>${e(c.title)}</h2>${c.time?`<a class="vt" href="${D.video}?t=${c.t}" target="_blank" rel="noopener">영상 ${c.time}부터 보기</a>`:''}</div></header>${c.blocks.map(b=>B[b[0]](b)).join('\n')}</section>`;
const face=fd&&fs.existsSync(fd+'/r.woff2')?`@font-face{font-family:"PV";src:url(data:font/woff2;base64,${fs.readFileSync(fd+'/r.woff2').toString('base64')}) format("woff2");font-weight:45 920;font-display:swap}`:'';
let bars='';for(let i=0;i<72;i++){const h=12+Math.abs(Math.sin(i*.42)*Math.cos(i*.13+.6))*78+(i*37%11);bars+=`<i style="--h:${h.toFixed(0)}%;--d:${(-(i*53%17)/6).toFixed(2)}s"></i>`}
const html=`<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${D.title}</title><meta name="description" content="${D.desc}">
<style>${face}
:root{--deep:#173627;--green:#2f7044;--lime:#d3ea6c;--mist:#eef5e8;--sun:#ffbd3f;--sunl:#fff4d9;--ink:#1a241d;--sub:#566259;--line:#d5dfd3;--fs:18px;--nav:60px}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:calc(var(--nav) + 20px);font-size:var(--fs);-webkit-text-size-adjust:100%}html.big{--fs:21px}
body{margin:0;background:#fff;color:var(--ink);font-family:"PV",Pretendard,"Apple SD Gothic Neo","Malgun Gothic","맑은 고딕",sans-serif;line-height:1.8;word-break:keep-all;overflow-wrap:break-word}
a{color:var(--green)}:focus-visible{outline:3px solid var(--sun);outline-offset:3px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:#fff;padding:8px;z-index:9}
nav{position:sticky;top:0;z-index:5;height:var(--nav);background:var(--deep);display:flex;align-items:center;gap:8px;padding:0 16px}
nav .home{color:#fff;font-weight:800;text-decoration:none;white-space:nowrap;font-size:17px;margin-right:12px}
nav .tabs{position:relative;display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;flex:1}nav .tabs::-webkit-scrollbar{display:none}
nav .tabs a{color:#dbe8dc;text-decoration:none;white-space:nowrap;font-size:15px;line-height:1;padding:13px 11px;border-radius:99px;font-weight:500}
nav .tabs a:hover{background:#ffffff1c}nav .tabs a.on{background:var(--lime);color:var(--deep);font-weight:700}
nav button{flex:none;border:1px solid #ffffff66;background:none;color:#fff;font:600 14px/1 inherit;font-family:inherit;padding:0 12px;height:40px;border-radius:99px;cursor:pointer;white-space:nowrap}
.hero{background:var(--deep);color:#fff;overflow:hidden}.hero>div{max-width:1080px;margin:auto;padding:72px 24px 0}
.hero h1{font-size:clamp(2.5rem,8.5vw,5.4rem);line-height:1.12;letter-spacing:-.045em;font-weight:850;margin:0 0 20px}
.hero .s{font-size:clamp(1.1rem,2.6vw,1.45rem);line-height:1.5;color:var(--lime);font-weight:600;margin:0 0 14px}.hero .d{max-width:34em;margin:0;color:#d5e2d7}
.wave{height:190px;display:flex;align-items:flex-end;gap:clamp(2px,.45vw,6px);margin-top:44px}
.wave i{flex:1;height:var(--h);background:var(--lime);border-radius:9px 9px 0 0;transform-origin:bottom;animation:w 2.6s var(--d) ease-in-out infinite alternate}
.wave i:nth-child(n+49){background:var(--sun)}@keyframes w{from{transform:scaleY(.55)}to{transform:scaleY(1)}}
main{max-width:760px;margin:auto;padding:24px 24px 72px}
section{padding:64px 0 24px}section+section{border-top:1px solid var(--line)}
section>header{display:flex;gap:20px;align-items:flex-start;margin-bottom:28px}
.num{flex:none;width:60px;height:60px;border-radius:50% 50% 50% 8px;background:var(--lime);color:var(--deep);font-weight:850;font-size:30px;display:grid;place-items:center;line-height:1}
h2{font-size:clamp(1.65rem,4.6vw,2.2rem);line-height:1.3;letter-spacing:-.03em;font-weight:800;margin:0;text-wrap:balance}
.ap{margin:0;color:var(--green);font-weight:700}.vt{font-size:.84rem;font-weight:600;display:inline-block;padding:4px 0}
h3{font-size:1.25rem;line-height:1.4;letter-spacing:-.02em;margin:44px 0 12px;font-weight:750}p{margin:0 0 18px}
.lead{font-size:1.16rem;line-height:1.75;font-weight:550;color:var(--deep);margin-bottom:26px}
.say{position:relative;margin:26px 0;background:var(--mist);border-radius:22px 22px 22px 4px;padding:20px 24px 22px}
.say figcaption{display:flex;align-items:center;gap:7px;color:var(--green);font-weight:700;font-size:.85rem;margin-bottom:6px;padding-right:80px}
.say svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.say blockquote{margin:0;font-size:1.08rem;font-weight:600;line-height:1.7}
.copy{position:absolute;top:12px;right:14px;min-height:40px;padding:0 15px;border:0;border-radius:99px;background:#fff;color:var(--deep);font:700 .8rem/1 "PV",sans-serif;font-family:inherit;cursor:pointer}.copy:hover{background:var(--lime)}
.reply{margin:26px 0;border:1.5px solid var(--deep);border-radius:22px 22px 4px 22px;padding:20px 24px}.reply h4{margin:0 0 8px;font-size:.95rem}.reply p{margin:8px 0}
dl{margin:0}dl div{display:grid;grid-template-columns:6.2em 1fr;gap:12px;padding:9px 0;border-top:1px solid var(--line)}dt{font-weight:700;color:var(--green)}dd{margin:0}
.tip,.note{margin:28px 0;border-radius:14px;padding:18px 24px;display:grid;grid-template-columns:5em 1fr;gap:12px}.tip p,.note p{margin:0}.tip{background:var(--sunl)}.note{background:#f1f2f1}
.tip b,.note b{font-size:.9rem;line-height:2}
.steps{list-style:none;counter-reset:s;padding:0;margin:20px 0}.steps li{counter-increment:s;display:flex;gap:16px;padding:12px 0;border-bottom:1px solid var(--line)}
.steps li:before{content:counter(s);flex:none;width:1.75em;height:1.75em;border-radius:50%;background:var(--deep);color:#fff;font-weight:700;font-size:.88rem;display:grid;place-items:center;line-height:1;margin-top:.2em}
.list{padding-left:1.2em}.list li{margin:8px 0}.list li::marker{color:var(--green)}
table{width:100%;border-collapse:collapse;margin:20px 0;line-height:1.6}thead th{background:var(--deep);color:#fff;font-size:.88rem}th,td{text-align:left;padding:13px 16px;vertical-align:top}tbody tr{border-bottom:1px solid var(--line)}tbody th{color:var(--green);font-weight:700}
.c2 tbody th{width:29%}.c3 tbody th{width:21%}
footer{background:var(--mist);font-size:.9rem}footer div{max-width:760px;margin:auto;padding:44px 24px 60px}footer h2{font-size:1.15rem;margin-bottom:12px}footer ul{padding-left:1.2em}
@media(max-width:600px){nav{padding:0 10px}nav .home{display:none}.hero>div{padding-top:48px}.wave{height:130px}.wave i:nth-child(even){display:none}main{padding:0 20px 48px}section{padding-top:48px}section>header{gap:14px}.num{width:48px;height:48px;font-size:24px}.tip,.note{grid-template-columns:1fr;gap:0}dl div{grid-template-columns:1fr;gap:0}.say,.reply,.tip,.note{padding-left:18px;padding-right:18px}
thead{position:absolute;clip-path:inset(50%);height:1px;overflow:hidden}table,tbody,tr,tbody th,td{display:block}tbody tr{padding:12px 0}.c2 tbody th,.c3 tbody th,tbody th{width:auto;padding:0}td{padding:2px 0}.c3 td{display:grid;grid-template-columns:7.4em 1fr}.c3 td:before{content:attr(data-l);color:var(--sub);font-size:.85rem}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.wave i{animation:none}}
@media print{nav,.copy,.wave{display:none}html{font-size:11pt}.hero{background:none;color:#000}.hero .s,.hero .d{color:#333}section{padding:20px 0}.say,.reply,.tip,.note,tr,.steps li{break-inside:avoid}h2,h3{break-after:avoid}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
</style></head><body>
<a class="skip" href="#intro">본문으로 바로 가기</a>
<nav aria-label="목차"><a class="home" href="#top">${D.title}</a><div class="tabs">${D.chapters.map(c=>`<a href="#${c.id}">${c.nav}</a>`).join('')}</div><button type="button" id="fs" aria-pressed="false">큰 글씨</button></nav>
<header class="hero" id="top"><div><h1>말로 만드는<br>AI 음악</h1><p class="s">${D.subtitle}</p><p class="d">${D.desc}</p><div class="wave" aria-hidden="true">${bars}</div></div></header>
<main>${D.chapters.map(sec).join('\n')}</main>
<footer><div><h2>출처와 참고 자료</h2><p>원본: ${e(D.source)}</p><ul>${D.refs.map(r=>`<li>${e(r[0])}, <a href="${r[2]}" target="_blank" rel="noopener">${e(r[1])}</a></li>`).join('')}</ul><p>${D.colophon}</p></div></footer>
<div role="status" class="skip" id="live"></div>
<script>
(function(){var tabs=document.querySelector('.tabs'),as=[].slice.call(tabs.children),ss=as.map(function(a){return document.querySelector(a.getAttribute('href'))}),cur=-2,lock=0;
function set(i){if(i===cur)return;cur=i;as.forEach(function(a,j){a.classList.toggle('on',j===i);j===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});if(i>=0)tabs.scrollTo({left:as[i].offsetLeft-tabs.clientWidth/2+as[i].offsetWidth/2,behavior:'auto'})}
function spy(){if(Date.now()<lock)return;var k=-1;ss.forEach(function(s,i){if(s.getBoundingClientRect().top<innerHeight*.3)k=i});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)k=ss.length-1;set(k)}
as.forEach(function(a,i){a.addEventListener('click',function(){lock=Date.now()+1200;set(i);setTimeout(spy,1300)})});
addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);spy();
var f=document.getElementById('fs');f.onclick=function(){var b=document.documentElement.classList.toggle('big');f.textContent=b?'보통 글씨':'큰 글씨';f.setAttribute('aria-pressed',b);if(cur>=0)ss[cur].scrollIntoView({behavior:'auto'})};
document.querySelectorAll('.copy').forEach(function(b){b.onclick=function(){var q=b.parentNode.querySelector('blockquote'),t=q.textContent;function ok(){b.textContent='복사됨';document.getElementById('live').textContent='복사했습니다';setTimeout(function(){b.textContent='복사'},1600)}
function old(){var r=document.createRange();r.selectNodeContents(q);var s=getSelection();s.removeAllRanges();s.addRange(r);try{if(document.execCommand('copy')){s.removeAllRanges();ok()}}catch(x){}}
navigator.clipboard&&isSecureContext?navigator.clipboard.writeText(t).then(ok,old):old()}})})();
</script></body></html>`;
fs.writeFileSync(out,html);console.log(out,html.length);
