const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const errs=[];
 const p=await b.newPage({viewport:{width:412,height:900},deviceScaleFactor:1});
 p.on('pageerror',e=>errs.push('ERR '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text());});
 const url='file://'+process.argv[2];
 await p.goto(url+'#2027-02-05'); await p.waitForTimeout(500);
 await p.screenshot({path:process.argv[3]+'/s_qt.png',fullPage:true});
 await p.click('#showscript'); await p.waitForTimeout(200);
 await p.screenshot({path:process.argv[3]+'/s_player.png',clip:await (await p.$('#player')).boundingBox()});
 await p.fill('#q0','테스트 묵상'); await p.click('#done'); await p.waitForTimeout(300);
 for(const t of ['mem','pray','plan','jr']){ await p.click(`nav.tabs button[data-t=${t}]`); await p.waitForTimeout(300); await p.screenshot({path:process.argv[3]+`/s_${t}.png`}); }
 await p.click('#searchb'); await p.fill('#sq','목자'); await p.waitForTimeout(300); await p.screenshot({path:process.argv[3]+'/s_search.png'});
 await p.keyboard.press('Escape'); await p.click('#modal',{position:{x:5,y:5}});
 await p.click('#darkb'); await p.click('nav.tabs button[data-t=qt]'); await p.waitForTimeout(300); await p.screenshot({path:process.argv[3]+'/s_dark.png'});
 // iterate every day for render errors
 const n=await p.evaluate(()=>{let bad=[];const sel=document.querySelector('#daysel');const N=sel.options.length;return N;});
 for(let i=0;i<n;i++){ await p.evaluate(i=>{const s=document.querySelector('#daysel');s.value=String(i);s.dispatchEvent(new Event('change'));},i); }
 console.log('days',n,'errors',errs.length, errs.slice(0,5).join('\n'));
 await b.close();
})();
