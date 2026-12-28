// 사용법: node build_html.js <출력.html> [글꼴.woff2]
const fs = require('fs'); const C = require('./content');
const [,, out, font] = process.argv;
const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r = s => e(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const S = (b, x = 6.5) => `<svg viewBox="${x} 0 64 64" aria-hidden="true">${b}</svg>`;
const ICON = {
  plan: S('<path d="M16 8h24l10 10v38H16z"/><path d="M40 8v10h10M24 28h18M24 37h18M24 46h10"/>', 14.5),
  factory: S('<path d="M8 56V30l14 9v-9l14 9v-9l20 12v14z"/><path d="M44 35V10h8v30M18 48h6M31 48h6M44 48h6"/>'),
  build: S('<rect x="18" y="6" width="28" height="52" rx="5"/><path d="M25 18h4M34 18h6M25 27h4M34 27h6M25 36h4M34 36h6"/><path class="f" d="M24 45h16v6H24z"/>', 16.5),
  icon: S('<rect x="8" y="8" width="48" height="48" rx="12"/><path class="f" d="M18 27h5v10h-5zM26 22h5v20h-5zM34 17h5v30h-5z"/><path d="M39 32h9"/>'),
  store: S('<path d="M12 26v30h40V26"/><path d="M8 26l6-16h36l6 16z"/><path d="M32 50V34M25 41l7-7 7 7"/>'),
};
const line = () => `<ol class="line">${C.line.map(x => `<li><a href="#${x.k}">${ICON[x.k]}<b><i>${x.n}</i>${x.t}</b><span>${x.d}</span></a></li>`).join('')}</ol>`;
const diagram = () => `<figure class="plant" id="diagram"><div class="lab">찍어 내는 앱</div><div class="apps">${C.factory.apps.map((a, i) => `<div class="${i ? 'next' : ''}">${a}</div>`).join('')}</div><div class="pipe"><span>공통 부품을 가져다 씀</span></div><div class="base"><div class="lab">한 번만 만드는 공통 부품</div><div class="parts">${C.factory.parts.map(a => `<div>${a}</div>`).join('')}</div></div><figcaption>앱 공장의 구조. 아래층 부품은 그대로 두고 위층의 앱만 새로 만듭니다.</figcaption></figure>`;
let ck = 0;
function block(b) {
  if (b.p) return `<p>${r(b.p)}</p>`;
  if (b.h) return `<h3>${r(b.h)}</h3>`;
  if (b.line) return ''; // 표지에서 이미 보여 준다
  if (b.diagram) return diagram();
  if (b.list) return `<ul class="list">${b.list.map(x => `<li>${r(x)}</li>`).join('')}</ul>`;
  if (b.steps) return `<ol class="steps">${b.steps.map(([t, x]) => `<li><b>${r(t)}</b><p>${r(x)}</p></li>`).join('')}</ol>`;
  if (b.table) { const { head, rows, w } = b.table;
    return `<table><colgroup>${w.map(x => `<col style="width:${x}%">`).join('')}</colgroup><thead><tr>${head.map(h => h ? `<th scope="col">${r(h)}</th>` : '<td></td>').join('')}</tr></thead><tbody>${rows.map(R => `<tr>${R.map((c, i) => `<${i ? 'td' : 'th scope="row"'} data-h="${e(head[i])}">${r(c)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</tbody></table>`; }
  if (b.note) return `<aside class="note ${b.note}"><p class="tag">${C.noteLabel[b.note]}${b.edit ? ' · 편집자 보충' : ''}</p><h4>${r(b.t)}</h4><p>${r(b.x)}</p></aside>`;
  if (b.link) return `<p class="go"><a href="#${b.link}">${e(b.x)}</a></p>`;
  if (b.prompt) return `<section class="prompt" id="${b.prompt}"><header><h3>${e(b.t)}</h3><button type="button">복사</button></header><div class="ptext">${b.x.map(x => `<p>${e(x)}</p>`).join('')}</div></section>`;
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
<a class="skip" href="#overview">본문으로 바로 가기</a>
<nav aria-label="목차"><a class="home" href="#top">${C.title}</a><div class="tabs">${C.chapters.map(c => `<a href="#${c.id}">${c.nav}</a>`).join('')}</div></nav>
<header class="hero" id="top"><div class="wrap"><h1>${C.title}</h1><p class="sub">${C.subtitle}</p><p class="lead">${C.lead}</p>${line()}<p class="src">${C.source} <a href="${C.video}" target="_blank" rel="noopener">원본 영상 보기</a></p></div></header>
<main>${C.chapters.map(c => `<section class="ch" id="${c.id}"><div class="head"><h2>${c.num ? `<i>${c.num}</i>` : ''}<span>${e(c.title)}</span></h2>${at(c)}</div>${c.blocks.map(block).join('\n')}</section>`).join('\n')}</main>
<footer><p>${C.source}</p><p><a href="#top">맨 위로</a></p></footer>
<script>
const tabs=[...document.querySelectorAll('.tabs a')],secs=tabs.map(a=>document.querySelector(a.hash)),bar=document.querySelector('.tabs');let cur;
function spy(){let i=-1;secs.forEach((s,k)=>{if(s.getBoundingClientRect().top<140)i=k});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)i=secs.length-1;if(i===cur)return;cur=i;tabs.forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(i>=0)bar.scrollTo({left:tabs[i].offsetLeft-bar.clientWidth/2+tabs[i].offsetWidth/2})}
addEventListener('scroll',spy,{passive:true});spy();
document.querySelectorAll('.prompt button').forEach(b=>b.onclick=async()=>{const box=b.closest('.prompt').querySelector('.ptext');const t=[...box.children].map(p=>p.textContent).join('\\n\\n');try{await navigator.clipboard.writeText(t);b.textContent='복사했습니다'}catch{getSelection().selectAllChildren(box);b.textContent='선택했습니다'}setTimeout(()=>b.textContent='복사',2000)});
let saved={};try{saved=JSON.parse(localStorage.getItem('app-guide-check'))||{}}catch{}
document.querySelectorAll('.checks input').forEach(x=>{x.checked=!!saved[x.dataset.k];x.onchange=()=>{saved[x.dataset.k]=x.checked;try{localStorage.setItem('app-guide-check',JSON.stringify(saved))}catch{}}});
</script></body></html>`);
