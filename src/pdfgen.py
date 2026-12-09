"""PDF generation on the JSI letterhead (ReportLab)."""
import os
import re
import datetime as dt

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_RIGHT, TA_CENTER
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Table, TableStyle,
                                Spacer, KeepTogether)

import arabic_reshaper
from bidi.algorithm import get_display

from db import compute_totals, estimation_unit_price

BASE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(BASE, "assets")
LOGO = os.path.join(ASSETS, "logo.png")

NAVY = colors.HexColor("#181A33")
NAVY2 = colors.HexColor("#262A52")
GOLD = colors.HexColor("#C49A52")
GOLD_LIGHT = colors.HexColor("#E6CF9F")
CREAM = colors.HexColor("#F7F3EA")
GREY = colors.HexColor("#5B5E6E")
LINE = colors.HexColor("#DCD6C8")

# Amiri carries the Arabic presentation forms that the reshaper outputs
pdfmetrics.registerFont(TTFont("Tajawal", os.path.join(ASSETS, "fonts", "Amiri-Regular.ttf")))
pdfmetrics.registerFont(TTFont("Tajawal-Bold", os.path.join(ASSETS, "fonts", "Amiri-Bold.ttf")))

AR_RE = re.compile(r"[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]")

TITLES = {
    "inquiry": "INQUIRY",
    "estimation": "COST ESTIMATION",
    "quotation": "QUOTATION",
    "invoice": "TAX INVOICE",
}
SUBTITLES = {
    "inquiry": "Request for Quotation",
    "estimation": "Internal costing sheet – not for client",
    "quotation": "Price offer",
    "invoice": "",
}
DIVISION = {"supply": "SUPPLY DIVISION", "contracting": "CONTRACTING DIVISION"}
EST_COLS = {"supply": ("Purchase", "Transport"), "contracting": ("Material", "Labour")}


# ---------------------------------------------------------------- helpers
def has_ar(s):
    return bool(s and AR_RE.search(s))


def esc(s):
    return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def ar_line(s):
    return get_display(arabic_reshaper.reshape(s))


def wrap_ar(text, font, size, width):
    """Wrap Arabic text in logical order, then apply the bidi algorithm line by line."""
    lines = []
    for para in (text or "").split("\n"):
        words, cur = para.split(), ""
        for w in words:
            trial = (cur + " " + w).strip()
            if pdfmetrics.stringWidth(arabic_reshaper.reshape(trial), font, size) <= width or not cur:
                cur = trial
            else:
                lines.append(cur); cur = w
        lines.append(cur)
    return "<br/>".join(esc(ar_line(l)) for l in lines)


def P(text, style, width=None):
    """Paragraph that handles Arabic (shaping + RTL) automatically."""
    text = text or ""
    if has_ar(text):
        st = ParagraphStyle("ar", parent=style,
                            fontName="Tajawal-Bold" if "Bold" in style.fontName else "Tajawal",
                            alignment=TA_RIGHT if style.alignment != TA_CENTER else TA_CENTER,
                            fontSize=style.fontSize + 1, leading=style.leading + 2)
        w = width or 400
        return Paragraph(wrap_ar(text, st.fontName, st.fontSize, w - 4), st)
    return Paragraph(esc(text).replace("\n", "<br/>"), style)


def money(x):
    return f"{x:,.2f}"


def qty_fmt(x):
    return f"{x:,.2f}".rstrip("0").rstrip(".") if x else "0"


def nice_date(s):
    if not s:
        return ""
    try:
        return dt.date.fromisoformat(s).strftime("%d %b %Y")
    except ValueError:
        return s


ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven",
        "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"]
TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]


