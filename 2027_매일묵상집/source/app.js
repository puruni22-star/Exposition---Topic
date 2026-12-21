(function(){
'use strict';
var DATA=JSON.parse(document.getElementById('devdata').textContent);
var DAYS=DATA.days, WEEKS={}; DATA.weeks.forEach(function(w){WEEKS[w.start]=w;});
var IDX={}; DAYS.forEach(function(d,i){IDX[d.date]=i;});
var P='jsk2027:';
function load(k,def){try{var v=localStorage.getItem(P+k);return v==null?def:JSON.parse(v);}catch(e){return def;}}
function save(k,v){try{localStorage.setItem(P+k,JSON.stringify(v));}catch(e){}}
var $=function(s,r){return (r||document).querySelector(s);};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on');},2200);}
var WDF={'월':'월요일','화':'화요일','수':'수요일','목':'목요일','금':'금요일'};
var KWD=['일','월','화','수','목','금','토'];
function md(date){var p=date.split('-');return (+p[1])+'월 '+(+p[2])+'일';}
function ymd(dt){return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');}
var ICON={
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>',
 brain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M12 5v13"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
 compass:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.8 5.41a2 2 0 0 1-1.27 1.27L7.76 16.24l1.8-5.41a2 2 0 0 1 1.27-1.27z"/></svg>',
 chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 2v3M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg>',
 flame:'<svg viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/></svg>',
 award:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15.48 12.89 1.51 8.53a.5.5 0 0 1-.81.47l-3.58-2.69a1 1 0 0 0-1.2 0l-3.59 2.69a.5.5 0 0 1-.81-.47l1.51-8.53"/><circle cx="12" cy="8" r="6"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>',
 type:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v16"/><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/><path d="M9 20h6"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20.99 12.49a9 9 0 1 1-9.48-9.47c.41-.02.62.46.4.8a6 6 0 0 0 8.27 8.27c.34-.22.82-.01.8.4"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
 db:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>',
 left:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>',
 right:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>',
 vol:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.41 7.59A1.4 1.4 0 0 1 5.42 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.42a1.4 1.4 0 0 1 .99.41l3.38 3.38A.7.7 0 0 0 11 19.3z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.36 18.36a9 9 0 0 0 0-12.73"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L7.5 3.64A1 1 0 0 0 6 4.5z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
 stop:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',
 music:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
 bm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.5.87l-4.5-2.58a2 2 0 0 0-2 0l-4.5 2.58A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/></svg>',
 img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.83 0L6 21"/></svg>',
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
 spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11.02 2.81a1 1 0 0 1 1.97 0l1.05 5.56a2 2 0 0 0 1.59 1.6l5.56 1.05a1 1 0 0 1 0 1.96l-5.56 1.05a2 2 0 0 0-1.6 1.6l-1.04 5.56a1 1 0 0 1-1.97 0l-1.05-5.56a2 2 0 0 0-1.6-1.6l-5.55-1.05a1 1 0 0 1 0-1.96l5.56-1.05a2 2 0 0 0 1.59-1.6z"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2"><path d="M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.63l-19 6.5a.5.5 0 0 0-.02.93l7.93 3.18a2 2 0 0 1 1.11 1.11z"/><path d="m21.85 2.15-10.94 10.94"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
};
var TABS=[['qt','오늘의 QT','book'],['mem','말씀 암송','brain'],['pray','기도 & 감사','heart'],['plan','통독 플래너','compass'],['jr','신앙 저널','chart']];
var state={tab:'qt',idx:0};
// ---------- 날짜 선택 ----------
function pickDefault(){
  var today=ymd(new Date());
  var h=(location.hash||'').replace('#','');
  if(IDX[h]!=null) return IDX[h];
  if(IDX[today]!=null) return IDX[today];
  for(var i=0;i<DAYS.length;i++) if(DAYS[i].date>today) return i;
  return DAYS.length-1;
}
// 묵상집이 없는 평일 구간(준비 중)
function gapInfo(){
  var today=ymd(new Date()); if(IDX[today]!=null) return null;
  var dt=new Date(); var w=dt.getDay(); if(w===0||w===6) return null;
  if(today<DAYS[0].date||today>DAYS[DAYS.length-1].date) return null;
  return today;
}
// ---------- 기록 ----------
var done=load('done',{}); // date -> timestamp
function streak(){
  // 묵상집 순서(평일) 기준: 가장 최근에 완료한 묵상에서 거꾸로 이어진 날 수
  var best=0,cur=0,last=-1;
  for(var i=0;i<DAYS.length;i++){ if(done[DAYS[i].date]){cur++;best=Math.max(best,cur);last=i;} else cur=0; }
  var n=0; for(var j=last;j>=0&&done[DAYS[j].date];j--) n++;
  return {cur:n,best:best};
}
// ---------- 낭독 ----------
var TTS={queue:[],i:0,playing:false,paused:false,rate:load('rate',0.95),voice:load('voice',''),parts:[],keep:null};
var synth=window.speechSynthesis;
function voices(){ if(!synth) return []; return synth.getVoices().filter(function(v){return /^ko/i.test(v.lang);}); }
function bestVoice(){
  var vs=voices(); if(!vs.length) return null;
  if(TTS.voice){ var f=vs.find(function(v){return v.name===TTS.voice;}); if(f) return f; }
  var pref=[/SunHi|선희/i,/Natural/i,/Online/i,/Google/i,/Yuna|유나/i,/InJoon|인준/i];
  for(var i=0;i<pref.length;i++){ var m=vs.find(function(v){return pref[i].test(v.name);}); if(m) return m; }
  return vs[0];
}
function splitSay(t){
  var out=[]; t.split(/(?<=[.?!…])\s+/).forEach(function(s){ s=s.trim(); if(!s) return;
    while(s.length>140){ var c=s.lastIndexOf(', ',140); if(c<60) c=s.lastIndexOf(' ',140); if(c<40) c=140; out.push(s.slice(0,c+1).trim()); s=s.slice(c+1).trim(); }
    if(s) out.push(s); });
  return out;
}
function buildQueue(d){
  var parts=DevScript.build(d,WEEKS[d.week]); TTS.parts=parts; var q=[];
  parts.forEach(function(p,pi){ splitSay(p.say).forEach(function(s){ q.push({pi:pi,t:s}); }); });
  return q;
}
function estMin(d){ var parts=DevScript.build(d,WEEKS[d.week]); var n=parts.reduce(function(a,p){return a+DevScript.koLen(p.say);},0); return Math.max(1,Math.round(n/5.2/TTS.rate/60)); }
function speakNext(){
  if(!TTS.playing) return;
  if(TTS.i>=TTS.queue.length){ stopTTS(true); return; }
  var it=TTS.queue[TTS.i]; var u=new SpeechSynthesisUtterance(it.t); u.lang='ko-KR'; var v=bestVoice(); if(v) u.voice=v; u.rate=TTS.rate; u.pitch=1;
  u.onend=function(){ if(!TTS.playing||TTS.paused) return; TTS.i++; setTimeout(speakNext,120); };
  u.onerror=function(e){ if(e&&(e.error==='interrupted'||e.error==='canceled')) return; TTS.i++; setTimeout(speakNext,120); };
  synth.speak(u); updProg();
}
function startTTS(){
  if(!synth){ toast('이 브라우저는 소리 내어 읽기를 지원하지 않습니다. 크롬·사파리에서 열어 주세요.'); return; }
  var d=DAYS[state.idx];
  if(TTS.paused&&TTS.date===d.date){ TTS.paused=false; TTS.playing=true; synth.cancel(); speakNext(); renderPlayer(); bgm(true); return; }
  synth.cancel(); TTS.queue=buildQueue(d); TTS.i=0; TTS.date=d.date; TTS.playing=true; TTS.paused=false;
  clearInterval(TTS.keep); TTS.keep=setInterval(function(){ if(synth.speaking&&!synth.paused){ /* 크롬 장문 끊김 방지 */ } },10000);
  speakNext(); renderPlayer(); bgm(true);
}
function pauseTTS(){ TTS.paused=true; TTS.playing=false; synth&&synth.cancel(); renderPlayer(); bgm(false); }
function stopTTS(finished){ TTS.playing=false; TTS.paused=false; TTS.i=0; synth&&synth.cancel(); clearInterval(TTS.keep); renderPlayer(); bgm(false); if(finished===true) toast('오늘의 낭독을 마쳤습니다. 아멘.'); }
function updProg(){
  var bar=$('#prog'); if(!bar) return; var n=TTS.queue.length||1; bar.style.width=Math.round(TTS.i/n*100)+'%';
  var it=TTS.queue[TTS.i]; var ns=$('#nowsay'); if(ns) ns.textContent=it&&TTS.playing?'▶ '+it.t:'';
  document.querySelectorAll('#script p').forEach(function(p,k){ p.classList.toggle('cur',!!(it&&it.pi===k&&TTS.playing)); });
}
// 은은한 배경 피아노 화음 (WebAudio)
var BG={on:load('bgm',false),ctx:null,timer:null,gain:null};
function bgm(run){
  if(!BG.on||!run){ if(BG.timer){clearInterval(BG.timer);BG.timer=null;} if(BG.gain){ try{BG.gain.gain.setTargetAtTime(0,BG.ctx.currentTime,.4);}catch(e){} } return; }
  try{
    if(!BG.ctx){ BG.ctx=new (window.AudioContext||window.webkitAudioContext)(); BG.gain=BG.ctx.createGain(); BG.gain.connect(BG.ctx.destination); }
    BG.ctx.resume(); BG.gain.gain.setTargetAtTime(0.05,BG.ctx.currentTime,.5);
    var chords=[[261.63,329.63,392.0],[220.0,261.63,329.63],[174.61,220.0,261.63],[196.0,246.94,293.66]],k=0;
    var playChord=function(){ var t=BG.ctx.currentTime; chords[k%4].forEach(function(f,j){ var o=BG.ctx.createOscillator(),g=BG.ctx.createGain(); o.type='sine'; o.frequency.value=f/ (j===0?2:1); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.5,t+0.05+j*0.12); g.gain.exponentialRampToValueAtTime(0.001,t+5.5); o.connect(g); g.connect(BG.gain); o.start(t+j*0.12); o.stop(t+6); }); k++; };
    if(!BG.timer){ playChord(); BG.timer=setInterval(playChord,5000); }
  }catch(e){}
}
// ---------- 렌더링 ----------
function render(){
  document.querySelectorAll('nav.tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.t===state.tab);});
  var m=$('#main');
  if(state.tab==='qt') m.innerHTML=viewQT(); else if(state.tab==='mem') m.innerHTML=viewMem(); else if(state.tab==='pray') m.innerHTML=viewPray(); else if(state.tab==='plan') m.innerHTML=viewPlan(); else m.innerHTML=viewJr();
  bindView(); renderTop(); window.scrollTo({top:0});
}
function renderTop(){
  var s=streak(); $('#streak').textContent=s.cur+'일 연속 동행';
  var dt=new Date(); $('#today').textContent=dt.getFullYear()+'년 '+(dt.getMonth()+1)+'월 '+dt.getDate()+'일 '+KWD[dt.getDay()];
}
function weekOptions(){
  var h='',cur=null;
  DAYS.forEach(function(d,i){ if(d.week!==cur){ if(cur) h+='</optgroup>'; cur=d.week; h+='<optgroup label="'+esc(WEEKS[d.week].name)+'">'; }
    h+='<option value="'+i+'"'+(i===state.idx?' selected':'')+'>'+md(d.date)+' ('+d.wd+') • '+esc(d.title)+(done[d.date]?' ✓':'')+'</option>'; });
  return h+'</optgroup>';
}
function sectionHTML(s){
  var cls={original:'orig',wesley:'wes',unity:'unity'}[s.k]||'';
  var em={sunday:'⛪',text:'📖',background:'📖',original:'📜',meditation:'✍️',wesley:'🕯️',unity:'🕊️'}[s.k]||'•';
  var body=s.p.map(function(p){
    if(s.k==='wesley'&&/^[“"]?[A-Za-z]/.test(p)) return '<p class="eng">'+esc(p)+'</p>';
    return '<p>'+esc(p)+'</p>'; }).join('');
  return '<div class="card sec '+cls+'"><h3><span class="em">'+em+'</span>'+esc(s.t)+'</h3>'+(s.sub?'<div class="sub">'+esc(s.sub)+'</div>':'')+'<div class="txt">'+body+'</div></div>';
}
function refSay(d){ return d.ref? KoRead.normalize(d.ref): '오늘의 말씀'; }
function viewQT(){
  var d=DAYS[state.idx], w=WEEKS[d.week], notes=load('n:'+d.date,{}), gap=gapInfo();
  var h='<div class="stack">';
  if(gap) h+='<div class="gap">📌 오늘('+md(gap)+')은 아직 매일 묵상집이 올라오지 않은 주간입니다. 가장 가까운 묵상을 보여 드립니다.</div>';
  h+='<div class="card sel"><div class="selrow"><button class="navb" id="prev" '+(state.idx===0?'disabled':'')+'>'+ICON.left+'<span>이전</span></button><select class="day" id="daysel" aria-label="날짜 선택">'+weekOptions()+'</select><button class="navb" id="next" '+(state.idx===DAYS.length-1?'disabled':'')+'><span>다음</span>'+ICON.right+'</button></div>'+
     '<div class="meta"><span class="chip">'+md(d.date)+' ('+d.wd+') · '+esc(d.theme)+'</span><h2>'+esc(d.title)+'</h2><p>'+esc(d.ref||'')+' <span class="muted">· '+esc(w.name)+'</span></p></div></div>';
  // 플레이어
  var playing=TTS.playing&&TTS.date===d.date, paused=TTS.paused&&TTS.date===d.date;
  h+='<div class="player" id="player"><div class="row"><div class="pl-left"><div class="vol'+(playing?' on':'')+'">'+ICON.vol+'</div><div style="min-width:0"><span class="mode">자연스러운 낭독 모드</span><span class="dur">⏱ 약 '+estMin(d)+'분 차분한 동행</span><p class="pl-title">듣기: '+esc(refSay(d))+'</p></div></div>'+
     '<div class="pl-right"><button class="pbtn'+(BG.on?' on':'')+'" id="bgm">'+ICON.music.replace('<svg','<svg width="14" height="14"')+'<span>배경음악 '+(BG.on?'ON':'OFF')+'</span></button><div class="speeds">'+[0.85,0.95,1,1.1].map(function(r){return '<button data-r="'+r+'" class="'+(TTS.rate===r?'on':'')+'">'+r+'x</button>';}).join('')+'</div>'+
     (playing?'<button class="play" id="pause">'+ICON.pause+'<span>잠시 멈춤</span></button>':'<button class="play" id="play">'+ICON.play+'<span>'+(paused?'이어 듣기':'듣기')+'</span></button>')+
     ((playing||paused)?'<button class="pbtn" id="stop">'+ICON.stop.replace('<svg','<svg width="12" height="12"')+'정지</button>':'')+'</div></div>'+
     '<div class="prog"><i id="prog"></i></div><div class="nowsay" id="nowsay"></div>'+
     '<div class="pl-foot"><span>🎙 낭독 음성:</span><select id="voicesel"></select><button class="linkbtn" id="showscript">낭독 원고 보기</button></div><div class="script" id="script"></div></div>';
  // 핵심 구절
  var k=d.key||{};
  var kref=k.inText? (d.ref?d.ref.split(/[,·;]/)[0].trim()+' 묵상 중':'') : (k.ref||'');
  h+='<div class="key"><div style="flex:1;min-width:14rem"><div class="lb">'+ICON.bm+'<span>오늘의 핵심 구절</span></div><p class="serif">“'+esc(k.text)+'”'+(kref?' <small>('+esc(kref)+')</small>':'')+'</p></div><button class="abtn" data-card="1">'+ICON.img+'<span>말씀 카드 이미지 만들기</span></button></div>';
  // 본문 + 찬송
  var textSec=(d.sections||[]).filter(function(s){return s.k==='text';});
  h+='<div class="card"><div class="hd"><h3>'+ICON.book+'성경 본문 ('+esc(d.ref||'')+')</h3><div class="row2"><button class="tbtn" id="serif">명조체</button><button class="ib" id="copytext" title="본문 복사">'+ICON.copy+'</button></div></div><div class="scr '+(load('serif',true)?'serif':'')+'" id="scr">';
  if(textSec.length) h+=textSec.map(function(s){return s.p.map(function(p){return '<p>'+esc(p)+'</p>';}).join('');}).join('');
  else h+='<p style="font-weight:600">“'+esc(k.text)+'”</p>';
  h+='<p class="muted" style="font-family:inherit">오늘 본문 '+esc(d.ref||'')+' 전체는 성경을 펴서 천천히 소리 내어 읽어 보세요.</p></div>';
  if(d.hymnStart||d.hymnEnd){ h+='<div class="hym" style="margin-top:1rem">'+[['시작 찬송',d.hymnStart],['마무리 찬송',d.hymnEnd]].filter(function(x){return x[1];}).map(function(x){var y=x[1];return '<div class="hymn"><b>♪ '+x[0]+'</b>'+(y.no?'새찬송가 '+y.no+'장 「'+esc(y.name)+'」':esc(y.raw||''))+(y.lyric?'<i>“'+esc(y.lyric)+'”</i>':'')+'</div>';}).join('')+'</div>'; }
  h+='</div>';
  // 묵상 구역
  (d.sections||[]).forEach(function(s){ if(s.k!=='text'&&s.k!=='meditation') h+=s.k==='unity'?'':sectionHTML(s); if(s.k==='meditation'){ h+='<div class="card soft"><h3 style="color:var(--indigo)">'+ICON.spark+'말씀 묵상</h3><div class="txt">'+s.p.map(function(p){return '<p>'+esc(p)+'</p>';}).join('')+'</div>'+(d.practice?'<div class="challenge"><span class="lab">오늘의 실천 챌린지</span><span>'+esc(d.practice)+'</span></div>':'')+'</div>'; } });
  if(d.unity) h+=sectionHTML({k:'unity',t:'평화통일 기도 — 교동에서 드리는 기도',p:[d.unity]});
  (d.sections||[]).forEach(function(s){ if(s.k==='unity'&&!d.unity) h+=sectionHTML(s); });
  // 나의 묵상
  h+='<div class="card q"><div class="hd"><h3>'+ICON.send+'나의 묵상 &amp; 삶의 적용</h3><span class="muted">자동 저장됨</span></div>';
  var qs=d.questions&&d.questions.length?d.questions:['오늘 말씀에서 마음에 와닿은 한 구절은 무엇인가요?','오늘 하루 실천할 한 가지를 적어 보세요.'];
  qs.forEach(function(q,i){ h+='<label for="q'+i+'">Q'+(i+1)+'. '+esc(q)+'</label><textarea id="q'+i+'" data-q="'+i+'" rows="3" placeholder="'+(i===0?'마음에 와닿은 생각이나 고백을 솔직하게 적어보세요...':'오늘 하루 구체적인 실천이나 결단을 적어보세요...')+'">'+esc(notes[i]||'')+'</textarea>'; });
  h+='<label class="chk"><input type="checkbox" id="chal" '+(notes.ch?'checked':'')+'><span>오늘의 실천 챌린지를 마음에 새겼습니다!</span></label></div>';
  // 기도
  h+='<div class="prayer"><span class="lb">오늘의 마무리 기도문</span><p class="serif">“'+esc(d.prayer)+'”</p><div class="pfoot"><div class="row2"><button class="btn amber" data-card="1">'+ICON.img+'<span>말씀 카드 이미지 저장</span></button><button class="btn white" id="copyall" title="오늘 묵상 복사">'+ICON.copy+'</button><button class="btn white" id="share" title="카톡으로 공유">'+ICON.share+'<span>공유</span></button></div>'+
     (done[d.date]?'<button class="btn done" id="done">'+ICON.check+'<span>묵상 완료됨 (다시 누르면 취소)</span></button>':'<button class="btn blue" id="done">'+ICON.check+'<span>오늘의 묵상 완료!</span></button>')+'</div></div>';
  return h+'</div>';
}
function renderPlayer(){ if(state.tab!=='qt') return; var p=$('#player'); if(!p) return; var tmp=document.createElement('div'); tmp.innerHTML=viewQT(); var np=tmp.querySelector('#player'); p.replaceWith(np); bindPlayer(); updProg(); }
function fillVoices(){
  var s=$('#voicesel'); if(!s) return; var vs=voices(), b=bestVoice();
  if(!synth){ s.innerHTML='<option>소리 읽기 미지원 브라우저</option>'; return; }
  if(!vs.length){ s.innerHTML='<option>한국어 음성을 찾는 중… (기기 설정의 TTS 한국어 확인)</option>'; return; }
  s.innerHTML=vs.map(function(v){return '<option value="'+esc(v.name)+'"'+(b&&b.name===v.name?' selected':'')+'>'+(/SunHi|Natural|Online/i.test(v.name)?'✨ ':'')+esc(v.name.replace(/Microsoft\s*/,'').replace(/\s*-\s*Korean.*$/,''))+'</option>';}).join('');
}
function bindPlayer(){
  var b;
  if((b=$('#play'))) b.onclick=startTTS;
  if((b=$('#pause'))) b.onclick=pauseTTS;
  if((b=$('#stop'))) b.onclick=function(){stopTTS();};
  if((b=$('#bgm'))) b.onclick=function(){ BG.on=!BG.on; save('bgm',BG.on); bgm(TTS.playing); renderPlayer(); };
  document.querySelectorAll('.speeds button').forEach(function(x){ x.onclick=function(){ TTS.rate=+x.dataset.r; save('rate',TTS.rate); if(TTS.playing){ synth.cancel(); setTimeout(speakNext,80);} renderPlayer(); }; });
  fillVoices();
  var vs=$('#voicesel'); if(vs) vs.onchange=function(){ TTS.voice=vs.value; save('voice',TTS.voice); if(TTS.playing){ synth.cancel(); setTimeout(speakNext,80);} };
  var ss=$('#showscript'); if(ss) ss.onclick=function(){ var sc=$('#script'); if(!sc.classList.contains('on')){ var d=DAYS[state.idx]; var parts=DevScript.build(d,WEEKS[d.week]); var nm={intro:'인사',title:'제목·본문',key:'핵심 구절',background:'배경',meditation:'말씀 묵상',original:'원문',wesley:'웨슬리 신학',unity:'평화통일 기도',practice:'실천',prayer:'기도',outro:'맺음'}; sc.innerHTML='<div class="muted" style="color:#94a3b8;margin-bottom:.5rem">숫자·성경 장절을 한글로 바꾼 실제 낭독 원고입니다 (기수·서수 구분 적용).</div>'+parts.map(function(p){return '<p><b>['+(nm[p.k]||p.k)+']</b> '+esc(p.say)+'</p>';}).join(''); } sc.classList.toggle('on'); ss.textContent=sc.classList.contains('on')?'낭독 원고 닫기':'낭독 원고 보기'; updProg(); };
}
function go(i){ if(i<0||i>=DAYS.length) return; if(TTS.playing||TTS.paused) stopTTS(); state.idx=i; history.replaceState(null,'','#'+DAYS[i].date); state.tab='qt'; render(); }
function bindView(){
  var b;
  if(state.tab==='qt'){
    var d=DAYS[state.idx];
    $('#prev').onclick=function(){go(state.idx-1);}; $('#next').onclick=function(){go(state.idx+1);};
    $('#daysel').onchange=function(e){go(+e.target.value);};
    bindPlayer(); updProg();
    document.querySelectorAll('[data-card]').forEach(function(x){x.onclick=function(){makeCard(d);};});
    $('#serif').onclick=function(){ var v=!load('serif',true); save('serif',v); $('#scr').classList.toggle('serif',v); };
    $('#copytext').onclick=function(){ copy('“'+d.key.text+'” ('+(d.key.ref||d.ref||'')+')'); };
    document.querySelectorAll('textarea[data-q]').forEach(function(t){ t.oninput=function(){ var n=load('n:'+d.date,{}); n[t.dataset.q]=t.value; n.t=Date.now(); save('n:'+d.date,n); }; });
    $('#chal').onchange=function(e){ var n=load('n:'+d.date,{}); n.ch=e.target.checked; save('n:'+d.date,n); };
    $('#done').onclick=function(){ if(done[d.date]) delete done[d.date]; else { done[d.date]=Date.now(); toast('🙏 오늘의 묵상을 완료했습니다! '+streak().cur+'일 연속 동행'); checkBadges(); } save('done',done); render(); };
    $('#copyall').onclick=function(){ copy(shareText(d,true)); };
    $('#share').onclick=function(){ shareDay(d); };
  } else if(state.tab==='mem') bindMem(); else if(state.tab==='pray') bindPray(); else if(state.tab==='plan') bindPlan(); else bindJr();
}
function shareText(d,full){
  var t='[지석교회 매일 동행] '+md(d.date)+' ('+d.wd+')\n'+d.title+'\n본문: '+(d.ref||'')+'\n\n“'+d.key.text+'”'+(d.key.ref&&!d.key.inText?' ('+d.key.ref+')':'')+'\n';
  if(full){ (d.sections||[]).forEach(function(s){ if(s.k==='meditation') t+='\n✍️ 말씀 묵상\n'+s.p.join('\n')+'\n'; }); t+='\n🌱 오늘의 실천: '+d.practice+'\n\n🙏 '+d.prayer+'\n'; }
  return t+'\n'+location.href.split('#')[0]+'#'+d.date;
}
function copy(t){ (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('복사했습니다. 카톡에 붙여넣기 하세요.');},function(){ var a=document.createElement('textarea'); a.value=t; document.body.appendChild(a); a.select(); try{document.execCommand('copy');toast('복사했습니다.');}catch(e){} a.remove(); }); }
function shareDay(d){ var t=shareText(d,false); if(navigator.share){ navigator.share({title:'지석교회 매일 동행',text:t}).catch(function(){}); } else copy(t); }
// 말씀 카드 이미지
function makeCard(d){
  var c=document.createElement('canvas'); c.width=1080; c.height=1350; var x=c.getContext('2d');
  var g=x.createLinearGradient(0,0,1080,1350); g.addColorStop(0,'#1e3a8a'); g.addColorStop(.55,'#312e81'); g.addColorStop(1,'#0f172a'); x.fillStyle=g; x.fillRect(0,0,1080,1350);
  x.fillStyle='rgba(255,255,255,.06)'; x.beginPath(); x.arc(900,180,260,0,7); x.fill(); x.beginPath(); x.arc(120,1220,200,0,7); x.fill();
  x.fillStyle='#fde68a'; x.font='600 34px "Pretendard","Malgun Gothic",sans-serif'; x.textAlign='center'; x.fillText(md(d.date)+' ('+d.wd+') · '+d.theme,540,170);
  x.fillStyle='#fff'; x.font='800 54px "Pretendard","Malgun Gothic",sans-serif'; wrap(x,d.title,540,260,900,70,2);
  x.font='500 52px "Nanum Myeongjo","Batang",serif'; x.fillStyle='#f8fafc';
  var lines=lineWrap(x,'“'+d.key.text+'”',880); if(lines.length>9){ x.font='500 44px "Nanum Myeongjo","Batang",serif'; lines=lineWrap(x,'“'+d.key.text+'”',900).slice(0,11); }
  var lh=parseInt(x.font.match(/(\d+)px/)[1],10)*1.55, y0=700-(lines.length*lh)/2; lines.forEach(function(l,i){x.fillText(l,540,y0+i*lh);});
  x.font='600 36px "Pretendard",sans-serif'; x.fillStyle='#bfdbfe'; var r=d.key.inText?(d.ref||''):(d.key.ref||d.ref||''); x.fillText('— '+r.split(',')[0]+' —',540,y0+lines.length*lh+50);
  x.fillStyle='rgba(255,255,255,.85)'; x.font='700 34px "Pretendard",sans-serif'; x.fillText('기독교대한감리회 지석교회 · 매일 동행 2027',540,1260);
  c.toBlob(function(blob){
    var f; try{ f=new File([blob],'jiseok-'+d.date+'.png',{type:'image/png'}); }catch(e){}
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})){ navigator.share({files:[f],title:'오늘의 말씀 카드'}).catch(function(){dl(blob,d);}); }
    else dl(blob,d);
  });
}
function dl(blob,d){ var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='지석교회_말씀카드_'+d.date+'.png'; document.body.appendChild(a); a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500); toast('말씀 카드 이미지를 저장했습니다.'); }
function lineWrap(x,t,w){ var out=[],cur=''; t.split(' ').forEach(function(wd){ var tr=cur?cur+' '+wd:wd; if(x.measureText(tr).width>w&&cur){out.push(cur);cur=wd;} else cur=tr; }); if(cur) out.push(cur); return out; }
function wrap(x,t,cx,y,w,lh,max){ lineWrap(x,t,w).slice(0,max).forEach(function(l,i){x.fillText(l,cx,y+i*lh);}); }
// ---------- 말씀 암송 ----------
function viewMem(){
  var mem=load('mem',{}), d=DAYS[state.idx], wk=DAYS.filter(function(x){return x.week===d.week;});
  var h='<div class="stack"><div class="card"><div class="hd"><h3>'+ICON.brain+'이번 주 암송 말씀 · '+esc(WEEKS[d.week].name)+'</h3><span class="muted">'+Object.keys(mem).length+'구절 암송</span></div>';
  var w=WEEKS[d.week]; var target=(w.verse&&w.verse.text)?{text:w.verse.text,ref:w.verse.ref.split(',')[0]}:{text:d.key.text,ref:d.key.ref};
  var mode=load('memmode',0);
  h+='<div class="flash serif" id="flash">'+flashHTML(target.text,mode)+'</div><p class="muted" style="text-align:center;margin-top:-.5rem">'+esc(target.ref||'')+'</p>';
  h+='<div class="row2" style="justify-content:center"><button class="btn ghost" data-mode="0">전체 보기</button><button class="btn ghost" data-mode="1">절반 가리기</button><button class="btn ghost" data-mode="2">첫 글자만</button><button class="btn ghost" id="sayverse">🔊 들려주기</button><button class="btn '+(mem[target.text]?'done':'blue')+'" id="memok" data-t="'+esc(target.text)+'" data-r="'+esc(target.ref||'')+'">'+(mem[target.text]?'암송 완료 ✓':'외웠어요!')+'</button></div></div>';
  h+='<div class="card"><h3>📚 날마다의 핵심 구절</h3><div class="list">';
  wk.forEach(function(x){ var k=x.key; h+='<div class="item'+(mem[k.text]?' ans':'')+'"><div class="t"><b class="serif">“'+esc(k.text)+'”</b><small>'+md(x.date)+' ('+x.wd+') · '+esc(k.inText?(x.ref||''):(k.ref||x.ref||''))+'</small></div><button class="tbtn" data-mk="'+esc(k.text)+'" data-r="'+esc(k.ref||x.ref||'')+'">'+(mem[k.text]?'✓ 암송':'암송 체크')+'</button></div>'; });
  h+='</div></div>';
  var keys=Object.keys(mem); if(keys.length){ h+='<div class="card"><h3>🏅 내가 외운 말씀 ('+keys.length+')</h3><div class="list">'+keys.map(function(k){return '<div class="item"><div class="t"><b class="serif">“'+esc(k)+'”</b><small>'+esc(mem[k].r||'')+'</small></div></div>';}).join('')+'</div></div>'; }
  return h+'</div>';
}
function flashHTML(t,mode){
  var ws=t.split(' ');
  return ws.map(function(w,i){ if(mode===1&&i%2===1) return '<span class="blank">'+esc(w)+'</span>'; if(mode===2) return esc(w.charAt(0))+'<span class="blank" style="min-width:1em">'+esc(w.slice(1))+'</span>'; return esc(w); }).join(' ');
}
function bindMem(){
  document.querySelectorAll('[data-mode]').forEach(function(b){ b.onclick=function(){ save('memmode',+b.dataset.mode); render(); state.tab='mem'; }; });
  var ok=$('#memok'); ok.onclick=function(){ var m=load('mem',{}); if(m[ok.dataset.t]) delete m[ok.dataset.t]; else { m[ok.dataset.t]={r:ok.dataset.r,t:Date.now()}; toast('말씀을 마음에 새겼습니다!'); } save('mem',m); checkBadges(); render(); };
  document.querySelectorAll('[data-mk]').forEach(function(b){ b.onclick=function(){ var m=load('mem',{}); if(m[b.dataset.mk]) delete m[b.dataset.mk]; else m[b.dataset.mk]={r:b.dataset.r,t:Date.now()}; save('mem',m); checkBadges(); render(); }; });
  $('#sayverse').onclick=function(){ if(!synth) return toast('소리 읽기를 지원하지 않는 브라우저입니다.'); synth.cancel(); var u=new SpeechSynthesisUtterance(KoRead.normalize($('#flash').textContent+' '+($('#memok').dataset.r||''))); u.lang='ko-KR'; var v=bestVoice(); if(v) u.voice=v; u.rate=TTS.rate; synth.speak(u); };
}
// ---------- 기도 & 감사 ----------
function viewPray(){
  var L=load('prayers',[]), today=ymd(new Date()), G=load('g:'+today,['','','']);
  var h='<div class="stack"><div class="card"><h3>'+ICON.heart+'기도 수첩</h3><div class="row2"><input class="inp" id="ptitle" placeholder="기도 제목 (예: 어머니 건강 회복)" style="flex:2 1 14rem"><input class="inp" id="pwho" placeholder="누구를 위해 (선택)" style="flex:1 1 9rem"><button class="btn blue" id="padd">추가</button></div><div class="list" style="margin-top:1rem">';
  if(!L.length) h+='<p class="muted">아직 기도 제목이 없습니다. 속회 식구와 이웃, 교동의 마을을 위한 기도를 적어 보세요.</p>';
  L.forEach(function(p,i){ h+='<div class="item'+(p.a?' ans':'')+'"><input type="checkbox" data-pa="'+i+'" '+(p.a?'checked':'')+' title="응답됨"><div class="t"><b>'+esc(p.t)+'</b><small>'+(p.w?esc(p.w)+' · ':'')+new Date(p.d).toLocaleDateString('ko-KR')+(p.a?' · 🙌 응답 '+new Date(p.a).toLocaleDateString('ko-KR'):'')+'</small></div><button class="tbtn" data-pd="'+i+'">삭제</button></div>'; });
  h+='</div></div>';
  h+='<div class="card"><h3>🌾 오늘의 감사 세 가지 <span class="muted">('+md(today)+')</span></h3>'+[0,1,2].map(function(i){return '<input class="inp" data-g="'+i+'" style="margin-bottom:.5rem" placeholder="감사 '+(i+1)+'" value="'+esc(G[i]||'')+'">';}).join('')+'<p class="muted">자동 저장됩니다.</p></div>';
  h+='<div class="card sec unity"><h3>🕊️ 날마다 드리는 평화통일 기도</h3><div class="txt"><p>평화의 하나님, 강 건너 북녘 땅이 보이는 교동에서 기도합니다. 갈라진 이 땅과 흩어진 가족들을 기억하시고, 남과 북이 그리스도의 평화 안에서 다시 만나는 날을 속히 허락하옵소서. 교동을 찾는 모든 이의 마음에 통일의 꿈을 심어 주옵소서. 예수 그리스도의 이름으로 기도합니다. 아멘.</p></div></div>';
  var hist=[]; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf(P+'g:')===0){ var v=load(k.slice(P.length),[]); if(v.some(Boolean)&&k.slice(P.length+2)!==today) hist.push([k.slice(P.length+2),v]); } }
  hist.sort().reverse(); if(hist.length) h+='<div class="card"><h3>📖 감사 기록</h3><div class="list">'+hist.slice(0,30).map(function(x){return '<div class="item"><div class="t"><b>'+md(x[0])+'</b><small>'+x[1].filter(Boolean).map(esc).join(' · ')+'</small></div></div>';}).join('')+'</div></div>';
  return h+'</div>';
}
function bindPray(){
  $('#padd').onclick=function(){ var t=$('#ptitle').value.trim(); if(!t) return toast('기도 제목을 적어 주세요.'); var L=load('prayers',[]); L.unshift({t:t,w:$('#pwho').value.trim(),d:Date.now()}); save('prayers',L); render(); };
  document.querySelectorAll('[data-pa]').forEach(function(b){ b.onchange=function(){ var L=load('prayers',[]); var p=L[+b.dataset.pa]; p.a=b.checked?Date.now():0; save('prayers',L); if(b.checked) toast('🙌 응답하신 하나님께 감사!'); checkBadges(); render(); }; });
  document.querySelectorAll('[data-pd]').forEach(function(b){ b.onclick=function(){ if(!confirm('이 기도 제목을 삭제할까요?')) return; var L=load('prayers',[]); L.splice(+b.dataset.pd,1); save('prayers',L); render(); }; });
  document.querySelectorAll('[data-g]').forEach(function(x){ x.oninput=function(){ var today=ymd(new Date()); var G=load('g:'+today,['','','']); G[+x.dataset.g]=x.value; save('g:'+today,G); }; });
}
// ---------- 통독 플래너 ----------
function viewPlan(){
  var R=load('read',{}), n=Object.keys(R).length, pct=Math.round(n/DAYS.length*100);
  var h='<div class="stack"><div class="card"><h3>'+ICON.compass+'2027 매일 성경 본문 통독</h3><p class="small" style="margin:0 0 .5rem">묵상집 본문을 날마다 성경을 펴서 읽고 체크하세요. <b>'+n+' / '+DAYS.length+'일</b> ('+pct+'%)</p><div class="bigbar"><i style="width:'+pct+'%"></i></div><div class="row2" style="margin-top:.8rem"><button class="btn ghost" id="jumpnow">오늘 위치로</button></div></div>';
  var cur=null;
  DAYS.forEach(function(d,i){ if(d.week!==cur){ if(cur) h+='</div>'; cur=d.week; var wd=DAYS.filter(function(x){return x.week===cur;}); var c=wd.filter(function(x){return R[x.date];}).length; h+='<div class="week" id="w'+cur+'"><h4><span>'+esc(WEEKS[cur].name)+(WEEKS[cur].motto?' · <span class="muted">'+esc(WEEKS[cur].motto)+'</span>':'')+'</span><span class="muted">'+c+'/'+wd.length+'</span></h4>'; }
    h+='<div class="drow"><input type="checkbox" data-rd="'+d.date+'" '+(R[d.date]?'checked':'')+'><span><b>'+md(d.date)+' ('+d.wd+')</b> '+esc(d.ref||'')+'</span><button class="go" data-go="'+i+'">묵상 →</button></div>'; });
  return h+'</div></div>';
}
function bindPlan(){
  document.querySelectorAll('[data-rd]').forEach(function(b){ b.onchange=function(){ var R=load('read',{}); if(b.checked) R[b.dataset.rd]=Date.now(); else delete R[b.dataset.rd]; save('read',R); checkBadges(); var y=window.scrollY; render(); state.tab='plan'; window.scrollTo(0,y); }; });
  document.querySelectorAll('[data-go]').forEach(function(b){ b.onclick=function(){ go(+b.dataset.go); }; });
  $('#jumpnow').onclick=function(){ var el=document.getElementById('w'+DAYS[pickDefault()].week); if(el) el.scrollIntoView({behavior:'smooth'}); };
}
// ---------- 신앙 저널 ----------
function viewJr(){
  var s=streak(), nd=Object.keys(done).length, mem=Object.keys(load('mem',{})).length, R=Object.keys(load('read',{})).length;
  var notes=[]; DAYS.forEach(function(d,i){ var n=load('n:'+d.date,null); if(n&&Object.keys(n).some(function(k){return /^\d+$/.test(k)&&n[k];})) notes.push([i,d,n]); });
  var h='<div class="stack"><div class="grid2"><div class="stat"><b>'+nd+'</b><span>완료한 묵상 / '+DAYS.length+'</span></div><div class="stat"><b>'+s.cur+'일</b><span>현재 연속 동행 (최장 '+s.best+'일)</span></div><div class="stat"><b>'+notes.length+'</b><span>기록한 나의 묵상</span></div><div class="stat"><b>'+mem+'</b><span>암송한 말씀</span></div><div class="stat"><b>'+R+'</b><span>통독한 본문</span></div></div>';
  h+='<div class="card"><h3>'+ICON.cal+'2027 동행 달력</h3><p class="muted" style="margin-top:-.4rem">파란 날은 묵상이 있는 날, 초록 날은 완료한 날입니다. 날짜를 누르면 이동합니다.</p><div class="months">';
  for(var m=0;m<12;m++){ var first=new Date(2027,m,1), dim=new Date(2027,m+1,0).getDate(); h+='<div class="mv"><h5>'+(m+1)+'월</h5><div class="cal">'+KWD.map(function(w){return '<span class="h">'+w+'</span>';}).join('');
    for(var e=0;e<first.getDay();e++) h+='<span class="h"></span>';
    for(var dd=1;dd<=dim;dd++){ var key=ymd(new Date(2027,m,dd)), i=IDX[key]; h+='<span class="'+(i!=null?(done[key]?'ok':'has'):'')+'"'+(i!=null?' data-go="'+i+'"':'')+'>'+dd+'</span>'; }
    h+='</div></div>'; }
  h+='</div></div>';
  h+='<div class="card"><h3>📝 나의 묵상 기록</h3>'+(notes.length?'<div class="list">'+notes.slice().reverse().map(function(x){ var n=x[2]; var t=Object.keys(n).filter(function(k){return /^\d+$/.test(k)&&n[k];}).map(function(k){return n[k];}).join(' / '); return '<div class="item" data-go="'+x[0]+'" style="cursor:pointer"><div class="t"><b>'+md(x[1].date)+' · '+esc(x[1].title)+'</b><small>'+esc(t.slice(0,160))+'</small></div></div>'; }).join('')+'</div>':'<p class="muted">오늘의 QT에서 질문에 답을 적으면 이곳에 모입니다.</p>')+'</div>';
  return h+'</div>';
}
function bindJr(){ document.querySelectorAll('[data-go]').forEach(function(b){ b.onclick=function(){ go(+b.dataset.go); }; }); }
// ---------- 뱃지 ----------
var BADGES=[['first','🌱','첫 걸음','묵상 1일 완료',function(c){return c.nd>=1;}],['week','📅','한 주 동행','묵상 5일 완료',function(c){return c.nd>=5;}],['s7','🔥','열심의 불꽃','7일 연속 동행',function(c){return c.best>=7;}],['m30','⛪','한 달의 신실함','묵상 20일 완료',function(c){return c.nd>=20;}],['s30','🕯️','꺼지지 않는 등불','30일 연속 동행',function(c){return c.best>=30;}],['h100','🏆','백일의 동행','묵상 100일 완료',function(c){return c.nd>=100;}],['all','👑','2027 완주','모든 묵상 완료',function(c){return c.nd>=DAYS.length;}],['mem5','📜','말씀 새김이','말씀 5구절 암송',function(c){return c.mem>=5;}],['mem20','💎','말씀의 보배','말씀 20구절 암송',function(c){return c.mem>=20;}],['read50','🧭','통독 순례자','본문 50일 통독',function(c){return c.read>=50;}],['ans','🙌','응답의 증인','기도 응답 1건 기록',function(c){return c.ans>=1;}],['note10','✍️','묵상 기록가','나의 묵상 10일 기록',function(c){return c.notes>=10;}]];
function counts(){ var s=streak(); var notes=0; DAYS.forEach(function(d){ var n=load('n:'+d.date,null); if(n&&Object.keys(n).some(function(k){return /^\d+$/.test(k)&&n[k];})) notes++; }); return {nd:Object.keys(done).length,best:s.best,mem:Object.keys(load('mem',{})).length,read:Object.keys(load('read',{})).length,ans:load('prayers',[]).filter(function(p){return p.a;}).length,notes:notes}; }
function checkBadges(){ var got=load('badges',{}), c=counts(); BADGES.forEach(function(b){ if(!got[b[0]]&&b[4](c)){ got[b[0]]=Date.now(); setTimeout(function(){toast(b[1]+' 새 신앙 뱃지: '+b[2]);},900); } }); save('badges',got); }
function openModal(html){ $('#mbox').innerHTML=html; $('#modal').classList.add('on'); var c=$('#mclose'); if(c) c.onclick=closeModal; }
function closeModal(){ $('#modal').classList.remove('on'); }
function showBadges(){ var got=load('badges',{}); openModal('<h3>🏅 신앙 뱃지 <button class="tbtn" id="mclose">닫기</button></h3><div class="badges">'+BADGES.map(function(b){return '<div class="badge'+(got[b[0]]?' got':'')+'"><span class="e">'+b[1]+'</span><b>'+b[2]+'</b><br>'+b[3]+'</div>';}).join('')+'</div>'); }
function showSearch(){
  openModal('<h3>🔍 말씀 &amp; 구절 검색 <button class="tbtn" id="mclose">닫기</button></h3><input class="inp" id="sq" placeholder="예: 목자, 시편 23, 은혜, 성령" autofocus><div id="sres" style="margin-top:.6rem;max-height:60vh;overflow:auto"></div>');
  var q=$('#sq'); q.focus(); q.oninput=function(){ var v=q.value.trim(); var box=$('#sres'); if(v.length<2){box.innerHTML='';return;} var out=[];
    DAYS.forEach(function(d,i){ var hay=[d.title,d.ref,d.key.text,d.practice,d.prayer].concat((d.sections||[]).map(function(s){return s.p.join(' ');})).join(' '); var k=hay.indexOf(v); if(k>=0) out.push([i,d,hay.slice(Math.max(0,k-30),k+60)]); });
    box.innerHTML=out.length?out.slice(0,60).map(function(x){return '<div class="res" data-go="'+x[0]+'"><b>'+md(x[1].date)+' ('+x[1].wd+') · '+esc(x[1].title)+'</b><small>'+esc(x[2]).split(esc(v)).join('<mark>'+esc(v)+'</mark>')+'</small></div>';}).join(''):'<p class="muted">찾는 말씀이 없습니다.</p>';
    box.querySelectorAll('[data-go]').forEach(function(b){ b.onclick=function(){ closeModal(); go(+b.dataset.go); }; }); };
}
function showBackup(){
  openModal('<h3>💾 데이터 백업 및 복원 <button class="tbtn" id="mclose">닫기</button></h3><p class="small">나의 묵상·기도·암송 기록은 이 기기(브라우저)에만 저장됩니다. 휴대폰을 바꾸거나 다른 브라우저로 옮길 때 백업 파일을 사용하세요.</p><div class="row2"><button class="btn blue" id="bk">백업 파일 저장</button><label class="btn ghost">복원하기<input type="file" id="rs" accept=".json,application/json" hidden></label></div><hr style="border:0;border-top:1px solid var(--line);margin:1rem 0"><p class="small"><b>교우들에게 카톡으로 앱 보내기</b></p><button class="btn amber" id="shareapp">'+ICON.share+'앱 링크 공유</button>');
  $('#bk').onclick=function(){ var o={}; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k.indexOf(P)===0) o[k]=localStorage.getItem(k); } var b=new Blob([JSON.stringify({app:'jiseok-2027',at:new Date().toISOString(),data:o})],{type:'application/json'}); var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='지석교회_매일동행_백업_'+ymd(new Date())+'.json'; document.body.appendChild(a); a.click(); a.remove(); toast('백업 파일을 저장했습니다.'); };
  $('#rs').onchange=function(e){ var f=e.target.files[0]; if(!f) return; var r=new FileReader(); r.onload=function(){ try{ var j=JSON.parse(r.result); if(j.app!=='jiseok-2027') throw 0; Object.keys(j.data).forEach(function(k){ if(k.indexOf(P)===0) localStorage.setItem(k,j.data[k]); }); done=load('done',{}); toast('복원했습니다.'); closeModal(); render(); }catch(err){ toast('올바른 백업 파일이 아닙니다.'); } }; r.readAsText(f); };
  $('#shareapp').onclick=function(){ var t='지석교회 2027 매일 묵상집 「매일 동행」\n날마다 5분, 말씀을 듣고 묵상해요.\n'+location.href.split('#')[0]; if(navigator.share) navigator.share({title:'지석교회 매일 동행',text:t}).catch(function(){}); else copy(t); };
}
// ---------- 글자 크기·다크모드 ----------
var FS=[['보통 글씨','17px'],['큰 글씨','19px'],['아주 큰 글씨','21px']];
function applyFS(){ var i=load('fs',1); document.documentElement.style.setProperty('--fs',FS[i][1]); $('#fsl').textContent=FS[i][0]; }
function applyDark(){ var d=load('dark',false); document.documentElement.classList.toggle('dark',d); $('#darkb').innerHTML=d?ICON.sun:ICON.moon; }
// ---------- 시작 ----------
function init(){
  $('#tabs').innerHTML=TABS.map(function(t){return '<button data-t="'+t[0]+'">'+ICON[t[2]]+'<span>'+t[1]+'</span></button>';}).join('');
  document.querySelectorAll('nav.tabs button').forEach(function(b){ b.onclick=function(){ state.tab=b.dataset.t; render(); }; });
  $('#searchb').onclick=showSearch; $('#badgeb').onclick=showBadges; $('#bkb').onclick=showBackup;
  $('#fsb').onclick=function(){ save('fs',(load('fs',1)+1)%3); applyFS(); };
  $('#darkb').onclick=function(){ save('dark',!load('dark',false)); applyDark(); };
  $('#modal').onclick=function(e){ if(e.target.id==='modal') closeModal(); };
  // 카카오톡 인앱 브라우저 안내
  var ua=navigator.userAgent||'';
  if(/KAKAOTALK/i.test(ua)){ var k=$('#kakao'); k.classList.remove('hidden'); $('#extopen').onclick=function(){ location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href); }; }
  applyFS(); applyDark();
  state.idx=pickDefault();
  if(synth){ synth.onvoiceschanged=function(){ fillVoices(); }; }
  render();
  window.addEventListener('hashchange',function(){ var h=location.hash.slice(1); if(IDX[h]!=null&&IDX[h]!==state.idx){ state.idx=IDX[h]; state.tab='qt'; render(); } });
  document.addEventListener('visibilitychange',function(){ if(document.hidden&&TTS.playing&&/iPhone|iPad/.test(ua)){} });
}
init();
})();
