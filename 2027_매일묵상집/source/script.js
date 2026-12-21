/* 하루 묵상 → 낭독 원고(약 4분, 원래 2분 분량의 두 배) */
(function(root){
'use strict';
var K=root.KoRead||(typeof require!=='undefined'?require('./koread.js'):null);
function clip(s,max){ if(s.length<=max) return s; var cut=s.slice(0,max); var i=Math.max(cut.lastIndexOf('다. '),cut.lastIndexOf('요. '),cut.lastIndexOf('다.'),cut.lastIndexOf('까? ')); return i>max*0.5? cut.slice(0,i+2): cut; }
function koLen(s){ return (s.match(/[가-힣]/g)||[]).length; }
var WDN={'월':'월요일','화':'화요일','수':'수요일','목':'목요일','금':'금요일'};
function tidy(p){
  // 낭독 흐름을 끊는 괄호 속 인용·원어 표기 제거
  p=p.replace(/\s*\([^()]{0,60}\)/g,'');
  // "— 존 웨슬리, 표준설교 85편: 제목" → 출처를 말로 풀기
  p=p.replace(/[”"]?\s*[—–-]\s*존\s*웨슬리\s*,?\s*(.+)$/,function(m,src){ src=src.replace(/[:：]\s*/,', ').replace(/[「」『』]/g,'').replace(/\.$/,''); return '” 존 웨슬리의 '+src+'에 나오는 말씀입니다.'; });
  return p;
}
function sec(d,k){ var o=[]; (d.sections||[]).forEach(function(s){ if(s.k===k) o=o.concat(s.p); }); return o.map(tidy); }
function koOnly(ps){ return ps.filter(function(p){ return koLen(p)>p.replace(/\s/g,'').length*0.4; }); }
// 목표: 한글 음절 1,150~1,450자 (기존 앱 '약 2분' 원고의 두 배, 0.95배속 기준 약 4분)
var MIN=1150, MAX=1450;
function build(d, week){
  var parts=[];
  var dt=d.date.split('-');
  parts.push({k:'intro', t: dt[0]+'년 '+(+dt[1])+'월 '+(+dt[2])+'일 '+WDN[d.wd]+', '+(week&&week.name?week.name+' ':'')+'지석교회 매일 묵상입니다.'});
  parts.push({k:'title', t:'오늘의 묵상 제목은 '+d.title+'입니다. '+(d.theme?'웨슬리 신학의 주제는 '+d.theme.replace(/\s*\/\s*/g,', ')+'입니다. ':'')+(d.ref?'오늘의 본문은 '+d.ref+'입니다.':'')});
  if(d.key&&d.key.text) parts.push({k:'key', t:'오늘의 핵심 구절입니다. '+d.key.text+(d.key.ref&&!d.key.inText?' '+d.key.ref.split(',')[0]+' 말씀입니다.':'')});
  var text=koOnly(sec(d,'text')).join(' ');
  var bg=koOnly(sec(d,'background').concat(sec(d,'sunday'))).join(' ');
  var med=koOnly(sec(d,'meditation')).join(' ');
  var wes=sec(d,'wesley'); var wk=wes.filter(function(p){return koLen(p)>20 && !/^[“"]?[A-Za-z]/.test(p);}).join(' ');
  var org=koOnly(sec(d,'original')).join(' ');
  var bgPart={k:'background', t:'먼저 본문의 배경을 살펴봅니다. '+(text?text+' ':'')+bg};
  var medPart={k:'meditation', t:'말씀 묵상입니다. '+med};
  var wesPart={k:'wesley', t:'웨슬리 신학 코너입니다. '+wk};
  var orgPart={k:'original', t:'원문을 들여다봅니다. '+org};
  var prac={k:'practice', t:d.practice?'오늘의 실천입니다. '+tidy(d.practice).replace(/^오늘의 실천\s*[—:-]?\s*/,''):''};
  var pray={k:'prayer', t:d.prayer?'함께 기도하겠습니다. '+d.prayer:''};
  var body=[bgPart,medPart,wesPart];
  function total(){ return parts.concat(body,[prac,pray]).reduce(function(a,p){return a+koLen(p.t);},0); }
  // 길이 맞추기
  if(total()<MIN && org){ body.splice(1,0,orgPart); }
  if(total()<MIN && d.unity){ body.push({k:'unity',t:'평화통일을 위한 기도입니다. '+d.unity}); }
  var guard=0;
  while(total()>MAX && guard++<20){
    var over=total()-MAX;
    var tgt=body.reduce(function(a,p){return koLen(p.t)>koLen(a.t)?p:a;});
    if(koLen(tgt.t)<250) break;
    tgt.t=clip(tgt.t, Math.max(240, tgt.t.length-Math.ceil(over*1.25)-10));
  }
  var all=parts.concat(body.filter(function(p){return koLen(p.t)>12;}),[prac,pray]).filter(function(p){return p.t;});
  all.push({k:'outro', t:'오늘도 말씀과 함께 주님과 동행하는 하루 되십시오.'});
  return all.map(function(p){ return {k:p.k, raw:p.t, say:K.normalize(p.t)}; });
}
var api={build:build,koLen:koLen};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DevScript=api;
})(this);