def _words(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000:
        return ONES[n // 100] + " Hundred" + (" and " + _words(n % 100) if n % 100 else "")
    for div, name in ((10 ** 9, "Billion"), (10 ** 6, "Million"), (1000, "Thousand")):
        if n >= div:
            rest = n % div
            return _words(n // div) + " " + name + ((" " if rest >= 100 else " and ") + _words(rest) if rest else "")
    return ""


def amount_words(x, currency="AED"):
    x = round(x + 1e-9, 2)
    whole, fils = int(x), int(round((x - int(x)) * 100))
    s = f"UAE Dirhams {_words(whole) or 'Zero'}"
    if fils:
        s += f" and {_words(fils)} Fils"
    return s + " Only"


# ---------------------------------------------------------------- styles
S = {
    "body": ParagraphStyle("body", fontName="Helvetica", fontSize=8.8, leading=11.5, textColor=colors.HexColor("#22243A")),
    "small": ParagraphStyle("small", fontName="Helvetica", fontSize=7.6, leading=10, textColor=GREY),
    "label": ParagraphStyle("label", fontName="Helvetica-Bold", fontSize=7, leading=9, textColor=GOLD),
    "bold": ParagraphStyle("bold", fontName="Helvetica-Bold", fontSize=10, leading=13, textColor=NAVY),
    "th": ParagraphStyle("th", fontName="Helvetica-Bold", fontSize=7.8, leading=9.5, textColor=colors.white, alignment=TA_CENTER),
    "td": ParagraphStyle("td", fontName="Helvetica", fontSize=8.6, leading=11, textColor=colors.HexColor("#22243A")),
    "tdr": ParagraphStyle("tdr", fontName="Helvetica", fontSize=8.6, leading=11, alignment=TA_RIGHT),
    "tdc": ParagraphStyle("tdc", fontName="Helvetica", fontSize=8.6, leading=11, alignment=TA_CENTER),
    "title": ParagraphStyle("title", fontName="Helvetica-Bold", fontSize=22, leading=25, textColor=NAVY),
    "sub": ParagraphStyle("sub", fontName="Helvetica-Oblique", fontSize=8.5, leading=11, textColor=GREY),
    "h": ParagraphStyle("h", fontName="Helvetica-Bold", fontSize=8.2, leading=11, textColor=NAVY),
}


# ---------------------------------------------------------------- letterhead
HEADER_H = 33 * mm
FOOTER_H = 20 * mm


def draw_letterhead(c, st, page_label=""):
    W, H = A4
    c.saveState()
    # navy band
    c.setFillColor(NAVY)
    c.rect(0, H - HEADER_H, W, HEADER_H, stroke=0, fill=1)
    # diagonal accent panels (right side)
    c.setFillColor(NAVY2)
    p = c.beginPath(); p.moveTo(W - 68 * mm, H); p.lineTo(W, H); p.lineTo(W, H - HEADER_H); p.lineTo(W - 80 * mm, H - HEADER_H); p.close()
    c.drawPath(p, stroke=0, fill=1)
    c.setFillColor(GOLD)
    p = c.beginPath(); p.moveTo(W - 70 * mm, H); p.lineTo(W - 68 * mm, H); p.lineTo(W - 80 * mm, H - HEADER_H); p.lineTo(W - 82 * mm, H - HEADER_H); p.close()
    c.drawPath(p, stroke=0, fill=1)
    # gold base line
    c.rect(0, H - HEADER_H - 1.6 * mm, W, 1.6 * mm, stroke=0, fill=1)
    # logo
    if os.path.exists(LOGO):
        c.drawImage(LOGO, 9 * mm, H - HEADER_H + 2 * mm, width=29 * mm, height=29 * mm, mask="auto")
    # brand text
    x = 42 * mm
    c.setFillColor(GOLD)
    c.setFont("Helvetica-Bold", 14.5)
    c.drawString(x, H - 13.5 * mm, (st.get("brand") or "").upper())
    c.setFillColor(colors.white)
    c.setFont("Helvetica", 7.6)
    c.drawString(x, H - 18.5 * mm, st.get("legal_name", ""))
    c.setFillColor(GOLD_LIGHT)
    c.setFont("Helvetica-Oblique", 7.4)
    c.drawString(x, H - 23 * mm, st.get("tagline", ""))
    # right block: arabic name + licence/TRN
    c.setFillColor(colors.white)
    c.setFont("Tajawal-Bold", 10.5)
    c.drawRightString(W - 9 * mm, H - 13.5 * mm, ar_line(st.get("arabic_name", "")))
    c.setFont("Helvetica", 7.4)
    c.setFillColor(GOLD_LIGHT)
    c.drawRightString(W - 9 * mm, H - 19 * mm, f"Trade Licence No. {st.get('license_no', '')}  •  Dubai, U.A.E.")
    if st.get("trn"):
        c.drawRightString(W - 9 * mm, H - 23.5 * mm, f"TRN: {st['trn']}")

    # footer
    c.setStrokeColor(GOLD)
    c.setLineWidth(0.8)
    c.line(12 * mm, 17 * mm, W - 12 * mm, 17 * mm)
    c.setFillColor(GREY)
    c.setFont("Helvetica", 7.3)
    line1 = "   |   ".join(x for x in [st.get("address"), st.get("pobox")] if x)
    line2 = "   |   ".join(x for x in [f"Tel: {st.get('phone')}" if st.get("phone") else "",
                                        st.get("email"), st.get("web")] if x)
    c.drawCentredString(W / 2, 12.6 * mm, line1)
    c.drawCentredString(W / 2, 8.8 * mm, line2)
    c.setFillColor(NAVY)
    c.rect(0, 0, W, 4.5 * mm, stroke=0, fill=1)
    c.setFillColor(GOLD)
    c.rect(0, 4.5 * mm, 60 * mm, 0.9 * mm, stroke=0, fill=1)
    if page_label:
        c.setFillColor(colors.white)
        c.setFont("Helvetica", 6.8)
        c.drawRightString(W - 12 * mm, 1.5 * mm, page_label)
    c.restoreState()


def make_canvas(st, doc_number):
    class LetterheadCanvas(rl_canvas.Canvas):
        def __init__(self, *a, **k):
            super().__init__(*a, **k)
            self._pages = []

        def showPage(self):
            self._pages.append(dict(self.__dict__))
            self._startPage()

        def save(self):
            total = len(self._pages)
            for i, state in enumerate(self._pages, 1):
                self.__dict__.update(state)
                label = f"{doc_number}   •   Page {i} of {total}" if doc_number else ""
                draw_letterhead(self, st, label)
                super().showPage()
            super().save()
    return LetterheadCanvas


# ---------------------------------------------------------------- building blocks
def info_block(doc, st, width):
    comp = doc.get("company") or {}
    t = doc["doc_type"]
    to_label = {"inquiry": "TO (SUPPLIER / SUBCONTRACTOR)", "invoice": "BILL TO", "estimation": "CLIENT",
                "quotation": "QUOTATION TO"}[t]
    lines = [P(to_label, S["label"])]
    lines.append(P(comp.get("name", "—"), S["bold"], width * 0.55))
    if comp.get("name_ar"):
        lines.append(P(comp["name_ar"], S["body"], width * 0.55))
    if doc.get("attention") or comp.get("contact_person"):
        lines.append(P(f"Attn: {doc.get('attention') or comp.get('contact_person')}", S["body"]))
    for f in ("address",):
        if comp.get(f):
            lines.append(P(comp[f], S["body"], width * 0.55))
    contact = "   ".join(x for x in [f"Tel: {comp['phone']}" if comp.get("phone") else "",
                                     comp.get("email", "")] if x)
    if contact:
        lines.append(P(contact, S["small"]))
    if comp.get("trn"):
        lines.append(P(f"TRN: {comp['trn']}", S["small"]))

    due_label = {"inquiry": "Reply By", "estimation": "Target Date", "quotation": "Valid Until",
                 "invoice": "Due Date"}[t]
    no_label = {"inquiry": "Inquiry No.", "estimation": "Estimate No.", "quotation": "Quotation No.",
                "invoice": "Invoice No."}[t]
    meta = [(no_label, doc["number"]), ("Date", nice_date(doc["date"]))]
    if doc.get("reference"):
        meta.append(("Your / Our Ref.", doc["reference"]))
    if doc.get("due_date"):
        meta.append((due_label, nice_date(doc["due_date"])))
    if doc.get("project"):
        meta.append(("Project", doc["project"]))
    if t == "invoice" and st.get("trn"):
        meta.append(("Supplier TRN", st["trn"]))
    mw = width * 0.40
    meta_rows = [[P(k, ParagraphStyle("mk", parent=S["small"], fontName="Helvetica-Bold", textColor=NAVY)),
                  P(v, S["body"], mw * 0.58)] for k, v in meta]
    mt = Table(meta_rows, colWidths=[mw * 0.40, mw * 0.60])
    mt.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), CREAM),
        ("LINEBELOW", (0, 0), (-1, -2), 0.4, LINE),
        ("LINEBEFORE", (0, 0), (0, -1), 2.2, GOLD),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 3.2), ("BOTTOMPADDING", (0, 0), (-1, -1), 3.2),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
    ]))
    left = Table([[x] for x in lines], colWidths=[width * 0.56])
    left.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 1),
                              ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
    outer = Table([[left, mt]], colWidths=[width * 0.60, width * 0.40])
    outer.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0),
                               ("RIGHTPADDING", (0, 0), (-1, -1), 0)]))
    return outer


