# -*- coding: utf-8 -*-
"""Word(.docx) 가이드 생성: python3 src/build_docx.py <출력.docx>"""
import os
import re
import sys

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content as C  # noqa: E402

FONT = "맑은 고딕"
INK = RGBColor(0x1F, 0x23, 0x2B)
NAVY = RGBColor(0x14, 0x23, 0x3F)
ACCENT = RGBColor(0xD9, 0x5D, 0x39)
MUTED = RGBColor(0x6B, 0x72, 0x80)
HEX = {"navy": "14233F", "accent": "D95D39", "soft": "F4F1EC", "line": "E3DED6",
       "tip": "EAF4F1", "tipb": "2F8F7A", "note": "EEF2F8", "noteb": "3B5B92",
       "warn": "FCEFEA", "warnb": "D95D39", "head": "14233F", "zebra": "FAF8F5"}


def set_font(run, size=None, bold=None, color=None, font=FONT):
    run.font.name = font
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.append(rfonts)
    for k in ("w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"):
        rfonts.set(qn(k), font)
    if size:
        run.font.size = Pt(size)
    if bold is not None:
        run.font.bold = bold
    if color is not None:
        run.font.color.rgb = color


def rich(par, text, size=10.5, color=INK, bold_color=None):
    """**굵게** 표기를 처리해 문단에 런을 추가한다."""
    for i, part in enumerate(re.split(r"\*\*(.+?)\*\*", text)):
        if not part:
            continue
        r = par.add_run(part)
        bold = i % 2 == 1
        set_font(r, size, bold, (bold_color or NAVY) if bold else color)
    return par


def spacing(par, before=0, after=6, line=1.5):
    pf = par.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = line


def shade(cell, hex_fill):
    tcpr = cell._element.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_fill)
    tcpr.append(shd)


def cell_borders(cell, **edges):
    """edges: top/left/bottom/right=(size, hex) 또는 None(없음)"""
    tcpr = cell._element.get_or_add_tcPr()
    b = OxmlElement("w:tcBorders")
    for edge in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{edge}")
        spec = edges.get(edge)
        if spec:
            el.set(qn("w:val"), "single")
            el.set(qn("w:sz"), str(spec[0]))
            el.set(qn("w:color"), spec[1])
        else:
            el.set(qn("w:val"), "nil")
        b.append(el)
    tcpr.append(b)


def cell_margins(cell, top=120, bottom=120, left=180, right=180):
    tcpr = cell._element.get_or_add_tcPr()
    m = OxmlElement("w:tcMar")
    for k, v in (("top", top), ("bottom", bottom), ("start", left), ("end", right),
                 ("left", left), ("right", right)):
        el = OxmlElement(f"w:{k}")
        el.set(qn("w:w"), str(v))
        el.set(qn("w:type"), "dxa")
        m.append(el)
    tcpr.append(m)


def set_widths(t, cms):
    """표 열 너비를 고정한다 (Word·LibreOffice 공통)."""
    t.autofit = False
    tblpr = t._tbl.tblPr
    lay = OxmlElement("w:tblLayout"); lay.set(qn("w:type"), "fixed"); tblpr.append(lay)
    tw = tblpr.find(qn("w:tblW"))
    if tw is None:
        tw = OxmlElement("w:tblW"); tblpr.append(tw)
    tw.set(qn("w:w"), str(int(sum(cms) * 567))); tw.set(qn("w:type"), "dxa")
    for gc, cm in zip(t._tbl.tblGrid.findall(qn("w:gridCol")), cms):
        gc.set(qn("w:w"), str(int(cm * 567)))
    for row in t.rows:
        for c, cm in zip(row.cells, cms):
            c.width = Cm(cm)


def no_split(row):
    trpr = row._tr.get_or_add_trPr()
    el = OxmlElement("w:cantSplit")
    trpr.append(el)


