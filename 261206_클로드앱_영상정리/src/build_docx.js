// Word 문서 생성 (docx-js)
// 사용: node build_docx.js <출력경로.docx>
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType,
  ShadingType, BorderStyle, Footer, Header, PageNumber, TableLayoutType, PageBreak,
  VerticalAlign, ExternalHyperlink, TabStopType, LevelFormat,
} = require("docx");
const { meta, sections } = require("./content.js");

const FONT = "Malgun Gothic";
const C = {
  ink: "1F1E1C", ink2: "4A4740", mute: "8A857B", line: "E2DCD0", cream: "FAF8F4",
  accent: "C2603E", accentD: "9E4529", accentT: "F8EBE4",
  sage: "4F6B58", sageT: "EAF1EC", sky: "3E5C7E", skyT: "EAF0F6",
  dark: "262421", darkText: "F4EFE6", zebra: "FBF9F5",
};
const W = 9638; // A4, 좌우 여백 2cm 본문 폭(twip)
const f = { ascii: FONT, eastAsia: FONT, hAnsi: FONT, cs: FONT };

const run = (text, o = {}) => new TextRun({
  text, font: f, size: o.size || 21, bold: o.bold, italics: o.italics,
  color: o.color || C.ink, characterSpacing: o.spacing,
});
const runs = (text, o = {}) => String(text).split("\n").map((line, i) => new TextRun({
  text: line, break: i ? 1 : 0, font: f, size: o.size || 21, bold: o.bold, color: o.color || C.ink,
}));
const para = (children, o = {}) => new Paragraph({
  children, alignment: o.align || AlignmentType.JUSTIFIED,
  spacing: { before: o.before ?? 0, after: o.after ?? 160, line: o.line || 372 },
  keepNext: o.keepNext, keepLines: o.keepLines, indent: o.indent, border: o.border,
  pageBreakBefore: o.pageBreakBefore,
});

const bd = (color, size = 4) => ({ style: BorderStyle.SINGLE, size, color });
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const allBorders = (b) => ({ top: b, bottom: b, left: b, right: b });

