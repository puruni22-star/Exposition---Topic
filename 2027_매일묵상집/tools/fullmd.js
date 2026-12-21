// 전체 낭독 원고 생성: node fullmd.js <app폴더> <data.json> <out.md>
const path=require('path'),fs=require('fs');
global.KoRead=require(path.resolve(process.argv[2],'koread.js'));
const S=require(path.resolve(process.argv[2],'script.js'));
const D=require(path.resolve(process.argv[3]));const W={};D.weeks.forEach(w=>W[w.start]=w);
let o='# 2027 지석교회 매일 묵상집 — 낭독 원고 전체 (점검용)\n\n숫자·성경 장절은 한글 읽기(기수·서수 구분)로 바뀐 실제 낭독 원고입니다.\n\n';
D.days.forEach(d=>{o+=`## ${d.date} (${d.wd}) ${d.title}\n\n`+S.build(d,W[d.week]).map(p=>p.say).join('\n\n')+'\n\n\n';});
fs.writeFileSync(process.argv[4],o);