def title_block(doc, width):
    t = doc["doc_type"]
    sub = SUBTITLES[t]
    pill_txt = DIVISION[doc["dept"]]
    pill = Table([[Paragraph(pill_txt, ParagraphStyle("pill", fontName="Helvetica-Bold", fontSize=7.5,
                                                      textColor=NAVY, alignment=TA_CENTER, leading=9))]],
                 colWidths=[42 * mm])
    pill.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), GOLD_LIGHT), ("TOPPADDING", (0, 0), (-1, -1), 3),
                              ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
    left = [Paragraph(TITLES[t], S["title"])]
    if sub:
        left.append(Paragraph(sub, S["sub"]))
    tbl = Table([[left, pill]], colWidths=[width - 44 * mm, 44 * mm])
    tbl.setStyle(TableStyle([("VALIGN", (0, 0), (0, 0), "BOTTOM"), ("VALIGN", (1, 0), (1, 0), "MIDDLE"),
                             ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                             ("LINEBELOW", (0, 0), (-1, 0), 1.2, GOLD), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
    return tbl


def items_table(doc, width):
    t = doc["doc_type"]
    items = doc["items"]
    if t == "estimation":
        a, b = EST_COLS[doc["dept"]]
        heads = ["#", "Description", "Unit", "Qty", f"{a}\n/Unit", f"{b}\n/Unit", "Unit Cost", "Total Cost", "Sell Rate"]
        cw = [7 * mm, None, 12 * mm, 13 * mm, 18 * mm, 18 * mm, 18 * mm, 22 * mm, 19 * mm]
    elif t == "inquiry":
        heads = ["#", "Description / Specification", "Unit", "Qty", "Unit Price\n(AED)", "Amount\n(AED)"]
        cw = [8 * mm, None, 15 * mm, 16 * mm, 24 * mm, 26 * mm]
    else:
        heads = ["#", "Description", "Unit", "Qty", "Unit Price\n(AED)", "Amount\n(AED)"]
        cw = [8 * mm, None, 15 * mm, 16 * mm, 24 * mm, 28 * mm]
    fixed = sum(w for w in cw if w)
    cw = [w or (width - fixed) for w in cw]
    desc_w = width - fixed

    rows = [[Paragraph(h.replace("\n", "<br/>"), S["th"]) for h in heads]]
    for n, it in enumerate(items, 1):
        q = it.get("qty") or 0
        base = [Paragraph(str(n), S["tdc"]), P(it.get("description", ""), S["td"], desc_w),
                Paragraph(esc(it.get("unit", "")), S["tdc"]), Paragraph(qty_fmt(q), S["tdc"])]
        if t == "estimation":
            uc = (it.get("material") or 0) + (it.get("labour") or 0)
            base += [Paragraph(money(it.get("material") or 0), S["tdr"]), Paragraph(money(it.get("labour") or 0), S["tdr"]),
                     Paragraph(money(uc), S["tdr"]), Paragraph(money(uc * q), S["tdr"]),
                     Paragraph(money(estimation_unit_price(doc, it)), S["tdr"])]
        elif t == "inquiry":
            base += [Paragraph("", S["tdr"]), Paragraph("", S["tdr"])]
        else:
            base += [Paragraph(money(it.get("rate") or 0), S["tdr"]), Paragraph(money(q * (it.get("rate") or 0)), S["tdr"])]
        rows.append(base)
    if not items:
        rows.append([""] * len(heads))
    tbl = Table(rows, colWidths=cw, repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("LINEBELOW", (0, 0), (-1, 0), 1.5, GOLD),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 4.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
        ("LINEBELOW", (0, 1), (-1, -1), 0.4, LINE),
        ("BOX", (0, 0), (-1, -1), 0.6, LINE),
    ]
    for r in range(1, len(rows)):
        if r % 2 == 0:
            style.append(("BACKGROUND", (0, r), (-1, r), CREAM))
    if t == "inquiry":
        style.append(("LINEBEFORE", (-2, 1), (-1, -1), 0.4, LINE))
        for r in range(1, len(rows)):
            style.append(("TOPPADDING", (0, r), (-1, r), 8)); style.append(("BOTTOMPADDING", (0, r), (-1, r), 8))
    tbl.setStyle(TableStyle(style))
    return tbl


def totals_block(doc, width):
    tt = doc["totals"]
    vat_rate = doc.get("vat_rate") or 0
    rows = []
    if doc["doc_type"] == "estimation":
        a, b = EST_COLS[doc["dept"]]
        rows += [(f"Total {a}", tt["material"]), (f"Total {b}", tt["labour"]), ("Direct Cost", tt["cost"]),
                 (f"Overheads ({doc.get('overhead_pct') or 0:g}%)", tt["overhead"]),
                 (f"Profit ({doc.get('profit_pct') or 0:g}%)", tt["profit"]), ("Selling Price", tt["subtotal"])]
    else:
        rows.append(("Subtotal", tt["subtotal"]))
    if tt["discount"]:
        rows += [("Discount", -tt["discount"]), ("Net Amount", tt["net"])]
    rows.append((f"VAT ({vat_rate:g}%)", tt["vat"]))
    data = [[Paragraph(k, S["body"]), Paragraph(money(v), S["tdr"])] for k, v in rows]
    grand_lbl = "TOTAL (AED)" if doc["doc_type"] != "invoice" else "TOTAL DUE (AED)"
    gs = ParagraphStyle("g", fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=GOLD)
    data.append([Paragraph(grand_lbl, gs), Paragraph(money(tt["grand"]), ParagraphStyle("g2", parent=gs, alignment=TA_RIGHT, textColor=colors.white))])
    extra = []
    if doc["doc_type"] == "invoice" and (doc.get("paid_amount") or 0) > 0:
        data.append([Paragraph("Paid", S["body"]), Paragraph(money(doc["paid_amount"]), S["tdr"])])
        data.append([Paragraph("<b>Balance Due</b>", S["body"]), Paragraph(f"<b>{money(tt['grand'] - doc['paid_amount'])}</b>", S["tdr"])])
        extra = [("LINEABOVE", (0, -2), (-1, -2), 0.4, LINE)]
    tw = 78 * mm
    tbl = Table(data, colWidths=[tw * 0.55, tw * 0.45])
    gi = len(rows)
    tbl.setStyle(TableStyle([
        ("LINEBELOW", (0, 0), (-1, gi - 2), 0.4, LINE),
        ("BACKGROUND", (0, gi), (-1, gi), NAVY),
        ("TOPPADDING", (0, 0), (-1, -1), 3.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
        ("TOPPADDING", (0, gi), (-1, gi), 6), ("BOTTOMPADDING", (0, gi), (-1, gi), 6),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ] + extra))

    left = []
    if doc["doc_type"] == "estimation":
        left.append(P("COST SUMMARY", S["label"]))
        left.append(Paragraph(f"Gross margin on selling price: <b>{tt['margin_pct']:.1f}%</b>", S["body"]))
        left.append(Spacer(1, 4))
        left.append(Paragraph("Sell Rate = unit cost + overheads + profit. These rates carry over automatically "
                              "when the estimate is converted to a quotation.", S["small"]))
    else:
        left.append(P("AMOUNT IN WORDS", S["label"]))
        left.append(Paragraph(f"<b>{amount_words(tt['grand'])}</b>", S["body"]))
    lt = Table([[x] for x in left], colWidths=[width - tw - 8 * mm])
    lt.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 1.5),
                            ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5)]))
    outer = Table([[lt, tbl]], colWidths=[width - tw, tw])
    outer.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0),
                               ("RIGHTPADDING", (0, 0), (-1, -1), 0)]))
    return outer


