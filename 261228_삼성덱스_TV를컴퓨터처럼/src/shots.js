// HTML의 도식을 Word에 넣을 그림으로 저장한다.
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2.5 });
  await p.goto('file://' + path.resolve(process.argv[2])); await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: 'nav{display:none!important}figcaption{font-size:20px!important}' });
  for (const id of ['scene', 'compare', 'quick']) await p.locator('#' + id).screenshot({ path: `${process.argv[3]}/${id}.png` });
  const q = await b.newPage({ viewport: { width: 80, height: 113 } }); await q.setContent('<body style="background:#dfe6ff">'); await q.screenshot({ path: process.argv[3] + '/cover.png' });
  await b.close(); })();
