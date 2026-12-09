"""JSI Design Fit and Supply – mobile management app (Flet, works fully offline).

Departments: Supply (توريد) and Contracting (مقاولات).
Each department: Inquiry, Estimation, Quotation, Invoice – all printed on the company letterhead (PDF).
"""
import os
import shutil
import datetime as dt

# Keep data in the app's private storage on the phone (survives app updates).
_storage = os.getenv("FLET_APP_STORAGE_DATA")
if _storage and not os.getenv("JSI_DATA_DIR"):
    os.environ["JSI_DATA_DIR"] = _storage

import flet as ft

import db as dbm
from db import DB, DEPT_AR, DOC_TYPES, DOC_AR_SHORT, STATUSES, STATUS_AR, UNITS, default_terms, compute_totals
import pdfgen

NAVY = "#181A33"
NAVY2 = "#262A52"
GOLD = "#C49A52"
GOLD_LIGHT = "#E6CF9F"
CREAM = "#F7F3EA"
BG = "#F4F2EE"
GREY = "#6B6E7E"

DOC_ICON = {"inquiry": ft.Icons.HELP_OUTLINE, "estimation": ft.Icons.CALCULATE_OUTLINED,
            "quotation": ft.Icons.REQUEST_QUOTE_OUTLINED, "invoice": ft.Icons.RECEIPT_LONG_OUTLINED}
DOC_AR_PLURAL = {"inquiry": "الاستفسارات", "estimation": "التقديرات", "quotation": "عروض الأسعار", "invoice": "الفواتير"}
DOC_EN = {"inquiry": "Inquiry", "estimation": "Estimation", "quotation": "Quotation", "invoice": "Invoice"}
DUE_LABEL = {"inquiry": "آخر موعد للرد", "estimation": "التاريخ المستهدف", "quotation": "صالح حتى",
             "invoice": "تاريخ الاستحقاق"}
STATUS_COLOR = {"Draft": "#8A8D9C", "Sent": "#2F6FD6", "Replied": "#2F9E8F", "Closed": "#555",
                "Approved": "#2F9E44", "Quoted": "#7A4FD6", "Accepted": "#2F9E44", "Rejected": "#D64545",
                "Issued": "#2F6FD6", "Partially Paid": "#E08A1E", "Paid": "#2F9E44", "Cancelled": "#D64545"}
KINDS = ["Client", "Supplier", "Subcontractor", "Client & Supplier"]
KIND_AR = {"Client": "عميل", "Supplier": "مورد", "Subcontractor": "مقاول باطن", "Client & Supplier": "عميل ومورد"}


def money(x):
    return f"{x:,.2f}"


def num(v, default=0.0):
    try:
        return float(str(v).replace(",", "").strip() or default)
    except ValueError:
        return default


def ltr(s):
    """Show a Latin/number string left-to-right inside the Arabic (RTL) UI."""
    return "\u2066" + s + "\u2069"


def pdf_dir():
    d = os.path.join(dbm.DATA_DIR, "PDF")
    os.makedirs(d, exist_ok=True)
    return d


# ====================================================================== UI helpers
def card(content, padding=14, bgcolor=ft.Colors.WHITE, on_click=None, margin=None):
    return ft.Container(content=content, padding=padding, bgcolor=bgcolor, border_radius=16,
                        on_click=on_click, margin=margin,
                        shadow=ft.BoxShadow(blur_radius=10, spread_radius=0, color="#14000000",
                                            offset=ft.Offset(0, 3)))


def section_title(text, action=None):
    row = [ft.Text(text, size=16, weight=ft.FontWeight.BOLD, color=NAVY, expand=True)]
    if action:
        row.append(action)
    return ft.Container(ft.Row(row), padding=ft.Padding(4, 10, 4, 4))


def tf(label, value="", **kw):
    return ft.TextField(label=label, value=str(value if value is not None else ""), border_radius=12,
                        filled=True, fill_color=ft.Colors.WHITE, border_color="#DDD8CC",
                        focused_border_color=GOLD, dense=True, **kw)


def num_tf(label, value=0, **kw):
    v = value or 0
    txt = f"{v:g}" if isinstance(v, (int, float)) else str(v)
    return tf(label, txt, keyboard_type=ft.KeyboardType.NUMBER, **kw)


def dropdown(label, value, options, **kw):
    return ft.Dropdown(label=label, value=value, border_radius=12, filled=True, fill_color=ft.Colors.WHITE,
                       border_color="#DDD8CC", focused_border_color=GOLD, dense=True,
                       options=[ft.DropdownOption(key=k, text=t) for k, t in options], **kw)


def status_chip(status):
    c = STATUS_COLOR.get(status, GREY)
    return ft.Container(ft.Text(STATUS_AR.get(status, status), size=11, color=c, weight=ft.FontWeight.BOLD),
                        padding=ft.Padding(9, 3, 9, 3), border_radius=20, bgcolor=ft.Colors.with_opacity(0.12, c))


def header_banner(title, subtitle=""):
    return ft.Container(
        content=ft.Row([
            ft.Container(ft.Image(src="logo.png", width=62, height=62, fit=ft.BoxFit.COVER),
                         border_radius=14, clip_behavior=ft.ClipBehavior.ANTI_ALIAS,
                         border=ft.Border.all(1.5, GOLD)),
            ft.Column([
                ft.Text(title, size=19, weight=ft.FontWeight.BOLD, color=GOLD),
                ft.Text(subtitle, size=12, color=ft.Colors.WHITE_70),
            ], spacing=2, expand=True),
        ], spacing=14),
        padding=ft.Padding(18, 18, 18, 18),
        gradient=ft.LinearGradient(begin=ft.Alignment(1, -1), end=ft.Alignment(-1, 1), colors=[NAVY, NAVY2]),
        border_radius=ft.BorderRadius(0, 0, 26, 26),
    )