def boxed(title, flowables, width, bg=CREAM):
    rows = [[P(title, S["label"])]] + [[f] for f in flowables]
    t = Table(rows, colWidths=[width])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), bg), ("LINEBEFORE", (0, 0), (0, -1), 2.2, GOLD),
                           ("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 2),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 2), ("TOPPADDING", (0, 0), (-1, 0), 6),
                           ("BOTTOMPADDING", (0, -1), (-1, -1), 7)]))
    return t


def signature_block(doc, st, width):
    t = doc["doc_type"]
    sig_style = ParagraphStyle("sig", parent=S["small"], alignment=TA_CENTER)

    def sig(top, name, title):
        return [Spacer(1, 20), Table([[""]], colWidths=[62 * mm], style=[("LINEABOVE", (0, 0), (-1, -1), 0.7, NAVY)]),
                Paragraph(f"<b>{esc(top)}</b>", sig_style),
                Paragraph(esc(name), sig_style), Paragraph(esc(title), sig_style)]

    left = sig(f"For {st.get('brand')}", st.get("signatory", ""), "Authorised Signature & Stamp")
    if t == "quotation":
        right = sig("Client Acceptance", "Name / Signature / Stamp", "Date:")
    elif t == "invoice":
        right = sig("Received By", "Name / Signature / Stamp", "Date:")
    elif t == "estimation":
        right = sig("Approved By", "", "Date:")
        left = sig("Prepared By", "", "Date:")
    else:
        right = []
    tbl = Table([[left, right]], colWidths=[width / 2, width / 2])
    tbl.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER"), ("VALIGN", (0, 0), (-1, -1), "BOTTOM")]))
    return tbl


