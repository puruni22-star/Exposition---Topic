// HTML의 그림을 Word에 넣을 png로 저장한다. 사용법: node shots.js <문서.html> <폴더>
const { chromium } = require('playwright'); const path = require('path'); const A = require('./art'); const C = require('./content');
(async () => { const [,, f, dir] = process.argv; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2.5 });
  await p.goto('file://' + path.resolve(f)); await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: 'nav,figcaption{display:none!important}figure>div,.houses{border-radius:0!important}.shot{max-width:660px}' });
  await p.locator('#houses').screenshot({ path: dir + '/houses.png' });
  for (const k of Object.keys(C.shots)) await p.locator(`#shot-${k}>div`).screenshot({ path: `${dir}/${k}.png` });
  const q = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await q.setContent(`<body style="margin:0;background:#dceaf6;height:1123px;position:relative;overflow:hidden"><div style="position:absolute;left:-40px;width:874px;bottom:66px">${A.street().replace('<svg', '<svg style="display:block;overflow:visible"')}</div><div style="position:absolute;bottom:0;left:0;right:0;height:68px;background:#17233f">`);
  await q.screenshot({ path: dir + '/cover.png' }); await b.close(); })();
