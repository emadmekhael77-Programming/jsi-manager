"""Create a demo database and render sample PDFs of every document type.

Usage:  python make_samples.py [output_folder]
Uses a separate demo database, so the real data is never touched.
"""
import os
import sys
import tempfile

import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
from db import DB, default_terms
import pdfgen

out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "samples")
os.makedirs(out_dir, exist_ok=True)
db_path = os.path.join(tempfile.gettempdir(), "jsi_demo.db")
if os.path.exists(db_path):
    os.remove(db_path)
db = DB(db_path)
st = db.settings()
st["trn"] = "100XXXXXXXX0003"           # sample only
st["bank_name"] = "Your Bank Name"       # sample only
st["bank_account_no"] = "XXXX-XXXXXXX-XX"
st["bank_iban"] = "AE00 0000 0000 0000 0000 000"
st["bank_swift"] = "XXXXAEAD"
db.set_settings(st)

client = db.save_company({"name": "Sample Client Contracting LLC", "name_ar": "شركة العميل للمقاولات (نموذج)",
                          "kind": "Client", "contact_person": "Mr. Ahmed Hassan", "phone": "+971 4 000 0000",
                          "email": "projects@sampleclient.ae", "address": "Al Quoz Industrial Area 3, Dubai, U.A.E.",
                          "trn": "100YYYYYYYY0003"})
supplier = db.save_company({"name": "Sample Building Materials Trading LLC", "kind": "Supplier",
                            "contact_person": "Sales Department", "phone": "+971 6 000 0000",
                            "email": "sales@samplesupplier.ae", "address": "Industrial Area 13, Sharjah, U.A.E."})

D = "2026-12-08"
SUPPLY_ITEMS = [
    {"description": "Hollow concrete block 20 cm (400 x 200 x 200 mm), 7 N/mm²", "unit": "Nos", "qty": 5000, "rate": 3.10, "material": 2.45, "labour": 0.25},
    {"description": "Solid concrete block 20 cm (400 x 200 x 200 mm)", "unit": "Nos", "qty": 1500, "rate": 3.60, "material": 2.90, "labour": 0.25},
    {"description": "Ordinary Portland Cement (OPC) 50 kg bag", "unit": "Bag", "qty": 400, "rate": 17.50, "material": 14.20, "labour": 0.80},
    {"description": "Tile adhesive, grey, 20 kg bag", "unit": "Bag", "qty": 250, "rate": 19.00, "material": 15.50, "labour": 0.60},
    {"description": "Interlock paving 6 cm, grey, rectangular", "unit": "m²", "qty": 320, "rate": 29.00, "material": 23.00, "labour": 1.50},
]
CONTRACT_ITEMS = [
    {"description": "Gypsum board false ceiling, 12.5 mm board on GI frame, including bulkheads and cove-light details", "unit": "m²", "qty": 180, "rate": 85.00, "material": 38.00, "labour": 22.00},
    {"description": "Drywall partition 100 mm, double-sided gypsum board with 50 mm rock-wool insulation", "unit": "m²", "qty": 95, "rate": 140.00, "material": 62.00, "labour": 35.00},
    {"description": "Frameless 12 mm tempered glass partition with door and patch fittings", "unit": "m²", "qty": 24, "rate": 420.00, "material": 260.00, "labour": 60.00},
    {"description": "Painting: one coat primer and two coats emulsion, walls and ceilings", "unit": "m²", "qty": 650, "rate": 14.00, "material": 5.00, "labour": 5.50},
    {"description": "Supply and installation of split AC units 2.0 TR including copper piping and drain", "unit": "Nos", "qty": 4, "rate": 3950.00, "material": 2700.00, "labour": 450.00},
]

docs = []
for dept, items, proj in (("supply", SUPPLY_ITEMS, "Warehouse Extension – DIP 2"),
                          ("contracting", CONTRACT_ITEMS, "Office Fit-Out, Business Bay")):
    base = dict(dept=dept, date=D, attention="", project=proj, reference="", discount=0, vat_rate=5,
                overhead_pct=0, profit_pct=0, paid_amount=0, notes="", parent_id=None)
    # Inquiry to supplier / subcontractor
    inq = dict(base, doc_type="inquiry", number=db.next_number(dept, "inquiry", D), company_id=supplier,
               subject="Request for quotation – " + ("building materials" if dept == "supply" else "fit-out works"),
               due_date="2026-12-12", status="Sent", terms=default_terms(st, dept, "inquiry"))
    docs.append(db.save_document(inq, [{k: v for k, v in i.items() if k in ("description", "unit", "qty")} for i in items]))
    # Estimation
    est = dict(base, doc_type="estimation", number=db.next_number(dept, "estimation", D), company_id=client,
               subject="Cost estimate – " + proj, due_date="", status="Approved",
               overhead_pct=8 if dept == "contracting" else 5, profit_pct=15 if dept == "contracting" else 12,
               notes="Prices based on supplier offers received this week. Recheck before quoting if older than 15 days.")
    est_id = db.save_document(est, items)
    docs.append(est_id)
    # Quotation & invoice converted from the estimate, as a user would do
    q_id = db.convert(est_id, "quotation")
    q = db.document(q_id)
    for it, orig in zip(q["items"], items):
        it["rate"] = orig["rate"]
    q.update(notes="", subject=("Supply of building materials – " if dept == "supply" else "Interior fit-out works – ") + proj,
             due_date="2026-12-23" if dept == "supply" else "2027-01-07", status="Sent")
    db.save_document(q, q["items"])
    docs.append(q_id)
    i_id = db.convert(q_id, "invoice")
    inv = db.document(i_id)
    inv.update(notes="", due_date="2027-01-07", status="Issued", reference="LPO-2026-1187 / " + q["number"])
    db.save_document(inv, inv["items"])
    docs.append(i_id)

st = db.settings()
for d_id in docs:
    d = db.document(d_id)
    name = f"Sample-{d['dept'].title()}-{d['doc_type'].title()}.pdf"
    pdfgen.build_pdf(d, st, os.path.join(out_dir, name))
    print("wrote", name)
pdfgen.build_letterhead(st, os.path.join(out_dir, "Blank-Letterhead.pdf"))
print("wrote Blank-Letterhead.pdf")