def repeat_header(row):
    trpr = row._tr.get_or_add_trPr()
    el = OxmlElement("w:tblHeader")
    trpr.append(el)


def keep_next(par):
    par.paragraph_format.keep_with_next = True


def add_field(par, instr, size=8.5, color=MUTED):
    r = par.add_run()
    set_font(r, size, False, color)
    f1 = OxmlElement("w:fldChar"); f1.set(qn("w:fldCharType"), "begin")
    it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = instr
    f2 = OxmlElement("w:fldChar"); f2.set(qn("w:fldCharType"), "end")
    r._element.append(f1); r._element.append(it); r._element.append(f2)


def rule(doc, color="D95D39", size=18, width_cm=2.2, after=10):
    """짧은 강조선 (1칸 표의 아래 테두리)"""
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.LEFT
    c = t.cell(0, 0)
    set_widths(t, [width_cm])
    cell_borders(c, bottom=(size, color))
    p = c.paragraphs[0]
    spacing(p, 0, 0, 1.0)
    p.paragraph_format.line_spacing = Pt(2)
    gap = doc.add_paragraph()
    spacing(gap, 0, after, 1.0)


# ── 블록 렌더러 ───────────────────────────────────────────

def h2(doc, text):
    p = doc.add_paragraph()
    spacing(p, 16, 6, 1.3)
    keep_next(p)
    r = p.add_run("▍")
    set_font(r, 12, True, ACCENT)
    r = p.add_run(" " + text)
    set_font(r, 13, True, NAVY)


def para(doc, text):
    p = doc.add_paragraph()
    spacing(p, 0, 8, 1.65)
    rich(p, text)


