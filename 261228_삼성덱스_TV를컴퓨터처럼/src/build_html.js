// 사용법: node build_html.js <출력.html> [글꼴.woff2]
const fs = require('fs'); const C = require('./content');
const [,, out, font] = process.argv;
const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r = s => e(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const A = require('./art');
const FIG = {
  compare: `<figure class="compare" id="compare"><div>${A.mirror}<b>미러링</b><span>휴대전화 화면이 그대로 커집니다</span></div><div>${A.dex}<b>삼성 덱스</b><span>바탕 화면에 여러 창이 열립니다</span></div></figure>`,
  quick: `<figure class="quick" id="quick">${A.quick}<figcaption>노란 테두리가 DeX 버튼입니다. 버튼의 자리와 모양은 기종마다 다를 수 있습니다.</figcaption></figure>`,
};
let ck = 0;
function block(b) {
  if (b.p) return `<p>${r(b.p)}</p>`;
  if (b.h) return `<h3>${r(b.h)}</h3>`;
  if (b.fig) return FIG[b.fig];
  if (b.list) return `<ul class="list">${b.list.map(x => `<li>${r(x)}</li>`).join('')}</ul>`;
  if (b.steps) return `<ol class="steps">${b.steps.map(([t, x]) => `<li><b>${r(t)}</b><p>${r(x)}</p></li>`).join('')}</ol>`;
  if (b.table) { const { head, rows, w } = b.table;
    return `<table><colgroup>${w.map(x => `<col style="width:${x}%">`).join('')}</colgroup><thead><tr>${head.map(h => h ? `<th scope="col">${r(h)}</th>` : '<td></td>').join('')}</tr></thead><tbody>${rows.map(R => `<tr>${R.map((c, i) => `<${i ? 'td' : 'th scope="row"'} data-h="${e(head[i])}">${r(c)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</tbody></table>`; }
  if (b.note) return `<aside class="note ${b.note}"><p class="tag">${C.noteLabel[b.note]}${b.edit ? ' · 편집자 보충' : ''}</p><h4>${r(b.t)}</h4><p>${r(b.x)}</p></aside>`;
  if (b.check) return `<div class="checks">${b.check.map(([t, L]) => `<fieldset><legend>${t}</legend>${L.map(x => `<label><input type="checkbox" data-k="${ck++}"><span>${r(x)}</span></label>`).join('')}</fieldset>`).join('')}</div>`;
  if (b.gloss) return `<dl>${b.gloss.map(([a, x]) => `<div><dt>${a}</dt><dd>${r(x)}</dd></div>`).join('')}</dl>`;
  if (b.refs) return `<ul class="refs">${b.refs.map(([a, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${e(a)}</a></li>`).join('')}</ul>`;
  throw Error(JSON.stringify(b));
}
const at = c => c.at ? `<a class="at" href="${C.video}?t=${c.at}" target="_blank" rel="noopener">영상 ${mmss(c.at)}부터 보기</a>` : '';
const css = fs.readFileSync(__dirname + '/style.css', 'utf8');
const face = font ? `@font-face{font-family:"PretendardDoc";font-weight:45 920;font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(font).toString('base64')}) format("woff2")}` : '';
fs.writeFileSync(out, `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${C.title} | ${C.subtitle}</title><meta name="description" content="${C.subtitle}">
<style>${face}${css}</style></head><body>
<a class="skip" href="#what">본문으로 바로 가기</a>
<nav aria-label="목차"><a class="home" href="#top">${C.title}</a><div class="tabs">${C.chapters.map(c => `<a href="#${c.id}">${c.nav}</a>`).join('')}</div></nav>
<header class="hero" id="top"><div class="wrap"><div class="intro"><h1>${C.title}</h1><p class="sub">${C.subtitle}</p><p class="lead">${C.lead}</p></div><div class="scene" id="scene">${A.scene}</div><p class="src">${C.source} <a href="${C.video}" target="_blank" rel="noopener">원본 영상 보기</a></p></div></header>
<main>${C.chapters.map(c => `<section class="ch" id="${c.id}"><div class="head"><h2><span>${e(c.title)}</span></h2>${at(c)}</div>${c.blocks.map(block).join('\n')}</section>`).join('\n')}</main>
<footer><p>${C.source}</p><p><a href="#top">맨 위로</a></p></footer>
<script>
const tabs=[...document.querySelectorAll('.tabs a')],secs=tabs.map(a=>document.querySelector(a.hash)),bar=document.querySelector('.tabs');let cur;
function spy(){let i=-1;secs.forEach((s,k)=>{if(s.getBoundingClientRect().top<140)i=k});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)i=secs.length-1;if(i===cur)return;cur=i;tabs.forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(i>=0)bar.scrollTo({left:tabs[i].offsetLeft-bar.clientWidth/2+tabs[i].offsetWidth/2})}
addEventListener('scroll',spy,{passive:true});spy();
let saved={};try{saved=JSON.parse(localStorage.getItem('dex-guide-check'))||{}}catch{}
document.querySelectorAll('.checks input').forEach(x=>{x.checked=!!saved[x.dataset.k];x.onchange=()=>{saved[x.dataset.k]=x.checked;try{localStorage.setItem('dex-guide-check',JSON.stringify(saved))}catch{}}});
</script></body></html>`);
