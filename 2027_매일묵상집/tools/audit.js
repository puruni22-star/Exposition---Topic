const path=require('path');
global.KoRead=require(path.resolve(process.argv[2],'koread.js'));
const S=require(path.resolve(process.argv[2],'script.js'));
const D=require(process.argv[3]);
const W={};D.weeks.forEach(w=>W[w.start]=w);
let lens=[],bad=[];
for(const d of D.days){const sc=S.build(d,W[d.week]);const say=sc.map(p=>p.say).join(' ');const n=S.koLen(say);lens.push(n);
 const m=say.match(/[0-9A-Za-z\u0590-\u05FF\u0370-\u03FF\u4E00-\u9FFF]/g); if(m) bad.push([d.date,[...new Set(m)].join(''), say.slice(Math.max(0,say.search(/[0-9A-Za-z\u0590-\u05FF\u0370-\u03FF\u4E00-\u9FFF]/)-30)).slice(0,80)]);}
lens.sort((a,b)=>a-b);console.log('min',lens[0],'p10',lens[Math.floor(lens.length*.1)],'median',lens[lens.length>>1],'p90',lens[Math.floor(lens.length*.9)],'max',lens[lens.length-1]);
console.log('bad',bad.length);bad.slice(0,30).forEach(b=>console.log(b.join(' | ')));
if(process.argv[4]){const d=D.days.find(x=>x.date===process.argv[4]);S.build(d,W[d.week]).forEach(p=>console.log('['+p.k+'] '+p.say+'\n'));}