function cell(children, o = {}) {
  return new TableCell({
    children,
    width: { size: o.width || W, type: WidthType.DXA },
    shading: o.fill ? { type: ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined,
    margins: o.margins || { top: 160, bottom: 160, left: 240, right: 240 },
    borders: o.borders || allBorders(none),
    verticalAlign: o.vAlign || VerticalAlign.TOP,
    columnSpan: o.span,
  });
}
function table(rows, widths, o = {}) {
  return new Table({
    rows, width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    layout: TableLayoutType.FIXED, borders: o.borders,
  });
}
const gap = (after = 120) => para([run("")], { after, line: 240 });

// ── 블록 렌더러 ───────────────────────────────────────
function box(title, text, fill, color, stripe) {
  const kids = [];
  if (title) kids.push(para([run(title, { bold: true, color, size: 21 })], { after: 80, align: AlignmentType.LEFT }));
  kids.push(para(runs(text, { size: 20, color: C.ink2 }), { after: 0, line: 348, align: AlignmentType.LEFT }));
  return [table([new TableRow({ cantSplit: true, children: [cell(kids, {
    fill, borders: { top: none, bottom: none, right: none, left: bd(stripe || color, 24) },
    margins: { top: 200, bottom: 200, left: 300, right: 300 },
  })] })], [W]), gap(160)];
}

function block(b, extra) {
  const acc = extra ? C.sage : C.accent;
  switch (b.t) {
    case "lead":
      return [para(runs(b.text, { size: 23, color: C.ink }), {
        line: 400, after: 240, indent: { left: 280 },
        border: { left: { style: BorderStyle.SINGLE, size: 18, color: C.accent, space: 14 } },
      })];
    case "p": return [para(runs(b.text))];
    case "h3":
      return [para([run("━  ", { color: acc, bold: true, size: 20 }), run(b.text, { bold: true, size: 25 })],
        { before: 280, after: 140, keepNext: true, align: AlignmentType.LEFT })];
    case "steps": {
      const rows = b.items.map(([h, d], i) => new TableRow({ cantSplit: true, children: [
        cell([para([run(String(i + 1), { bold: true, color: "FFFFFF", size: 22 })], { align: AlignmentType.CENTER, after: 0, line: 280 })],
          { width: 620, fill: C.ink, vAlign: VerticalAlign.CENTER, margins: { top: 120, bottom: 120, left: 60, right: 60 },
            borders: allBorders(bd("FFFFFF", 12)) }),
        cell([para([run(h, { bold: true, size: 21 })], { after: 40, align: AlignmentType.LEFT, line: 320 }),
              para(runs(d, { size: 19.5, color: C.ink2 }), { after: 0, line: 330, align: AlignmentType.LEFT })],
          { width: W - 620, fill: C.cream, margins: { top: 150, bottom: 150, left: 240, right: 240 },
            borders: allBorders(bd("FFFFFF", 12)) }),
      ] }));
      return [table(rows, [620, W - 620]), gap(160)];
    }
    case "bullets":
      return [...b.items.map((x) => new Paragraph({
        children: runs(x), numbering: { reference: "dots", level: 0 },
        spacing: { after: 80, line: 360 },
      })), gap(80)];
    case "prompt": {
      const kids = [
        para([run("●  ", { color: C.accent, size: 16 }), run(b.label, { color: "B7AFA2", size: 17, bold: true })], { after: 100, align: AlignmentType.LEFT, line: 280 }),
        para(runs(b.text, { size: 21, color: C.darkText }), { after: 0, line: 380, align: AlignmentType.LEFT }),
      ];
      return [table([new TableRow({ cantSplit: true, children: [cell(kids, { fill: C.dark, margins: { top: 220, bottom: 240, left: 320, right: 320 } })] })], [W]), gap(180)];
    }
    case "note": {
      const sty = { key: [C.accentT, C.accentD, C.accent, "★ "], info: [C.skyT, C.sky, C.sky, "ⓘ "], tip: [C.sageT, C.sage, C.sage, "✎ "] }[b.kind];
      return box(sty[3] + b.title, b.text, sty[0], sty[1], sty[2]);
    }
    case "stats": {
      const n = b.items.length, w = Math.floor(W / n);
      const row = new TableRow({ cantSplit: true, children: b.items.map(([v, l]) => cell([
        para([run(v, { bold: true, size: n > 3 ? 26 : 30, color: C.accent })], { align: AlignmentType.CENTER, after: 40, line: 300 }),
        para([run(l, { size: 17, color: C.mute })], { align: AlignmentType.CENTER, after: 0, line: 280 }),
      ], { width: w, fill: C.cream, vAlign: VerticalAlign.CENTER, margins: { top: 220, bottom: 220, left: 100, right: 100 },
        borders: allBorders(bd("FFFFFF", 18)) })) });
      return [table([row], Array(n).fill(w)), gap(180)];
    }
    case "compare": {
      const w1 = 4300, wa = W - 8600;
      const side = ([h, items], fill, col, border) => cell([
        para([run(h, { bold: true, size: 19, color: col })], { after: 80, align: AlignmentType.LEFT, line: 300 }),
        ...items.map((x) => para([run("·  ", { color: col, bold: true }), run(x, { size: 19.5, color: C.ink2 })], { after: 40, align: AlignmentType.LEFT, line: 330 })),
      ], { width: w1, fill, borders: allBorders(border), margins: { top: 200, bottom: 200, left: 260, right: 200 } });
      return [table([new TableRow({ cantSplit: true, children: [
        side(b.left, "F1EEE8", C.mute, bd("F1EEE8")),
        cell([para([run("→", { bold: true, size: 32, color: C.accent })], { align: AlignmentType.CENTER, after: 0 })],
          { width: wa, vAlign: VerticalAlign.CENTER, margins: { top: 0, bottom: 0, left: 0, right: 0 } }),
        side(b.right, "FFFFFF", C.accent, bd(C.accent, 12)),
      ] })], [w1, wa, w1]), gap(180)];
    }
    case "table": {
      const n = b.head.length;
      const widths = n === 3 ? [1500, (W - 1500) / 2, (W - 1500) / 2] : n === 2 ? [Math.round(W * 0.42), W - Math.round(W * 0.42)] : Array(n).fill(W / n);
      const head = extra ? C.sage : C.ink;
      const line = { top: bd(C.line), bottom: bd(C.line), left: none, right: none };
      const rows = [
        new TableRow({ tableHeader: true, cantSplit: true, children: b.head.map((h, i) => cell([para([run(h, { bold: true, size: 18.5, color: "FFFFFF" })], { after: 0, align: AlignmentType.LEFT, line: 300 })],
          { width: widths[i], fill: head, borders: allBorders(none), margins: { top: 130, bottom: 130, left: 200, right: 200 } })) }),
        ...b.rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell([para([run(c, { size: 19, bold: i === 0 && n === 3, color: i === 0 ? C.ink : C.ink2 })], { after: 0, align: AlignmentType.LEFT, line: 320 })],
          { width: widths[i], fill: ri % 2 ? C.zebra : "FFFFFF", borders: line, margins: { top: 130, bottom: 130, left: 200, right: 200 } })) })),
      ];
      return [table(rows, widths), gap(180)];
    }
    case "quote":
      return [para([run("“ ", { bold: true, size: 30, color: acc }), ...runs(b.text, { bold: true, size: 24, color: C.ink })], {
        before: 160, after: 260, line: 420, indent: { left: 360, right: 360 }, align: AlignmentType.LEFT,
        border: { left: { style: BorderStyle.SINGLE, size: 24, color: acc, space: 16 } },
      })];
    case "check":
      return [...b.items.map((x) => para([run("☐  ", { size: 22, color: C.sage }), run(x, { size: 20.5 })], { after: 90, line: 340, align: AlignmentType.LEFT, indent: { left: 200 } })), gap(80)];
    case "glossary": {
      const w1 = 2600;
      const rows = b.items.map(([k, v], i) => new TableRow({ cantSplit: true, children: [
        cell([para([run(k, { bold: true, size: 19.5 })], { after: 0, align: AlignmentType.LEFT, line: 320 })],
          { width: w1, fill: i % 2 ? C.zebra : "FFFFFF", borders: { top: bd(C.line), bottom: bd(C.line), left: none, right: none }, margins: { top: 130, bottom: 130, left: 200, right: 160 } }),
        cell([para([run(v, { size: 19, color: C.ink2 })], { after: 0, align: AlignmentType.LEFT, line: 320 })],
          { width: W - w1, fill: i % 2 ? C.zebra : "FFFFFF", borders: { top: bd(C.line), bottom: bd(C.line), left: none, right: none }, margins: { top: 130, bottom: 130, left: 160, right: 200 } }),
      ] }));
      return [table(rows, [w1, W - w1]), gap(160)];
    }
    default: throw new Error("unknown block " + b.t);
  }
}

