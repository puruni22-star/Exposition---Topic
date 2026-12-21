const {chromium}=require('playwright');
(async()=>{
 const f='file://'+process.argv[2], out=process.argv[3];
 const b=await chromium.launch(); const errs=[];
 for(const [name,vp] of [['mobile',{width:390,height:844}],['desk',{width:1280,height:900}]]){
  const p=await b.newPage({viewport:vp,deviceScaleFactor:1});
  p.on('pageerror',e=>errs.push(name+' ERR '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(name+' CON '+m.text());});
  await p.goto(f,{waitUntil:'networkidle'}); await p.waitForTimeout(400);
  await p.screenshot({path:`${out}/w_${name}_cover.png`});
  const ids=await p.$$eval('#navs a',a=>a.map(x=>x.dataset.t));
  for(const id of ids){
    await p.click(`#navs a[data-t="${id}"]`); await p.waitForTimeout(3500);
    const r=await p.evaluate(id=>{const s=document.getElementById(id).getBoundingClientRect();const on=document.querySelector('#navs a.on');return {top:Math.round(s.top),on:on&&on.dataset.t,label:on&&on.textContent};},id);
    console.log(name,id,JSON.stringify(r));
    if(name==='mobile'&&id==='d0120') await p.screenshot({path:`${out}/w_mobile_wed.png`});
    if(name==='desk'&&id==='d0118') await p.screenshot({path:`${out}/w_desk_mon.png`});
  }
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  console.log(name,'horizontal overflow',ov);
  if(name==='desk') await p.screenshot({path:`${out}/w_desk_full.png`,fullPage:true});
 }
 console.log('errors',errs.length,errs.join('\n')); await b.close();
})();
