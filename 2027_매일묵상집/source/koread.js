/* 한글 낭독용 숫자·성경 구절 정규화 (기수/서수, 한자어/고유어 구분) */
(function(root){
'use strict';
var SD=['','일','이','삼','사','오','육','칠','팔','구'];
function u4(x){var r='',P=[[1000,'천'],[100,'백'],[10,'십']];for(var i=0;i<3;i++){var v=P[i][0],d=Math.floor(x/v);if(d)r+=(d===1?'':SD[d])+P[i][1];x%=v;}if(x)r+=SD[x];return r;}
function sino(n){n=Math.floor(Number(n));if(!isFinite(n))return '';if(n===0)return '영';var s='',e8=Math.floor(n/1e8),r=n%1e8,e4=Math.floor(r/1e4);r%=1e4;
 if(e8)s+=u4(e8)+'억';if(e4)s+=(e4===1?'':u4(e4))+'만';s+=u4(r);return s;}
var NA=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉'],NB=['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉'],NT=['','열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'];
// 고유어 수 관형형(한 명, 두 개, 스무 살)
function nat(n){n=+n;if(n<1||n>99)return sino(n);var t=Math.floor(n/10),o=n%10;if(t===2&&o===0)return '스무';return NT[t]+NA[o];}
// 고유어 수 단독형(하나, 둘, 스물)
function natBare(n){n=+n;if(n<1||n>99)return sino(n);var t=Math.floor(n/10),o=n%10;return NT[t]+NB[o];}
// 서수 '-째' (첫째, 둘째, 열두째, 스무째)
function ordJjae(n){n=+n;if(n===1)return '첫째';if(n<1||n>99)return sino(n)+' 번째';var t=Math.floor(n/10),o=n%10;
 if(o===0)return (t===2?'스무':NT[t])+'째';var ones=(o===1?'한':o===2?(t?'두':'둘'):o===3?'셋':o===4?'넷':NB[o]);return NT[t]+ones+'째';}
// 서수 '-번째' (첫 번째, 두 번째, 열한 번째)
function ordBeon(n){n=+n;if(n===1)return '첫 번째';return nat(n)+' 번째';}
function month(n){n=+n;return n===6?'유월':n===10?'시월':sino(n)+'월';}
var WDN={'월':'월요일','화':'화요일','수':'수요일','목':'목요일','금':'금요일','토':'토요일','일':'일요일'};
var BOOKS='창세기 출애굽기 레위기 민수기 신명기 여호수아 사사기 룻기 사무엘상 사무엘하 열왕기상 열왕기하 역대상 역대하 에스라 느헤미야 에스더 욥기 시편 잠언 전도서 아가 이사야 예레미야애가 예레미야 에스겔 다니엘 호세아 요엘 아모스 오바댜 요나 미가 나훔 하박국 스바냐 학개 스가랴 말라기 마태복음 마가복음 누가복음 요한복음 사도행전 로마서 고린도전서 고린도후서 갈라디아서 에베소서 빌립보서 골로새서 데살로니가전서 데살로니가후서 디모데전서 디모데후서 디도서 빌레몬서 히브리서 야고보서 베드로전서 베드로후서 요한일서 요한이서 요한삼서 유다서 요한계시록'.split(' ');
var ABBR={'창':'창세기','출':'출애굽기','레':'레위기','민':'민수기','신':'신명기','수':'여호수아','삿':'사사기','룻':'룻기','삼상':'사무엘상','삼하':'사무엘하','왕상':'열왕기상','왕하':'열왕기하','대상':'역대상','대하':'역대하','스':'에스라','느':'느헤미야','에':'에스더','욥':'욥기','시':'시편','잠':'잠언','전':'전도서','아':'아가','사':'이사야','렘':'예레미야','애':'예레미야애가','겔':'에스겔','단':'다니엘','호':'호세아','욜':'요엘','암':'아모스','옵':'오바댜','욘':'요나','미':'미가','나':'나훔','합':'하박국','습':'스바냐','학':'학개','슥':'스가랴','말':'말라기','마':'마태복음','막':'마가복음','눅':'누가복음','요':'요한복음','행':'사도행전','롬':'로마서','고전':'고린도전서','고후':'고린도후서','갈':'갈라디아서','엡':'에베소서','빌':'빌립보서','골':'골로새서','살전':'데살로니가전서','살후':'데살로니가후서','딤전':'디모데전서','딤후':'디모데후서','딛':'디도서','몬':'빌레몬서','히':'히브리서','약':'야고보서','벧전':'베드로전서','벧후':'베드로후서','요일':'요한일서','요이':'요한이서','요삼':'요한삼서','유':'유다서','계':'요한계시록'};
var abbrKeys=Object.keys(ABBR).sort(function(a,b){return b.length-a.length;});
var RE_ABBR=new RegExp('(^|[^가-힣])('+abbrKeys.join('|')+')\\s*(?=\\d+\\s*[:：]\\s*\\d)','g');
// 한자어 수사를 쓰는 단위
var SINO_C=['주년','주간','주일','개월','세기','년대','년생','년','월','일간','일','주','장','절','편','분','초','세','퍼센트','회','차','호','층','원','쪽','페이지','등','위','학년','기','킬로미터','킬로그램','미터','리','도','인분','부','평','대째','번지','년째','일째','가구'];
// 고유어 수사를 쓰는 단위
var NAT_C=['제자','지파','광주리','형제','아들','딸','자녀','명','개','번','가지','마리','살','시간','시','사람','그루','권','잔','벌','채','척','켤레','군데','곳','송이','포기','자루','달','해','끼','걸음','바퀴','통','쌍','줄','갈래','방울','되','섬','가마','분'];
function addAll(arr){return arr.slice().sort(function(a,b){return b.length-a.length;});}
var SINO_CS=addAll(SINO_C),NAT_CS=addAll(NAT_C.filter(function(c){return c!=='분';}));
var CNT=addAll(SINO_C.concat(NAT_C));
function verseSfx(s){return '';} // 9a, 19하 등 반절 표시는 낭독에서 생략
function cv(c,v,u){return sino(c)+' '+(u||'장')+' '+sino(v)+' 절';}
function readRefs(t){
 // 장:절 범위 + 같은 장 추가 범위
 var RV=/(\d+)\s*[:：]\s*(\d+)\s*([ab상하]?)(?:\s*[-–—~∼]\s*(?:(\d+)\s*[:：]\s*)?(\d+)\s*([ab상하]?))?((?:\s*[,·]\s*\d+\s*[ab상하]?(?:\s*[-–—~∼]\s*\d+\s*[ab상하]?)?(?![\d]|\s*[:：]|\s*(?:장|편|절|년|월|일|주)))*)/g;
 return t.replace(RV,function(all,c,v,a,c2,v2,b,more,off,str){
  var out, u=/시편\s*$/.test(str.slice(Math.max(0,off-6),off))?'편':'장';
  if(v2){ if(c2) out=cv(c,v,u)+'에서부터 '+cv(c2,v2,u)+'까지'; else out=sino(c)+' '+u+' '+sino(v)+' 절에서부터 '+sino(v2)+' 절까지'; }
  else out=cv(c,v,u);
  if(more){ more.replace(/\s*[,·]\s*(\d+)\s*[ab상하]?(?:\s*[-–—~∼]\s*(\d+)\s*[ab상하]?)?/g,function(m,x,y){ out+=', '+(y?sino(x)+' 절에서부터 '+sino(y)+' 절까지':sino(x)+' 절'); return ''; }); }
  var nx=str.charAt(off+all.length);
  var rest=str.slice(off+all.length,off+all.length+4);
  // 조사가 바로 붙으면 '…에서부터 …까지' 대신 '…에서 …'로 읽어 '까지과'·'까지를' 같은 어색함을 피합니다.
  if(!/^(입니다|이다|이며|이요|이라|까지)/.test(rest) && /^(의|에서|을|를|은|는|이|가|와|과|에|로|으로|도|만)/.test(rest) && /까지$/.test(out)){
   out=out.replace(/에서부터 ([^,]*?)까지$/,'부터 $1').replace(/\s+$/,'');
  }
  return ' '+out+(/^(입니다|이다|이며|이요|의|에서|을|를|은|는|이|가|와|과|에|로|으로|도|만|까지|이라|라)/.test(rest)?'':' ');
 });
}
function counterRead(n,c){
 n=+n;
 if(c==='번'||c==='번 ') return nat(n)+' 번';
 if(c==='대') return (n%10===0? sino(n): nat(n))+' 대';
 if(c==='배') return (n>=2&&n<=10? nat(n): sino(n))+' 배';
 if(c==='시') return (n<=12? nat(n): sino(n))+' 시';
 if(c==='시간') return (n<=99? nat(n): sino(n))+' 시간';
 if(c==='분') return sino(n)+' 분';
 if(c==='월') return month(n);
 if(NAT_CS.indexOf(c)>=0) return nat(n)+' '+c;
 return sino(n)+' '+c;
}
function normalize(text){
 var t=' '+String(text)+' ';
 // 반절 표시(9a, 4b, 19하) 정리
 t=t.replace(/(\d+\s*[:：]\s*\d+|[,·]\s*\d+|[-–—~]\s*\d+)\s*[ab](?![A-Za-z])/g,'$1').replace(/(\d+\s*[:：]\s*\d+)\s*하(?=\s*[-–—~,·;)\s])/g,'$1');
 // 원어·영어·한자 제거
 t=t.replace(/[\u0590-\u05FF\uFB1D-\uFB4F]+/g,' ').replace(/[\u0370-\u03FF\u1F00-\u1FFF]+/g,' ');
 t=t.replace(/[\u4E00-\u9FFF\u3400-\u4DBF]+/g,' ');
 t=t.replace(/\(([^()가-힣]*)\)/g,function(m,x){return /\d\s*[:：]\s*\d/.test(x)&&!/[A-Za-z]/.test(x)?m:' ';});
 t=t.replace(/\((?:현대어|오늘의|새롭게|새로|사역|저자|담임목사|새번역|개역)[^)]*\)/g,' ');
 t=t.replace(/[A-Za-z][A-Za-z'’]*(?:[\s\-]+[A-Za-z][A-Za-z'’]*)*/g,' ');
 t=t.replace(/\(\s*[,;·:|\-–—]*\s*\)/g,' ').replace(/\[\s*\]/g,' ');
 // 기호
 t=t.replace(/[“”"‘’'「」『』〈〉《》【】]/g,'').replace(/[※✦✝♪♡❤★☆•▶◆◇■□▪●○]/g,' ');
 t=t.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu,' ');
 t=t.replace(/(\d),(?=\d{3}\b)/g,'$1');
 // 특수 표현
 t=t.replace(/6\s*[·.]\s*25/g,'육이오').replace(/8\s*[·.]\s*15/g,'팔일오').replace(/3\s*[·.]\s*1\s*(?=절|운동)/g,'삼일');
 // 성경 약어 → 전체 이름
 t=t.replace(RE_ABBR,function(m,pre,ab){return pre+ABBR[ab]+' ';});
 // 장:절
 t=readRefs(t);
 // 날짜: 1/11 → 일월 십일 일
 t=t.replace(/(^|[^\d:])(\d{1,2})\s*\/\s*(\d{1,2})(?![\d])/g,function(m,p,a,b){ if(+a>=1&&+a<=12&&+b>=1&&+b<=31) return p+month(a)+' '+sino(b)+' 일'; return m;});
 // 요일 괄호: 4일(월) → 사 일 월요일
 t=t.replace(/(일)\s*\(\s*([월화수목금토일])\s*\)/g,function(m,a,w){return a+' '+WDN[w];});
 // 절 범위: 1장 43-51절 → 사십삼 절에서부터 오십일 절까지
 t=t.replace(/(\d+)\s*[-–~∼〜]\s*(\d+)\s*절(?=(과|와|을|를|이|가|은|는|의|에|로|으로|도|만)?)/g,function(m,a,b,pt){ return pt? sino(a)+' 절부터 '+sino(b)+' 절' : sino(a)+' 절에서부터 '+sino(b)+' 절까지'; });
 // 범위: 70~80대, 1~16절
 var RCN=addAll(CNT.concat(['대','배']));
 t=t.replace(/(\d+)\s*[~∼〜]\s*(\d+)\s*(?=([가-힣%]*))/g,function(m,a,b,next){
   var c=null; for(var i=0;i<RCN.length;i++){ if(next&&next.indexOf(RCN[i])===0){c=RCN[i];break;} }
   if(!c) return sino(a)+'에서 '+sino(b)+' ';
   var A=counterRead(a,c), B=counterRead(b,c);
   return A+'에서 '+B.slice(0,B.length-c.length).trim()+' ';
 });
 // 제N
 t=t.replace(/제\s*(\d+)/g,function(m,n){return '제'+sino(n)+' ';});
 // 서수
 t=t.replace(/(\d+)\s*번째/g,function(m,n){return ordBeon(n);});
 t=t.replace(/(\d+)\s*째/g,function(m,n){return ordJjae(n);});
 // 시편 N편 등 + 단위
 var reC=new RegExp('(\\d+(?:\\.\\d+)?)\\s*(%|'+CNT.concat(['대','배']).join('|')+')','g');
 t=t.replace(reC,function(m,n,c){
   if(c==='%') return sino(n)+' 퍼센트';
   if(c==='월'&&n.indexOf('.')<0) return month(n)+' ';
   if(n.indexOf('.')>=0){var p=n.split('.');return sino(p[0])+' 점 '+p[1].split('').map(function(d){return d==='0'?'영':SD[+d];}).join('')+' '+c;}
   return counterRead(n,c);
 });
 // 남은 소수·정수
 t=t.replace(/(\d+)\.(\d+)/g,function(m,a,b){return sino(a)+' 점 '+b.split('').map(function(d){return d==='0'?'영':SD[+d];}).join('');});
 t=t.replace(/\d+/g,function(n){return sino(n)+' ';});
 // 기호 정리
 t=t.replace(/\s*[—–]\s*/g,', ').replace(/\s*·\s*/g,', ').replace(/\s*[~∼]\s*/g,'에서 ').replace(/[|#*_<>]/g,' ').replace(/\s*-\s*/g,' ');
 t=t.replace(/\(\s*/g,', ').replace(/\s*\)/g,', ').replace(/\[\s*|\s*\]/g,' ');
 t=t.replace(/\s*;\s*/g,', ').replace(/\s*,\s*(,\s*)+/g,', ').replace(/,\s*([.?!])/g,'$1').replace(/\s+([,.?!])/g,'$1').replace(/\s{2,}/g,' ');
 t=t.replace(/\.\s*,/g,'.').replace(/\s+([가-힣])/g,' $1');
 return t.trim().replace(/^,\s*/,'').replace(/[,\s]+$/,'');
}
var api={normalize:normalize,sino:sino,nat:nat,natBare:natBare,ordJjae:ordJjae,ordBeon:ordBeon,month:month,BOOKS:BOOKS,ABBR:ABBR};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KoRead=api;
})(this);