// ── 표지 ─────────────────────────────────────────────
function cover() {
  const inner = [
    para([run(meta.kicker.toUpperCase(), { bold: true, size: 18, color: "F0B49C", spacing: 40 })], { after: 520, align: AlignmentType.LEFT }),
    para([run("클로드가", { bold: true, size: 64, color: C.darkText })], { after: 0, line: 820, align: AlignmentType.LEFT }),
    para([run("스타트업 1,000개", { bold: true, size: 64, color: "F0956F" }), run("를", { bold: true, size: 64, color: C.darkText })], { after: 0, line: 820, align: AlignmentType.LEFT }),
    para([run("죽였다?", { bold: true, size: 64, color: C.darkText })], { after: 360, line: 820, align: AlignmentType.LEFT }),
    para([run(meta.subtitle, { size: 24, color: "D9D2C5" })], { after: 1400, line: 400, align: AlignmentType.LEFT }),
    para([run("원본 영상   ", { size: 18, color: "B7AFA2" }), run(meta.source, { size: 18, color: C.darkText, bold: true })], { after: 60, align: AlignmentType.LEFT }),
    para([run("정리 일자   ", { size: 18, color: "B7AFA2" }), run(meta.date, { size: 18, color: C.darkText, bold: true })], { after: 60, align: AlignmentType.LEFT }),
    para([run("읽는 시간   ", { size: 18, color: "B7AFA2" }), run(meta.readTime, { size: 18, color: C.darkText, bold: true })], { after: 0, align: AlignmentType.LEFT }),
  ];
  return [
    gap(600),
    table([new TableRow({ children: [cell(inner, { fill: C.dark, margins: { top: 900, bottom: 900, left: 700, right: 700 },
      borders: { top: bd(C.accent, 48), bottom: none, left: none, right: none } })] })], [W]),
    gap(400),
    para([run(meta.sourceTitle, { size: 17, color: C.mute })], { align: AlignmentType.LEFT, after: 40 }),
    para([new ExternalHyperlink({ link: meta.url, children: [new TextRun({ text: meta.url, font: f, size: 17, color: C.accent, underline: {} })] })], { align: AlignmentType.LEFT, after: 0 }),
  ];
}