# ---------------------------------------------------------------- main entry
def build_pdf(doc, st, out_path):
    """doc: dict from DB.document(); st: settings dict."""
    doc = dict(doc)
    doc["totals"] = compute_totals(doc, doc["items"])
    W, H = A4
    lm = rm = 14 * mm
    width = W - lm - rm
    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    tpl = BaseDocTemplate(out_path, pagesize=A4, leftMargin=lm, rightMargin=rm,
                          topMargin=HEADER_H + 8 * mm, bottomMargin=FOOTER_H + 4 * mm,
                          title=f"{TITLES[doc['doc_type']].title()} {doc['number']}", author=st.get("brand"))
    frame = Frame(lm, FOOTER_H + 4 * mm, width, H - HEADER_H - 8 * mm - FOOTER_H - 4 * mm, id="f",
                  leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    tpl.addPageTemplates([PageTemplate(id="lh", frames=[frame])])

    story = [title_block(doc, width), Spacer(1, 9), info_block(doc, st, width), Spacer(1, 10)]
    if doc.get("subject"):
        story += [P(f"Subject:  {doc['subject']}" if not has_ar(doc["subject"]) else doc["subject"],
                    ParagraphStyle("subj", parent=S["h"], fontSize=9.5, leading=13), width), Spacer(1, 6)]
    if doc["doc_type"] == "inquiry":
        story += [Paragraph("Dear Sir / Madam,<br/>We kindly request your best quotation for the following items. "
                            "Please fill in your unit prices and return this inquiry, or send your formal quotation "
                            "quoting our inquiry number.", S["body"]), Spacer(1, 7)]
    elif doc["doc_type"] == "quotation":
        story += [Paragraph("Dear Sir / Madam,<br/>Thank you for your inquiry. We are pleased to submit our offer "
                            "as follows:", S["body"]), Spacer(1, 7)]
    story.append(items_table(doc, width))
    story.append(Spacer(1, 8))
    if doc["doc_type"] != "inquiry":
        story.append(KeepTogether([totals_block(doc, width)]))
        story.append(Spacer(1, 10))

    if doc.get("notes"):
        story += [KeepTogether([boxed("NOTES", [P(doc["notes"], S["body"], width - 16)], width)]), Spacer(1, 7)]
    bank_box = None
    if doc["doc_type"] == "invoice" and (st.get("bank_account_no") or st.get("bank_iban")):
        bank = [("Bank", st.get("bank_name")), ("Account Name", st.get("bank_account_name")),
                ("Account No.", st.get("bank_account_no")), ("IBAN", st.get("bank_iban")),
                ("SWIFT", st.get("bank_swift"))]
        txt = "<br/>".join(f"<b>{k}:</b> {esc(v)}" for k, v in bank if v)
        bank_box = boxed("BANK DETAILS", [Paragraph(txt, S["small"])], width * 0.48 - 4)
    terms_title = "TERMS & CONDITIONS" if doc["doc_type"] != "inquiry" else "INSTRUCTIONS TO SUPPLIER"
    if bank_box and doc.get("terms"):
        tbox = boxed(terms_title, [P(doc["terms"], S["small"], width * 0.52 - 20)], width * 0.52 - 4)
        two = Table([[bank_box, tbox]], colWidths=[width * 0.48, width * 0.52])
        two.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0),
                                 ("RIGHTPADDING", (0, 0), (0, 0), 8), ("RIGHTPADDING", (1, 0), (1, 0), 0)]))
        story += [KeepTogether([two]), Spacer(1, 4)]
    else:
        if bank_box:
            story += [bank_box, Spacer(1, 6)]
        if doc.get("terms"):
            story += [KeepTogether([boxed(terms_title, [P(doc["terms"], S["small"], width - 16)], width)]), Spacer(1, 4)]
    story.append(KeepTogether([signature_block(doc, st, width)]))
    if doc["doc_type"] == "invoice":
        story += [Spacer(1, 6), Paragraph("This is a computer-generated tax invoice.",
                                          ParagraphStyle("cg", parent=S["small"], alignment=TA_CENTER))]

    tpl.build(story, canvasmaker=make_canvas(st, doc["number"]))
    return out_path


def build_letterhead(st, out_path):
    """Blank letterhead page (for letters printed outside the app)."""
    c = rl_canvas.Canvas(out_path, pagesize=A4)
    draw_letterhead(c, st)
    c.showPage(); c.save()
    return out_path
