// 사용법: node test.js  (내비게이션 이동·오버플로·오류 점검, 화면 캡처)
const {chromium}=require('playwright'),path=require('path');const out=process.argv[2]||'/tmp';
(async()=>{const b=await chromium.launch();const f='file://'+path.resolve(__dirname,'../261228_지석교회_성탄후제1주간_매일묵상집.html');let bad=0;
await Promise.all([['m',390,844],['s',360,740],['d',1200,900]].map(async([n,w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto(f,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
 await p.screenshot({path:`${out}/${n}_cover.png`});
 for(const t of await p.$$eval('#navs a',a=>a.map(x=>x.dataset.t))){await p.click(`#navs a[data-t=${t}]`);await p.waitForTimeout(1800);
  const r=await p.evaluate(t=>{const s=document.getElementById(t).getBoundingClientRect().top,nv=document.querySelector('nav.top').getBoundingClientRect(),on=[...document.querySelectorAll('#navs a.on')].map(a=>a.dataset.t+'|'+a.textContent),a=document.querySelector('#navs a.on').getBoundingClientRect();return{gap:Math.round(s-nv.bottom),navTop:nv.top,on,vis:a.left>=0&&a.right<=innerWidth+1,end:innerHeight+scrollY>=document.documentElement.scrollHeight-2}},t);
  const ok=r.navTop===0&&r.vis&&r.on.length===1&&r.on[0].startsWith(t+'|')&&(t==='cover'||r.end||(r.gap>=0&&r.gap<60));if(!ok)bad++;console.log(n,ok?'OK':'FAIL',JSON.stringify(r));
  if(w!==360)await p.screenshot({path:`${out}/${n}_${t}.png`});}
 const links=await p.$$eval('a[href^="#"]',a=>a.filter(x=>!document.querySelector(x.getAttribute('href'))).length);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 console.log(n,'errors',er,'brokenLinks',links,'overflow',ov);if(er.length||links||ov>0)bad++;
 if(n!=='s')await p.screenshot({path:`${out}/${n}_full.png`,fullPage:true});
 if(n==='d')await p.pdf({path:`${out}/p.pdf`,preferCSSPageSize:true,printBackground:true});}));
await b.close();console.log(bad?'FAILED '+bad:'ALL PASS');process.exit(bad?1:0)})();