// ── 목차 ─────────────────────────────────────────────
function toc() {
  const out = [
    para([run("CONTENTS", { bold: true, size: 18, color: C.mute, spacing: 40 })], { pageBreakBefore: true, after: 120, align: AlignmentType.LEFT }),
    para([run("차례", { bold: true, size: 40 })], { after: 360, align: AlignmentType.LEFT }),
  ];
  const rows = sections.map((s) => new TableRow({ cantSplit: true, children: [
    cell([para([run(s.num, { bold: true, size: 24, color: s.id === "ministry" ? C.sage : C.accent })], { after: 0, align: AlignmentType.LEFT, line: 300 })],
      { width: 1000, borders: { bottom: bd(C.line), top: none, left: none, right: none }, margins: { top: 170, bottom: 170, left: 60, right: 60 } }),
    cell([para([run(s.title, { size: 22, bold: true })], { after: 0, align: AlignmentType.LEFT, line: 300 }),
          para([run(s.kicker, { size: 16, color: C.mute })], { after: 0, align: AlignmentType.LEFT, line: 260 })],
      { width: W - 1000, borders: { bottom: bd(C.line), top: none, left: none, right: none }, margins: { top: 170, bottom: 170, left: 60, right: 60 } }),
  ] }));
  out.push(table(rows, [1000, W - 1000]), gap(400));
  out.push(...box("읽기 전에", meta.editorNote, "F3EFE7", C.ink2, C.mute));
  return out;
}

// ── 장(章) ───────────────────────────────────────────
function section(s) {
  const extra = s.id === "ministry";
  const acc = extra ? C.sage : C.accent;
  const head = [
    para([run(s.kicker.toUpperCase(), { bold: true, size: 17, color: C.mute, spacing: 30 })], { pageBreakBefore: true, after: 60, align: AlignmentType.LEFT, keepNext: true }),
    new Paragraph({
      children: [run(s.num + "   ", { bold: true, size: 44, color: acc }), run(s.title, { bold: true, size: 34 })],
      spacing: { after: 320, line: 560 }, keepNext: true,
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: acc, space: 10 } },
    }),
  ];
  return [...head, ...s.blocks.flatMap((b) => block(b, extra))];
}

const header = new Header({ children: [new Paragraph({
  tabStops: [{ type: TabStopType.RIGHT, position: W }],
  children: [run("Claude 앱 안내서", { size: 15, color: C.mute, bold: true }), run("\t" + meta.source + " 영상 정리", { size: 15, color: C.mute })],
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 6 } },
})] });
const footer = new Footer({ children: [new Paragraph({
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ children: ["— ", PageNumber.CURRENT, " —"], font: f, size: 16, color: C.mute })],
})] });

const doc = new Document({
  creator: "지석교회",
  title: meta.title,
  description: meta.subtitle,
  styles: { default: { document: { run: { font: f, size: 21, color: C.ink } } } },
  numbering: { config: [{ reference: "dots", levels: [{ level: 0, format: LevelFormat.BULLET, text: "●",
    alignment: AlignmentType.LEFT, style: { run: { color: C.accent, size: 12 }, paragraph: { indent: { left: 440, hanging: 300 } } } }] }] },
  sections: [
    { properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      children: cover() },
    { properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1300, left: 1134, right: 1134, header: 700, footer: 600 },
      pageNumbers: { start: 1 } } },
      headers: { default: header }, footers: { default: footer },
      children: [...toc(), ...sections.flatMap(section),
        para([run("")], { after: 400 }),
        para([run("원본 영상 · 「" + meta.sourceTitle + "」", { size: 16, color: C.mute })], { align: AlignmentType.CENTER, after: 20 }),
        para([run(meta.source + " · " + meta.url, { size: 16, color: C.mute })], { align: AlignmentType.CENTER, after: 20 }),
        para([run("이 문서는 영상 내용을 읽기 쉽게 재구성한 해설본입니다.", { size: 16, color: C.mute })], { align: AlignmentType.CENTER, after: 0 }),
      ] },
  ],
});

const out = process.argv[2] || "out.docx";
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log("written", out); });
