"""SQLite storage for the JSI Management app.

The database lives in the user's home folder (JSI_Data/jsi.db) so updating the
program files never touches saved data.
"""
import os
import sqlite3
import datetime as dt

DATA_DIR = os.environ.get("JSI_DATA_DIR") or os.path.join(os.path.expanduser("~"), "JSI_Data")
DB_PATH = os.path.join(DATA_DIR, "jsi.db")

DEPTS = {"supply": "Supply", "contracting": "Contracting"}
DEPT_AR = {"supply": "التوريد", "contracting": "المقاولات"}
DEPT_CODE = {"supply": "S", "contracting": "C"}

DOC_TYPES = ["inquiry", "estimation", "quotation", "invoice"]
DOC_AR = {"inquiry": "الاستفسارات (Inquiry)", "estimation": "التقديرات (Estimation)",
          "quotation": "عروض الأسعار (Quotation)", "invoice": "الفواتير (Invoice)"}
DOC_AR_SHORT = {"inquiry": "استفسار", "estimation": "تقدير تكلفة", "quotation": "عرض سعر", "invoice": "فاتورة"}
DOC_CODE = {"inquiry": "INQ", "estimation": "EST", "quotation": "QT", "invoice": "INV"}

STATUSES = {
    "inquiry": ["Draft", "Sent", "Replied", "Closed"],
    "estimation": ["Draft", "Approved", "Quoted"],
    "quotation": ["Draft", "Sent", "Accepted", "Rejected"],
    "invoice": ["Draft", "Issued", "Partially Paid", "Paid", "Cancelled"],
}
STATUS_AR = {"Draft": "مسودة", "Sent": "مُرسل", "Replied": "تم الرد", "Closed": "مغلق",
             "Approved": "معتمد", "Quoted": "تم التسعير", "Accepted": "مقبول", "Rejected": "مرفوض",
             "Issued": "صادرة", "Partially Paid": "مدفوعة جزئياً", "Paid": "مدفوعة", "Cancelled": "ملغاة"}

UNITS = ["Nos", "Pcs", "Set", "Lot", "LS", "m", "m²", "m³", "Lm", "kg", "Ton", "Bag", "Pallet",
         "Load", "Roll", "Box", "Ltr", "Hr", "Day", "Month", "Trip"]