# ====================================================================== App
class App:
    def __init__(self, page: ft.Page):
        self.page = page
        self.db = DB()
        self.share = ft.Share()
        self.tab = 0
        self.dept_type = {"supply": "quotation", "contracting": "quotation"}
        self.search = {"supply": "", "contracting": "", "companies": ""}

        page.title = "JSI Manager"
        page.rtl = True
        page.fonts = {"Tajawal": "fonts/Tajawal-Regular.ttf", "TajawalBold": "fonts/Tajawal-Bold.ttf"}
        page.theme = ft.Theme(color_scheme_seed=NAVY, font_family="Tajawal")
        page.theme_mode = ft.ThemeMode.LIGHT
        page.bgcolor = BG
        page.padding = 0
        page.on_view_pop = self.on_view_pop

        self.body = ft.Container(expand=True)
        self.nav = ft.NavigationBar(
            selected_index=0, on_change=self.on_nav, bgcolor=ft.Colors.WHITE, indicator_color=GOLD_LIGHT,
            destinations=[
                ft.NavigationBarDestination(icon=ft.Icons.DASHBOARD_OUTLINED, selected_icon=ft.Icons.DASHBOARD, label="الرئيسية"),
                ft.NavigationBarDestination(icon=ft.Icons.LOCAL_SHIPPING_OUTLINED, selected_icon=ft.Icons.LOCAL_SHIPPING, label="التوريد"),
                ft.NavigationBarDestination(icon=ft.Icons.CONSTRUCTION_OUTLINED, selected_icon=ft.Icons.CONSTRUCTION, label="المقاولات"),
                ft.NavigationBarDestination(icon=ft.Icons.APARTMENT_OUTLINED, selected_icon=ft.Icons.APARTMENT, label="الشركات"),
                ft.NavigationBarDestination(icon=ft.Icons.SETTINGS_OUTLINED, selected_icon=ft.Icons.SETTINGS, label="الإعدادات"),
            ])
        self.fab = ft.FloatingActionButton(icon=ft.Icons.ADD, bgcolor=GOLD, foreground_color=ft.Colors.WHITE,
                                           on_click=self.on_fab)
        self.root = ft.View(route="/", controls=[ft.SafeArea(self.body, expand=True)], navigation_bar=self.nav,
                            floating_action_button=self.fab, padding=0, bgcolor=BG)
        page.views.clear()
        page.views.append(self.root)
        self.render_tab()

    # ------------------------------------------------------------ navigation
    def push(self, view):
        view.bgcolor = BG
        self.page.views.append(view)
        self.page.update()

    def pop(self, refresh=True):
        if len(self.page.views) > 1:
            self.page.views.pop()
        if refresh and len(self.page.views) == 1:
            self.render_tab()
        self.page.update()

    def on_view_pop(self, e):
        self.pop()

    def sub_view(self, title, controls, actions=None, fab=None):
        return ft.View(
            route="/sub",
            appbar=ft.AppBar(title=ft.Text(title, color=ft.Colors.WHITE, weight=ft.FontWeight.BOLD, size=17),
                             bgcolor=NAVY, color=ft.Colors.WHITE, actions=actions or [],
                             leading=ft.IconButton(ft.Icons.ARROW_FORWARD, icon_color=ft.Colors.WHITE,
                                                   on_click=lambda e: self.pop())),
            controls=[ft.ListView(controls=controls, expand=True, padding=ft.Padding(14, 12, 14, 90), spacing=10)],
            floating_action_button=fab, padding=0)

    def toast(self, msg, error=False):
        self.page.show_dialog(ft.SnackBar(ft.Text(msg, color=ft.Colors.WHITE),
                                          bgcolor="#B23A3A" if error else NAVY, rtl=True))

    def confirm(self, title, msg, on_yes, yes_text="حذف"):
        def yes(e):
            self.page.pop_dialog()
            on_yes()
        self.page.show_dialog(ft.AlertDialog(
            title=ft.Text(title), content=ft.Text(msg), rtl=True,
            actions=[ft.TextButton("إلغاء", on_click=lambda e: self.page.pop_dialog()),
                     ft.FilledButton(yes_text, on_click=yes, bgcolor="#B23A3A")]))

    def on_nav(self, e):
        self.tab = e.control.selected_index
        self.render_tab()
        self.page.update()

    def on_fab(self, e):
        if self.tab == 1:
            self.open_editor(None, "supply", self.dept_type["supply"])
        elif self.tab == 2:
            self.open_editor(None, "contracting", self.dept_type["contracting"])
        elif self.tab == 3:
            self.open_company(None)
        else:
            self.new_doc_sheet()

    def render_tab(self):
        self.fab.visible = self.tab in (0, 1, 2, 3)
        if self.tab == 0:
            self.body.content = self.dashboard()
        elif self.tab in (1, 2):
            self.body.content = self.dept_screen("supply" if self.tab == 1 else "contracting")
        elif self.tab == 3:
            self.body.content = self.companies_screen()
        else:
            self.body.content = self.settings_screen()

    # ------------------------------------------------------------ dashboard
    def dashboard(self):
        d = self.db.dashboard()

        def stat(label, value, icon, color):
            return ft.Container(card(ft.Column([
                ft.Row([ft.Icon(icon, color=color, size=20), ft.Text(label, size=12, color=GREY, expand=True)]),
                ft.Text(value, size=17, weight=ft.FontWeight.BOLD, color=NAVY),
            ], spacing=6)), col={"xs": 6, "md": 3})

        def dept_block(dept, icon):
            x = d[dept]
            return card(ft.Column([
                ft.Row([ft.Icon(icon, color=GOLD), ft.Text(f"قسم {DEPT_AR[dept]}", size=16, weight=ft.FontWeight.BOLD,
                                                           color=NAVY, expand=True),
                        ft.TextButton("فتح", on_click=lambda e, t=(1 if dept == 'supply' else 2): self.goto_tab(t))]),
                ft.Row([self.mini_count(t, x["counts"][t], dept) for t in DOC_TYPES],
                       alignment=ft.MainAxisAlignment.SPACE_BETWEEN),
                ft.Divider(height=8, color="#EEE"),
                ft.Row([ft.Text("فواتير هذا العام", size=12, color=GREY, expand=True),
                        ft.Text(f"AED {money(x['invoiced_year'])}", size=13, weight=ft.FontWeight.BOLD, color=NAVY)]),
                ft.Row([ft.Text("مستحقات غير محصلة", size=12, color=GREY, expand=True),
                        ft.Text(f"AED {money(x['outstanding'])}", size=13, weight=ft.FontWeight.BOLD, color="#B23A3A")]),
                ft.Row([ft.Text("عروض أسعار مفتوحة", size=12, color=GREY, expand=True),
                        ft.Text(f"AED {money(x['open_quotes'])}", size=13, weight=ft.FontWeight.BOLD, color="#2F6FD6")]),
            ], spacing=8))

        recent = [self.doc_tile(doc, show_dept=True) for doc in d["recent"][:8]]
        if not recent:
            recent = [card(ft.Text("لسه مفيش مستندات. اضغط + لإنشاء أول عرض سعر أو فاتورة.", color=GREY))]
        st = self.db.settings()
        return ft.ListView(expand=True, padding=0, controls=[
            header_banner(st.get("brand", "JSI"), "إدارة التوريد والمقاولات"),
            ft.Container(ft.Column([
                ft.ResponsiveRow([
                    stat("الشركات المسجلة", str(d["companies"]), ft.Icons.APARTMENT, GOLD),
                    stat("إجمالي المستحقات", f"AED {money(d['supply']['outstanding'] + d['contracting']['outstanding'])}",
                         ft.Icons.ACCOUNT_BALANCE_WALLET_OUTLINED, "#B23A3A"),
                ], spacing=10, run_spacing=10),
                dept_block("supply", ft.Icons.LOCAL_SHIPPING),
                dept_block("contracting", ft.Icons.CONSTRUCTION),
                section_title("آخر المستندات"),
                *recent,
            ], spacing=12), padding=ft.Padding(14, 14, 14, 90)),
        ])

    def mini_count(self, t, n, dept):
        def go(e):
            self.dept_type[dept] = t
            self.goto_tab(1 if dept == "supply" else 2)
        return ft.Container(ft.Column([
            ft.Icon(DOC_ICON[t], color=NAVY, size=20),
            ft.Text(str(n), size=16, weight=ft.FontWeight.BOLD, color=NAVY),
            ft.Text(DOC_AR_SHORT[t], size=10, color=GREY),
        ], horizontal_alignment=ft.CrossAxisAlignment.CENTER, spacing=1),
            on_click=go, padding=6, border_radius=10, bgcolor=CREAM, width=74)

    def goto_tab(self, t):
        self.tab = t
        self.nav.selected_index = t
        self.render_tab()
        self.page.update()

    def new_doc_sheet(self):
        def pick(dept, t):
            self.page.pop_dialog()
            self.open_editor(None, dept, t)
        rows = []
        for dept in ("supply", "contracting"):
            rows.append(ft.Text(f"قسم {DEPT_AR[dept]}", weight=ft.FontWeight.BOLD, color=NAVY))
            rows.append(ft.Row([ft.OutlinedButton(DOC_AR_SHORT[t], icon=DOC_ICON[t],
                                                  on_click=lambda e, d=dept, t=t: pick(d, t)) for t in DOC_TYPES],
                               wrap=True, spacing=6, run_spacing=6))
        self.page.show_dialog(ft.AlertDialog(title=ft.Text("مستند جديد"), content=ft.Column(rows, tight=True, spacing=10), rtl=True))

    # ------------------------------------------------------------ department screen
    def dept_screen(self, dept):
        t = self.dept_type[dept]
        docs = self.db.documents(dept=dept, doc_type=t, search=self.search[dept])

        def set_type(e, nt):
            self.dept_type[dept] = nt
            self.render_tab(); self.page.update()

        def on_search(e):
            self.search[dept] = e.control.value
            lst.controls = [self.doc_tile(x) for x in self.db.documents(dept=dept, doc_type=t, search=e.control.value)] or [empty]
            lst.update()

        chips = ft.Row([
            ft.Container(
                ft.Column([ft.Icon(DOC_ICON[x], size=18, color=GOLD if x == t else NAVY),
                           ft.Text(DOC_AR_SHORT[x], size=12, color=ft.Colors.WHITE if x == t else NAVY,
                                   weight=ft.FontWeight.BOLD)], spacing=2, tight=True,
                          horizontal_alignment=ft.CrossAxisAlignment.CENTER),
                bgcolor=NAVY if x == t else ft.Colors.WHITE, border=ft.Border.all(1, NAVY if x == t else "#DDD8CC"),
                padding=ft.Padding(4, 8, 4, 8), border_radius=14, expand=True,
                on_click=lambda e, x=x: set_type(e, x))
            for x in DOC_TYPES], spacing=6)
        empty = card(ft.Column([ft.Icon(DOC_ICON[t], size=40, color=GOLD_LIGHT),
                                ft.Text(f"لا توجد {DOC_AR_PLURAL[t]} بعد", color=GREY),
                                ft.Text("اضغط + لإنشاء مستند جديد", size=12, color=GREY)],
                               horizontal_alignment=ft.CrossAxisAlignment.CENTER), padding=26)
        lst = ft.Column([self.doc_tile(x) for x in docs] or [empty], spacing=10)
        total = sum(x["totals"]["grand"] for x in docs)
        summary = ft.Text(f"{len(docs)} مستند" + (f"  •  الإجمالي AED {money(total)}" if t != "inquiry" else ""),
                          size=12, color=GREY)
        return ft.ListView(expand=True, padding=0, controls=[
            header_banner(f"قسم {DEPT_AR[dept]}", f"{DEPT_AR[dept]}  •  {DOC_AR_PLURAL[t]}"),
            ft.Container(ft.Column([
                chips,
                tf("بحث (رقم / شركة / مشروع)", self.search[dept], prefix_icon=ft.Icons.SEARCH,
                   on_change=on_search),
                summary,
                lst,
            ], spacing=12), padding=ft.Padding(14, 14, 14, 90)),
        ])

    def doc_tile(self, doc, show_dept=False):
        tt = doc["totals"]
        top = ft.Row([
            ft.Container(ft.Icon(DOC_ICON[doc["doc_type"]], color=GOLD, size=22), bgcolor=NAVY, border_radius=12,
                         padding=9),
            ft.Column([
                ft.Text(doc.get("company_name") or "— بدون شركة —", weight=ft.FontWeight.BOLD, color=NAVY, size=14,
                        max_lines=1, overflow=ft.TextOverflow.ELLIPSIS),
                ft.Text(ltr(doc["number"]), size=11, color=GREY),
            ], spacing=1, expand=True),
            status_chip(doc["status"]),
        ], spacing=10)
        meta = [ft.Icon(ft.Icons.EVENT, size=14, color=GREY), ft.Text(doc["date"], size=11, color=GREY)]
        if show_dept:
            meta += [ft.Text("•", color=GREY), ft.Text(f"{DEPT_AR[doc['dept']]} / {DOC_AR_SHORT[doc['doc_type']]}", size=11, color=GREY)]
        if doc.get("project"):
            meta += [ft.Text("•", color=GREY), ft.Text(doc["project"], size=11, color=GREY, max_lines=1,
                                                         overflow=ft.TextOverflow.ELLIPSIS, expand=True)]
        bottom = ft.Row([ft.Row(meta, spacing=4, expand=True),
                         ft.Text("" if doc["doc_type"] == "inquiry" else f"AED {money(tt['grand'])}",
                                 weight=ft.FontWeight.BOLD, color=NAVY, size=14)])
        return card(ft.Column([top, bottom], spacing=8), on_click=lambda e, i=doc["id"]: self.open_detail(i))

    # ------------------------------------------------------------ document detail
    def open_detail(self, doc_id):
        doc = self.db.document(doc_id)
        if not doc:
            return
        t, dept = doc["doc_type"], doc["dept"]
        tt = doc["totals"]
        comp = doc.get("company") or {}

        def kv(k, v):
            return ft.Row([ft.Text(k, size=12, color=GREY, width=110), ft.Text(v or "—", size=13, color=NAVY, expand=True)])

        info = card(ft.Column([
            ft.Row([ft.Text(f"{DOC_AR_SHORT[t]} – {DEPT_AR[dept]}", size=13, color=GOLD, weight=ft.FontWeight.BOLD, expand=True),
                    status_chip(doc["status"])]),
            ft.Text(doc["number"], size=18, weight=ft.FontWeight.BOLD, color=NAVY, rtl=False),
            ft.Divider(height=6, color="#EEE"),
            kv("الشركة", comp.get("name")), kv("التاريخ", doc["date"]), kv(DUE_LABEL[t], doc.get("due_date")),
            kv("المشروع", doc.get("project")), kv("الموضوع", doc.get("subject")), kv("المرجع", doc.get("reference")),
        ], spacing=6))
        items = []
        for n, it in enumerate(doc["items"], 1):
            if t == "estimation":
                uc = it["material"] + it["labour"]
                right = f"تكلفة {money(uc * it['qty'])}"
            elif t == "inquiry":
                right = ""
            else:
                right = money(it["qty"] * it["rate"])
            items.append(ft.Container(ft.Row([
                ft.Text(f"{n}.", color=GOLD, weight=ft.FontWeight.BOLD, width=22),
                ft.Column([ft.Text(it["description"], size=13, color=NAVY),
                           ft.Text(ltr(f"{it['qty']:g} {it['unit']}" + ("" if t in ("inquiry", "estimation") else f" × {money(it['rate'])}")),
                                   size=11, color=GREY, rtl=False)], spacing=1, expand=True),
                ft.Text(right, size=13, weight=ft.FontWeight.BOLD, color=NAVY)]), padding=ft.Padding(0, 6, 0, 6),
                border=ft.Border(bottom=ft.BorderSide(1, "#F0ECE3"))))
        tot_rows = []
        if t == "estimation":
            tot_rows += [("التكلفة المباشرة", tt["cost"]), (f"مصاريف عامة {doc['overhead_pct']:g}%", tt["overhead"]),
                         (f"ربح {doc['profit_pct']:g}%", tt["profit"]), ("سعر البيع", tt["subtotal"])]
        elif t != "inquiry":
            tot_rows.append(("الإجمالي قبل الضريبة", tt["subtotal"]))
        if t != "inquiry":
            if tt["discount"]:
                tot_rows.append(("خصم", -tt["discount"]))
            tot_rows.append((f"ضريبة القيمة المضافة {doc['vat_rate']:g}%", tt["vat"]))
        totals = ft.Column([ft.Row([ft.Text(k, size=13, color=GREY, expand=True), ft.Text(money(v), size=13, color=NAVY)])
                            for k, v in tot_rows], spacing=4)
        grand = ft.Container(ft.Row([ft.Text("الإجمالي شامل الضريبة", color=GOLD, weight=ft.FontWeight.BOLD, expand=True),
                                     ft.Text(f"AED {money(tt['grand'])}", color=ft.Colors.WHITE, weight=ft.FontWeight.BOLD, size=16)]),
                             bgcolor=NAVY, border_radius=12, padding=12, visible=t != "inquiry")

        async def share_pdf(e):
            await self.share_doc_pdf(doc_id)

        actions_row = ft.Row([
            ft.FilledButton("مشاركة PDF", icon=ft.Icons.PICTURE_AS_PDF, on_click=share_pdf, bgcolor=GOLD, expand=True),
            ft.OutlinedButton("تعديل", icon=ft.Icons.EDIT, on_click=lambda e: self.open_editor(doc_id, dept, t), expand=True),
        ], spacing=10)
        conv = []
        targets = {"inquiry": ["estimation", "quotation"], "estimation": ["quotation"], "quotation": ["invoice"],
                   "invoice": []}[t]
        for nt in targets:
            conv.append(ft.OutlinedButton(f"تحويل إلى {DOC_AR_SHORT[nt]}", icon=ft.Icons.TRANSFORM,
                                          on_click=lambda e, nt=nt: self.convert(doc_id, nt)))
        status_dd = dropdown("الحالة", doc["status"], [(s, STATUS_AR[s]) for s in STATUSES[t]], expand=True,
                             on_select=lambda e: self.set_status(doc_id, e.control.value))
        more = ft.Row([status_dd,
                       ft.IconButton(ft.Icons.CONTENT_COPY, tooltip="نسخ", on_click=lambda e: self.duplicate(doc_id)),
                       ft.IconButton(ft.Icons.DELETE_OUTLINE, icon_color="#B23A3A", tooltip="حذف",
                                     on_click=lambda e: self.confirm("حذف المستند", f"هل تريد حذف {doc['number']}؟",
                                                                     lambda: self.delete_doc(doc_id)))])
        self.push(self.sub_view(f"{DOC_AR_SHORT[t]} {doc['number']}", [
            info, actions_row, ft.Row(conv, wrap=True, spacing=8) if conv else ft.Container(), more,
            section_title(f"البنود ({len(doc['items'])})"),
            card(ft.Column(items or [ft.Text("لا توجد بنود", color=GREY)], spacing=0)),
            card(ft.Column([totals, grand], spacing=10)) if t != "inquiry" else ft.Container(),
            card(ft.Text(doc["notes"], size=12, color=GREY)) if doc.get("notes") else ft.Container(),
        ]))

    def set_status(self, doc_id, status):
        doc = self.db.document(doc_id)
        doc["status"] = status
        if doc["doc_type"] == "invoice" and status == "Paid":
            doc["paid_amount"] = round(doc["totals"]["grand"], 2)
        self.db.save_document(doc, doc["items"])
        self.toast("تم تحديث الحالة")

    def convert(self, doc_id, nt):
        new_id = self.db.convert(doc_id, nt)
        self.page.views.pop()
        doc = self.db.document(new_id)
        self.toast(f"تم إنشاء {DOC_AR_SHORT[nt]} {doc['number']}")
        self.open_editor(new_id, doc["dept"], nt)

    def duplicate(self, doc_id):
        src = self.db.document(doc_id)
        data = dict(src)
        data.pop("id")
        data.update(number=self.db.next_number(src["dept"], src["doc_type"]), date=dt.date.today().isoformat(),
                    status="Draft", paid_amount=0, parent_id=None)
        new_id = self.db.save_document(data, src["items"])
        self.page.views.pop()
        self.toast("تم إنشاء نسخة جديدة")
        self.open_editor(new_id, src["dept"], src["doc_type"])

    def delete_doc(self, doc_id):
        self.db.delete_document(doc_id)
        self.pop()
        self.toast("تم الحذف")

    async def share_doc_pdf(self, doc_id):
        doc = self.db.document(doc_id)
        st = self.db.settings()
        path = os.path.join(pdf_dir(), f"{doc['number']}.pdf")
        try:
            pdfgen.build_pdf(doc, st, path)
        except Exception as ex:  # keep the app alive and tell the user
            self.toast(f"تعذر إنشاء الملف: {ex}", error=True)
            return
        comp = (doc.get("company") or {}).get("name", "")
        await self.share.share_files([ft.ShareFile.from_path(path, name=os.path.basename(path))],
                                     subject=f"{DOC_EN[doc['doc_type']]} {doc['number']}",
                                     text=f"{DOC_EN[doc['doc_type']]} {doc['number']} – {comp}")

    # ------------------------------------------------------------ document editor
    def open_editor(self, doc_id, dept, t):
        st = self.db.settings()
        if doc_id:
            doc = self.db.document(doc_id)
            items = [dict(i) for i in doc["items"]]
        else:
            today = dt.date.today()
            due = today + dt.timedelta(days={"inquiry": 3, "estimation": 7, "quotation": 15 if dept == "supply" else 30,
                                             "invoice": 30}[t])
            doc = {"dept": dept, "doc_type": t, "number": self.db.next_number(dept, t), "date": today.isoformat(),
                   "due_date": due.isoformat(), "company_id": None, "attention": "", "project": "", "subject": "",
                   "reference": "", "status": "Draft", "discount": 0, "vat_rate": num(st.get("vat_rate"), 5),
                   "overhead_pct": 10 if t == "estimation" else 0, "profit_pct": 15 if t == "estimation" else 0,
                   "paid_amount": 0, "notes": "", "terms": default_terms(st, dept, t), "parent_id": None}
            items = []
        companies = self.db.companies()
        comp_dd = dropdown("الشركة / العميل" if t != "inquiry" else "الشركة / المورد",
                           str(doc["company_id"]) if doc.get("company_id") else None,
                           [(str(c["id"]), c["name"]) for c in companies], expand=True, enable_filter=True,
                           editable=True)
        f_number = tf("رقم المستند", doc["number"], rtl=False)
        f_date = tf("التاريخ (YYYY-MM-DD)", doc["date"], rtl=False, expand=True)
        f_due = tf(DUE_LABEL[t], doc.get("due_date", ""), rtl=False, expand=True)
        f_att = tf("عناية (Attn)", doc.get("attention", ""))
        f_proj = tf("المشروع", doc.get("project", ""))
        f_subj = tf("الموضوع", doc.get("subject", ""))
        f_ref = tf("المرجع (LPO / رقم عرض)", doc.get("reference", ""))
        f_status = dropdown("الحالة", doc.get("status", "Draft"), [(s, STATUS_AR[s]) for s in STATUSES[t]], expand=True)
        f_disc = num_tf("خصم (AED)", doc.get("discount", 0), expand=True, on_change=lambda e: refresh_totals())
        f_vat = num_tf("الضريبة %", doc.get("vat_rate", 5), expand=True, on_change=lambda e: refresh_totals())
        f_oh = num_tf("مصاريف عامة %", doc.get("overhead_pct", 0), expand=True, on_change=lambda e: refresh_totals())
        f_pr = num_tf("نسبة الربح %", doc.get("profit_pct", 0), expand=True, on_change=lambda e: refresh_totals())
        f_paid = num_tf("المبلغ المدفوع", doc.get("paid_amount", 0), expand=True)
        f_notes = tf("ملاحظات (تظهر في الـ PDF)", doc.get("notes", ""), multiline=True, min_lines=2, max_lines=5)
        f_terms = tf("الشروط والأحكام", doc.get("terms", ""), multiline=True, min_lines=3, max_lines=10, rtl=False)

        def date_btn(field):
            def on_pick(e):
                if e.control.value:
                    field.value = e.control.value.strftime("%Y-%m-%d")
                    field.update()

            def open_picker(e):
                try:
                    cur = dt.datetime.fromisoformat(field.value)
                except ValueError:
                    cur = dt.datetime.now()
                self.page.show_dialog(ft.DatePicker(value=cur, first_date=dt.datetime(2020, 1, 1),
                                                    last_date=dt.datetime(2040, 12, 31), on_change=on_pick))
            return ft.IconButton(ft.Icons.CALENDAR_MONTH, icon_color=GOLD, on_click=open_picker)

        items_col = ft.Column(spacing=8)
        totals_col = ft.Column(spacing=4)

        def cur_doc():
            return {"doc_type": t, "discount": num(f_disc.value), "vat_rate": num(f_vat.value),
                    "overhead_pct": num(f_oh.value), "profit_pct": num(f_pr.value)}

        def refresh_items(update=True):
            items_col.controls.clear()
            for idx, it in enumerate(items):
                if t == "estimation":
                    sub = f"{it['qty']:g} {it['unit']}  •  Unit cost {money(it['material'] + it['labour'])}"
                    amt = money(it["qty"] * (it["material"] + it["labour"]))
                elif t == "inquiry":
                    sub, amt = f"{it['qty']:g} {it['unit']}", ""
                else:
                    sub = f"{it['qty']:g} {it['unit']} × {money(it['rate'])}"
                    amt = money(it["qty"] * it["rate"])
                items_col.controls.append(ft.Container(ft.Row([
                    ft.Text(f"{idx + 1}", color=GOLD, weight=ft.FontWeight.BOLD, width=18),
                    ft.Column([ft.Text(it["description"] or "—", size=13, color=NAVY, max_lines=3,
                                       overflow=ft.TextOverflow.ELLIPSIS),
                               ft.Text(ltr(sub), size=11, color=GREY)], spacing=1, expand=True),
                    ft.Text(amt, size=13, weight=ft.FontWeight.BOLD, color=NAVY),
                    ft.IconButton(ft.Icons.DELETE_OUTLINE, icon_color="#B23A3A", icon_size=20,
                                  on_click=lambda e, i=idx: remove_item(i)),
                ], spacing=6), bgcolor=CREAM, border_radius=12, padding=ft.Padding(10, 4, 4, 4),
                    on_click=lambda e, i=idx: item_dialog(i)))
            if not items:
                items_col.controls.append(ft.Text("لا توجد بنود بعد – اضغط «إضافة بند»", color=GREY, size=12))
            refresh_totals(update)
            if update:
                items_col.update()

        def refresh_totals(update=True):
            if t == "inquiry":
                return
            tt = compute_totals(cur_doc(), items)
            rows = []
            if t == "estimation":
                rows += [("التكلفة المباشرة", tt["cost"]), ("مصاريف عامة", tt["overhead"]), ("الربح", tt["profit"]),
                         ("سعر البيع", tt["subtotal"])]
            else:
                rows.append(("الإجمالي قبل الضريبة", tt["subtotal"]))
            if tt["discount"]:
                rows.append(("خصم", -tt["discount"]))
            rows.append(("الضريبة", tt["vat"]))
            totals_col.controls = [ft.Row([ft.Text(k, size=13, color=GREY, expand=True), ft.Text(money(v), size=13, color=NAVY)])
                                   for k, v in rows] + [
                ft.Container(ft.Row([ft.Text("الإجمالي", color=GOLD, weight=ft.FontWeight.BOLD, expand=True),
                                     ft.Text(f"AED {money(tt['grand'])}", color=ft.Colors.WHITE, weight=ft.FontWeight.BOLD)]),
                             bgcolor=NAVY, border_radius=10, padding=10)]
            if t == "estimation":
                totals_col.controls.append(ft.Text(f"هامش الربح على سعر البيع: {tt['margin_pct']:.1f}%", size=12, color=GREY))
            if update:
                totals_col.update()

        def remove_item(i):
            items.pop(i)
            refresh_items()

        def item_dialog(i=None):
            it = items[i] if i is not None else {"description": "", "unit": "Nos", "qty": 1, "rate": 0, "material": 0, "labour": 0}
            d_desc = tf("الوصف", it["description"], multiline=True, min_lines=2, max_lines=4)
            d_unit = dropdown("الوحدة", it["unit"] if it["unit"] in UNITS else None, [(u, u) for u in UNITS],
                              expand=True, editable=True)
            if it["unit"] and it["unit"] not in UNITS:
                d_unit.text = it["unit"]
            d_qty = num_tf("الكمية", it["qty"], expand=True)
            d_rate = num_tf("سعر الوحدة (AED)", it["rate"])
            a, b = ("سعر الشراء/وحدة", "نقل ومناولة/وحدة") if dept == "supply" else ("مواد/وحدة", "عمالة/وحدة")
            d_mat = num_tf(a, it["material"], expand=True)
            d_lab = num_tf(b, it["labour"], expand=True)
            fields = [d_desc, ft.Row([d_unit, d_qty], spacing=8)]
            if t == "estimation":
                fields.append(ft.Row([d_mat, d_lab], spacing=8))
            elif t != "inquiry":
                fields.append(d_rate)

            def save(e):
                if not d_desc.value.strip():
                    d_desc.error = "اكتب وصف البند"; d_desc.update(); return
                new = {"description": d_desc.value.strip(), "unit": d_unit.value or d_unit.text or "Nos",
                       "qty": num(d_qty.value), "rate": num(d_rate.value), "material": num(d_mat.value),
                       "labour": num(d_lab.value)}
                if i is None:
                    items.append(new)
                else:
                    items[i] = new
                self.page.pop_dialog()
                refresh_items()

            self.page.show_dialog(ft.AlertDialog(
                title=ft.Text("بند جديد" if i is None else "تعديل البند"),
                content=ft.Container(ft.Column(fields, tight=True, spacing=10), width=420), rtl=True,
                actions=[ft.TextButton("إلغاء", on_click=lambda e: self.page.pop_dialog()),
                         ft.FilledButton("حفظ", on_click=save, bgcolor=NAVY)]))

        def save_doc(e=None):
            if not comp_dd.value:
                self.toast("اختار الشركة الأول", error=True); return
            data = dict(doc)
            data.update(number=f_number.value.strip(), date=f_date.value.strip(), due_date=f_due.value.strip(),
                        company_id=int(comp_dd.value), attention=f_att.value, project=f_proj.value,
                        subject=f_subj.value, reference=f_ref.value, status=f_status.value or "Draft",
                        discount=num(f_disc.value), vat_rate=num(f_vat.value), overhead_pct=num(f_oh.value),
                        profit_pct=num(f_pr.value), paid_amount=num(f_paid.value), notes=f_notes.value,
                        terms=f_terms.value)
            try:
                new_id = self.db.save_document(data, items)
            except Exception as ex:
                self.toast(f"لم يتم الحفظ: {ex}", error=True); return
            self.page.views.pop()
            if doc_id:  # came from detail view – rebuild it
                self.page.views.pop()
            self.toast("تم الحفظ ✓")
            self.open_detail(new_id)

        def add_company(e):
            self.open_company(None, on_saved=lambda cid: reload_companies(cid))

        def reload_companies(cid):
            comp_dd.options = [ft.DropdownOption(key=str(c["id"]), text=c["name"]) for c in self.db.companies()]
            comp_dd.value = str(cid)

        refresh_items(update=False)
        fields = [
            card(ft.Column([
                ft.Row([ft.Icon(DOC_ICON[t], color=GOLD), ft.Text(f"{DOC_AR_SHORT[t]} – قسم {DEPT_AR[dept]}",
                                                                  weight=ft.FontWeight.BOLD, color=NAVY)]),
                ft.Row([comp_dd, ft.IconButton(ft.Icons.ADD_BUSINESS, icon_color=GOLD, tooltip="شركة جديدة",
                                               on_click=add_company)]),
                f_att, f_number,
                ft.Row([f_date, date_btn(f_date)], spacing=0),
                ft.Row([f_due, date_btn(f_due)], spacing=0),
                f_proj, f_subj, f_ref, f_status,
            ], spacing=10)),
            section_title("البنود", ft.FilledButton("إضافة بند", icon=ft.Icons.ADD, bgcolor=GOLD,
                                                     on_click=lambda e: item_dialog())),
            card(items_col),
        ]
        if t != "inquiry":
            money_rows = [ft.Row([f_disc, f_vat], spacing=8)]
            if t == "estimation":
                money_rows.insert(0, ft.Row([f_oh, f_pr], spacing=8))
            if t == "invoice":
                money_rows.append(f_paid)
            fields += [section_title("الحسابات"), card(ft.Column(money_rows + [totals_col], spacing=10))]
        fields += [section_title("ملاحظات وشروط"), card(ft.Column([f_notes, f_terms], spacing=10)),
                   ft.FilledButton("حفظ المستند", icon=ft.Icons.SAVE, on_click=save_doc, bgcolor=NAVY, height=48)]
        self.push(self.sub_view(("تعديل " if doc_id else "إنشاء ") + DOC_AR_SHORT[t], fields,
                                actions=[ft.IconButton(ft.Icons.CHECK, icon_color=GOLD, on_click=save_doc)]))

    # ------------------------------------------------------------ companies
    def companies_screen(self):
        comps = self.db.companies(self.search["companies"])

        def tile(c):
            n_docs = len([1 for _ in self.db.con.execute("SELECT 1 FROM documents WHERE company_id=?", (c["id"],))])
            return card(ft.Row([
                ft.CircleAvatar(content=ft.Text((c["name"] or "?")[:1].upper(), color=GOLD, weight=ft.FontWeight.BOLD),
                                bgcolor=NAVY, radius=22),
                ft.Column([
                    ft.Text(c["name"], weight=ft.FontWeight.BOLD, color=NAVY, size=14, max_lines=1,
                            overflow=ft.TextOverflow.ELLIPSIS),
                    ft.Text(" • ".join(x for x in [KIND_AR.get(c["kind"], c["kind"]), c["contact_person"], c["phone"]] if x),
                            size=11, color=GREY, max_lines=1, overflow=ft.TextOverflow.ELLIPSIS),
                ], spacing=1, expand=True),
                ft.Column([ft.Text(str(n_docs), weight=ft.FontWeight.BOLD, color=NAVY),
                           ft.Text("مستند", size=10, color=GREY)], spacing=0,
                          horizontal_alignment=ft.CrossAxisAlignment.CENTER),
            ], spacing=12), on_click=lambda e, i=c["id"]: self.open_company(i))

        def on_search(e):
            self.search["companies"] = e.control.value
            lst.controls = [tile(c) for c in self.db.companies(e.control.value)] or [empty]
            lst.update()

        empty = card(ft.Column([ft.Icon(ft.Icons.APARTMENT, size=40, color=GOLD_LIGHT),
                                ft.Text("سجل الشركات فاضي", color=GREY),
                                ft.Text("اضغط + لتسجيل عميل أو مورد أو مقاول باطن", size=12, color=GREY)],
                               horizontal_alignment=ft.CrossAxisAlignment.CENTER), padding=26)
        lst = ft.Column([tile(c) for c in comps] or [empty], spacing=10)
        return ft.ListView(expand=True, padding=0, controls=[
            header_banner("سجل الشركات", "العملاء • الموردين • مقاولي الباطن"),
            ft.Container(ft.Column([
                tf("بحث (اسم / هاتف / إيميل)", self.search["companies"], prefix_icon=ft.Icons.SEARCH,
                   on_change=on_search),
                ft.Text(f"{len(comps)} شركة", size=12, color=GREY),
                lst,
            ], spacing=12), padding=ft.Padding(14, 14, 14, 90)),
        ])

    def open_company(self, cid, on_saved=None):
        c = self.db.company(cid) if cid else {"name": "", "name_ar": "", "kind": "Client", "contact_person": "",
                                               "phone": "", "email": "", "address": "", "trn": "", "notes": ""}
        f = {
            "name": tf("اسم الشركة (إنجليزي، يظهر في المستندات) *", c["name"]),
            "name_ar": tf("الاسم بالعربي (اختياري)", c["name_ar"]),
            "kind": dropdown("النوع", c["kind"], [(k, KIND_AR[k]) for k in KINDS]),
            "contact_person": tf("الشخص المسؤول", c["contact_person"]),
            "phone": tf("الهاتف", c["phone"], keyboard_type=ft.KeyboardType.PHONE, rtl=False),
            "email": tf("البريد الإلكتروني", c["email"], keyboard_type=ft.KeyboardType.EMAIL, rtl=False),
            "address": tf("العنوان", c["address"], multiline=True, min_lines=2),
            "trn": tf("الرقم الضريبي TRN", c["trn"], rtl=False),
            "notes": tf("ملاحظات", c["notes"], multiline=True, min_lines=2),
        }

        def save(e=None):
            if not f["name"].value.strip():
                f["name"].error = "الاسم مطلوب"; f["name"].update(); return
            data = {k: (w.value or "") for k, w in f.items()}
            data["name"] = data["name"].strip()
            if cid:
                data["id"] = cid
            new_id = self.db.save_company(data)
            self.toast("تم حفظ الشركة ✓")
            if on_saved:
                on_saved(new_id)
            self.pop()

        def delete():
            try:
                self.db.delete_company(cid)
                self.pop()
                self.toast("تم حذف الشركة")
            except ValueError as ex:
                self.toast(str(ex), error=True)

        controls = [card(ft.Column(list(f.values()), spacing=10)),
                    ft.FilledButton("حفظ", icon=ft.Icons.SAVE, on_click=save, bgcolor=NAVY, height=48)]
        if cid:
            docs = self.db.con.execute("SELECT id FROM documents WHERE company_id=? ORDER BY date DESC", (cid,)).fetchall()
            all_docs = {d["id"]: d for d in self.db.documents()}
            if docs:
                controls.append(section_title(f"مستندات الشركة ({len(docs)})"))
                controls += [self.doc_tile(all_docs[r["id"]], show_dept=True) for r in docs if r["id"] in all_docs]
            controls.append(ft.TextButton("حذف الشركة", icon=ft.Icons.DELETE_OUTLINE, icon_color="#B23A3A",
                                          on_click=lambda e: self.confirm("حذف الشركة", f"حذف {c['name']}؟", delete)))
        self.push(self.sub_view("تعديل شركة" if cid else "تسجيل شركة جديدة", controls,
                                actions=[ft.IconButton(ft.Icons.CHECK, icon_color=GOLD, on_click=save)]))

    # ------------------------------------------------------------ settings
    def settings_screen(self):
        st = self.db.settings()
        groups = [
            ("بيانات الشركة (تظهر في الهيدلتر)", [("brand", "الاسم التجاري"), ("legal_name", "الاسم القانوني"),
                                                   ("arabic_name", "الاسم بالعربي"), ("tagline", "الشعار النصي"),
                                                   ("license_no", "رقم الرخصة"), ("trn", "الرقم الضريبي TRN"),
                                                   ("address", "العنوان"), ("pobox", "صندوق البريد"),
                                                   ("phone", "الهاتف"), ("email", "الإيميل"), ("web", "الموقع")]),
            ("بيانات البنك (تظهر في الفاتورة)", [("bank_name", "اسم البنك"), ("bank_account_name", "اسم الحساب"),
                                                ("bank_account_no", "رقم الحساب"), ("bank_iban", "IBAN"),
                                                ("bank_swift", "SWIFT")]),
            ("التوقيع والضريبة", [("signatory", "اسم المفوض بالتوقيع"), ("signatory_title", "المسمى الوظيفي"),
                                  ("vat_rate", "نسبة الضريبة الافتراضية %")]),
            ("الشروط الافتراضية", [("terms_supply_quotation", "شروط عرض سعر التوريد"),
                                   ("terms_contracting_quotation", "شروط عرض سعر المقاولات"),
                                   ("terms_invoice", "شروط الفاتورة"), ("terms_inquiry", "تعليمات الاستفسار للمورد")]),
        ]
        fields = {}
        blocks = []
        for title, keys in groups:
            col = []
            for k, label in keys:
                multi = k.startswith("terms_") or k == "address"
                w = tf(label, st.get(k, ""), multiline=multi, min_lines=3 if k.startswith("terms_") else 1,
                       rtl=False if k not in ("arabic_name",) else True)
                fields[k] = w
                col.append(w)
            blocks += [section_title(title), card(ft.Column(col, spacing=10))]

        def save(e):
            self.db.set_settings({k: w.value or "" for k, w in fields.items()})
            self.toast("تم حفظ الإعدادات ✓")

        async def share_letterhead(e):
            path = os.path.join(pdf_dir(), "JSI-Letterhead.pdf")
            pdfgen.build_letterhead(self.db.settings(), path)
            await self.share.share_files([ft.ShareFile.from_path(path, name="JSI-Letterhead.pdf")])

        async def backup(e):
            stamp = dt.datetime.now().strftime("%Y%m%d-%H%M")
            path = os.path.join(pdf_dir(), f"JSI-Backup-{stamp}.db")
            self.db.con.commit()
            shutil.copyfile(self.db.path, path)
            await self.share.share_files([ft.ShareFile.from_path(path, name=os.path.basename(path))],
                                         text="نسخة احتياطية من بيانات برنامج JSI")

        return ft.ListView(expand=True, padding=0, controls=[
            header_banner("الإعدادات", "بيانات الهيدلتر والبنك والشروط"),
            ft.Container(ft.Column(blocks + [
                ft.FilledButton("حفظ الإعدادات", icon=ft.Icons.SAVE, on_click=save, bgcolor=NAVY, height=48),
                section_title("أدوات"),
                card(ft.Column([
                    ft.ListTile(leading=ft.Icon(ft.Icons.DESCRIPTION_OUTLINED, color=GOLD),
                                title=ft.Text("ورقة هيدلتر فاضية (PDF)"), on_click=share_letterhead),
                    ft.ListTile(leading=ft.Icon(ft.Icons.BACKUP_OUTLINED, color=GOLD),
                                title=ft.Text("نسخة احتياطية من البيانات"),
                                subtitle=ft.Text("ابعتها لنفسك على واتساب أو الإيميل", size=11), on_click=backup),
                ], spacing=0), padding=4),
                ft.Text("JSI Manager v1.0 – يعمل بدون إنترنت", size=11, color=GREY, text_align=ft.TextAlign.CENTER),
            ], spacing=12, horizontal_alignment=ft.CrossAxisAlignment.STRETCH), padding=ft.Padding(14, 14, 14, 90)),
        ])


def main(page: ft.Page):
    App(page)
    page.update()


if __name__ == "__main__":
    ft.run(main, assets_dir="assets")
