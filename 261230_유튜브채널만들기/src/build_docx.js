// 사용법: node build_docx.js <출력.docx> <그림 폴더(shots.js가 만든 png)>
const fs = require('fs'); const D = require('docx'); const C = require('./content');
const [,, out, dir] = process.argv;
const F = 'Malgun Gothic', INK = '17233F', MID = '4D5A72', ACC = 'C93F28', LINE = 'D3DBE6', MIST = 'EEF4FA', W = 9354;
const NOTE = { tip: ['FFF6DC', '775300'], warn: ['FDEEEA', 'AB321D'], edit: [MIST, ACC] };
const none = { style: 'none', size: 0, color: 'auto' }, NB = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
const rule = (c = LINE, size = 4) => ({ style: 'single', size, color: c });
const runs = (s, o = {}) => s.split(/\*\*/).map((t, i) => t && new D.TextRun({ text: t, ...o, bold: i % 2 ? true : o.bold })).filter(Boolean);
const P = (s, o = {}, ro = {}) => new D.Paragraph({ children: typeof s === 'string' ? runs(s, ro) : s, ...o });
const H = (s, l, o = {}) => new D.Paragraph({ children: s, heading: l, ...o });
const link = (t, url, o = {}) => new D.ExternalHyperlink({ link: url, children: [new D.TextRun({ text: t, color: ACC, underline: {}, ...o })] });
const inner = (t, a, o = {}) => new D.InternalHyperlink({ anchor: a, children: [new D.TextRun({ text: t, color: ACC, underline: {}, ...o })] });
const png = (n, w, alt) => { const b = fs.readFileSync(`${dir}/${n}.png`); return new D.ImageRun({ type: 'png', data: b, transformation: { width: w, height: Math.round(w * b.readUInt32BE(20) / b.readUInt32BE(16)) }, altText: { name: n, title: n, description: alt } }); };
const cell = (kids, w, o = {}) => new D.TableCell({ children: kids, width: { size: w, type: 'dxa' }, ...o });
const box = (kids, fill) => new D.Table({ width: { size: W, type: 'dxa' }, columnWidths: [W], borders: NB, rows: [new D.TableRow({ cantSplit: true, children: [cell(kids, W, { shading: { type: 'clear', fill }, margins: { top: 170, bottom: 170, left: 260, right: 260 } })] })] });
const gap = (n = 160) => P('', { spacing: { before: 0, after: 0, line: n, lineRule: 'exact' } });
let stepRef = 0;
function table({ head, rows, w }) {
  const cw = w.map(x => Math.round(W * x / 100)); cw[cw.length - 1] += W - cw.reduce((a, b) => a + b);
  const m = { top: 90, bottom: 90, left: 60, right: 120 }, sp = { spacing: { before: 0, after: 0, line: 300 } };
  return new D.Table({ width: { size: W, type: 'dxa' }, columnWidths: cw, borders: { ...NB, top: rule(INK, 12), bottom: rule(INK, 12), insideHorizontal: rule() },
    rows: [new D.TableRow({ tableHeader: true, cantSplit: true, children: head.map((h, i) => cell([P(h, { ...sp, keepNext: true }, { bold: true, size: 20 })], cw[i], { margins: m, shading: { type: 'clear', fill: MIST } })) }),
      ...rows.map((R, k) => new D.TableRow({ cantSplit: true, children: R.map((c, i) => cell([P(c, { ...sp, keepNext: k < rows.length - 1 }, i ? { size: 20 } : { size: 20, bold: true, color: ACC })], cw[i], { margins: m })) }))] });
}
function block(b) {
  if (b.p) return [P(b.p)];
  if (b.h) return [H(runs(b.h), 'Heading2')];
  const fig = (n, w, alt, cap) => [P([png(n, w, alt)], { alignment: 'center', keepNext: true, spacing: { before: 160, after: 60, line: 240, lineRule: 'auto' } }), P(cap, { alignment: 'center', spacing: { before: 0, after: 220 } }, { size: 19, color: MID })];
  if (b.houses) return fig('houses', 600, C.houses.alt, C.houses.cap);
  if (b.shot) return fig(b.shot, 500, C.shots[b.shot].alt, C.shots[b.shot].cap);
  if (b.list) return b.list.map((x, i) => P(x, { keepNext: i < b.list.length - 1, numbering: { reference: 'dot', level: 0 }, spacing: { before: 0, after: 40 } }));
  if (b.steps) { stepRef++; return b.steps.flatMap(([t, x], i) => [P(t, { numbering: { reference: 'step', level: 0, instance: stepRef }, keepNext: true, spacing: { before: i ? 120 : 60, after: 0 } }, { bold: true }), P(x, { indent: { left: 480 }, keepLines: true, spacing: { before: 0, after: 60 } }, { color: MID })]); }
  if (b.table) return [gap(100), table(b.table), gap(200)];
  if (b.note) { const [bg, fg] = NOTE[b.note]; const s = { spacing: { before: 0, after: 30 }, keepNext: true };
    return [gap(), box([P(C.noteLabel[b.note] + (b.edit ? ' · 편집자 보충' : ''), s, { bold: true, size: 18, color: fg }), P(b.t, s, { bold: true }), P(b.x, { spacing: { before: 0, after: 0 } }, { size: 21 })], bg), gap()]; }
  if (b.check) return b.check.flatMap(([t, L]) => [H(runs(t), 'Heading2', { spacing: { before: 220, after: 60 } }), ...L.map((x, i) => P([new D.CheckBox({ checked: false, checkedState: { value: '2611', font: 'Segoe UI Symbol' }, uncheckedState: { value: '2610', font: 'Segoe UI Symbol' } }), new D.TextRun('  ' + x)], { spacing: { before: 40, after: 40 }, keepNext: i < L.length - 1, border: { bottom: { ...rule(), space: 3 }, between: { ...rule(), space: 3 } } }))]);
  if (b.gloss) return [gap(), table({ w: [24, 76], head: ['용어', '뜻'], rows: b.gloss }), gap(120)];
  if (b.refs) return b.refs.map(([a, u]) => P([link(a, u)], { numbering: { reference: 'dot', level: 0 }, spacing: { before: 0, after: 40 } }));
  throw Error(JSON.stringify(b));
}
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const chapter = c => [H([new D.Bookmark({ id: c.id, children: [...(c.num ? [new D.TextRun({ text: c.num + '  ', color: ACC })] : []), new D.TextRun(c.title)] })], 'Heading1', ['overview', 'split', 'google', 'next', 'check', 'terms'].includes(c.id) ? { pageBreakBefore: true } : { spacing: { before: 760, after: 100 }, border: { top: { ...rule(INK, 18), space: 14 } } }),
  ...(c.at ? [P([link(`영상 ${mmss(c.at)}부터 보기`, `${C.video}?t=${c.at}`, { size: 19 })], { keepNext: true, spacing: { before: 0, after: 200 } })] : []), ...c.blocks.flatMap(block)];