DEFAULT_SETTINGS = {
    "brand": "JSI Design Fit and Supply",
    "legal_name": "JSI DECORATION DESIGN & FIT-OUT EST.",
    "arabic_name": "مؤسسة ج اس اي لأعمال تصميم تنفيذ الديكور",
    "tagline": "Interior Design  •  Fit-Out  •  Building Materials Supply",
    "address": "Office 53-103, Dubai Investment Park 2, Dubai, U.A.E.",
    "pobox": "P.O. Box 12345, Dubai",
    "phone": "+971 50 869 7066",
    "email": "info@jsi-com.net",
    "web": "www.jsidesignfit.com",
    "license_no": "1425181",
    "trn": "",
    "bank_name": "",
    "bank_account_name": "JSI DECORATION DESIGN & FIT-OUT EST.",
    "bank_account_no": "",
    "bank_iban": "",
    "bank_swift": "",
    "currency": "AED",
    "vat_rate": "5",
    "output_dir": os.path.join(os.path.expanduser("~"), "Documents", "JSI Documents"),
    "signatory": "Ayman Zakry Said Rezk",
    "signatory_title": "General Manager",
    "terms_supply_quotation": "1. Prices are in UAE Dirhams (AED) and exclude VAT unless stated.\n2. Validity: 15 days from the date of this quotation.\n3. Delivery: within 3–5 working days from confirmed LPO, subject to stock.\n4. Payment: 50% advance with LPO, balance on delivery.\n5. Prices are for delivery to site in Dubai; other Emirates on request.\n6. Offloading at site is by the client unless stated otherwise.",
    "terms_contracting_quotation": "1. Prices are in UAE Dirhams (AED) and exclude VAT unless stated.\n2. Validity: 30 days from the date of this quotation.\n3. Payment: 40% advance, 50% progressive against work done, 10% on handover.\n4. Completion period to be agreed on confirmation; site must be ready and accessible.\n5. Authority approvals and fees are excluded unless stated.\n6. Any work outside the above scope will be treated as a variation.",
    "terms_invoice": "1. Please make payment by bank transfer or cheque in the name of the company.\n2. Payment is due within the period stated above.\n3. Kindly quote the invoice number in your payment reference.",
    "terms_inquiry": "1. Please quote your best unit prices in AED, excluding VAT.\n2. State delivery period, validity and payment terms.\n3. Attach product data sheets / certificates where applicable.\n4. Kindly reply by the date stated above.",
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    name_ar TEXT DEFAULT '',
    kind TEXT DEFAULT 'Client',
    contact_person TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    email TEXT DEFAULT '',
    address TEXT DEFAULT '',
    trn TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dept TEXT NOT NULL,
    doc_type TEXT NOT NULL,
    number TEXT NOT NULL UNIQUE,
    date TEXT NOT NULL,
    company_id INTEGER REFERENCES companies(id),
    attention TEXT DEFAULT '',
    project TEXT DEFAULT '',
    subject TEXT DEFAULT '',
    reference TEXT DEFAULT '',
    due_date TEXT DEFAULT '',
    status TEXT DEFAULT 'Draft',
    discount REAL DEFAULT 0,
    vat_rate REAL DEFAULT 5,
    overhead_pct REAL DEFAULT 0,
    profit_pct REAL DEFAULT 0,
    paid_amount REAL DEFAULT 0,
    notes TEXT DEFAULT '',
    terms TEXT DEFAULT '',
    parent_id INTEGER,
    created TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doc_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    pos INTEGER,
    description TEXT,
    unit TEXT,
    qty REAL DEFAULT 0,
    rate REAL DEFAULT 0,
    material REAL DEFAULT 0,
    labour REAL DEFAULT 0
);
"""


class DB:
    def __init__(self, path=None):
        self.path = path or DB_PATH
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        self.con = sqlite3.connect(self.path)
        self.con.row_factory = sqlite3.Row
        self.con.execute("PRAGMA foreign_keys = ON")
        self.con.executescript(SCHEMA)
        for k, v in DEFAULT_SETTINGS.items():
            self.con.execute("INSERT OR IGNORE INTO settings(key, value) VALUES (?, ?)", (k, v))
        self.con.commit()

    # ---------- settings ----------
    def settings(self):
        return {r["key"]: r["value"] for r in self.con.execute("SELECT key, value FROM settings")}

    def set_settings(self, data):
        for k, v in data.items():
            self.con.execute("INSERT OR REPLACE INTO settings(key, value) VALUES (?, ?)", (k, str(v)))
        self.con.commit()

    # ---------- companies ----------
    def companies(self, search=""):
        q = "SELECT * FROM companies"
        args = ()
        if search:
            q += " WHERE name LIKE ? OR name_ar LIKE ? OR contact_person LIKE ? OR phone LIKE ? OR email LIKE ?"
            args = tuple(f"%{search}%" for _ in range(5))
        return [dict(r) for r in self.con.execute(q + " ORDER BY name COLLATE NOCASE", args)]

    def company(self, cid):
        r = self.con.execute("SELECT * FROM companies WHERE id=?", (cid,)).fetchone()
        return dict(r) if r else None

    def save_company(self, data):
        fields = ["name", "name_ar", "kind", "contact_person", "phone", "email", "address", "trn", "notes"]
        vals = [data.get(f, "") for f in fields]
        if data.get("id"):
            self.con.execute(f"UPDATE companies SET {', '.join(f + '=?' for f in fields)} WHERE id=?",
                             vals + [data["id"]])
            cid = data["id"]
        else:
            cur = self.con.execute(f"INSERT INTO companies({', '.join(fields)}) VALUES ({', '.join('?' * len(fields))})", vals)
            cid = cur.lastrowid
        self.con.commit()
        return cid

    def delete_company(self, cid):
        n = self.con.execute("SELECT COUNT(*) FROM documents WHERE company_id=?", (cid,)).fetchone()[0]
        if n:
            raise ValueError(f"لا يمكن حذف الشركة: مرتبطة بعدد {n} مستند")
        self.con.execute("DELETE FROM companies WHERE id=?", (cid,))
        self.con.commit()

    # ---------- documents ----------
    def next_number(self, dept, doc_type, date=None):
        year = (date or dt.date.today().isoformat())[:4]
        prefix = f"JSI-{DEPT_CODE[dept]}-{DOC_CODE[doc_type]}-{year}-"
        rows = self.con.execute("SELECT number FROM documents WHERE number LIKE ?", (prefix + "%",)).fetchall()
        n = 0
        for r in rows:
            try:
                n = max(n, int(r["number"].rsplit("-", 1)[1]))
            except ValueError:
                pass
        return f"{prefix}{n + 1:04d}"

    def documents(self, dept=None, doc_type=None, search=""):
        q = ("SELECT d.*, c.name AS company_name FROM documents d "
             "LEFT JOIN companies c ON c.id = d.company_id WHERE 1=1")
        args = []
        if dept:
            q += " AND d.dept=?"; args.append(dept)
        if doc_type:
            q += " AND d.doc_type=?"; args.append(doc_type)
        if search:
            q += " AND (d.number LIKE ? OR c.name LIKE ? OR d.project LIKE ? OR d.subject LIKE ?)"
            args += [f"%{search}%"] * 4
        q += " ORDER BY d.date DESC, d.id DESC"
        docs = [dict(r) for r in self.con.execute(q, args)]
        for d in docs:
            d["totals"] = self.totals(d)
        return docs

    def document(self, doc_id):
        r = self.con.execute("SELECT * FROM documents WHERE id=?", (doc_id,)).fetchone()
        if not r:
            return None
        d = dict(r)
        d["items"] = [dict(i) for i in self.con.execute("SELECT * FROM items WHERE doc_id=? ORDER BY pos", (doc_id,))]
        d["company"] = self.company(d["company_id"]) if d["company_id"] else None
        d["totals"] = self.totals(d)
        return d

    def save_document(self, data, items):
        fields = ["dept", "doc_type", "number", "date", "company_id", "attention", "project", "subject",
                  "reference", "due_date", "status", "discount", "vat_rate", "overhead_pct", "profit_pct",
                  "paid_amount", "notes", "terms", "parent_id"]
        vals = [data.get(f) for f in fields]
        if data.get("id"):
            self.con.execute(f"UPDATE documents SET {', '.join(f + '=?' for f in fields)} WHERE id=?",
                             vals + [data["id"]])
            doc_id = data["id"]
            self.con.execute("DELETE FROM items WHERE doc_id=?", (doc_id,))
        else:
            cur = self.con.execute(f"INSERT INTO documents({', '.join(fields)}) VALUES ({', '.join('?' * len(fields))})", vals)
            doc_id = cur.lastrowid
        for pos, it in enumerate(items, 1):
            self.con.execute("INSERT INTO items(doc_id, pos, description, unit, qty, rate, material, labour) "
                             "VALUES (?,?,?,?,?,?,?,?)",
                             (doc_id, pos, it.get("description", ""), it.get("unit", ""), float(it.get("qty") or 0),
                              float(it.get("rate") or 0), float(it.get("material") or 0), float(it.get("labour") or 0)))
        self.con.commit()
        return doc_id

    def delete_document(self, doc_id):
        self.con.execute("DELETE FROM items WHERE doc_id=?", (doc_id,))
        self.con.execute("DELETE FROM documents WHERE id=?", (doc_id,))
        self.con.commit()

    def convert(self, doc_id, new_type):
        """Copy a document (and its items) into a new document of another type."""
        src = self.document(doc_id)
        today = dt.date.today().isoformat()
        st = self.settings()
        data = {k: src[k] for k in ["dept", "company_id", "attention", "project", "subject", "reference",
                                     "discount", "vat_rate", "notes"]}
        data.update(doc_type=new_type, number=self.next_number(src["dept"], new_type, today), date=today,
                    status="Draft", overhead_pct=0, profit_pct=0, paid_amount=0, parent_id=doc_id,
                    reference=src["number"], due_date="",
                    terms=default_terms(st, src["dept"], new_type))
        items = []
        for it in src["items"]:
            it = dict(it)
            if src["doc_type"] == "estimation" and new_type != "estimation":
                # selling rate = unit cost + overhead + profit
                it["rate"] = round(estimation_unit_price(src, it), 2)
            items.append(it)
        return self.save_document(data, items)

    # ---------- calculations ----------
    def totals(self, d):
        items = d.get("items")
        if items is None:
            items = [dict(i) for i in self.con.execute("SELECT * FROM items WHERE doc_id=?", (d["id"],))]
        return compute_totals(d, items)

    def dashboard(self):
        out = {"companies": self.con.execute("SELECT COUNT(*) FROM companies").fetchone()[0]}
        year = dt.date.today().strftime("%Y")
        for dept in DEPTS:
            docs = self.documents(dept=dept)
            inv = [x for x in docs if x["doc_type"] == "invoice" and x["status"] != "Cancelled"]
            out[dept] = {
                "counts": {t: sum(1 for x in docs if x["doc_type"] == t) for t in DOC_TYPES},
                "invoiced_year": sum(x["totals"]["grand"] for x in inv if x["date"].startswith(year)),
                "outstanding": sum(max(x["totals"]["grand"] - (x["paid_amount"] or 0), 0) for x in inv
                                   if x["status"] not in ("Paid", "Draft")),
                "open_quotes": sum(x["totals"]["grand"] for x in docs
                                   if x["doc_type"] == "quotation" and x["status"] in ("Draft", "Sent")),
            }
        out["recent"] = self.documents()[:12]
        return out


def default_terms(settings, dept, doc_type):
    if doc_type == "quotation":
        return settings.get(f"terms_{dept}_quotation", "")
    if doc_type in ("invoice", "inquiry"):
        return settings.get(f"terms_{doc_type}", "")
    return ""


def estimation_unit_price(doc, item):
    cost = (item.get("material") or 0) + (item.get("labour") or 0)
    f = (1 + (doc.get("overhead_pct") or 0) / 100) * (1 + (doc.get("profit_pct") or 0) / 100)
    return cost * f


def compute_totals(d, items):
    vat_rate = d.get("vat_rate") or 0
    if d.get("doc_type") == "estimation":
        material = sum((i.get("qty") or 0) * (i.get("material") or 0) for i in items)
        labour = sum((i.get("qty") or 0) * (i.get("labour") or 0) for i in items)
        cost = material + labour
        overhead = cost * (d.get("overhead_pct") or 0) / 100
        profit = (cost + overhead) * (d.get("profit_pct") or 0) / 100
        selling = cost + overhead + profit
        discount = d.get("discount") or 0
        net = selling - discount
        vat = net * vat_rate / 100
        return {"material": material, "labour": labour, "cost": cost, "overhead": overhead, "profit": profit,
                "subtotal": selling, "discount": discount, "net": net, "vat": vat, "grand": net + vat,
                "margin_pct": (net - cost) / net * 100 if net else 0}
    subtotal = sum((i.get("qty") or 0) * (i.get("rate") or 0) for i in items)
    discount = d.get("discount") or 0
    net = subtotal - discount
    vat = net * vat_rate / 100
    return {"subtotal": subtotal, "discount": discount, "net": net, "vat": vat, "grand": net + vat}