def bullets(doc, items):
    for it in items:
        p = doc.add_paragraph()
        spacing(p, 0, 4, 1.6)
        p.paragraph_format.left_indent = Cm(0.6)
        p.paragraph_format.first_line_indent = Cm(-0.45)
        r = p.add_run("•  ")
        set_font(r, 10.5, True, ACCENT)
        rich(p, it)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def steps(doc, items):
    t = doc.add_table(rows=0, cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    for i, it in enumerate(items, 1):
        row = t.add_row()
        no_split(row)
        a, b = row.cells
        a.width, b.width = Cm(1.3), Cm(14.6)
        for c in (a, b):
            cell_borders(c, bottom=(4, HEX["line"]) if i < len(items) else None)
            cell_margins(c, 90, 90, 100, 120)
        pa = a.paragraphs[0]
        pa.alignment = WD_ALIGN_PARAGRAPH.CENTER
        spacing(pa, 0, 0, 1.2)
        r = pa.add_run(f"{i:02d}")
        set_font(r, 12, True, ACCENT)
        pb = b.paragraphs[0]
        spacing(pb, 0, 0, 1.55)
        rich(pb, it)
    set_widths(t, [1.4, 14.8])
    gap = doc.add_paragraph()
    spacing(gap, 0, 6, 1.0)


WIDTHS = {2: [4.6, 11.6], 3: [3.6, 5.0, 7.6], 4: [2.4, 5.2, 4.2, 4.4]}


def table(doc, head, rows):
    t = doc.add_table(rows=1, cols=len(head))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    hr = t.rows[0]
    repeat_header(hr)
    for i, h in enumerate(head):
        c = hr.cells[i]
        shade(c, HEX["head"])
        cell_borders(c)
        cell_margins(c, 100, 100, 140, 140)
        p = c.paragraphs[0]
        spacing(p, 0, 0, 1.3)
        r = p.add_run(h)
        set_font(r, 9.5, True, RGBColor(0xFF, 0xFF, 0xFF))
    for ri, row in enumerate(rows):
        cells = t.add_row()
        no_split(cells)
        for i, val in enumerate(row):
            c = cells.cells[i]
            if ri % 2 == 1:
                shade(c, HEX["zebra"])
            cell_borders(c, bottom=(4, HEX["line"]))
            cell_margins(c, 90, 90, 140, 140)
            p = c.paragraphs[0]
            spacing(p, 0, 0, 1.4)
            if i == 0:
                r = p.add_run(val)
                set_font(r, 9.5, True, NAVY)
            else:
                rich(p, val, size=9.5)
    set_widths(t, WIDTHS[len(head)])
    gap = doc.add_paragraph()
    spacing(gap, 0, 6, 1.0)


def callout(doc, kind, title, text):
    label = {"tip": "TIP", "note": "NOTE", "warn": "CAUTION"}[kind]
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = t.cell(0, 0)
    no_split(t.rows[0])
    shade(c, HEX[kind])
    cell_borders(c, left=(24, HEX[kind + "b"]))
    cell_margins(c, 160, 160, 260, 220)
    p = c.paragraphs[0]
    spacing(p, 0, 3, 1.3)
    r = p.add_run(label + "   ")
    color = RGBColor.from_string(HEX[kind + "b"])
    set_font(r, 8, True, color)
    r = p.add_run(title)
    set_font(r, 10.5, True, NAVY)
    p2 = c.add_paragraph()
    spacing(p2, 0, 0, 1.55)
    rich(p2, text, size=10)
    set_widths(t, [16.2])
    gap = doc.add_paragraph()
    spacing(gap, 0, 6, 1.0)


def render(doc, blocks):
    for b in blocks:
        kind = b[0]
        if kind == "p":
            para(doc, b[1])
        elif kind == "h":
            h2(doc, b[1])
        elif kind == "steps":
            steps(doc, b[1])
        elif kind == "bullets":
            bullets(doc, b[1])
        elif kind == "table":
            table(doc, b[1], b[2])
        elif kind in ("tip", "note", "warn"):
            callout(doc, kind, b[1], b[2])


def page_break(doc):
    p = doc.add_paragraph()
    spacing(p, 0, 0, 1.0)
    p.add_run().add_break(WD_BREAK.PAGE)


def chapter_opener(doc, num, kicker, title, intro=None):
    p = doc.add_paragraph()
    spacing(p, 6, 0, 1.0)
    r = p.add_run(f"CHAPTER {num}" if num else kicker)
    set_font(r, 9, True, ACCENT)
    if num:
        r = p.add_run(f"   ·   {kicker}")
        set_font(r, 9, False, MUTED)
    p = doc.add_paragraph()
    spacing(p, 4, 8, 1.2)
    r = p.add_run(title)
    set_font(r, 24, True, NAVY)
    rule(doc)
    if intro:
        p = doc.add_paragraph()
        spacing(p, 0, 12, 1.75)
        rich(p, intro, size=11, color=RGBColor(0x3A, 0x40, 0x4C))


# ── 문서 조립 ───────────────────────────────────────────

def build(out):
    doc = Document()
    st = doc.styles["Normal"]
    st.font.name = FONT
    st.element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    st.font.size = Pt(10.5)

    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    sec.left_margin = sec.right_margin = Cm(2.4)
    sec.top_margin, sec.bottom_margin = Cm(2.4), Cm(2.2)
    sec.different_first_page_header_footer = True

    # 표지
    for _ in range(5):
        spacing(doc.add_paragraph(), 0, 6, 1.0)
    p = doc.add_paragraph()
    r = p.add_run(C.EYEBROW)
    set_font(r, 9, True, ACCENT)
    spacing(p, 0, 14, 1.0)
    p = doc.add_paragraph()
    spacing(p, 0, 4, 1.15)
    r = p.add_run("에어로밴드\n미디 기타\n사용 가이드")
    set_font(r, 38, True, NAVY)
    rule(doc, width_cm=3.0, size=24, after=14)
    p = doc.add_paragraph()
    spacing(p, 0, 26, 1.3)
    r = p.add_run(C.SUBTITLE)
    set_font(r, 15, False, RGBColor(0x3A, 0x40, 0x4C))
    p = doc.add_paragraph()
    spacing(p, 0, 0, 1.75)
    p.paragraph_format.right_indent = Cm(3)
    rich(p, C.LEAD, size=10.5, color=MUTED)
    for _ in range(9):
        spacing(doc.add_paragraph(), 0, 6, 1.0)
    p = doc.add_paragraph()
    spacing(p, 0, 2, 1.3)
    r = p.add_run("원본  ")
    set_font(r, 8.5, True, NAVY)
    r = p.add_run(C.SOURCE)
    set_font(r, 8.5, False, MUTED)
    p = doc.add_paragraph()
    r = p.add_run(C.EDITION)
    set_font(r, 8.5, False, MUTED)

    # 머리말/꼬리말 (2쪽부터)
    hp = sec.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = hp.add_run(C.TITLE)
    set_font(r, 8, False, MUTED)
    fp = sec.footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_field(fp, "PAGE")

    # 차례 + 한눈에 보기
    page_break(doc)
    chapter_opener(doc, None, "CONTENTS", "이 가이드의 구성",
                   "네 개의 장을 순서대로 따라가면 기본 조작부터 컴퓨터 연결, 앱 설정까지 모두 마칠 수 있습니다.")
    t = doc.add_table(rows=0, cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, (n, title, desc) in enumerate(C.OVERVIEW):
        row = t.add_row()
        no_split(row)
        a, b = row.cells
        a.width, b.width = Cm(2.2), Cm(13.7)
        for c in (a, b):
            cell_borders(c, bottom=(4, HEX["line"]))
            cell_margins(c, 170, 170, 80, 120)
        pa = a.paragraphs[0]
        spacing(pa, 0, 0, 1.0)
        r = pa.add_run(n)
        set_font(r, 26, True, ACCENT)
        pb = b.paragraphs[0]
        spacing(pb, 0, 2, 1.3)
        r = pb.add_run(title)
        set_font(r, 13, True, NAVY)
        pc = b.add_paragraph()
        spacing(pc, 0, 0, 1.45)
        r = pc.add_run(desc)
        set_font(r, 9.5, False, MUTED)
    set_widths(t, [2.4, 13.8])
    spacing(doc.add_paragraph(), 0, 10, 1.0)
    h2(doc, "한눈에 보는 핵심 조작")
    table(doc, ["하고 싶은 일", "방법"], [list(q) for q in C.QUICK])

    # 본문
    for ch in C.CHAPTERS:
        page_break(doc)
        chapter_opener(doc, ch["num"], ch["kicker"], ch["title"], ch["intro"])
        render(doc, ch["blocks"])

    # 부록
    page_break(doc)
    chapter_opener(doc, None, "APPENDIX", "자주 묻는 질문",
                   "막히는 순간에 가장 먼저 확인할 것들을 모았습니다.")
    for q, a in C.FAQ:
        p = doc.add_paragraph()
        spacing(p, 6, 2, 1.4)
        keep_next(p)
        r = p.add_run("Q.  ")
        set_font(r, 11, True, ACCENT)
        r = p.add_run(q)
        set_font(r, 11, True, NAVY)
        p = doc.add_paragraph()
        spacing(p, 0, 10, 1.65)
        p.paragraph_format.left_indent = Cm(0.75)
        rich(p, a)
    h2(doc, "알아 두면 편한 용어")
    table(doc, ["용어", "쉬운 풀이"], [list(g) for g in C.GLOSSARY])

    callout(doc, "note", "마치며", C.CLOSING)
    p = doc.add_paragraph()
    spacing(p, 4, 0, 1.5)
    r = p.add_run(C.NOTE_ON_SOURCE)
    set_font(r, 8.5, False, MUTED)

    doc.core_properties.title = C.TITLE
    doc.core_properties.subject = C.SUBTITLE
    doc.save(out)
    print("saved", out)


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else "guide.docx")