// 표지: 하늘색 면과 집들이 늘어선 거리
const CW = 11906, CH = 16838;
const w = (s, size, o = {}, po = {}) => P(s, po, { size, ...o });
const cover = [
  new D.Paragraph({ spacing: { before: 0, after: 1300, line: 240, lineRule: 'auto' }, children: [new D.ImageRun({ type: 'png', data: fs.readFileSync(dir + '/cover.png'), transformation: { width: 794, height: 1123 }, altText: { name: 'cover', title: 'cover', description: '집들이 늘어선 거리. 집마다 재생 단추가 있는 창이 켜져 있다.' },
    floating: { horizontalPosition: { relative: 'page', offset: 0 }, verticalPosition: { relative: 'page', offset: 0 }, behindDocument: true, wrap: { type: D.TextWrappingType.NONE } } })] }),
  w(C.title, 96, { bold: true }, { heading: 'Title', spacing: { before: 0, after: 400, line: 288 } }),
  w(C.subtitle, 32, { bold: true, color: ACC }, { spacing: { before: 180, after: 420 } }),
  w(C.lead, 23, {}, { spacing: { before: 0, after: 420, line: 400 }, indent: { right: 500 } }),
  w(C.source, 18, { color: MID }, { spacing: { before: 0, after: 0, line: 300 }, indent: { right: 900 } }),
];
const toc = [P('차례', { spacing: { before: 0, after: 260 } }, { bold: true, size: 40 }),
  ...C.chapters.map(c => P([inner((c.num ? c.num + '.  ' : '') + c.title, c.id, { color: INK, underline: { type: 'none' }, bold: !!c.num, size: 24 })], { spacing: { before: 90, after: 90 }, border: { bottom: { ...rule(), space: 7 }, between: { ...rule(), space: 7 } } })),
  P('제목을 누르면 해당 장으로 이동합니다. (Word에서는 Ctrl 키를 누른 채 클릭)', { spacing: { before: 200 } }, { size: 19, color: MID })];
const hs = (size, before, after, color = INK) => ({ run: { font: F, size, bold: true, color }, paragraph: { spacing: { before, after, line: 300 }, keepNext: true } });
const doc = new D.Document({
  title: `${C.title}: ${C.subtitle}`, creator: '', description: C.source,
  styles: { default: { document: { run: { font: { ascii: F, hAnsi: F, eastAsia: F, cs: F }, size: 22, color: INK, language: { value: 'ko-KR', eastAsia: 'ko-KR' } }, paragraph: { spacing: { before: 0, after: 140, line: 360 } } }, title: hs(76, 0, 0), heading1: hs(40, 0, 100), heading2: hs(27, 320, 100, INK) } },
  numbering: { config: [
    { reference: 'step', levels: [{ level: 0, format: 'decimal', text: '%1', alignment: 'left', style: { run: { bold: true, color: ACC, size: 26 }, paragraph: { indent: { left: 480, hanging: 480 } } } }] },
    { reference: 'dot', levels: [{ level: 0, format: 'bullet', text: '•', alignment: 'left', style: { run: { color: ACC }, paragraph: { indent: { left: 400, hanging: 280 } } } }] }] },
  sections: [
    { properties: { page: { size: { width: CW, height: CH }, margin: { top: 1276, bottom: 800, left: 1276, right: 1276, header: 0, footer: 0 } } }, children: cover },
    { properties: { page: { size: { width: CW, height: CH }, margin: { top: 1360, bottom: 1240, left: 1276, right: 1276, header: 640, footer: 600 }, pageNumbers: { start: 1 } } },
      headers: { default: new D.Header({ children: [P(C.title, { spacing: { after: 0 } }, { size: 17, color: MID })] }) },
      footers: { default: new D.Footer({ children: [new D.Paragraph({ alignment: 'right', spacing: { after: 0 }, children: [new D.TextRun({ children: [D.PageNumber.CURRENT], size: 18, color: MID })] })] }) },
      children: [...toc, ...C.chapters.flatMap(chapter)] }],
});
D.Packer.toBuffer(doc).then(b => fs.writeFileSync(out, b));
