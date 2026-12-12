/* JSI Manager – web / PWA version. Data is kept in this browser and shared with the team through a file in the
   company Google Drive (info@jsi-com.net), so every user sees the same quotations, invoices and companies. */
(function () {
  "use strict";
  const KEY = "jsi_manager_data_v1";
  const DEPT_AR = { supply: "Supply", contracting: "Contracting" };
  const DEPT_CODE = { supply: "S", contracting: "C" };
  const APP_VERSION = "1.10.0"; // keep in step with VERSION in sw.js
  const TYPES = ["inquiry", "estimation", "quotation", "proforma", "invoice"];
  const TYPE_AR = { inquiry: "Inquiry", estimation: "Estimation", quotation: "Quotation", proforma: "Proforma", invoice: "Invoice" };
  const TYPE_PL = { inquiry: "Inquiries", estimation: "Estimations", quotation: "Quotations", proforma: "Proforma Invoices", invoice: "Invoices" };
  const TYPE_EN = { inquiry: "Inquiry", estimation: "Estimation", quotation: "Quotation", proforma: "Proforma Invoice", invoice: "Invoice" };
  const TYPE_CODE = { inquiry: "INQ", estimation: "EST", quotation: "QT", proforma: "PI", invoice: "INV" };
  const TYPE_ICON = { inquiry: "❓", estimation: "🧮", quotation: "💲", proforma: "📄", invoice: "🧾" };
  const DUE_AR = { inquiry: "Reply by", estimation: "Target date", quotation: "Valid until", proforma: "Payment due", invoice: "Due date" };
  const STATUSES = {
    inquiry: ["Draft", "Sent", "Replied", "Closed"], estimation: ["Draft", "Approved", "Quoted"],
    quotation: ["Draft", "Sent", "Accepted", "Rejected"], proforma: ["Draft", "Sent", "Paid", "Invoiced", "Cancelled"], invoice: ["Draft", "Issued", "Partially Paid", "Paid", "Cancelled"],
  };
  const STATUS_AR = { Draft: "Draft", Sent: "Sent", Replied: "Replied", Closed: "Closed", Approved: "Approved", Quoted: "Quoted",
    Accepted: "Accepted", Rejected: "Rejected", Issued: "Issued", "Partially Paid": "Partially Paid", Paid: "Paid", Invoiced: "Invoiced", Cancelled: "Cancelled" };
  const STATUS_COLOR = { Draft: "#8A8D9C", Sent: "#2F6FD6", Replied: "#2F9E8F", Closed: "#555", Approved: "#2F9E44", Quoted: "#7A4FD6",
    Accepted: "#2F9E44", Rejected: "#D64545", Issued: "#2F6FD6", "Partially Paid": "#E08A1E", Paid: "#2F9E44", Invoiced: "#7A4FD6", Cancelled: "#D64545" };
  const UNITS = ["Nos", "Pcs", "Set", "Lot", "LS", "m", "m²", "m³", "Lm", "kg", "Ton", "Bag", "Pallet", "Load", "Roll", "Box", "Ltr", "Hr", "Day", "Month", "Trip"];
  const KINDS = { Client: "Client", Supplier: "Supplier", Subcontractor: "Subcontractor", "Client & Supplier": "Client & Supplier" };
  const DEFAULT_SETTINGS = {
    brand: "JSI Design Fit and Supply", legal_name: "JSI DECORATION DESIGN & FIT-OUT EST.",
    arabic_name: "مؤسسة ج اس اي لأعمال تصميم تنفيذ الديكور",
    tagline: "Interior Design  •  Fit-Out  •  Building Materials Supply",
    address: "Office 53-103, Dubai Investment Park 2, Dubai, U.A.E.", pobox: "P.O. Box 12345, Dubai",
    phone: "+971 50 869 7066", email: "info@jsi-com.net", web: "www.jsidesignfit.com", license_no: "1425181", trn: "",
    bank_name: "", bank_account_name: "JSI DECORATION DESIGN & FIT-OUT EST.", bank_account_no: "", bank_iban: "", bank_swift: "", bank_account_type: "",
    mail_from: "info@jsi-com.net", mail_cc: "", google_client_id: "1004328871969-8r4260tpa2u925kvqu8keva6plo4svte.apps.googleusercontent.com", suggest_markup: "15",
    profile_msg: "Dear {contact},\n\nGreetings from {brand}.\n\nPlease find attached our company profile, covering our interior design, fit-out and building materials supply services.\n\nWe would be glad to support your upcoming projects and look forward to working with you.\n\nBest regards,\n{signatory}\n{brand}\nTel: {phone}  |  {email}\n{web}",
    mail_body: "Dear {contact},\n\nPlease find attached our {doctype} No. {number}{project}.\n\nShould you need any clarification, please do not hesitate to contact us.\n\nBest regards,\n{signatory}\n{brand}\nTel: {phone}  |  {email}\n{web}",
    vat_rate: "5", contact2_name: "", contact2_title: "Marketing and Operations Manager", contact2_phone: "", contact2_email: "", cash_limit: "10000", late_fee_pct: "2", signatory: "Ayman Zakry Said Rezk", signatory_title: "General Manager",
    terms_supply_quotation: "1. Prices are in UAE Dirhams (AED) and exclude VAT unless stated.\n2. Validity: 15 days from the date of this quotation.\n3. Delivery: within 3–5 working days from confirmed LPO, subject to stock.\n4. Payment: 50% advance with LPO, balance on delivery.\n5. Prices are for delivery to site in Dubai; other Emirates on request.\n6. Offloading at site is by the client unless stated otherwise.\n7. Any additional vertical or horizontal movement of materials on site (lifting, shifting, distribution to floors) is by the Main Contractor.\n8. Payment is due from the invoice date and is not subject to or dependent on consultant approval.\n9. This offer covers only the specified items as per the item descriptions and attachments; any change will be treated as a variation.\n10. Any delay in payment beyond the agreed payment terms will incur a late payment charge of 2% per month on the overdue amount.",
    terms_contracting_quotation: "1. Prices are in UAE Dirhams (AED) and exclude VAT unless stated.\n2. Validity: 30 days from the date of this quotation.\n3. Payment: 40% advance, 50% progressive against work done, 10% on handover.\n4. Completion period to be agreed on confirmation; site must be ready and accessible.\n5. Scaffolding, access equipment and any additional vertical or horizontal movement of materials on site are by the Main Contractor.\n6. All NOCs and authority approvals, including their fees, are the responsibility of the Main Contractor.\n7. Payment is due from the invoice date and is not subject to or dependent on consultant approval.\n8. This offer covers only the specified items as per the item descriptions and attachments; any change will be treated as a variation.\n9. Any delay in payment beyond the agreed payment terms will incur a late payment charge of 2% per month on the overdue amount.",
    terms_invoice: "1. Please make payment by bank transfer or cheque in the name of the company.\n2. Payment is due within the period stated above, counted from the invoice date, and is not subject to or dependent on consultant approval.\n3. Kindly quote the invoice number in your payment reference.\n4. Any delay in payment beyond the agreed payment terms will incur a late payment charge of 2% per month on the overdue amount.",
    terms_proforma: "1. This proforma invoice is issued against our accepted quotation and is not a tax invoice. The tax invoice will be issued on receipt of payment / delivery.\n2. Payment: as per the accepted quotation, by bank transfer or cheque in the name of the company.\n3. Prices and quantities are as per the accepted quotation; any change will be treated as a variation.\n4. Kindly quote the proforma invoice number in your payment reference.", terms_v4: 1,
    terms_inquiry: "1. Please quote your best unit prices in AED, excluding VAT.\n2. State delivery period, validity and payment terms.\n3. Attach product data sheets / certificates where applicable.\n4. Kindly reply by the date stated above.",
  };

  // terms upgrade (Dec 2026): old default text is replaced; customised text gets the new clauses appended
  const OLD_TERMS = { terms_supply_quotation: "1. Prices are in UAE Dirhams (AED) and exclude VAT unless stated.\n2. Validity: 15 days from the date of this quotation.\n3. Delivery: within 3–5 working days from confirmed LPO, subject to stock.\n4. Payment: 50% advance with LPO, balance on delivery.\n5. Prices are for delivery to site in Dubai; other Emirates on request.\n6. Offloading at site is by the client unless stated otherwise.", terms_contracting_quotation: "1. Prices are in UAE Dirhams (AED) and exclude VAT unless stated.\n2. Validity: 30 days from the date of this quotation.\n3. Payment: 40% advance, 50% progressive against work done, 10% on handover.\n4. Completion period to be agreed on confirmation; site must be ready and accessible.\n5. Authority approvals and fees are excluded unless stated.\n6. Any work outside the above scope will be treated as a variation.", terms_invoice: "1. Please make payment by bank transfer or cheque in the name of the company.\n2. Payment is due within the period stated above.\n3. Kindly quote the invoice number in your payment reference." };
  const lateFeeText = () => `Any delay in payment beyond the agreed payment terms will incur a late payment charge of ${(typeof DB !== "undefined" && DB && DB.settings && DB.settings.late_fee_pct) || 2}% per month on the overdue amount.`;
  const NEW_CLAUSES = {
    terms_supply_quotation: [["vertical or horizontal", "Any additional vertical or horizontal movement of materials on site (lifting, shifting, distribution to floors) is by the Main Contractor."],
      ["consultant approval", "Payment is due from the invoice date and is not subject to or dependent on consultant approval."],
      ["as per the item descriptions", "This offer covers only the specified items as per the item descriptions and attachments; any change will be treated as a variation."], ["late payment", lateFeeText]],
    terms_contracting_quotation: [["scaffolding", "Scaffolding, access equipment and any additional vertical or horizontal movement of materials on site are by the Main Contractor."],
      ["noc", "All NOCs and authority approvals, including their fees, are the responsibility of the Main Contractor."],
      ["consultant approval", "Payment is due from the invoice date and is not subject to or dependent on consultant approval."],
      ["as per the item descriptions", "This offer covers only the specified items as per the item descriptions and attachments; any change will be treated as a variation."], ["late payment", lateFeeText]],
    terms_invoice: [["consultant approval", "Payment is counted from the invoice date and is not subject to or dependent on consultant approval."], ["late payment", lateFeeText]],
  };
  function addClauses(text, list) {
    const lines = (text || "").split("\n").filter((l) => l.trim());
    let added = 0;
    for (const [mark, txt] of list) if (!lines.some((l) => l.toLowerCase().includes(mark))) {
      const rep = mark === "as per the item descriptions" ? lines.findIndex((l) => /outside the above scope/i.test(l)) : -1;
      if (rep >= 0) { lines[rep] = (lines[rep].match(/^\s*\d+\.\s*/) || [""])[0] + (typeof txt === "function" ? txt() : txt); added++; continue; }
      const n = Math.max(0, ...lines.map((l) => +((l.match(/^\s*(\d+)\./) || [])[1] || 0))); lines.push(`${n + 1}. ${typeof txt === "function" ? txt() : txt}`); added++;
    }
    return { text: lines.join("\n"), added };
  }
  const clausesFor = (d, full) => d.doc_type === "invoice" ? NEW_CLAUSES.terms_invoice
    : (full || d.dept === "contracting" ? NEW_CLAUSES.terms_contracting_quotation : NEW_CLAUSES.terms_supply_quotation);
  function upgradeTerms(st) {
    let changed = false;
    for (const k of Object.keys(NEW_CLAUSES)) {
      if (st[k] === OLD_TERMS[k]) { st[k] = DEFAULT_SETTINGS[k]; changed = true; continue; }
      let lines = (st[k] || "").split("\n").filter((l) => l.trim());
      for (const [mark, txt] of NEW_CLAUSES[k]) if (!lines.some((l) => l.toLowerCase().includes(mark))) {
        const n = lines.filter((l) => /^\s*\d+\./.test(l)).length; lines.push(`${n + 1}. ${typeof txt === "function" ? txt() : txt}`); changed = true;
      }
      st[k] = lines.join("\n");
    }
    return changed;
  }

  // ------------------------------------------------------------------ storage
  let DB;
  function load() {
    try { DB = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { DB = null; }
    if (!DB) DB = { companies: [], documents: [], settings: {}, nextId: 1 };
    const savedTermsV2 = !!(DB.settings && DB.settings.terms_v4) || !(DB.settings && DB.settings.terms_invoice);
    DB.settings = Object.assign({}, DEFAULT_SETTINGS, DB.settings || {});
    if (!DB.settings.google_client_id) DB.settings.google_client_id = DEFAULT_SETTINGS.google_client_id;
    if (!savedTermsV2) { upgradeTerms(DB.settings); DB.settings.terms_v4 = 1; DB.settings_u = Date.now(); }
    if (!DB.docs_terms_v4) { // add the new site / payment conditions to draft quotations and invoices
      for (const d of DB.documents) if (["quotation", "invoice"].includes(d.doc_type) && d.status === "Draft") {
        const r = addClauses(d.terms, clausesFor(d, /appl|install|fix|paint|work|erect/i.test((d.subject || "") + " " + (d.project || ""))));
        if (r.added) { d.terms = r.text; d._u = Date.now(); }
      }
      DB.docs_terms_v4 = 1; setTimeout(() => { localStorage.setItem(KEY, JSON.stringify(DB)); if (window.JSISyncSoon) window.JSISyncSoon(); }, 0);
    }
    if (!DB.settings.sender_v1) { // the user's rule: Mary Zaky (Marketing and Operations Manager) signs emails, RFQs and WhatsApp messages
      if (!DB.settings.contact2_name) { DB.settings.contact2_name = "Mary Zaky"; DB.settings.contact2_title = DB.settings.contact2_title || "Marketing and Operations Manager"; }
      DB.settings.sender_v1 = 1; DB.settings_u = Date.now(); setTimeout(() => { localStorage.setItem(KEY, JSON.stringify(DB)); if (window.JSISyncSoon) window.JSISyncSoon(); }, 0);
    }
    if (!DB.sup_inq_v1) { // supplier inquiries made before v1.7.8: drop the project name
      for (const d of DB.documents) {
        const c = DB.companies.find((x) => x.id === d.company_id);
        if (d.doc_type !== "inquiry" || d.status !== "Draft" || !c || !/Supplier|Subcontractor/.test(c.kind || "")) continue;
        const sub = supplierSubject(d.subject, d.project);
        if (sub !== d.subject || d.project) { d.subject = sub; d.project = ""; d._u = Date.now(); }
      }
      DB.sup_inq_v1 = 1; setTimeout(() => { localStorage.setItem(KEY, JSON.stringify(DB)); if (window.JSISyncSoon) window.JSISyncSoon(); }, 0);
    }
    DB.deleted = DB.deleted || { companies: {}, documents: {} };
    for (const kind of ["companies", "documents"]) for (const r of DB[kind]) if (!r._u) r._u = 1;
    buildSnap();
  }
  // ---- change tracking: every record gets _u (last change time) and deletions are kept in DB.deleted,
  // so data from several devices can be merged record by record (newest change wins).
  let SNAP = {};
  const recJson = (r) => { const { _u, ...rest } = r; return JSON.stringify(rest); };
  function buildSnap() {
    SNAP = {};
    for (const kind of ["companies", "documents"]) for (const r of DB[kind]) SNAP[kind + ":" + r.id] = recJson(r);
    SNAP.settings = JSON.stringify(DB.settings);
  }
  function track() {
    const now = Date.now(), seen = {};
    DB.deleted = DB.deleted || { companies: {}, documents: {} };
    for (const kind of ["companies", "documents"]) for (const r of DB[kind]) {
      const k = kind + ":" + r.id, j = recJson(r);
      if (SNAP[k] !== j) r._u = now;
      seen[k] = 1; SNAP[k] = j;
    }
    for (const k of Object.keys(SNAP)) if (k !== "settings" && !seen[k]) { const [kind, id] = k.split(":"); DB.deleted[kind][id] = now; delete SNAP[k]; }
    const sj = JSON.stringify(DB.settings); if (SNAP.settings !== sj) { DB.settings_u = now; SNAP.settings = sj; }
  }
  function save() { track(); localStorage.setItem(KEY, JSON.stringify(DB)); if (window.JSISyncSoon) window.JSISyncSoon(); }
  // unique across devices (time based) so two users never create the same id
  const newId = () => { let id = Date.now() * 100 + Math.floor(Math.random() * 100); while (DB.documents.some((d) => d.id === id) || DB.companies.some((c) => c.id === id)) id++; return id; };
  const company = (id) => DB.companies.find((c) => c.id === +id);
  const getDoc = (id) => DB.documents.find((d) => d.id === +id);
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

  function nextNumber(dept, type, date, code) {
    const prefix = `JSI-${DEPT_CODE[dept]}-${code || TYPE_CODE[type]}-${(date || today()).slice(0, 4)}-`;
    let n = 0;
    for (const d of DB.documents) if (d.number.startsWith(prefix)) n = Math.max(n, parseInt(d.number.split("-").pop(), 10) || 0);
    return prefix + String(n + 1).padStart(4, "0");
  }
  // enquiries: "in" = received from a client (JSI-x-INQ-…), "out" = request for quotation issued to a supplier (JSI-x-RFQ-…)
  function inqDir(d) {
    if (d.direction) return d.direction;
    const c = company(d.company_id);
    if (c && /Supplier|Subcontractor/.test(c.kind || "")) return "out";
    if (d.mail || (c && /Client/.test(c.kind || ""))) return "in";
    return /-RFQ-/.test(d.number) ? "out" : "in";
  }
  const INQ_DIR = { in: { tab: "📥 Client Enquiries", sub: "RFQ received", short: "Client enquiry", co: "Client" }, out: { tab: "📤 Supplier RFQs", sub: "RFQ issued", short: "Supplier RFQ", co: "Supplier / Subcontractor" } };
  function defaultTerms(dept, type) {
    const s = DB.settings;
    if (type === "quotation") return s[`terms_${dept}_quotation`] || "";
    if (type === "invoice" || type === "inquiry") return s[`terms_${type}`] || "";
    if (type === "proforma") return s.terms_proforma || DEFAULT_SETTINGS.terms_proforma || "";
    return "";
  }

  // ------------------------------------------------------------------ calculations
  function estimationUnitPrice(d, it) {
    const cost = (+it.material || 0) + (+it.labour || 0);
    return cost * (1 + (+d.overhead_pct || 0) / 100) * (1 + (+d.profit_pct || 0) / 100);
  }
  function computeTotals(d, items) {
    items = items || d.items || [];
    const vatRate = +d.vat_rate || 0, discount = +d.discount || 0;
    if (d.doc_type === "estimation") {
      const material = items.reduce((s, i) => s + (+i.qty || 0) * (+i.material || 0), 0);
      const labour = items.reduce((s, i) => s + (+i.qty || 0) * (+i.labour || 0), 0);
      const cost = material + labour, overhead = cost * (+d.overhead_pct || 0) / 100;
      const profit = (cost + overhead) * (+d.profit_pct || 0) / 100, selling = cost + overhead + profit;
      const net = selling - discount, vat = net * vatRate / 100;
      return { material, labour, cost, overhead, profit, subtotal: selling, discount, net, vat, grand: net + vat, margin_pct: net ? (net - cost) / net * 100 : 0 };
    }
    const subtotal = items.reduce((s, i) => s + (+i.qty || 0) * (+i.rate || 0), 0);
    const net = subtotal - discount, vat = net * vatRate / 100;
    return { subtotal, discount, net, vat, grand: net + vat };
  }
  window.JSI = { computeTotals, estimationUnitPrice };
  window.JSI_SETTINGS = () => DB.settings;

  function convert(id, newType) {
    const src = getDoc(id);
    const d = {
      id: newId(), dept: src.dept, doc_type: newType, number: nextNumber(src.dept, newType), date: today(),
      company_id: src.company_id, attention: src.attention, project: src.project, subject: src.subject,
      reference: src.doc_type === "proforma" && src.reference ? `${src.reference} / ${src.number}` : src.number, lpo_no: src.lpo_no || "",
      due_date: addDays(newType === "invoice" ? 30 : newType === "proforma" ? 7 : src.dept === "supply" ? 15 : 30), status: "Draft",
      discount: src.discount || 0, vat_rate: src.vat_rate, overhead_pct: 0, profit_pct: 0, paid_amount: 0,
      notes: src.notes, terms: defaultTerms(src.dept, newType), parent_id: src.id,
      attachments: (src.attachments || []).filter((a) => a.kind === "lpo").map((a) => Object.assign({}, a)),
      items: src.items.map((it) => Object.assign({}, it, src.doc_type === "estimation" && newType !== "estimation"
        ? { rate: Math.round(estimationUnitPrice(src, it) * 100) / 100 } : {})),
    };
    if (newType === "proforma") { // keep the payment line agreed in the quotation
      const pay = (src.terms || "").split("\n").find((l) => /^\s*(\d+\.\s*)?Payment\s*:/i.test(l));
      if (pay) d.terms = d.terms.split("\n").map((l) => /^\s*2\.\s*Payment\s*:/i.test(l) ? "2. " + pay.replace(/^\s*\d+\.\s*/, "") : l).join("\n");
      if (src.doc_type === "quotation" && src.status !== "Accepted") src.status = "Accepted";
    }
    if (src.doc_type === "proforma" && newType === "invoice") src.status = "Invoiced";
    applyCashRule(d); DB.documents.push(d); save();
    return d.id;
  }

  // ------------------------------------------------------------------ helpers
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (x) => (x || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = (v) => { const n = parseFloat(String(v).replace(/,/g, "")); return isNaN(n) ? 0 : n; };
  const ltr = (s) => `<bdi dir="ltr">${esc(s)}</bdi>`;
  const statusChip = (s) => `<span class="chip" style="--c:${STATUS_COLOR[s] || "#777"}">${STATUS_AR[s] || esc(s)}</span>`;

  function toast(msg, err) {
    const t = $("#toast"); t.textContent = msg; t.className = "toast show" + (err ? " err" : "");
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.className = "toast"), 2600);
  }
  function modal(html) { $("#modal-body").innerHTML = html; $("#modal").classList.add("open"); }
  function closeModal() { $("#modal").classList.remove("open"); }
  window.closeModal = closeModal;
  function confirmBox(msg, onYes, yesLabel) {
    modal(`<h3>Confirm</h3><p>${esc(msg)}</p><div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button>
      <button class="btn ${yesLabel ? "gold" : "danger"}" id="yes">${esc(yesLabel || "Yes, delete")}</button></div>`);
    $("#yes").onclick = () => { closeModal(); onYes(); };
  }
  const go = (h) => { location.hash = h; };
  window.go = go;

  function banner(title, sub) {
    return `<div class="banner"><img src="img/logo.png" alt=""><div><h1>${esc(title)}</h1><p>${esc(sub || "")}</p></div></div>`;
  }

  // ------------------------------------------------------------------ PDF + sharing
  async function deliverPdf(docPdf, filename, mode) {
    const blob = docPdf.output("blob");
    const file = new File([blob], filename, { type: "application/pdf" });
    if (mode === "share" && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: filename }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    const url = URL.createObjectURL(blob);
    if (mode === "view") { window.open(url, "_blank"); return; }
    const a = document.createElement("a"); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function pdfFor(id, mode) {
    const d = getDoc(id);
    // laptops that cannot share files: Share PDF goes through WhatsApp Web (download + open chat)
    if (mode === "share" && !(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] }))) return window.whatsappDoc(id);
    toast("Preparing PDF…");
    try {
      const p = await docPdf(d);
      if (mode === "share" && (d.attachments || []).some((x) => !isImg(x) && !isLpo(x)) && navigator.canShare) {
        const files = [new File([p.output("blob")], `${d.number}.pdf`, { type: "application/pdf" }), ...(await attFiles(d))];
        if (navigator.canShare({ files })) { try { await navigator.share({ files, title: d.number }); } catch (e) { if (e.name !== "AbortError") throw e; } return; }
      }
      await deliverPdf(p, `${d.number}.pdf`, mode);
    } catch (e) { console.error(e); toast("Could not create the file: " + e.message, true); }
  }
  window.pdfFor = pdfFor;

  // ------------------------------------------------------------------ attachments (photos / files on a document)
  // Files live in IndexedDB on the device and in the company Google Drive folder "JSI Manager Attachments",
  // so every user can open them. The document only keeps a small list: {aid, name, mime, size, driveId}.
  const IDB = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open("jsi_files", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
    const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction("files", mode); const q = fn(t.objectStore("files")); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
    return { put: (k, v) => tx("readwrite", (st) => st.put(v, k)), get: (k) => tx("readonly", (st) => st.get(k)), del: (k) => tx("readwrite", (st) => st.delete(k)) };
  })();
  const fmtSize = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
  async function shrinkImage(file) {
    if (!/^image\/(jpeg|png|webp|heic|heif)/i.test(file.type) || file.size < 400000) return file;
    try {
      const bmp = await createImageBitmap(file); const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.82));
      return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
    } catch (e) { return file; }
  }
  window.addAttachments = async (id, files, kind) => {
    const d = getDoc(id); if (!d || !files || !files.length) return;
    d.attachments = d.attachments || [];
    toast("Adding files…");
    for (const f0 of [...files]) {
      if (f0.size > 20 * 1048576) { toast(`${f0.name} is larger than 20 MB`, true); continue; }
      const f = await shrinkImage(f0), aid = "a" + newId();
      await IDB.put(aid, f);
      d.attachments.push(Object.assign({ aid, name: kind === "lpo" ? `LPO ${d.lpo_no || ""}`.trim() + (f.name.match(/\.\w+$/) || [""])[0] : f.name, mime: f.type || "application/octet-stream", size: f.size, added: today() }, kind ? { kind } : {}));
    }
    save(); render(); toast("Files added ✓" + (window.JSIGmail.isConnected() ? "" : " – tap ☁️ to share them with the team"));
  };
  async function attBlob(a) {
    let b = await IDB.get(a.aid).catch(() => null);
    if (b) return b;
    if (!a.driveId) throw new Error(`"${a.name}" is still on the device that added it. Open the app there and tap ☁️ sync.`);
    b = await (await drive(`/files/${a.driveId}?alt=media`)).blob();
    b = new File([b], a.name, { type: a.mime }); await IDB.put(a.aid, b); return b;
  }
  const isLpo = (a) => a.kind === "lpo";
  const isImg = (a) => !isLpo(a) && /^image\/(jpeg|jpg|png|webp|gif|heic|heif)/i.test(a.mime || "");
  const capOf = (a, i) => a.caption || (/^(img|image|photo|whatsapp|pxl|dsc|screenshot)[\s_-]?[\w -]*$/i.test(a.name.replace(/\.\w+$/, "")) ? "Photo " + (i + 1) : a.name.replace(/\.\w+$/, "").replace(/[_]+/g, " "));
  // photos on a document go INSIDE its PDF (attachment pages); other files are sent next to it
  async function photosFor(d) {
    const out = [], imgs = (d.attachments || []).filter(isImg);
    for (let i = 0; i < imgs.length; i++) {
      try {
        const bmp = await createImageBitmap(await attBlob(imgs[i]));
        const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
        const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
        const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bmp, 0, 0, cv.width, cv.height);
        out.push({ data: cv.toDataURL("image/jpeg", 0.85), w: cv.width, h: cv.height, name: capOf(imgs[i], i) });
      } catch (e) { console.warn(e); toast(`Photo "${imgs[i].name}" could not be added: ${e.message}`, true); }
    }
    return out;
  }
  const docPdf = async (d, c) => window.JSIPDF.makePdf(d.doc_type === "inquiry" ? Object.assign({}, d, { direction: inqDir(d) }) : d, DB.settings, c || company(d.company_id), await photosFor(d));
  async function attFiles(d, skip) {
    const out = [];
    for (const a of (d.attachments || []).filter((x) => !isImg(x) && !isLpo(x) && !(skip && skip.has(x.aid)))) { const b = await attBlob(a); out.push(b instanceof File ? b : new File([b], a.name, { type: a.mime })); }
    return out;
  }
  window.openAttachment = async (id, aid) => {
    const a = (getDoc(id).attachments || []).find((x) => x.aid === aid);
    try { const b = await attBlob(a); window.open(URL.createObjectURL(b), "_blank"); } catch (e) { toast(e.message, true); }
  };
  window.removeAttachment = (id, aid) => confirmBox("Remove this file from the document?", async () => {
    const d = getDoc(id), a = (d.attachments || []).find((x) => x.aid === aid);
    d.attachments = d.attachments.filter((x) => x.aid !== aid); save(); render();
    if (DB.documents.some((o) => (o.attachments || []).some((x) => x.aid === aid))) return; // still used by another document
    IDB.del(aid).catch(() => {});
    if (a && a.driveId && window.JSIGmail.isConnected()) drive(`/files/${a.driveId}`, { method: "DELETE" }).catch(() => {});
  });
  window.captionAtt = (id, aid) => {
    const d = getDoc(id), a = d.attachments.find((x) => x.aid === aid), i = d.attachments.filter(isImg).indexOf(a);
    modal(`<h3>Photo caption</h3><label>Shown under the photo in the PDF<input id="cap_in" value="${esc(capOf(a, i))}" placeholder="e.g. Textured paint sample – off white"></label>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn navy" id="cap_ok">Save</button></div>`);
    $("#cap_ok").onclick = () => { a.caption = $("#cap_in").value.trim(); save(); closeModal(); render(); };
  };
  function attachmentsCard(d) {
    const list = d.attachments || [];
    return `<div class="row"><h3 class="grow">📎 Photos & files (${list.length})</h3>
        <label class="btn gold">＋ Add photos / files<input type="file" multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.dwg,.zip" hidden onchange="addAttachments(${d.id}, this.files)"></label></div>
      <div class="card">${list.map((a) => `<div class="item att">
        <span class="att-ic">${isLpo(a) ? "🧾" : /^image\//.test(a.mime) ? "🖼️" : /pdf/.test(a.mime) ? "📄" : "📁"}</span>
        <div class="grow link" onclick="openAttachment(${d.id},'${a.aid}')"><div class="ell">${isImg(a) ? "Attachment " + (list.filter(isImg).indexOf(a) + 1) + ": " + esc(capOf(a, list.filter(isImg).indexOf(a))) : esc(a.name)}</div><small class="muted">${isImg(a) ? "in the PDF • " : isLpo(a) ? "client LPO • kept on file, not sent • " : ""}${fmtSize(a.size)}${a.driveId ? " • ☁️ shared" : " • on this device"}</small></div>
        ${isImg(a) ? `<button class="btn ghost sq" title="Caption" onclick="captionAtt(${d.id},'${a.aid}')">✏️</button>` : ""}
        <button class="btn danger-ghost sq" onclick="removeAttachment(${d.id},'${a.aid}')">🗑️</button></div>`).join("") ||
        '<small class="muted">No photos or files yet. Photos are printed in the PDF as attachment pages; other files are sent together with the PDF.</small>'}</div>`;
  }
  async function uploadPendingAttachments() {
    let folder = localStorage.getItem("jsi_att_folder");
    let changed = false;
    for (const d of DB.documents) for (const a of d.attachments || []) {
      if (a.driveId) continue;
      const b = await IDB.get(a.aid).catch(() => null); if (!b) continue;
      if (!folder) {
        const q = encodeURIComponent("name='JSI Manager Attachments' and mimeType='application/vnd.google-apps.folder' and trashed=false");
        const f = ((await (await drive(`/files?q=${q}&fields=files(id)`)).json()).files || [])[0];
        folder = f ? f.id : (await (await drive("/files", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "JSI Manager Attachments", mimeType: "application/vnd.google-apps.folder" }) })).json()).id;
        localStorage.setItem("jsi_att_folder", folder);
      }
      const bd = "jsi_" + Math.random().toString(36).slice(2);
      const meta = { name: `${d.number} - ${a.name}`, parents: [folder], mimeType: a.mime };
      const r = await (await drive("/files?uploadType=multipart&fields=id", { method: "POST", headers: { "Content-Type": `multipart/related; boundary=${bd}` },
        body: new Blob([`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${bd}\r\nContent-Type: ${a.mime}\r\n\r\n`, b, `\r\n--${bd}--`]) }, true)).json();
      a.driveId = r.id; changed = true;
      for (const d2 of DB.documents) for (const a2 of d2.attachments || []) if (a2.aid === a.aid) a2.driveId = r.id; // LPO copy shared by proforma + invoice
    }
    if (changed) { track(); localStorage.setItem(KEY, JSON.stringify(DB)); }
    return changed;
  }

  // ------------------------------------------------------------------ email
  function contact2Line(st) {
    st = st || DB.settings; if (!st.contact2_name) return "";
    return [`${st.contact2_name}${st.contact2_title ? " – " + st.contact2_title : ""}`, st.contact2_phone ? "Mob: " + st.contact2_phone : "", st.contact2_email || ""].filter(Boolean).join("  |  ");
  }
  // the sender of emails / WhatsApp messages: the contact person when set (e.g. marketing), otherwise the signatory
  function senderBlock(st) {
    st = st || DB.settings;
    if (!st.contact2_name) return st.signatory || "";
    return [st.contact2_name, st.contact2_title, st.contact2_phone ? "Mob: " + st.contact2_phone : "", st.contact2_email || ""].filter(Boolean).join("\n");
  }
  const withContact2 = (txt) => txt;
  // ---- company contacts (several people per company, e.g. projects manager + purchasing)
  function contactsOf(c) {
    if (!c) return [];
    if (Array.isArray(c.contacts)) return c.contacts.filter((x) => x && (x.name || x.email));
    return c.contact_person ? [{ name: c.contact_person, title: "", email: "", phone: "" }] : [];
  }
  const cLabel = (x) => x.name + (x.title ? ` (${x.title})` : "");
  const attnNames = (attn) => (attn || "").split(/\s*\/\s*|\s*;\s*/).map((s) => s.replace(/\s*\(.*?\)\s*/g, "").trim()).filter(Boolean);
  // contacts of the company that are named in the Attention field
  function attnContacts(d, c) {
    const names = attnNames(d.attention).map((n) => n.toLowerCase());
    return contactsOf(c).filter((x) => x.name && names.includes(x.name.trim().toLowerCase()));
  }
  function dearLine(d, c) {
    const n = attnNames(d.attention);
    if (n.length) return n.length > 1 ? n.slice(0, -1).join(", ") + " and " + n[n.length - 1] : n[0];
    return (c && c.contact_person) || "Sir / Madam";
  }
  // every email copies the default CC (Settings > Email) and the sender (Settings > Sender email, e.g. Mary), never twice
  function autoCc(to, cc) {
    const st = DB.settings, skip = new Set(String(to || "").toLowerCase().split(/[,;\s]+/).concat([(st.mail_from || "").toLowerCase()]));
    const all = [cc, st.mail_cc, st.contact2_email].join(",").split(/[,;\s]+/).map((x) => x.trim()).filter((x) => x.includes("@"));
    const out = []; for (const x of all) { const k = x.toLowerCase(); if (!skip.has(k)) { skip.add(k); out.push(x); } }
    return out.join(", ");
  }
  function recipients(d, c) { // To = emails of the contacts in Attn (else company email); CC = default CC
    const sel = attnContacts(d, c).map((x) => x.email).filter(Boolean);
    const to = sel.length ? sel : [c && c.email].filter(Boolean);
    return { to: [...new Set(to)].join(", "), cc: autoCc(to.join(","), "") };
  }
  // "Name, Title, email, phone" or "Name <email>" per line → contacts
  function parseContacts(text) {
    return (text || "").split(/\n+/).map((line) => {
      line = line.trim(); if (!line) return null;
      const email = (line.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/) || [""])[0];
      const phone = (line.match(/\+?\d[\d\s-]{7,}\d/) || [""])[0].trim();
      const rest = line.replace(email, "").replace(phone, "").replace(/[<>]/g, " ").split(/\s*[,|–-]\s+|\s*,\s*|\t/).map((x) => x.trim()).filter(Boolean);
      const name = rest[0] || (email ? email.split("@")[0] : "");
      return name || email ? { name, title: rest.slice(1).join(" ").trim(), email, phone } : null;
    }).filter(Boolean);
  }
  function mergeContacts(list, add) {
    for (const x of add) {
      const k = (x.email || x.name).toLowerCase();
      const old = list.find((y) => (x.email && (y.email || "").toLowerCase() === x.email.toLowerCase()) || (y.name || "").toLowerCase() === (x.name || "").toLowerCase());
      if (old) { for (const f of ["name", "title", "email", "phone"]) if (x[f] && !old[f]) old[f] = x[f]; }
      else if (k) list.push({ name: x.name || "", title: x.title || "", email: x.email || "", phone: x.phone || "" });
    }
    return list;
  }
  function fillTemplate(tpl, d, c) {
    const st = DB.settings;
    const map = { contact: dearLine(d, c), doctype: TYPE_EN[d.doc_type].toLowerCase() === "inquiry" ? "inquiry / request for quotation" : TYPE_EN[d.doc_type].toLowerCase(),
      number: d.number, project: d.project && !toSupplier(d, c) ? ` for ${d.project}` : "", signatory: senderBlock(st), brand: st.brand || "",
      phone: st.phone || "", email: st.mail_from || st.email || "", web: st.web || "", company: (c && c.name) || "", marketing: contact2Line(st) };
    return withContact2(tpl.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m)), tpl);
  }
  // ---- branded HTML version of every email (the plain text stays as the alternative part)
  window.JSIMailHtml = (text) => {
    const st = DB.settings, NAVY = "#181A33", GOLD = "#C49A52";
    const e = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const link = (s) => e(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#2F6FD6">$1</a>');
    const cut = text.search(/^\s*(best regards|kind regards|regards|thanks(?: and| &) regards|sincerely)[,.]?\s*$/im);
    const main = cut >= 0 ? text.slice(0, cut) : text, closing = cut >= 0 ? (text.slice(cut).match(/^\s*([^\n]+)/) || [, "Best regards,"])[1].trim() : "Best regards,";
    const paras = main.trim().split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${link(p).replace(/\n/g, "<br>")}</p>`).join("");
    const who = st.contact2_name ? [st.contact2_name, st.contact2_title, st.contact2_phone && "Mob: " + st.contact2_phone, st.contact2_email] : [st.signatory];
    const sig = `<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:6px"><tr>
      <td style="padding:0 14px 0 0;vertical-align:top"><img src="cid:jsilogo" width="64" height="64" alt="JSI" style="display:block;border-radius:8px"></td>
      <td style="border-left:3px solid ${GOLD};padding:0 0 0 14px;vertical-align:top;font-size:13px;line-height:1.5;color:#333">
        <div style="font-size:15px;font-weight:bold;color:${NAVY}">${e(who[0])}</div>
        ${who.slice(1).filter(Boolean).map((x) => `<div>${e(x)}</div>`).join("")}
        <div style="margin-top:6px;font-weight:bold;color:${GOLD}">${e(st.brand)}</div>
        <div style="font-size:11px;color:#777">${e(st.legal_name)}</div>
        <div>Tel: ${e(st.phone)} &nbsp;|&nbsp; <a href="mailto:${e(st.mail_from || st.email)}" style="color:${NAVY}">${e(st.mail_from || st.email)}</a></div>
        ${st.web ? `<div><a href="https://${e(String(st.web).replace(/^https?:\/\//, ""))}" style="color:${NAVY}">${e(st.web)}</a></div>` : ""}
        <div style="font-size:11px;color:#777">${e(st.address)}</div></td></tr></table>`;
    return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f4f2ee">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ee;padding:18px 0"><tr><td align="center">
      <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:10px;overflow:hidden;font-family:Arial,Helvetica,sans-serif">
        <tr><td style="background:${NAVY};padding:16px 24px;color:${GOLD};font-size:18px;font-weight:bold;letter-spacing:.5px">${e(st.brand).toUpperCase()}
          <div style="color:#d9d4c7;font-size:11px;font-weight:normal;letter-spacing:0">${e(st.tagline || "Interior Design • Fit-Out • Building Materials Supply")}</div></td></tr>
        <tr><td style="height:3px;background:${GOLD}"></td></tr>
        <tr><td style="padding:24px;font-size:14px;line-height:1.6;color:#222">${paras}<p style="margin:18px 0 6px">${e(closing)}</p>${sig}</td></tr>
        <tr><td style="background:${NAVY};color:#bdb8ab;font-size:10px;padding:10px 24px">${e(st.legal_name)} • Trade Licence ${e(st.license_no)} • Dubai, U.A.E.</td></tr>
      </table></td></tr></table></body></html>`;
  };
  const isPhone = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  window.emailDoc = function (id) {
    const d = getDoc(id), c = company(d.company_id) || {}, st = DB.settings;
    const subject = `${d.doc_type === "inquiry" && inqDir(d) === "out" ? "Request for Quotation" : TYPE_EN[d.doc_type] === "Invoice" ? "Tax Invoice" : TYPE_EN[d.doc_type]} ${d.number} – ${st.brand}`;
    const rcp = recipients(d, c);
    modal(`<h3>📧 Email ${TYPE_AR[d.doc_type]}</h3>
      <small class="muted">From: <bdi dir="ltr">${esc(st.mail_from || st.email)}</bdi></small>
      <label>To${contactsOf(c).length ? " (contacts in Attn)" : " (company email)"}<input id="m_to" type="email" multiple dir="ltr" value="${esc(rcp.to)}" placeholder="name@company.com"></label>
      ${contactsOf(c).some((x) => x.email) ? `<div class="chips">${contactsOf(c).filter((x) => x.email).map((x) => `<button type="button" class="pchip" data-mail="${esc(x.email)}">＋ ${esc(x.name || x.email)}</button>`).join("")}<small class="muted">Tap to add to CC</small></div>` : ""}
      <label>CC${st.contact2_email ? ` (${esc(st.contact2_name || "sender")} is copied automatically)` : ""}<input id="m_cc" type="email" multiple dir="ltr" value="${esc(rcp.cc)}" placeholder="${esc(st.contact2_name || "Mary")}'s email, other emails…"></label>
      ${!st.contact2_email ? `<small class="warn-note">⚠️ ${esc(st.contact2_name || "Mary")}'s email is not saved yet. Type it in CC above and tick the box below so it is copied on every email.</small>` : ""}
      <label class="check"><input type="checkbox" id="m_keepcc"> Always CC these addresses on every email</label>
      <label>Subject<input id="m_sub" dir="ltr" value="${esc(subject)}"></label>
      <label>Message<textarea id="m_body" rows="8" dir="ltr">${esc(fillTemplate(st.mail_body || "", d, c))}</textarea></label>
      <div class="att-box"><b>📎 Attachments</b><div id="m_att"></div>
        <label class="btn ghost sm">＋ Add file / photo<input type="file" id="m_addf" multiple hidden></label></div>
      <small class="muted">${isPhone() ? "Your mail app opens with the PDF attached. The company email is copied: paste it in To if it is missing." :
        "The PDF downloads and your mail program opens with the details filled in. Drag the file into the message and send."}</small>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn navy" id="m_send">📤 ${st.google_client_id ? "Via mail app" : "Send"}</button></div>`);
    const MA = mailAttachUI(d, c);
    const keepCc = () => { if ($("#m_keepcc").checked) saveDefaultCc($("#m_to").value, $("#m_cc").value); };
    document.querySelectorAll("#modal-body .pchip[data-mail]").forEach((b) => b.onclick = () => {
      const all = [$("#m_to").value, $("#m_cc").value].join(",").toLowerCase();
      if (all.includes(b.dataset.mail.toLowerCase())) return toast("Already included");
      const cc = $("#m_cc"); cc.value = [cc.value.trim(), b.dataset.mail].filter(Boolean).join(", "); b.classList.add("on");
    });
    if (st.google_client_id) {
      $("#m_send").insertAdjacentHTML("beforebegin", `<button class="btn gold" id="m_direct">✉️ Send directly from ${esc(st.mail_from)}</button>`);
      $("#m_direct").onclick = async () => {
        const to = $("#m_to").value.trim(); if (!to) return toast("Enter the company email", true);
        if (!c.email && c.id) { c.email = to; save(); }
        keepCc();
        const args = { to, cc: $("#m_cc").value.trim(), subject: $("#m_sub").value, body: $("#m_body").value, docIds: [d.id], skipAids: MA.skip, extraFiles: MA.extra };
        if (d.mail) Object.assign(args, { threadId: d.mail.threadId, inReplyTo: d.mail.messageId, references: d.mail.references });
        closeModal(); await sendDocsViaGmail(args);
      };
    }
    $("#m_send").onclick = async () => {
      const to = $("#m_to").value.trim(), cc = $("#m_cc").value.trim(), sub = $("#m_sub").value, body = $("#m_body").value;
      if (to && !c.email && c.id) { c.email = to; save(); }
      keepCc(); closeModal();
      try {
        const p = await docPdf(d, c);
        const name = `${d.number}.pdf`;
        const file = new File([p.output("blob")], name, { type: "application/pdf" });
        const extra = [...(await attFiles(d, MA.skip)), ...MA.extra], all = [file, ...extra];
        if (isPhone() && navigator.canShare && navigator.canShare({ files: all })) {
          if (to && navigator.clipboard) { try { await navigator.clipboard.writeText(to); toast("Company email copied ✓"); } catch (e) {} }
          try { await navigator.share({ files: all, title: sub, text: body }); markSent(d); } catch (e) { if (e.name !== "AbortError") throw e; }
        } else {
          await deliverPdf(p, name, "download");
          for (const f of extra) { const u = URL.createObjectURL(f), a = document.createElement("a"); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
          const q = [`subject=${encodeURIComponent(sub)}`, `body=${encodeURIComponent(body + "\n\n[Attachment: " + name + "]")}`];
          if (cc) q.push(`cc=${encodeURIComponent(cc)}`);
          setTimeout(() => { location.href = `mailto:${encodeURIComponent(to)}?${q.join("&")}`; }, 600);
          markSent(d);
        }
      } catch (e) { console.error(e); toast("Could not send: " + e.message, true); }
    };
  };
  // "Attachments" list in the email window: the PDF (photos are inside it), the separate files, add/remove for this email
  function mailAttachUI(d, c) {
    const st = { skip: new Set(), extra: [] };
    const icon = (n, m) => /^image\//.test(m || "") ? "🖼️" : /pdf$/i.test(n) ? "📄" : /xlsx?$|csv$/i.test(n) ? "📊" : /docx?$/i.test(n) ? "📝" : "📎";
    const kb = (n) => n ? (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB") : "";
    const draw = () => {
      const imgs = (d.attachments || []).filter(isImg), files = (d.attachments || []).filter((x) => !isImg(x) && !isLpo(x));
      const row = (ic, name, info, prev, rm, off) => `<div class="att-row${off ? " off" : ""}"><span>${ic}</span><span class="att-n" dir="ltr">${esc(name)}</span><small class="muted">${info}</small>
        <button type="button" class="btn text sm" data-prev="${prev}">👁️</button>${rm ? `<button type="button" class="btn text sm" data-rm="${rm}">${off ? "↩️ Add back" : "✕"}</button>` : ""}</div>`;
      $("#m_att").innerHTML = row("📄", d.number + ".pdf", imgs.length ? `PDF • includes ${imgs.length} photo${imgs.length > 1 ? "s" : ""}` : "PDF", "pdf", "", false)
        + (imgs.length ? `<div class="att-thumbs">${imgs.map((a) => `<img data-aid="${esc(a.aid)}" alt="">`).join("")}</div>` : "")
        + files.map((a) => row(icon(a.name, a.mime), a.name, st.skip.has(a.aid) ? "not attached" : kb(a.size), "a:" + a.aid, "a:" + a.aid, st.skip.has(a.aid))).join("")
        + st.extra.map((f, i) => row(icon(f.name, f.type), f.name, kb(f.size) + " • this email only", "x:" + i, "x:" + i, false)).join("");
      document.querySelectorAll("#m_att img[data-aid]").forEach(async (im) => { try { im.src = URL.createObjectURL(await attBlob(d.attachments.find((x) => x.aid === im.dataset.aid))); } catch (e) {} });
      document.querySelectorAll("#m_att [data-prev]").forEach((b) => b.onclick = async () => {
        const k = b.dataset.prev, win = window.open("about:blank", "_blank");
        try {
          const blob = k === "pdf" ? (await docPdf(d, c)).output("blob") : k[0] === "x" ? st.extra[+k.slice(2)] : await attBlob(d.attachments.find((x) => x.aid === k.slice(2)));
          const u = URL.createObjectURL(blob); if (win) win.location.href = u; else window.open(u, "_blank");
        } catch (e) { if (win) win.close(); toast(e.message, true); }
      });
      document.querySelectorAll("#m_att [data-rm]").forEach((b) => b.onclick = () => {
        const k = b.dataset.rm;
        if (k[0] === "x") st.extra.splice(+k.slice(2), 1); else { const a = k.slice(2); st.skip.has(a) ? st.skip.delete(a) : st.skip.add(a); }
        draw();
      });
    };
    $("#m_addf").onchange = (e) => { st.extra.push(...e.target.files); e.target.value = ""; draw(); };
    draw();
    return st;
  }
  function saveDefaultCc(to, cc) {
    const s = DB.settings, toL = String(to || "").toLowerCase();
    const have = [s.mail_cc, s.contact2_email].join(",").toLowerCase();
    const add = String(cc || "").split(/[,;\s]+/).map((x) => x.trim()).filter((x) => x.includes("@") && !toL.includes(x.toLowerCase()) && !have.includes(x.toLowerCase()));
    if (!add.length) return;
    s.mail_cc = [s.mail_cc, ...add].filter(Boolean).join(", "); save(); toast("Will CC on every email: " + add.join(", "));
  }
  async function sendDocsViaGmail({ to, cc, subject, body, docIds, threadId, inReplyTo, references, skipAids, extraFiles }) {
    cc = autoCc(to, cc);
    const st = DB.settings;
    toast("Sending…");
    try {
      const attachments = [];
      for (const id of docIds || []) {
        const d = getDoc(id);
        const p = await docPdf(d);
        attachments.push({ name: `${d.number}.pdf`, blob: p.output("blob") });
        for (const f of await attFiles(d, skipAids)) attachments.push({ name: f.name, blob: f });
      }
      for (const f of extraFiles || []) attachments.push({ name: f.name, blob: f });
      await window.JSIGmail.send(st.google_client_id, { from: `${st.brand} <${st.mail_from}>`, to, cc, subject, body, attachments, threadId, inReplyTo, references });
      (docIds || []).forEach((id) => markSent(getDoc(id)));
      toast("Sent ✓ from " + st.mail_from);
      return true;
    } catch (e) { console.error(e); toast("Sending failed: " + e.message, true); return false; }
  }

  window.whatsappDoc = (id) => {
    const d = getDoc(id), c = company(d.company_id) || {}, st = DB.settings;
    const nPh = (d.attachments || []).filter(isImg).length, n = (d.attachments || []).filter((x) => !isLpo(x)).length - nPh;
    const text = `Dear ${dearLine(d, c)},\n\nPlease find attached our ${d.doc_type === "inquiry" && inqDir(d) === "out" ? "Request for Quotation" : TYPE_EN[d.doc_type] === "Invoice" ? "Tax Invoice" : TYPE_EN[d.doc_type]} No. ${d.number}${d.project && !toSupplier(d, c) ? " for " + d.project : ""}${nPh ? ` (including ${nPh} photo${nPh > 1 ? "s" : ""} on the attachment pages)` : ""}${n ? `, with ${n} more file${n > 1 ? "s" : ""}` : ""}.\n\nBest regards,\n${senderBlock(st)}\n${st.brand}`;
    const canFiles = !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] }));
    modal(`<h3>🟢 Send ${TYPE_AR[d.doc_type]} by WhatsApp</h3>
      <label>WhatsApp number<input id="w_ph" type="tel" dir="ltr" value="${esc((attnContacts(d, c).find((x) => x.phone) || {}).phone || c.phone || "")}" placeholder="+971 50 000 0000"></label>
      <label>Message<textarea id="w_body" rows="7" dir="ltr">${esc(text)}</textarea></label>
      <div class="wrap">
        ${canFiles ? `<button class="btn wa" id="w_share">🟢 Share PDF${n ? " + files" : ""} to WhatsApp</button>` : ""}
        <button class="btn ${canFiles ? "wa-ghost" : "wa"}" id="w_web">💻 WhatsApp Web / Desktop</button></div>
      <small class="muted">${canFiles ? "«Share» opens the share list: pick WhatsApp, then the contact. " : ""}«WhatsApp Web / Desktop» downloads the PDF${n ? " and files" : ""} and opens the chat with the number and the message: drag the downloaded file into the chat and send.</small>
      <div class="row end"><button class="btn text" onclick="closeModal()">Close</button></div>`);
    const files = async () => {
      const p = await docPdf(d, c);
      return [new File([p.output("blob")], `${d.number}.pdf`, { type: "application/pdf" }), ...(await attFiles(d))];
    };
    const keepPhone = () => { const v = $("#w_ph").value.trim(); if (v && !c.phone && c.id) { c.phone = v; save(); } };
    if ($("#w_share")) $("#w_share").onclick = async () => {
      keepPhone(); toast("Preparing PDF…");
      try {
        const all = await files();
        if (navigator.clipboard) { try { await navigator.clipboard.writeText($("#w_body").value); } catch (e) {} }
        await navigator.share({ files: all, text: $("#w_body").value }); markSent(d); closeModal();
      } catch (e) { if (e.name !== "AbortError") toast("Could not share: " + e.message, true); }
    };
    $("#w_web").onclick = async () => {
      keepPhone();
      const ph = waNumber($("#w_ph").value), msg = $("#w_body").value;
      const win = window.open("about:blank", "_blank"); // opened now so the browser does not block it
      toast("Preparing PDF…");
      try {
        for (const f of await files()) { const u = URL.createObjectURL(f), a = document.createElement("a"); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
        const url = (ph ? `https://wa.me/${ph}` : "https://wa.me/") + "?text=" + encodeURIComponent(msg);
        if (win) win.location.href = url; else window.open(url, "_blank");
        markSent(d); closeModal(); toast("PDF downloaded – drag it into the WhatsApp chat");
      } catch (e) { if (win) win.close(); toast("Could not prepare: " + e.message, true); }
    };
  };

  // ------------------------------------------------------------------ company profile (WhatsApp / email)
  // documents that can be sent from the "Send Company Profile" window
  const SHARE_DOCS = {
    profile: { file: "docs/JSI-Company-Profile.pdf", name: "JSI-Design-Fit-and-Supply-Company-Profile.pdf", label: "Company profile", subject: "Company Profile" },
    refs: { file: "docs/JSI-Project-References.pdf", name: "JSI-Design-Fit-and-Supply-Project-References.pdf", label: "Company & project references", subject: "Company & Project References" },
  };
  let curDoc = "profile";
  const doc = () => SHARE_DOCS[curDoc];
  const profileUrl = () => new URL(doc().file, location.href).href;
  const docBlobs = {};
  async function getProfile() {
    const d = doc();
    if (!docBlobs[curDoc]) {
      const r = await fetch(d.file);
      if (!r.ok) throw new Error(d.label + " file not found");
      docBlobs[curDoc] = await r.blob();
    }
    return new File([docBlobs[curDoc]], d.name, { type: "application/pdf" });
  }
  function waNumber(phone) {
    let n = (phone || "").replace(/[^\d+]/g, "");
    if (n.startsWith("+")) n = n.slice(1); else if (n.startsWith("00")) n = n.slice(2); else if (n.startsWith("0")) n = "971" + n.slice(1);
    return n.replace(/\D/g, "");
  }
  function profileText(c) {
    const st = DB.settings;
    const map = { contact: (c && c.contact_person) || "Sir / Madam", brand: st.brand || "", signatory: senderBlock(st),
      phone: st.phone || "", email: st.mail_from || st.email || "", web: st.web || "", company: (c && c.name) || "", marketing: contact2Line(st) };
    const tpl = st.profile_msg || DEFAULT_SETTINGS.profile_msg;
    return withContact2(tpl.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m)), tpl);
  }
  window.sendProfile = function (cid) {
    const st = DB.settings;
    const cos = [...DB.companies].sort((a, b) => a.name.localeCompare(b.name));
    curDoc = "profile";
    modal(`<h3>📘 Send Company Profile</h3>
      <label>Document<select id="p_doc"><option value="profile">📘 Full company profile</option><option value="refs">📋 Company &amp; project references (1 page)</option></select></label>
      <label>Company (optional)<select id="p_co"><option value="">— None —</option>${cos.map((c) => `<option value="${c.id}" ${+cid === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
      <div class="grid-f"><label>WhatsApp number<input id="p_ph" type="tel" dir="ltr" placeholder="+971 50 000 0000"></label>
      <label>Email<input id="p_to" type="email" dir="ltr" placeholder="name@company.com"></label></div>
      <label>Subject (email)<input id="p_sub" dir="ltr" value="${esc("Company Profile – " + st.brand)}"></label>
      <label>Message<textarea id="p_body" rows="7" dir="ltr"></textarea></label>
      <div class="wrap">
        <button class="btn wa" id="p_wa_file">🟢 WhatsApp (PDF file)</button>
        <button class="btn wa-ghost" id="p_wa_link">🟢 WhatsApp (link)</button>
        ${st.google_client_id ? `<button class="btn gold" id="p_gmail">✉️ Email directly from ${esc(st.mail_from)}</button>` : ""}
        <button class="btn navy" id="p_mail">📧 Mail app</button>
        <button class="btn ghost" onclick="viewProfile()">👁️ View</button></div>
      <small class="muted">"PDF file" opens the share sheet: pick WhatsApp, then the contact. "Link" opens a chat with the number directly (phone or WhatsApp Web) with a download link to the profile.</small>
      <div class="row end"><button class="btn text" onclick="closeModal()">Close</button></div>`);
    const fill = () => {
      const c = company($("#p_co").value) || {};
      $("#p_ph").value = c.phone || ""; $("#p_to").value = c.email || "";
      let body = profileText(c);
      if (curDoc === "refs") body = body.replace(/our company profile/i, "our company and project references");
      $("#p_body").value = body; $("#p_sub").value = doc().subject + " – " + st.brand;
    };
    fill(); $("#p_co").onchange = fill;
    $("#p_doc").onchange = () => { curDoc = $("#p_doc").value; fill(); };
    const cur = () => company($("#p_co").value);
    const remember = (k, v) => { const c = cur(); if (c && v && !c[k]) { c[k] = v; save(); } };
    const note = (how) => { const c = cur(); if (c) { c.notes = ((c.notes || "") + `\n[${today()}] Company profile sent by ${how}`).trim(); save(); } };
    $("#p_wa_file").onclick = async () => {
      try {
        const file = await getProfile(), text = $("#p_body").value;
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], text }); note("WhatsApp"); closeModal(); } catch (e) { if (e.name !== "AbortError") throw e; }
        } else {
          toast("This browser cannot share files to WhatsApp, sending a link instead");
          $("#p_wa_link").click();
        }
      } catch (e) { toast(e.message, true); }
    };
    $("#p_wa_link").onclick = () => {
      const ph = waNumber($("#p_ph").value);
      remember("phone", $("#p_ph").value.trim());
      const text = $("#p_body").value + "\n\n" + doc().label + " (PDF): " + profileUrl();
      const url = (ph ? `https://wa.me/${ph}` : "https://wa.me/") + "?text=" + encodeURIComponent(text);
      window.open(url, "_blank"); note("WhatsApp"); closeModal();
    };
    if ($("#p_gmail")) $("#p_gmail").onclick = async () => {
      const to = $("#p_to").value.trim(); if (!to) return toast("Enter the email", true);
      remember("email", to);
      const args = { to, cc: autoCc(to, ""), subject: $("#p_sub").value, body: $("#p_body").value };
      closeModal(); toast("Sending…");
      try {
        const f = await getProfile();
        await window.JSIGmail.send(st.google_client_id, Object.assign({ from: `${st.brand} <${st.mail_from}>`, attachments: [{ name: doc().name, blob: f }] }, args));
        note("email"); toast("Profile sent ✓");
      } catch (e) { console.error(e); toast("Sending failed: " + e.message, true); }
    };
    $("#p_mail").onclick = async () => {
      const to = $("#p_to").value.trim(), sub = $("#p_sub").value, body = $("#p_body").value;
      remember("email", to);
      try {
        const file = await getProfile();
        if (isPhone() && navigator.canShare && navigator.canShare({ files: [file] })) {
          if (to && navigator.clipboard) { try { await navigator.clipboard.writeText(to); toast("Email copied ✓"); } catch (e) {} }
          try { await navigator.share({ files: [file], title: sub, text: body }); note("email"); closeModal(); } catch (e) { if (e.name !== "AbortError") throw e; }
        } else {
          const q = [`subject=${encodeURIComponent(sub)}`, `body=${encodeURIComponent(body + "\n\n" + doc().label + " (PDF): " + profileUrl())}`];
          if (autoCc(to, "")) q.push(`cc=${encodeURIComponent(autoCc(to, ""))}`);
          location.href = `mailto:${encodeURIComponent(to)}?${q.join("&")}`; note("email"); closeModal();
        }
      } catch (e) { toast(e.message, true); }
    };
  };
  window.viewProfile = () => window.open(doc().file, "_blank");

  // ------------------------------------------------------------------ inbox (Gmail)
  const MAIL = { list: null, query: "in:inbox", loading: false, error: "" };
  function inboxScreen() {
    const st = DB.settings;
    if (!st.google_client_id) {
      return banner("Email", st.mail_from) + `<div class="pad narrow"><div class="card">
        <h3>Connect ${esc(st.mail_from)}</h3>
        <p>To read emails and reply with attachments, the app needs a Google Client ID once. Add it in Settings.</p>
        <button class="btn navy" onclick="go('#/settings')">⚙️ Open Settings</button></div></div>`;
    }
    const filters = [["in:inbox", "Companies"], ["in:inbox is:unread", "Unread"], ["in:inbox has:attachment", "Attachments"], ["in:sent", "Sent"]];
    let body;
    if (MAIL.loading) body = `<div class="card empty">⏳ Loading…</div>`;
    else if (MAIL.error) body = `<div class="card empty">⚠️ ${esc(MAIL.error)}<br><button class="btn navy" onclick="loadInbox()">Try again</button></div>`;
    else if (!MAIL.list) body = window.JSIGmail.wasConnected()
      ? `<div class="card empty">📥<br>Google sign-in renews every hour for security.<br><button class="btn gold" onclick="loadInbox()">🔄 Reconnect & load emails</button><br><small class="muted">One tap – no password needed.</small></div>`
      : `<div class="card empty">📥<br>Sign in to see your emails<br><button class="btn gold" onclick="loadInbox()">🔐 Sign in with Google</button></div>`;
    else body = MAIL.list.map((m) => {
      const known = companyOfMail(m.from.email);
      return `<div class="card mail ${m.unread ? "unread" : ""}" onclick="go('#/mail/${m.id}')">
        <div class="row nomb"><b class="grow ell">${esc(known ? known.name : m.from.name || m.from.email)}</b><small>${ltr(m.date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }))}</small></div>
        <div class="ell">${esc(m.subject || "(no subject)")}</div><small class="ell">${esc(m.snippet)}</small>
        ${known ? `<span class="chip" style="--c:#2F9E44">Registered</span>` : ""}</div>`;
    }).join("") || `<div class="card empty">No messages</div>`;
    return banner("Email", st.mail_from) + `<div class="pad">
      <div class="tabs4">${filters.map(([q, l]) => `<button class="tab ${q === MAIL.query ? "on" : ""}" onclick="setMailQuery('${q}')">${l}</button>`).join("")}</div>
      <div class="row"><input class="search grow" id="mailq" placeholder="🔍 Search emails (e.g. inquiry or quotation)" onkeydown="if(event.key==='Enter')searchMail(this.value)">
        <button class="btn gold" onclick="loadInbox()">🔄 Refresh</button></div>
      <label class="check"><input type="checkbox" ${MAIL.showAll ? "" : "checked"} onchange="toggleAllMail()"> Show only emails from companies (hide Google, Squarespace, no-reply and newsletters)</label>
      <div class="list grid-docs">${body}</div></div>`;
  }
  // Hide service / system mail (Google, Squarespace, no-reply, newsletters) so only real company emails show.
  const NOISE_Q = " -category:promotions -category:social -category:updates -category:forums -from:(google.com OR googlemail.com OR accounts.google.com OR squarespace.com OR squarespace.info OR noreply OR no-reply OR donotreply OR do-not-reply OR mailer-daemon OR postmaster OR notifications OR notification OR newsletter OR microsoft.com OR linkedin.com OR facebookmail.com OR github.com)";
  const NOISE_RE = /(^|[.@-])(no-?reply|do-?not-?reply|mailer-daemon|postmaster|notifications?|newsletter|bounce)[@.-]|@(.+\.)?(google\.com|googlemail\.com|squarespace\.(com|info)|microsoft\.com|linkedin\.com|facebookmail\.com|github\.com)$/i;
  const NOISE_NAME = /google workspace|google notifications|squarespace|google cloud|google payments/i;
  const isNoise = (m) => NOISE_RE.test(m.from.email || "") || NOISE_NAME.test(m.from.name || "");
  window.setMailQuery = (q) => { MAIL.query = q; loadInbox(); };
  window.toggleAllMail = () => { MAIL.showAll = !MAIL.showAll; loadInbox(); };
  window.searchMail = (v) => { MAIL.query = v.trim() ? v.trim() : "in:inbox"; loadInbox(); };
  window.loadInbox = async () => {
    MAIL.loading = true; MAIL.error = ""; render();
    try {
      const clean = !MAIL.showAll && !/in:sent/.test(MAIL.query);
      const list = await window.JSIGmail.listInbox(DB.settings.google_client_id, MAIL.query + (clean ? NOISE_Q : ""), 40);
      MAIL.list = clean ? list.filter((m) => !isNoise(m)) : list;
    }
    catch (e) { MAIL.error = e.message; }
    MAIL.loading = false; if (location.hash.startsWith("#/inbox")) render();
  };
  const MSG = {};
  // received/sent HTML shown in a sandboxed frame (no scripts); our own inline logo is shown from the app, other inline images hidden
  function mailHtmlDoc(html) {
    const logo = new URL("img/logo-mail.png", location.href).href;
    return '<base target="_blank"><style>body{margin:0;font-family:Arial,Helvetica,sans-serif;word-wrap:break-word}img{max-width:100%;height:auto}</style>' +
      String(html).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/cid:jsilogo/g, logo).replace(/<img[^>]*src=["']?cid:[^>]*>/gi, "");
  }
  // an email about one of our supplier RFQs (its number in the subject)
  function rfqOfSubject(sub) {
    const t = String(sub || "");
    return DB.documents.find((d) => d.doc_type === "inquiry" && inqDir(d) === "out" && d.number && t.includes(d.number));
  }
  // read rate / quantity / quote no. from the supplier's email text
  function parseOffer(text) {
    const t = String(text || "").replace(/\u00a0/g, " "), n = (x) => +String(x).replace(/,/g, "");
    let rate = 0, qty = 0, ref = "";
    const r1 = t.match(/(?:unit\s*)?(?:rate|price)\s*[:\-]?\s*(?:AED|Dhs?|د\.?إ)?\s*([\d,]+(?:\.\d+)?)/i) || t.match(/(?:AED|Dhs?)\s*([\d,]+(?:\.\d+)?)\s*(?:\/|per)\s*\w/i);
    if (r1) rate = n(r1[1]);
    const ql = (t.match(/quantity[^\n]*/i) || [""])[0], qs = [...ql.matchAll(/([\d,]+(?:\.\d+)?)\s*(?:m3|m³|cbm|ton|tons|mt|nos|pcs|m2|m²|lm|bags?|loads?)(?!\w)/gi)];
    if (qs.length) qty = n(qs[qs.length - 1][1]);
    const rf = t.match(/quotation\s*(?:no\.?|number|#)?\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-\/]{3,})/i); if (rf && !/^JSI/i.test(rf[1])) ref = rf[1];
    return { rate, qty, ref };
  }
  window.offerToQuote = async (rfqId, mailId) => {
    const rfq = getDoc(rfqId), sup = company(rfq.company_id) || {}, enq = getDoc(rfq.parent_id), st = DB.settings;
    let m = mailId ? MSG[mailId] : null;
    const off = parseOffer(m ? m.body : "");
    const items = (rfq.items || []).map((it, i) => ({ description: it.description, unit: it.unit, qty: (rfq.items.length === 1 && off.qty) || +it.qty || 0,
      cost: (rfq.items.length === 1 && off.rate) || +it.rate || +it.material || 0 }));
    const oh = st.offer_oh != null ? st.offer_oh : 10, pr = st.offer_profit != null ? st.offer_profit : 15;
    const clients = DB.companies.filter((c) => /Client/.test(c.kind || "Client")).sort((a, b) => a.name.localeCompare(b.name));
    modal(`<h3>💰 Supplier offer → client quotation</h3>
      <small class="muted">Offer from <b>${esc(sup.name || "supplier")}</b> for ${ltr(rfq.number)}${off.ref ? " • their quotation " + esc(off.ref) : ""}. Enter the supplier's cost; the client price = cost + overhead + profit. The supplier's name and cost never appear on the client's quotation.</small>
      <label>Client enquiry<select id="oq_enq"><option value="">— none —</option>${DB.documents.filter((d) => d.doc_type === "inquiry" && inqDir(d) === "in").sort((a, b) => b.id - a.id).map((d) =>
        `<option value="${d.id}" ${enq && enq.id === d.id ? "selected" : ""}>${esc(d.number)} – ${esc((company(d.company_id) || {}).name || "no client")}${d.project ? " – " + esc(d.project) : ""}</option>`).join("")}</select></label>
      <label>Client<select id="oq_cli"><option value="">— choose —</option>${clients.map((c) => `<option value="${c.id}" ${enq && enq.company_id === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
      <div class="ptable-wrap" style="max-height:none"><table class="ptable"><thead><tr><th>Item</th><th>Qty</th><th>Supplier cost / unit</th><th>Client price / unit</th></tr></thead><tbody>
        ${items.map((it, i) => `<tr><td class="c-i">${esc(it.description)}<small>${esc(it.unit || "")}</small></td><td><input class="oq_q" data-i="${i}" type="number" step="any" value="${it.qty}" style="width:80px"></td>
          <td><input class="oq_c" data-i="${i}" type="number" step="any" value="${it.cost || ""}" style="width:100px"></td><td class="c-p" id="oq_s${i}"></td></tr>`).join("")}</tbody></table></div>
      <div class="row"><label class="grow">Overhead %<input id="oq_oh" type="number" step="any" value="${oh}"></label><label class="grow">Profit %<input id="oq_pr" type="number" step="any" value="${pr}"></label></div>
      <div class="card" id="oq_tot"></div>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn gold" id="oq_go">✅ Create quotation</button></div>`);
    const calc = () => {
      const f = (1 + (+$("#oq_oh").value || 0) / 100) * (1 + (+$("#oq_pr").value || 0) / 100);
      let cost = 0, sell = 0;
      items.forEach((it, i) => {
        it.qty = +document.querySelector(`.oq_q[data-i="${i}"]`).value || 0; it.cost = +document.querySelector(`.oq_c[data-i="${i}"]`).value || 0;
        it.sell = Math.round(it.cost * f * 100) / 100; $("#oq_s" + i).textContent = money(it.sell);
        cost += it.qty * it.cost; sell += it.qty * it.sell;
      });
      $("#oq_tot").innerHTML = `<div class="kv"><span>Supplier cost</span><b>${ltr("AED " + money(cost))}</b></div><div class="kv"><span>Client price (excl. VAT)</span><b>${ltr("AED " + money(sell))}</b></div><div class="kv"><span>Your margin</span><b>${ltr("AED " + money(sell - cost))}${sell ? ` (${(100 * (sell - cost) / sell).toFixed(1)}%)` : ""}</b></div>`;
    };
    document.querySelectorAll("#modal-body input").forEach((x) => x.oninput = calc); calc();
    $("#oq_enq").onchange = () => { const e = getDoc(+$("#oq_enq").value); if (e && e.company_id) $("#oq_cli").value = e.company_id; };
    $("#oq_go").onclick = () => {
      calc();
      const e = getDoc(+$("#oq_enq").value), cli = +$("#oq_cli").value || null, ohv = +$("#oq_oh").value || 0, prv = +$("#oq_pr").value || 0;
      if (!items.some((it) => it.cost > 0)) return toast("Enter the supplier's cost", true);
      st.offer_oh = ohv; st.offer_profit = prv;
      const src = e || rfq, dept = rfq.dept;
      // 1) estimation keeps the cost build-up (supplier, cost, overhead, profit) for our records
      const est = { id: newId(), dept, doc_type: "estimation", number: nextNumber(dept, "estimation"), date: today(), company_id: cli, attention: e ? e.attention : "",
        project: e ? e.project : rfq.project, subject: (e && e.subject) || rfq.subject, reference: e ? e.number : rfq.number, status: "Quoted", discount: 0,
        vat_rate: num(st.vat_rate) || 5, overhead_pct: ohv, profit_pct: prv, paid_amount: 0, parent_id: e ? e.id : null, attachments: [],
        notes: `Cost from ${sup.name || "supplier"}${off.ref ? " quotation " + off.ref : ""} (RFQ ${rfq.number}).`,
        items: items.map((it) => ({ description: it.description, unit: it.unit, qty: it.qty, material: it.cost, labour: 0, rate: 0 })) };
      DB.documents.push(est);
      // 2) client quotation from it, linked to the client enquiry and replying in its email thread
      const qid = convert(est.id, "quotation"), q = getDoc(qid);
      q.parent_id = e ? e.id : est.id; q.reference = e ? (e.reference || e.number) : ""; q.notes = "";
      q.items.forEach((it, i) => { it.rate = items[i].sell; delete it.material; delete it.labour; });
      if (e && e.mail) q.mail = Object.assign({}, e.mail);
      if (e && e.delivery_to && !/deliver/i.test(q.terms || "")) q.terms = (q.terms || "") + `\nPrices include delivery to ${e.delivery_to}.`;
      rfq.status = "Replied"; rfq.supplier_quote = { ref: off.ref, total: items.reduce((s, it) => s + it.qty * it.cost, 0), date: today() };
      if (e && e.status === "Draft") e.status = "Replied";
      applyCashRule(q); save(); closeModal(); toast(`Quotation ${q.number} created – check it and tap Save & Email`); go("#/edit/" + q.id);
    };
  };
  function mailScreen(id) {
    const m = MSG[id];
    if (!m) {
      window.JSIGmail.getMessage(DB.settings.google_client_id, id).then((x) => { MSG[id] = x; render(); }).catch((e) => toast(e.message, true));
      return `<div class="pad"><div class="card empty">⏳ Opening message…</div></div>`;
    }
    const known = companyOfMail(m.from.email);
    const linked = DB.documents.filter((d) => d.mail && d.mail.threadId === m.threadId);
    return `<div class="pad narrow">
      <div class="card"><small class="muted">From</small><div><b>${esc(m.from.name)}</b> ${ltr("<" + m.from.email + ">")}</div>
        ${m.to ? `<div class="mailhdr"><small class="muted">To</small> <span dir="ltr">${esc(m.to)}</span></div>` : ""}
        ${m.cc ? `<div class="mailhdr"><small class="muted">CC</small> <span dir="ltr">${esc(m.cc)}</span></div>` : ""}
        <small class="muted">${ltr(m.date.toLocaleString("en-GB"))}</small><h3>${esc(m.subject)}</h3>
        ${m.html ? `<iframe class="mailframe" sandbox="allow-same-origin allow-popups" srcdoc="${esc(mailHtmlDoc(m.html))}" onload="this.style.height=(this.contentDocument.documentElement.scrollHeight+8)+'px'"></iframe>`
          : `<div class="mailbody" dir="auto">${esc(m.body).replace(/\n/g, "<br>")}</div>`}
        ${m.attachments.length ? `<div class="wrap">${m.attachments.map((a, i) => `<button class="btn ghost" onclick="openAtt('${id}',${i})">📎 ${esc(a.name)}</button>`).join("")}</div>` : ""}</div>
      <div class="card">${known ? `<div class="row nomb"><span class="grow">🏢 Registered company: <b>${esc(known.name)}</b></span>${contactsOf(known).some((x) => (x.email || "").toLowerCase() === m.from.email.toLowerCase()) ? "" : `<button class="btn ghost" onclick="contactFromMail('${id}')">＋ Add ${esc(m.from.name || m.from.email)} to contacts</button>`}</div>` : `<div class="row nomb"><span class="grow">Sender is not in the company registry</span><button class="btn gold" onclick="companyFromMail('${id}')">＋ Register company</button></div>`}</div>
      <div class="actions">
        <button class="btn navy" onclick="replyModal('${id}')">↩️ Reply with attachment (quotation / invoice / any document)</button>
        <button class="btn ghost" onclick="docFromMail('${id}')">📝 Create document from this email</button>
        ${rfqOfSubject(m.subject) ? `<button class="btn gold" onclick="offerToQuote(${rfqOfSubject(m.subject).id},'${id}')">💰 Supplier offer → client quotation (add overhead & profit)</button>` : ""}
        <button class="btn ghost" onclick="askSuppliers(null,'${id}')">📨 Send this inquiry to suppliers</button></div>
      ${linked.length ? `<h3>Documents linked to this email</h3><div class="list">${linked.map((d) => docCard(d, true)).join("")}</div>` : ""}</div>`;
  }
  window.openAtt = async (id, i) => {
    const m = MSG[id], a = m.attachments[i];
    try { const blob = await window.JSIGmail.getAttachment(DB.settings.google_client_id, id, a); window.open(URL.createObjectURL(blob), "_blank"); }
    catch (e) { toast(e.message, true); }
  };
  // the registered company of an email address: company email, a contact's email, or the same (non-free) domain
  function companyOfMail(addr) {
    addr = (addr || "").toLowerCase(); const dom = addr.split("@")[1] || "";
    const free = /^(gmail|yahoo|hotmail|outlook|live|icloud|msn)\./i.test(dom);
    return DB.companies.find((x) => (x.email || "").toLowerCase() === addr || contactsOf(x).some((y) => (y.email || "").toLowerCase() === addr))
      || (!free && dom && DB.companies.find((x) => [x.email, ...contactsOf(x).map((y) => y.email)].some((e) => (e || "").toLowerCase().endsWith("@" + dom))));
  }
  function ensureCompanyFromMail(m) {
    const dom = m.from.email.split("@")[1] || "";
    const free = /^(gmail|yahoo|hotmail|outlook|live|icloud|msn)\./i.test(dom);
    let c = companyOfMail(m.from.email);
    if (c) {
      const before = JSON.stringify(c.contacts || null);
      c.contacts = mergeContacts(contactsOf(c).map((x) => ({ ...x })), [{ name: m.from.name || m.from.email.split("@")[0], email: m.from.email }]);
      if (JSON.stringify(c.contacts) !== before) save();
    }
    if (!c) {
      const guess = free ? (m.from.name || dom.split(".")[0]) : dom.split(".")[0].replace(/[-_]/g, " ");
      c = { id: newId(), name: guess.replace(/\b\w/g, (x) => x.toUpperCase()), name_ar: "", kind: "Client", contact_person: m.from.name, phone: "", email: m.from.email, address: "", trn: "", notes: "",
        contacts: [{ name: m.from.name || "", title: "", email: m.from.email, phone: "" }] };
      DB.companies.push(c); save();
    }
    return c;
  }
  window.contactFromMail = (id) => { const c = ensureCompanyFromMail(MSG[id]); toast("Contact added to " + c.name + " ✓"); render(); };
  window.companyFromMail = (id) => { const c = ensureCompanyFromMail(MSG[id]); toast("Company registered, please review its details"); go("#/company/" + c.id); };
  window.docFromMail = (id) => {
    modal(`<h3>New document from email</h3>${["supply", "contracting"].map((dept) => `<p><b>${DEPT_AR[dept]} Department</b></p><div class="wrap">${TYPES.map((t) =>
      `<button class="btn ghost" onclick="closeModal();makeDocFromMail('${id}','${dept}','${t}')">${TYPE_ICON[t]} ${TYPE_AR[t]}</button>`).join("")}</div>`).join("")}
      <div class="row end"><button class="btn text" onclick="closeModal()">Close</button></div>`);
  };
  // ---- a client's inquiry → inquiries to suppliers with the same items (no client name, no prices)
  // subject for suppliers without the project / client part: "Enquiry for Boulders - Costa Brava Damac Lagoon" → "Enquiry for Boulders"
  function supplierSubject(sub, project) {
    sub = (sub || "").trim();
    if (project) sub = sub.split(project).join(" ");
    sub = sub.split(/\s+[-–—|:]\s+|\s+(?:for|at)\s+(?:the\s+)?project\b.*$/i)[0];
    return sub.replace(/\s{2,}/g, " ").replace(/[\s,–—-]+$/, "").replace(/\s+(for|at|in|of|to)$/i, "").trim();
  }
  const toSupplier = (d, c) => d.doc_type === "inquiry" && /Supplier|Subcontractor/.test((c || {}).kind || "");
  window.askSuppliers = (srcId, mailId) => {
    const src = srcId ? getDoc(srcId) : null, m = mailId ? MSG[mailId] : null;
    const items = src ? src.items : P().extractFromMail(m);
    const subject = supplierSubject(src ? src.subject : m.subject.replace(/^(re|fw|fwd):\s*/i, ""), src && src.project);
    const sups = DB.companies.filter((c) => /Supplier|Subcontractor/.test(c.kind || "")).sort((a, b) => a.name.localeCompare(b.name));
    const rootId = src ? (src.doc_type === "inquiry" && inqDir(src) === "out" && src.parent_id ? src.parent_id : src.id) : null;
    const asked = new Set(DB.documents.filter((x) => x.doc_type === "inquiry" && rootId && (x.parent_id === rootId || x.id === srcId) && inqDir(x) === "out").map((x) => x.company_id));
    modal(`<h3>📨 Request for Quotation to suppliers</h3>
      <small class="muted">${items.length} item${items.length === 1 ? " is" : "s are"} copied with description, unit and quantity. The client's name, contacts and prices are NOT sent.</small>
      <label>Department<select id="as_dept">${["supply", "contracting"].map((x) => `<option value="${x}" ${(src ? src.dept : "supply") === x ? "selected" : ""}>${DEPT_AR[x]}</option>`).join("")}</select></label>
      <label>Subject<input id="as_sub" value="${esc(subject)}"></label>
      <label>Delivery to (optional – supplier prices include delivery)<input id="as_del" value="${esc(src && src.delivery_to || "")}" placeholder="e.g. project site, DAMAC Lagoons, Dubai"></label>
      <small class="muted">The project name is hidden from suppliers.</small>
      <p><b>Suppliers</b></p>${[...new Set(sups.map((c) => c.group).filter(Boolean))].length ? `<div class="chips"><small class="muted">Select a whole group:</small>${[...new Set(sups.map((c) => c.group).filter(Boolean))].sort().map((g) =>
        `<button type="button" class="pchip" data-grp="${esc(g)}">📁 ${esc(g)}</button>`).join("")}</div>` : ""}${sups.length > 5 ? `<input class="search" id="as_q" placeholder="🔍 Filter (name / material, e.g. gravel)">` : ""}
      <div class="list" id="as_list">${sups.map((c) => `<label class="check" data-g="${esc(c.group || "")}" data-q="${esc([c.name, c.notes, c.address, c.group].join(" ").toLowerCase())}"><input type="checkbox" value="${c.id}"><span class="grow" style="display:block"><b>${esc(c.name)}</b>${asked.has(c.id) ? ' <small class="chip" style="--c:#2F9E44">already sent</small>' : ""}<br><small class="muted">${esc(KINDS[c.kind] || c.kind)}${c.email ? " • " + esc(c.email) : ""}${/Supplies: /.test(c.notes || "") ? "<br>" + esc((c.notes.match(/Supplies: (.*)/) || [])[1].slice(0, 110)) : ""}</small></span></label>`).join("") ||
        '<small class="muted">No suppliers registered yet. Add them in Companies with Type = Supplier.</small>'}</div>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn navy" id="as_ok">Create RFQs</button></div>`);
    if ($("#as_q")) $("#as_q").oninput = (e) => { const q = e.target.value.toLowerCase().trim();
      document.querySelectorAll("#as_list [data-q]").forEach((l) => { l.hidden = !!q && !q.split(/\s+/).every((w) => l.dataset.q.includes(w)) && !l.querySelector("input").checked; }); };
    document.querySelectorAll("#modal-body .pchip[data-grp]").forEach((b) => b.onclick = () => {
      const on = !b.classList.contains("on"); b.classList.toggle("on", on);
      document.querySelectorAll("#as_list [data-g]").forEach((l) => { if (l.dataset.g === b.dataset.grp) { l.querySelector("input").checked = on; l.hidden = false; } });
    });
    $("#as_ok").onclick = () => {
      const ids = [...document.querySelectorAll("#as_list input:checked")].map((x) => +x.value);
      if (!ids.length) return toast("Select at least one supplier", true);
      const dept = $("#as_dept").value, made = [];
      for (const cid of ids) {
        const sc = company(cid), ac = contactsOf(sc)[0];
        const d = { id: newId(), dept, doc_type: "inquiry", direction: "out", number: nextNumber(dept, "inquiry", null, "RFQ"), date: today(), due_date: addDays(3),
          company_id: cid, attention: ac ? cLabel(ac) : "", project: "", delivery_to: $("#as_del").value.trim(), subject: $("#as_sub").value.trim(), reference: "",
          status: "Draft", discount: 0, vat_rate: num(DB.settings.vat_rate) || 5, overhead_pct: 0, profit_pct: 0, paid_amount: 0, notes: "",
          terms: defaultTerms(dept, "inquiry"), parent_id: src ? (src.doc_type === "inquiry" && inqDir(src) === "out" && src.parent_id ? src.parent_id : src.id) : null, source_mail: m ? m.id : undefined,
          items: items.map((it) => ({ description: it.description || "", unit: it.unit || "", qty: +it.qty || 0, rate: 0, material: 0, labour: 0 })) };
        DB.documents.push(d); made.push(d);
      }
      save();
      if (made.length === 1) { closeModal(); toast(`RFQ ${made[0].number} created`); return go("#/doc/" + made[0].id); }
      modal(`<h3>✅ ${made.length} supplier RFQs created</h3><div class="list">${made.map((d) => `<div class="item"><div class="grow"><b>${esc(company(d.company_id).name)}</b><br><small class="muted">${ltr(d.number)}</small></div>
        <button class="btn navy" onclick="emailDoc(${d.id})">📧 Email</button><button class="btn ghost" onclick="pdfFor(${d.id},'share')">📤 Share</button></div>`).join("")}</div>
        <div class="row end">${DB.settings.google_client_id ? `<button class="btn gold" id="as_all">✉️ Email all from ${esc(DB.settings.mail_from)}</button>` : ""}<button class="btn text" onclick="closeModal();go('#/dept/${dept}/inquiry')">Done</button></div>`);
      const all = $("#as_all");
      if (all) all.onclick = async () => {
        const st = DB.settings; closeModal(); let sent = 0, skip = [];
        for (const d of made) {
          const c = company(d.company_id), r = recipients(d, c);
          if (!r.to) { skip.push(c.name); continue; }
          await sendDocsViaGmail({ to: r.to, cc: r.cc, subject: `Request for Quotation ${d.number} – ${st.brand}`, body: fillTemplate(st.mail_body || "", d, c), docIds: [d.id] }); sent++;
        }
        toast(`${sent} inquir${sent === 1 ? "y" : "ies"} sent${skip.length ? ". No email for: " + skip.join(", ") : ""}`, !!skip.length);
        go("#/dept/" + dept + "/inquiry");
      };
    };
  };
  window.makeDocFromMail = (id, dept, type) => {
    const m = MSG[id], c = ensureCompanyFromMail(m);
    const d = { id: newId(), dept, doc_type: type, number: nextNumber(dept, type), date: today(), direction: type === "inquiry" ? "in" : undefined,
      due_date: addDays({ inquiry: 3, estimation: 7, quotation: dept === "supply" ? 15 : 30, proforma: 7, invoice: 30 }[type]),
      company_id: c.id, attention: m.from.name, project: "", subject: m.subject.replace(/^(re|fw|fwd):\s*/i, ""), reference: "Your email " + m.date.toLocaleDateString("en-GB"),
      status: "Draft", discount: 0, vat_rate: num(DB.settings.vat_rate) || 5, overhead_pct: type === "estimation" ? 10 : 0, profit_pct: type === "estimation" ? 15 : 0,
      paid_amount: 0, notes: "", terms: defaultTerms(dept, type), parent_id: null, items: P().extractFromMail(m),
      mail: { id: m.id, threadId: m.threadId, messageId: m.messageId, references: m.references, from: m.from.email, subject: m.subject } };
    let priced = 0;
    if (P().count()) d.items.forEach((it) => { const r = P().suggest(it.description, 1, dept)[0]; if (r && r.score >= 0.45) { applySuggestion(it, r.e, type); priced++; } });
    DB.documents.push(d); save();
    toast(d.items.length ? `Found ${d.items.length} items in the email${priced ? `, ${priced} priced from the list` : ""}. Please review.` : `${TYPE_AR[type]} created, add the items`);
    go("#/edit/" + d.id);
  };
  window.replyModal = (id) => {
    const m = MSG[id], st = DB.settings;
    const c = DB.companies.find((x) => (x.email || "").toLowerCase() === m.from.email);
    const docs = DB.documents.filter((d) => (c && d.company_id === c.id) || (d.mail && d.mail.threadId === m.threadId))
      .concat(DB.documents.filter((d) => !(c && d.company_id === c.id)).sort((a, b) => b.id - a.id).slice(0, 15))
      .filter((d, i, arr) => arr.indexOf(d) === i);
    const subj = /^re:/i.test(m.subject) ? m.subject : "Re: " + m.subject;
    modal(`<h3>↩️ Reply to ${esc(m.from.name || m.from.email)}</h3>
      <label>To<input id="r_to" dir="ltr" value="${esc(m.from.email)}"></label>
      <label>Subject<input id="r_sub" dir="ltr" value="${esc(subj)}"></label>
      <label>Message<textarea id="r_body" rows="7" dir="ltr">Dear ${esc(m.from.name || "Sir / Madam")},

Thank you for your email. Please find attached our documents as requested.

Best regards,
${esc(senderBlock(st))}
${esc(st.brand)}
Tel: ${esc(st.phone)}</textarea></label>
      <p><b>Attachments (pick one or more documents):</b></p>
      <div class="pick">${docs.map((d) => `<label class="pickrow"><input type="checkbox" value="${d.id}" ${d.mail && d.mail.threadId === m.threadId ? "checked" : ""}>
        <span>${TYPE_ICON[d.doc_type]} ${ltr(d.number)} – ${esc((company(d.company_id) || {}).name || "")}</span></label>`).join("") || '<small class="muted">No documents yet. Create a quotation first with "Create document from this email".</small>'}</div>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn navy" id="r_send">📤 Send reply</button></div>`);
    $("#r_send").onclick = async () => {
      const ids = [...document.querySelectorAll(".pick input:checked")].map((x) => +x.value);
      const args = { to: $("#r_to").value.trim(), subject: $("#r_sub").value, body: $("#r_body").value, docIds: ids, threadId: m.threadId, inReplyTo: m.messageId, references: m.references };
      closeModal(); await sendDocsViaGmail(args);
    };
  };

  function markSent(d) {
    if (!d) return;
    d.sent_at = today();
    if (d.status === "Draft") d.status = d.doc_type === "invoice" ? "Issued" : d.doc_type === "estimation" ? "Draft" : "Sent";
    save(); setTimeout(render, 300);
  }

  // ------------------------------------------------------------------ screens
  function docCard(d, showDept) {
    const c = company(d.company_id), tt = computeTotals(d);
    return `<div class="card doc" onclick="go('#/doc/${d.id}')">
      <div class="doc-top"><div class="ic">${TYPE_ICON[d.doc_type]}</div>
        <div class="grow"><b class="ell">${esc(c ? c.name : "— No company —")}</b><small>${ltr(d.number)}${d.doc_type === "inquiry" ? " • " + (inqDir(d) === "out" ? "📤 RFQ to supplier" : "📥 from client") : ""}${d.doc_type === "inquiry" && inqDir(d) === "out" && getDoc(d.parent_id) ? " • for " + ltr(getDoc(d.parent_id).number) : ""}</small></div>${statusChip(d.status)}</div>
      <div class="doc-bot"><small class="grow ell">📅 ${ltr(d.date)}${showDept ? ` • ${DEPT_AR[d.dept]} / ${TYPE_AR[d.doc_type]}` : ""}${d.project ? " • " + esc(d.project) : ""}</small>
        ${d.doc_type === "inquiry" ? "" : `<b class="amt">${ltr("AED " + money(tt.grand))}</b>`}</div></div>`;
  }

  function dashboard() {
    const year = today().slice(0, 4);
    let outstandingAll = 0;
    const block = (dept) => {
      const docs = DB.documents.filter((d) => d.dept === dept);
      const inv = docs.filter((d) => d.doc_type === "invoice" && d.status !== "Cancelled");
      const invYear = inv.filter((d) => d.date.startsWith(year)).reduce((s, d) => s + computeTotals(d).grand, 0);
      const outst = inv.filter((d) => !["Paid", "Draft"].includes(d.status)).reduce((s, d) => s + Math.max(computeTotals(d).grand - (+d.paid_amount || 0), 0), 0);
      const openQ = docs.filter((d) => d.doc_type === "quotation" && ["Draft", "Sent"].includes(d.status)).reduce((s, d) => s + computeTotals(d).grand, 0);
      outstandingAll += outst;
      return `<div class="card">
        <div class="row"><h3 class="grow">${dept === "supply" ? "🚚" : "🛠️"} ${DEPT_AR[dept]} Department</h3><button class="btn text" onclick="go('#/dept/${dept}')">Open ›</button></div>
        <div class="mini4">${TYPES.map((t) => `<div class="mini" onclick="go('#/dept/${dept}/${t}')"><span>${TYPE_ICON[t]}</span><b>${docs.filter((d) => d.doc_type === t).length}</b><small>${TYPE_AR[t]}</small></div>`).join("")}</div>
        <div class="kv"><span>Invoiced this year</span><b>${ltr("AED " + money(invYear))}</b></div>
        <div class="kv"><span>Outstanding receivables</span><b class="red">${ltr("AED " + money(outst))}</b></div>
        <div class="kv"><span>Open quotations</span><b class="blue">${ltr("AED " + money(openQ))}</b></div></div>`;
    };
    const s = block("supply"), c = block("contracting");
    const recent = [...DB.documents].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id) || b.id - a.id).slice(0, 8);
    return banner(DB.settings.brand, "Supply & Contracting Management") + `<div class="pad">
      <div class="mobile-only">${syncButton()}</div>
      <div class="grid2">
        <div class="card stat"><small>🏢 Registered companies</small><b>${DB.companies.length}</b></div>
        <div class="card stat"><small>💰 Total outstanding</small><b>${ltr("AED " + money(outstandingAll))}</b></div></div>
      <div class="grid2-lg">${s}${c}</div>
      <div class="card row nomb link" onclick="sendProfile()"><span class="grow">📘 Send company profile</span><b>WhatsApp / Email ›</b></div>
      <div class="row"><h3 class="grow">Recent documents</h3><button class="btn gold" onclick="newDocModal()">＋ New document</button></div>
      <div class="list">${recent.map((d) => docCard(d, true)).join("") || `<div class="card empty">No documents yet. Start by registering a company, then create your first quotation.</div>`}</div></div>`;
  }
  window.newDocModal = function () {
    modal(`<h3>New document</h3>${["supply", "contracting"].map((dept) => `<p><b>${DEPT_AR[dept]} Department</b></p><div class="wrap">${TYPES.map((t) =>
      `<button class="btn ghost" onclick="closeModal();go('#/new/${dept}/${t}')">${TYPE_ICON[t]} ${TYPE_AR[t]}</button>`).join("")}</div>`).join("")}
      <div class="row end"><button class="btn text" onclick="closeModal()">Close</button></div>`);
  };

  const listSearch = { supply: "", contracting: "", companies: "", group: "", kind: sessionStorage.getItem("jsi_co_kind") || "" };
  const groupsOf = () => [...new Set(DB.companies.map((c) => (c.group || "").trim()).filter(Boolean))].sort();
  const groupList = () => `<datalist id="grouplist">${groupsOf().map((g) => `<option value="${esc(g)}">`).join("")}</datalist>`;
  function deptScreen(dept, type) {
    type = type || sessionStorage.getItem("jsi_type_" + dept) || "quotation";
    sessionStorage.setItem("jsi_type_" + dept, type);
    const q = listSearch[dept].toLowerCase();
    const dir = sessionStorage.getItem("jsi_inq_dir") || "in";
    const inqCount = (x) => DB.documents.filter((d) => d.dept === dept && d.doc_type === "inquiry" && inqDir(d) === x).length;
    const docs = DB.documents.filter((d) => d.dept === dept && d.doc_type === type && (type !== "inquiry" || inqDir(d) === dir)).filter((d) => {
      if (!q) return true; const c = company(d.company_id);
      return [d.number, c && c.name, d.project, d.subject, d.lpo_no, d.reference].some((x) => (x || "").toLowerCase().includes(q));
    }).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const total = docs.reduce((s, d) => s + computeTotals(d).grand, 0);
    return banner(DEPT_AR[dept] + " Department", `${DEPT_AR[dept]} • ${TYPE_PL[type]}`) + `<div class="pad">
      <div class="tabs4">${TYPES.map((t) => `<button class="tab ${t === type ? "on" : ""}" onclick="go('#/dept/${dept}/${t}')"><span>${TYPE_ICON[t]}</span>${TYPE_AR[t]}</button>`).join("")}</div>
      <div class="row"><input class="search grow" placeholder="🔍 Search (number / company / project)" value="${esc(listSearch[dept])}" oninput="searchDocs('${dept}',this.value)">
        <button class="btn gold" onclick="go('#/new/${dept}/${type}')">＋ New ${type === "inquiry" ? INQ_DIR[dir].short : TYPE_AR[type]}</button></div>
      ${type === "inquiry" ? `<div class="seg">${["in", "out"].map((x) => `<button class="${x === dir ? "on" : ""}" onclick="setInqDir('${x}')">${INQ_DIR[x].tab} <small>(${inqCount(x)})</small><br><small>${INQ_DIR[x].sub}</small></button>`).join("")}</div>` : ""}
      ${type === "estimation" ? `<div class="card row nomb link" onclick="go('#/prices/${dept}')"><span class="grow">📒 Reference prices <small class="muted">(guide cost prices for estimating)</small></span><b>${P().count() ? (P().info().entries.filter((e) => e.k === (dept === "supply" ? "supply" : "contracting")).length) + " items ›" : "Upload Excel file ›"}</b></div>` : ""}
      ${type === "inquiry" && dir === "out" && docs.some((d) => d.status === "Draft") ? `<div class="row end"><button class="btn ghost" onclick="checkSentMail()">🔄 Check Gmail Sent</button><button class="btn navy" onclick="sendAllDrafts('${dept}')">✉️ Send all draft RFQs (${docs.filter((d) => d.status === "Draft").length})</button></div>` : ""}
      <small class="muted">${docs.length} documents${type !== "inquiry" ? ` • Total ${ltr("AED " + money(total))}` : ""}</small>
      <div class="list grid-docs">${docs.map((d) => docCard(d)).join("") || `<div class="card empty">${TYPE_ICON[type]}<br>No ${TYPE_PL[type].toLowerCase()} yet</div>`}</div></div>`;
  }
  // Draft documents whose number is in the subject of a mail in Gmail "Sent" become Sent (with that mail's date)
  let lastSentCheck = 0;
  async function syncSentStatus(force) {
    if (!window.JSIGmail || !JSIGmail.isConnected() || (!force && Date.now() - lastSentCheck < 120000)) return 0;
    const drafts = DB.documents.filter((d) => d.status === "Draft" && d.doc_type !== "estimation" && d.number);
    if (!drafts.length) return 0;
    lastSentCheck = Date.now();
    const list = await JSIGmail.listInbox(DB.settings.google_client_id, "in:sent newer_than:60d", 100);
    let n = 0;
    for (const d of drafts) {
      const re = new RegExp("(^|[^\\w-])" + d.number.replace(/[-]/g, "\\-") + "($|[^\\w-])");
      const m = list.filter((x) => re.test(x.subject || "")).sort((a, b) => a.date - b.date)[0];
      if (m) { d.status = d.doc_type === "invoice" ? "Issued" : "Sent"; d.sent_at = m.date.toISOString().slice(0, 10); n++; }
    }
    if (n) { save(); render(); }
    return n;
  }
  window.checkSentMail = async () => {
    if (!JSIGmail.isConnected()) { try { await JSIGmail.getToken(DB.settings.google_client_id, true); } catch (e) { return toast("Connect Gmail first: " + e.message, true); } }
    toast("Checking Gmail Sent…");
    try { const n = await syncSentStatus(true); toast(n ? `${n} document${n > 1 ? "s" : ""} found in Sent mail → marked Sent ✓` : "No unsent drafts found in Sent mail"); }
    catch (e) { toast("Could not check: " + e.message, true); }
  };
  // email every Draft supplier RFQ of the department to its supplier, after a confirmation list
  window.sendAllDrafts = async (dept) => {
    const st = DB.settings;
    try { if (await syncSentStatus(true)) toast("Some RFQs were already in Sent mail – marked Sent, they won't be sent again"); } catch (e) {}
    const drafts = DB.documents.filter((d) => d.dept === dept && d.doc_type === "inquiry" && inqDir(d) === "out" && d.status === "Draft").sort((a, b) => a.id - b.id);
    if (!st.google_client_id) return toast("Connect Gmail first (Settings > Email)", true);
    const rows = drafts.map((d) => { const c = company(d.company_id), r = recipients(d, c || {}); return { d, c, r }; });
    modal(`<h3>✉️ Send ${drafts.length} draft RFQ${drafts.length > 1 ? "s" : ""}</h3>
      <small class="muted">Each RFQ goes to its own supplier from ${esc(st.mail_from)}, with its PDF and files. Untick any you don't want to send.</small>
      <div class="list">${rows.map(({ d, c, r }, i) => `<label class="item check"><input type="checkbox" data-i="${i}" ${r.to ? "checked" : ""}>
        <div class="grow"><b>${esc((c && c.name) || "No supplier")}</b> <small class="muted">${ltr(d.number)}</small><br>
        <small dir="ltr">${r.to ? esc(r.to) + (r.cc ? " • CC " + esc(r.cc) : "") : "⚠️ no email – open the RFQ to add one"}</small></div></label>`).join("")}</div>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn ghost" id="sad_mark">✔️ Mark ticked as Sent (no email)</button><button class="btn gold" id="sad_go">✉️ Send now</button></div>`);
    if (!drafts.length) { closeModal(); return toast("No draft RFQs left"); }
    $("#sad_mark").onclick = () => {
      const pick = [...document.querySelectorAll("#modal-body input[data-i]:checked")].map((x) => rows[+x.dataset.i]);
      if (!pick.length) return toast("Nothing selected", true);
      pick.forEach(({ d }) => { d.status = "Sent"; d.sent_at = d.sent_at || today(); }); save(); closeModal(); render();
      toast(`${pick.length} RFQ${pick.length > 1 ? "s" : ""} marked Sent`);
    };
    $("#sad_go").onclick = async () => {
      const pick = [...document.querySelectorAll("#modal-body input[data-i]:checked")].map((x) => rows[+x.dataset.i]);
      if (!pick.length) return toast("Nothing selected", true);
      closeModal(); let ok = 0;
      for (const { d, c, r } of pick) {
        if (!r.to) continue;
        const subject = `Request for Quotation ${d.number} – ${st.brand}`;
        if (await sendDocsViaGmail({ to: r.to, cc: r.cc, subject, body: fillTemplate(st.mail_body || "", d, c || {}), docIds: [d.id] })) ok++;
      }
      toast(`${ok} of ${pick.length} RFQs sent${ok < pick.length ? " – the rest stay Draft" : " ✓"}`, ok < pick.length);
      render();
    };
  };
  window.setInqDir = (x) => { sessionStorage.setItem("jsi_inq_dir", x); render(); };
  window.searchDocs = function (dept, v) {
    listSearch[dept] = v; const pos = v.length; render._keep = true; render(); render._keep = false;
    const i = document.querySelector(".search"); if (i) { i.focus(); i.setSelectionRange(pos, pos); }
  };

  function detailScreen(id) {
    const d = getDoc(id); if (!d) return notFound();
    const c = company(d.company_id), t = d.doc_type, tt = computeTotals(d);
    const kv = (k, v) => `<div class="kv"><span>${k}</span><b>${v ? esc(v) : "—"}</b></div>`;
    const isOut = t === "inquiry" && inqDir(d) === "out", src = isOut && getDoc(d.parent_id);
    const rfqs = t === "inquiry" && !isOut ? DB.documents.filter((x) => x.doc_type === "inquiry" && x.parent_id === d.id && inqDir(x) === "out") : [];
    const targets = { inquiry: isOut ? [] : ["estimation", "quotation"], estimation: ["quotation"], quotation: ["proforma", "invoice"], proforma: ["invoice"], invoice: [] }[t];
    const items = d.items.map((it, i) => {
      let right = "", sub = `${it.qty} ${it.unit}`;
      if (t === "estimation") right = "Cost " + money((+it.material + +it.labour) * it.qty);
      else if (t !== "inquiry") { right = money(it.qty * it.rate); sub += ` × ${money(it.rate)}`; }
      return `<div class="item"><b class="gold">${i + 1}</b><div class="grow"><div>${esc(it.description)}</div><small>${ltr(sub)}</small></div><b>${right}</b></div>`;
    }).join("");
    let totals = "";
    if (t !== "inquiry") {
      const rows = t === "estimation" ? [["Direct cost", tt.cost], [`Overhead ${+d.overhead_pct}%`, tt.overhead], [`Profit ${+d.profit_pct}%`, tt.profit], ["Selling price", tt.subtotal]]
        : [["Subtotal (excl. VAT)", tt.subtotal]];
      if (tt.discount) rows.push(["Discount", -tt.discount]);
      rows.push([`VAT ${+d.vat_rate}%`, tt.vat]);
      totals = `<div class="card">${rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${money(v)}</b></div>`).join("")}
        <div class="grand"><span>Grand total (incl. VAT)</span><b>${ltr("AED " + money(tt.grand))}</b></div>
        ${t === "estimation" ? `<small class="muted">Margin on selling price: ${tt.margin_pct.toFixed(1)}%</small>` : ""}</div>`;
    }
    return `<div class="pad narrow">
      <div class="card"><div class="row"><small class="gold grow">${t === "inquiry" ? INQ_DIR[inqDir(d)].short + " (" + INQ_DIR[inqDir(d)].sub + ")" : TYPE_AR[t]} – ${DEPT_AR[d.dept]}</small>${statusChip(d.status)}</div>${d.sent_at ? `<small class="muted">📤 Last sent ${ltr(d.sent_at)}</small>` : ""}
        <h2>${ltr(d.number)}</h2>
        ${kv("Company", c && c.name)}${kv("Date", d.date)}${kv(DUE_AR[t], d.due_date)}${kv("Project", d.project)}${kv("Subject", d.subject)}${kv("Reference", d.reference)}${d.lpo_no ? kv("LPO No.", d.lpo_no) : ""}${d.delivery_to ? kv("Delivery to", d.delivery_to) : ""}
        ${src ? `<div class="kv"><span>Client enquiry</span><b class="link" onclick="go('#/doc/${src.id}')">${ltr(src.number)} ↗</b></div>` : ""}
        ${rfqs.length ? `<div class="kv"><span>Supplier RFQs issued</span><b>${rfqs.map((x) => `<span class="link" onclick="go('#/doc/${x.id}')">${esc((company(x.company_id) || {}).name || x.number)}</span>`).join(", ")}</b></div>` : ""}
        ${["quotation", "proforma", "invoice"].includes(t) ? `<div class="wrap">${(d.attachments || []).filter((a) => a.kind === "lpo").map((a) =>
          `<button class="btn ghost" onclick="openAttachment(${d.id},'${a.aid}')">📄 View client LPO</button>`).join("")}
          <label class="btn ghost">📷 ${(d.attachments || []).some((a) => a.kind === "lpo") ? "Add another LPO page" : "Add client LPO (photo / PDF)"}<input type="file" multiple accept="image/*,application/pdf" hidden onchange="addAttachments(${d.id}, this.files, 'lpo')"></label></div>` : ""}</div>
      <div class="actions">
        <button class="btn gold" onclick="pdfFor(${d.id},'share')">📤 Share PDF</button>
        <button class="btn navy" onclick="emailDoc(${d.id})">📧 Send by email</button>
        <button class="btn ghost" onclick="pdfFor(${d.id},'view')">👁️ View PDF</button>
        <button class="btn ghost" onclick="go('#/edit/${d.id}')">✏️ Edit</button>
        <label class="btn ghost">📎 Add photos / files${(d.attachments || []).length ? ` (${d.attachments.length})` : ""}<input type="file" multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.dwg,.zip" hidden onchange="addAttachments(${d.id}, this.files)"></label>
        ${targets.map((nt) => `<button class="btn ghost" onclick="convertDoc(${d.id},'${nt}')">🔁 Convert to ${TYPE_AR[nt]}</button>`).join("")}
        ${isOut ? `<button class="btn gold" onclick="offerToQuote(${d.id})">💰 Supplier offer → client quotation</button>` : ""}
        ${["inquiry", "estimation", "quotation"].includes(t) && (d.items || []).length ? `<button class="btn ghost" onclick="askSuppliers(${d.id})">📨 ${isOut ? "Send this RFQ to other suppliers" : "Send RFQ to suppliers"}</button>` : ""}
      </div>
      <div class="row"><label class="grow">Status <select onchange="setStatus(${d.id},this.value)">${STATUSES[t].map((s) => `<option value="${s}" ${s === d.status ? "selected" : ""}>${STATUS_AR[s]}</option>`).join("")}</select></label>
        <button class="btn ghost" onclick="dupDoc(${d.id})">📄 Duplicate</button><button class="btn danger-ghost" onclick="delDoc(${d.id})">🗑️ Delete</button></div>
      <h3>Items (${d.items.length})</h3><div class="card">${items || '<small class="muted">No items</small>'}</div>
      ${totals}${d.notes ? `<div class="card"><small class="muted">${esc(d.notes)}</small></div>` : ""}
      ${attachmentsCard(d)}</div>`;
  }
  window.convertDoc = (id, nt) => { const nid = convert(id, nt); toast(`${TYPE_AR[nt]} ${getDoc(nid).number} created`); go("#/edit/" + nid); };
  window.setStatus = (id, s) => { const d = getDoc(id); d.status = s; if (d.doc_type === "invoice" && s === "Paid") d.paid_amount = Math.round(computeTotals(d).grand * 100) / 100; save(); toast("Status updated"); render(); };
  window.dupDoc = (id) => {
    const s = getDoc(id); const d = JSON.parse(JSON.stringify(s));
    Object.assign(d, { id: newId(), number: nextNumber(s.dept, s.doc_type), date: today(), status: "Draft", paid_amount: 0, parent_id: null, attachments: [] });
    DB.documents.push(d); save(); toast("Copy created"); go("#/edit/" + d.id);
  };
  window.delDoc = (id) => confirmBox("Delete document " + getDoc(id).number + "?", () => {
    DB.documents = DB.documents.filter((d) => d.id !== id); save(); toast("Deleted"); history.back();
  });

  // ---------------- editor
  let draft = null;
  function editorScreen(id, dept, type) {
    if (id) { draft = JSON.parse(JSON.stringify(getDoc(id))); if (!draft) return notFound(); }
    else {
      draft = { dept, doc_type: type, number: nextNumber(dept, type), date: today(),
        due_date: addDays({ inquiry: 3, estimation: 7, quotation: dept === "supply" ? 15 : 30, proforma: 7, invoice: 30 }[type]),
        company_id: null, attention: "", project: "", subject: "", reference: "", status: "Draft", discount: 0,
        vat_rate: num(DB.settings.vat_rate) || 5, overhead_pct: type === "estimation" ? 10 : 0, profit_pct: type === "estimation" ? 15 : 0,
        paid_amount: 0, notes: "", terms: defaultTerms(dept, type), parent_id: null, items: [] };
      if (type === "inquiry") { draft.direction = sessionStorage.getItem("jsi_inq_dir") || "in"; if (draft.direction === "out") draft.number = nextNumber(dept, "inquiry", null, "RFQ"); }
    }
    const d = draft, t = d.doc_type;
    const f = (k, label, extra) => `<label>${label}<input data-k="${k}" value="${esc(d[k])}" ${extra || ""}></label>`;
    const opts = DB.companies.slice().sort((a, b) => a.name.localeCompare(b.name)).map((c) => `<option value="${c.id}" ${c.id === d.company_id ? "selected" : ""}>${esc(c.name)}</option>`).join("");
    let money_ = "";
    if (t !== "inquiry") {
      money_ = `<h3>Totals</h3><div class="card"><div class="grid-f">
        ${t === "estimation" ? f("overhead_pct", "Overhead %", 'inputmode="decimal" dir="ltr"') + f("profit_pct", "Profit %", 'inputmode="decimal" dir="ltr"') : ""}
        ${f("discount", "Discount (AED)", 'inputmode="decimal" dir="ltr"')}${f("vat_rate", "VAT %", 'inputmode="decimal" dir="ltr"')}
        ${t === "invoice" ? f("paid_amount", "Amount paid", 'inputmode="decimal" dir="ltr"') : ""}</div><div id="totals"></div></div>`;
    }
    return `<div class="pad narrow" id="editor">
      <div class="card"><h3>${TYPE_ICON[t]} ${TYPE_AR[t]} – ${DEPT_AR[d.dept]} Department</h3>
        ${t === "inquiry" ? `<label>Enquiry type<select id="inq_dir">${["in", "out"].map((x) => `<option value="${x}" ${inqDir(d) === x ? "selected" : ""}>${INQ_DIR[x].short} – ${INQ_DIR[x].sub}</option>`).join("")}</select></label>` : ""}
        <div class="row"><label class="grow">${t === "inquiry" ? (inqDir(d) === "out" ? "Supplier / Subcontractor" : "Client") : "Company / Client"}${t === "inquiry" ? "" : " *"}
          <select data-k="company_id"><option value="">— Select company —</option>${opts}</select></label>
          <button class="btn ghost sq" onclick="quickCompany()" title="New company">＋🏢</button></div>
        <div id="attnChips" class="chips"></div>
        <div class="grid-f">${f("attention", "Attention (Attn)")}${f("number", "Document No.", 'dir="ltr"')}
          ${f("date", "Date", 'type="date"')}${f("due_date", DUE_AR[t], 'type="date"')}
          ${f("project", "Project")}${f("reference", t === "proforma" || t === "invoice" ? "Reference (quotation no.)" : "Reference (quote no.)")}
          ${["quotation", "proforma", "invoice"].includes(t) ? f("lpo_no", "Client LPO No.", 'dir="ltr"') : ""}
          ${t === "inquiry" ? f("delivery_to", "Delivery to (prices incl. delivery)", 'placeholder="e.g. project site, Jebel Ali, Dubai"') : ""}</div>
        ${f("subject", "Subject")}
        <label>Status<select data-k="status">${STATUSES[t].map((s) => `<option value="${s}" ${s === d.status ? "selected" : ""}>${STATUS_AR[s]}</option>`).join("")}</select></label></div>
      <div class="row"><h3 class="grow">Items</h3>${d.mail && d.mail.id ? `<button class="btn ghost" onclick="itemsFromMail()">📥 Items from email</button>` : ""}<button class="btn ghost" onclick="pasteItems()">📋 Paste items</button><button class="btn ghost" onclick="suggestAll()">💡 Price from list</button><button class="btn gold" onclick="addItem()">＋ Add item</button></div>
      <div id="items"></div>
      ${money_}
      <h3>Notes & Terms</h3><div class="card">
        <label>Notes (shown on the PDF)<textarea data-k="notes" rows="2">${esc(d.notes)}</textarea></label>
        ${["quotation", "invoice"].includes(t) ? `<div class="row end nomb"><button class="btn ghost" onclick="addSiteTerms()">＋ Add standard conditions</button></div>` : ""}
        <label>${t === "inquiry" ? "Instructions to supplier" : "Terms & Conditions"}<textarea data-k="terms" rows="5" dir="ltr">${esc(d.terms)}</textarea></label></div>
      <div class="savebar"><button class="btn ghost" onclick="history.back()">Cancel</button><button class="btn gold big" onclick="saveDraft('email')">📧 Save & Email</button><button class="btn navy big" onclick="saveDraft()">💾 Save Document</button></div></div>`;
  }
  function editorMount() {
    const ed = $("#editor"); if (!ed) return;
    ed.querySelectorAll("[data-k]").forEach((el) => {
      el.addEventListener("input", () => {
        const k = el.dataset.k;
        draft[k] = ["discount", "vat_rate", "overhead_pct", "profit_pct", "paid_amount"].includes(k) ? num(el.value)
          : k === "company_id" ? (el.value ? +el.value : null) : el.value;
        if (k === "company_id") renderAttnChips();
        if (k === "attention") markAttnChips();
        if (k !== "notes" && k !== "terms") renderTotals();
      });
    });
    const dsel = $("#inq_dir");
    if (dsel) dsel.onchange = () => {
      draft.direction = dsel.value;
      if (!draft.id) { draft.number = nextNumber(draft.dept, "inquiry", null, dsel.value === "out" ? "RFQ" : "INQ"); const n = document.querySelector('[data-k="number"]'); if (n) n.value = draft.number; }
    };
    renderAttnChips();
    renderItems();
  }
  function renderAttnChips() {
    const box = $("#attnChips"); if (!box) return;
    const list = contactsOf(company(draft.company_id));
    box.innerHTML = list.length ? `<small class="muted">Contacts – tap to add to / remove from Attn:</small>${list.map((x, i) =>
      `<button type="button" class="pchip" data-ci="${i}">${esc(cLabel(x))}</button>`).join("")}` : "";
    box.querySelectorAll(".pchip").forEach((b) => b.onclick = () => {
      const x = list[+b.dataset.ci], inp = document.querySelector('[data-k="attention"]');
      let parts = (draft.attention || "").split(/\s*\/\s*/).map((s) => s.trim()).filter(Boolean);
      const has = parts.findIndex((p) => p.replace(/\s*\(.*?\)\s*/g, "").trim().toLowerCase() === x.name.trim().toLowerCase());
      if (has >= 0) parts.splice(has, 1); else parts.push(cLabel(x));
      draft.attention = parts.join(" / "); inp.value = draft.attention; markAttnChips();
    });
    markAttnChips();
  }
  function markAttnChips() {
    const names = attnNames(draft.attention).map((n) => n.toLowerCase()), list = contactsOf(company(draft.company_id));
    document.querySelectorAll("#attnChips .pchip").forEach((b) => b.classList.toggle("on", names.includes((list[+b.dataset.ci].name || "").trim().toLowerCase())));
  }
  function renderItems() {
    const t = draft.doc_type, box = $("#items");
    const [a, b] = draft.dept === "supply" ? ["Purchase/unit", "Transport/unit"] : ["Material/unit", "Labour/unit"];
    box.innerHTML = draft.items.map((it, i) => {
      let amt = "";
      if (t === "estimation") amt = money(it.qty * ((+it.material || 0) + (+it.labour || 0)));
      else if (t !== "inquiry") amt = money(it.qty * it.rate);
      const n = (k, label) => `<label class="sm">${label}<input inputmode="decimal" dir="ltr" data-i="${i}" data-f="${k}" value="${it[k] || 0}"></label>`;
      return `<div class="card item-ed"><div class="item-no">${i + 1}</div>
        <label class="desc">Description<textarea rows="2" data-i="${i}" data-f="description" placeholder="e.g. Hollow block 20 cm">${esc(it.description)}</textarea></label>
        <label class="sm">Unit<input list="units" dir="ltr" data-i="${i}" data-f="unit" value="${esc(it.unit)}"></label>
        ${n("qty", "Qty")}
        ${t === "estimation" ? n("material", a) + n("labour", b) : t !== "inquiry" ? n("rate", "Unit price") : ""}
        <div class="item-amt"><b id="amt${i}">${amt}</b><span class="row nomb"><button class="btn ghost sq" title="Suggested prices" onclick="suggestModal(${i})">💡</button><button class="btn danger-ghost sq" onclick="delItem(${i})">🗑️</button></span></div>
        <div class="hint" id="hint${i}">${hintHtml(it)}</div></div>`;
    }).join("") || `<div class="card empty">No items yet. Tap "Add item"</div>`;
    box.querySelectorAll("[data-f]").forEach((el) => el.addEventListener("input", () => {
      const it = draft.items[+el.dataset.i], k = el.dataset.f;
      it[k] = ["description", "unit"].includes(k) ? el.value : num(el.value);
      if (k === "description") { delete it.ref; clearTimeout(window.__ht); window.__ht = setTimeout(() => { const h = $("#hint" + el.dataset.i); if (h) h.innerHTML = hintHtml(it); }, 350); }
      const amtEl = $("#amt" + el.dataset.i);
      if (amtEl) amtEl.textContent = t === "estimation" ? money(it.qty * ((+it.material || 0) + (+it.labour || 0))) : t !== "inquiry" ? money(it.qty * it.rate) : "";
      renderTotals();
    }));
    renderTotals();
  }
  function hintHtml(it) {
    if (it.ref) return `📒 Reference: ${ltr(money(it.ref.p) + " AED")} from ${esc(it.ref.s)}${it.ref.lpo ? " (LPO " + esc(it.ref.lpo) + ")" : ""}`;
    if (!P() || !P().count() || !(it.description || "").trim()) return "";
    const r = P().suggest(it.description, 1, draft.dept)[0];
    return r && r.score >= 0.3 ? `💡 Closest item: ${esc(r.e.d.slice(0, 60))} – ${ltr(money(r.e.p) + " AED/" + r.e.u)}` : "";
  }
  // Orders below the cash limit (default AED 10,000 incl. VAT) are cash: the Payment term switches automatically.
  const CASH_MARK = "Cash (orders below AED";
  function cashLimit() { return +(DB.settings.cash_limit || 10000) || 10000; }
  function applyCashRule(d) {
    if (!["quotation", "proforma", "invoice"].includes(d.doc_type)) return false;
    const lim = cashLimit(), isCash = computeTotals(d).grand > 0 && computeTotals(d).grand < lim;
    const cashTxt = `Payment: ${CASH_MARK} ${money(lim).replace(/\.00$/, "")} are payable in cash).`;
    let lines = (d.terms || "").split("\n");
    const pi = lines.findIndex((l) => /^\s*(\d+\.\s*)?Payment\s*:/i.test(l));
    const num = (l) => (l.match(/^\s*\d+\.\s*/) || [""])[0];
    if (isCash) {
      if (pi >= 0) { if (lines[pi].includes(CASH_MARK)) return true; lines[pi] = num(lines[pi]) + cashTxt; }
      else { const n = lines.filter((l) => /^\s*\d+\./.test(l)).length; lines.push((n ? `${n + 1}. ` : "") + cashTxt); }
    } else if (pi >= 0 && lines[pi].includes(CASH_MARK)) {
      const def = defaultTerms(d.dept, d.doc_type).split("\n").find((l) => /^\s*(\d+\.\s*)?Payment\s*:/i.test(l));
      if (def) lines[pi] = num(lines[pi]) + def.replace(/^\s*\d+\.\s*/, ""); else lines.splice(pi, 1);
    }
    d.terms = lines.join("\n").replace(/^\n+/, "");
    return isCash;
  }

  function renderTotals() {
    const box = $("#totals"); if (!box) return;
    const tt = computeTotals(draft), t = draft.doc_type;
    const rows = t === "estimation" ? [["Direct cost", tt.cost], ["Overhead", tt.overhead], ["Profit", tt.profit], ["Selling price", tt.subtotal]] : [["Subtotal (excl. VAT)", tt.subtotal]];
    if (tt.discount) rows.push(["Discount", -tt.discount]);
    rows.push(["VAT", tt.vat]);
    box.innerHTML = rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${money(v)}</b></div>`).join("") +
      `<div class="grand"><span>Total</span><b>${ltr("AED " + money(tt.grand))}</b></div>` +
      (t === "estimation" ? `<small class="muted">Margin on selling price: ${tt.margin_pct.toFixed(1)}%</small>` : "");
    const before = draft.terms, cash = applyCashRule(draft);
    if (cash) box.insertAdjacentHTML("beforeend", `<small class="cash-note">💵 Cash order: below AED ${money(cashLimit()).replace(/\.00$/, "")}, payment term set to cash</small>`);
    const ta = document.querySelector('[data-k="terms"]'); if (ta && draft.terms !== before) ta.value = draft.terms;
  }
  // items from pasted text: a table copied from a PDF, Excel or a photo (iPhone Live Text: hold on the text in the photo → Copy)
  const PASTE_UNITS = { m3: "m³", "m³": "m³", cum: "m³", m2: "m²", "m²": "m²", sqm: "m²", lm: "Lm", rm: "Lm", m: "m", nos: "Nos", no: "Nos", pcs: "Pcs", pc: "Pcs", ea: "Nos",
    set: "Set", sets: "Set", lot: "Lot", ls: "LS", kg: "kg", ton: "Ton", tons: "Ton", mt: "Ton", bag: "Bag", bags: "Bag", trip: "Trip", trips: "Trip", load: "Load", loads: "Load",
    roll: "Roll", rolls: "Roll", box: "Box", boxes: "Box", ltr: "Ltr", l: "Ltr", pallet: "Pallet", pallets: "Pallet" };
  function parsePastedItems(text) {
    const flat = " " + (text || "").replace(/\r/g, "").replace(/\n+/g, " ").replace(/\s+/g, " ") + " ";
    const re = new RegExp(`\\s(\\d{1,3})[.)]?\\s+(.+?)\\s+([\\d,]+(?:\\.\\d+)?)\\s*(${Object.keys(PASTE_UNITS).join("|")})(?=[\\s.,;]|$)`, "gi");
    const out = []; let m;
    while ((m = re.exec(flat))) {
      let desc = m[2].replace(/\s+[A-Z]{1,4}-?\d{3,}[A-Z]?$/i, "").replace(/\b(\d+\s*mm)\s+tick\b/gi, "$1 THICK").trim(); // drop a project code column, fix "TICK"
      if (desc.length < 3 || /^(description|item|qty)/i.test(desc)) continue;
      out.push({ description: desc, unit: PASTE_UNITS[m[4].toLowerCase()] || m[4], qty: +m[3].replace(/,/g, ""), rate: 0, material: 0, labour: 0 });
    }
    if (out.length) return out;
    const lineRe = new RegExp(`^\\s*(?:[-•*]\\s*)?(.{3,}?)\\s*[-–:,]?\\s+([\\d,]+(?:\\.\\d+)?)\\s*(${Object.keys(PASTE_UNITS).join("|")})\\.?\\s*$`, "i");
    for (const line of (text || "").split(/\n/)) { const k = line.match(lineRe); if (k) out.push({ description: k[1].trim(), unit: PASTE_UNITS[k[3].toLowerCase()], qty: +k[2].replace(/,/g, ""), rate: 0, material: 0, labour: 0 }); }
    if (out.length) return out;
    return P().extractItems(text, "").map((it) => Object.assign({ rate: 0, material: 0, labour: 0 }, it));
  }
  window.JSI_parsePasted = parsePastedItems;
  window.pasteItems = () => {
    modal(`<h3>📋 Paste items</h3>
      <label>Paste the item lines (description, quantity, unit)<textarea id="pi_txt" rows="7" dir="ltr" placeholder="1  Crushed gravel 10-20 mm beige, 150 mm thick   118.00  M3"></textarea></label>
      <small class="muted">From a photo on iPhone: open the photo, press and hold on the text, tap <b>Select All</b> → <b>Copy</b>, then paste here. Works the same for text copied from a PDF, email or Excel.</small>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn navy" id="pi_ok">Add items</button></div>`);
    $("#pi_ok").onclick = () => {
      const found = parsePastedItems($("#pi_txt").value);
      if (!found.length) return toast("No item lines found. Each line needs a description, a quantity and a unit.", true);
      found.forEach((it) => { if (P().count()) { const r = P().suggest(it.description, 1, draft.dept)[0]; if (r && r.score >= 0.45) applySuggestion(it, r.e, draft.doc_type); } });
      draft.items = draft.items.filter((it) => (it.description || "").trim()).concat(found);
      closeModal(); renderItems(); toast(`Added ${found.length} item${found.length === 1 ? "" : "s"} – please check them`);
    };
  };
  window.itemsFromMail = async () => {
    const id = draft.mail && draft.mail.id; if (!id) return;
    toast("Reading the email…");
    try {
      const m = MSG[id] || (MSG[id] = await window.JSIGmail.getMessage(DB.settings.google_client_id, id));
      const found = P().extractFromMail(m);
      if (!found.length) return toast("No item lines found in this email. Add them with + Add item.", true);
      let priced = 0;
      found.forEach((it) => { if (P().count()) { const r = P().suggest(it.description, 1, draft.dept)[0]; if (r && r.score >= 0.45) { applySuggestion(it, r.e, draft.doc_type); priced++; } }
        it.rate = it.rate || 0; it.material = it.material || 0; it.labour = it.labour || 0; });
      draft.items = draft.items.filter((it) => (it.description || "").trim()).concat(found);
      renderItems(); toast(`Added ${found.length} items from the email${priced ? `, ${priced} priced` : ""}`);
    } catch (e) { toast("Could not read the email: " + e.message, true); }
  };
  window.addSiteTerms = () => {
    const ta = document.querySelector('[data-k="terms"]'); if (ta) draft.terms = ta.value;
    const r = addClauses(draft.terms, clausesFor(draft, true));
    draft.terms = r.text; if (ta) ta.value = r.text;
    toast(r.added ? `Added ${r.added} conditions` : "These conditions are already in the terms");
  };
  window.addItem = () => { draft.items.push({ description: "", unit: "Nos", qty: 1, rate: 0, material: 0, labour: 0 }); renderItems();
    const all = document.querySelectorAll('#items textarea'); if (all.length) all[all.length - 1].focus(); };
  window.delItem = (i) => { draft.items.splice(i, 1); renderItems(); };
  window.saveDraft = (then) => {
    if (!draft.company_id && draft.doc_type !== "inquiry") return toast("Select a company first", true);
    if (DB.documents.some((x) => x.number === draft.number && x.id !== draft.id)) return toast("This document number is already used", true);
    draft.items = draft.items.filter((it) => (it.description || "").trim());
    applyCashRule(draft);
    if (draft.id) { const i = DB.documents.findIndex((x) => x.id === draft.id); DB.documents[i] = draft; }
    else { draft.id = newId(); DB.documents.push(draft); }
    save(); toast("Saved ✓");
    const id = draft.id; draft = null;
    location.replace("#/doc/" + id);
    if (then === "email") setTimeout(() => emailDoc(id), 150);
  };
  window.quickCompany = () => {
    modal(`<h3>Register new company</h3>${companyForm({})}<div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn navy" id="qsave">Save</button></div>`);
    $("#qsave").onclick = () => {
      const c = readCompanyForm($("#modal-body")); if (!c) return;
      c.id = newId(); DB.companies.push(c); save(); closeModal();
      draft.company_id = c.id;
      const sel = document.querySelector('[data-k="company_id"]');
      sel.insertAdjacentHTML("beforeend", `<option value="${c.id}">${esc(c.name)}</option>`); sel.value = c.id; renderAttnChips();
      toast("Company saved ✓");
    };
  };

  // ---------------- companies
  function companyForm(c) {
    const f = (k, label, extra) => `<label>${label}<input data-c="${k}" value="${esc(c[k])}" ${extra || ""}></label>`;
    return `<div class="grid-f">${f("name", "Company name (shown on documents) *")}${f("name_ar", "Arabic name (optional)")}
      <label>Type<select data-c="kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${k === (c.kind || "Client") ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      ${f("phone", "Company phone", 'type="tel" dir="ltr"')}${f("email", "Company email", 'type="email" dir="ltr"')}
      ${f("trn", "TRN (VAT no.)", 'dir="ltr"')}${f("group", "Group (e.g. Dubai Suppliers)", 'list="grouplist"')}${groupList()}</div>
      <h4>Contact persons</h4><div class="contacts">${(contactsOf(c).length ? contactsOf(c) : [{}]).map(contactRow).join("")}</div>
      <div class="wrap"><button type="button" class="btn ghost" onclick="addContactRow(this)">＋ Add contact</button>
        <button type="button" class="btn ghost" onclick="pasteContacts(this)">📋 Paste contacts</button></div>
      <label>Address<textarea data-c="address" rows="2">${esc(c.address)}</textarea></label>
      <label>Notes<textarea data-c="notes" rows="2">${esc(c.notes)}</textarea></label>`;
  }
  const contactRow = (x) => `<div class="contact-row"><input data-cc="name" placeholder="Name" value="${esc(x.name || "")}"><input data-cc="title" placeholder="Position (e.g. Purchasing Manager)" value="${esc(x.title || "")}">
    <input data-cc="email" type="email" dir="ltr" placeholder="Email" value="${esc(x.email || "")}"><input data-cc="phone" type="tel" dir="ltr" placeholder="Mobile" value="${esc(x.phone || "")}">
    <button type="button" class="btn danger-ghost sq" title="Remove" onclick="this.parentNode.remove()">✕</button></div>`;
  window.addContactRow = (btn, x) => btn.closest("div").previousElementSibling.insertAdjacentHTML("beforeend", contactRow(x || {}));
  window.pasteContacts = (btn) => {
    const box = btn.closest("div").previousElementSibling;
    const host = document.createElement("div"); host.className = "card";
    host.innerHTML = `<label>One contact per line: Name, Position, email, mobile<textarea rows="4" dir="ltr" placeholder="Charmaine Virrey, Purchasing Manager, name@company.com"></textarea></label>
      <div class="row end nomb"><button type="button" class="btn navy">Add</button></div>`;
    btn.closest("div").after(host);
    host.querySelector("button").onclick = () => {
      const add = parseContacts(host.querySelector("textarea").value);
      box.innerHTML = mergeContacts(readContactRows(box), add).map(contactRow).join("");
      host.remove(); toast(add.length + " contact" + (add.length === 1 ? "" : "s") + " added, press Save");
    };
  };
  const readContactRows = (root) => [...root.querySelectorAll(".contact-row")].map((r) => {
    const x = {}; r.querySelectorAll("[data-cc]").forEach((i) => (x[i.dataset.cc] = i.value.trim())); return x;
  }).filter((x) => x.name || x.email);
  function readCompanyForm(root) {
    const c = {}; root.querySelectorAll("[data-c]").forEach((el) => (c[el.dataset.c] = el.value.trim()));
    c.contacts = mergeContacts([], readContactRows(root));
    c.contact_person = c.contacts[0] ? c.contacts[0].name : "";
    if (!c.name) { toast("Company name is required", true); return null; }
    return c;
  }
  function companiesScreen() {
    const q = listSearch.companies.toLowerCase();
    const CO_TABS = { "": ["🏢 All", () => true], client: ["👔 Clients", (c) => /Client/.test(c.kind || "Client")], supplier: ["🚚 Suppliers", (c) => /Supplier/.test(c.kind || "")], sub: ["🛠️ Subcontractors", (c) => c.kind === "Subcontractor"] };
    const kt = CO_TABS[listSearch.kind] ? listSearch.kind : "", inTab = CO_TABS[kt][1];
    const grp = listSearch.group, groups = groupsOf().filter((g) => DB.companies.some((c) => c.group === g && inTab(c)));
    const norm = (n) => String(n || "").toLowerCase().replace(/\b(llc|l\.l\.c|fze|fzc|fzco|est|co|company|trading)\b|[^a-z0-9\u0600-\u06FF]/g, "");
    const dupMap = {}; DB.companies.forEach((c) => { const k = norm(c.name); if (k) (dupMap[k] = dupMap[k] || []).push(c); });
    const dups = Object.values(dupMap).filter((x) => x.length > 1);
    const list = DB.companies.filter(inTab).filter((c) => !grp || (grp === "-" ? !c.group : c.group === grp)).filter((c) => !q || [c.name, c.group, c.name_ar, c.contact_person, c.phone, c.email, ...contactsOf(c).flatMap((x) => [x.name, x.email, x.title])].some((x) => (x || "").toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
    return banner("Company Registry", "Clients • Suppliers • Subcontractors") + `<div class="pad">
      <div class="row"><input class="search grow" placeholder="🔍 Search (name / phone / email)" value="${esc(listSearch.companies)}" oninput="searchCo(this.value)">
        <button class="btn gold" onclick="go('#/company/new')">＋ New company</button>
        <label class="btn ghost">📊 Import Excel list<input type="file" accept=".xlsx,.xls,.csv" hidden onchange="importCompaniesXlsx(this.files[0])"></label>
        <label class="btn ghost">📇 Import contact card<input type="file" accept=".vcf,text/vcard,text/x-vcard,text/directory" multiple hidden onchange="importVcf(this.files)"></label></div>
      <div class="seg seg4">${Object.entries(CO_TABS).map(([k, [lab, f]]) => `<button class="${k === kt ? "on" : ""}" onclick="coKind('${k}')">${lab} <small>(${DB.companies.filter(f).length})</small></button>`).join("")}</div>
      ${dups.filter((g) => g.some(inTab)).map((g) => `<div class="card warn-note row nomb"><span class="grow">⚠️ <b>${esc(g[0].name)}</b> is registered ${g.length} times</span><button class="btn gold sm" onclick="mergeCompanies('${g.map((c) => c.id).join(",")}')">🔗 Merge into one</button></div>`).join("")}
      ${groups.length ? `<div class="chips"><button class="pchip ${!grp ? "on" : ""}" onclick="coGroup('')">All</button>${groups.map((g) =>
        `<button class="pchip ${grp === g ? "on" : ""}" onclick="coGroup(this.dataset.g)" data-g="${esc(g)}">📁 ${esc(g)} (${DB.companies.filter((c) => c.group === g && inTab(c)).length})</button>`).join("")}
        <button class="pchip ${grp === "-" ? "on" : ""}" onclick="coGroup('-')">No group</button></div>` : ""}
      <small class="muted">${list.length} companies</small>
      <div class="list grid-docs">${list.map((c) => {
        const n = DB.documents.filter((d) => d.company_id === c.id).length;
        return `<div class="card co" onclick="go('#/company/${c.id}')"><div class="av">${esc(c.name[0].toUpperCase())}</div>
          <div class="grow"><b class="ell">${esc(c.name)}</b><small class="ell">${[KINDS[c.kind] || c.kind, c.group && "📁 " + c.group, contactsOf(c).map((x) => x.name).join(", ") || c.contact_person, c.phone].filter(Boolean).map(esc).join(" • ")}</small></div>
          <div class="cnt"><b>${n}</b><small>docs</small></div></div>`;
      }).join("") || `<div class="card empty">🏢<br>The company registry is empty<br><small>Register your clients, suppliers and subcontractors</small></div>`}</div></div>`;
  }
  // ---- contact cards (.vcf, e.g. shared from WhatsApp or the phone's contacts) → companies
  function parseVcf(text) {
    text = text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").replace(/=\n/g, "");
    return text.split(/BEGIN:VCARD/i).slice(1).map((blk) => {
      const card = { tel: [], email: [] };
      for (const line of blk.split("\n")) {
        const i = line.indexOf(":"); if (i < 0) continue;
        const head = line.slice(0, i), key = head.split(";")[0].replace(/^item\d+\./i, "").toUpperCase();
        let val = line.slice(i + 1).trim();
        if (/ENCODING=QUOTED-PRINTABLE/i.test(head)) { try { val = decodeURIComponent(val.replace(/=([0-9A-F]{2})/gi, "%$1")); } catch (e) {} }
        val = val.replace(/\\([,;n])/g, (m, c) => c === "n" ? " " : c);
        if (key === "TEL") card.tel.push(val); else if (key === "EMAIL") card.email.push(val);
        else if (key === "ADR") card.adr = val.split(";").filter(Boolean).join(", ");
        else if (key === "N") card.n = val.split(";").filter(Boolean).reverse().join(" ");
        else card[key] = val;
      }
      return card;
    }).filter((c) => c.FN || c.n || c.ORG || c.tel.length);
  }
  const hasAr = (t) => /[\u0600-\u06FF]/.test(t || "");
  function companyFromCard(k) {
    const fn = (k.FN || k.n || "").replace(/\s+/g, " ").trim(), biz = (k["X-WA-BIZ-NAME"] || "").trim(), org = (k.ORG || "").split(";")[0].trim();
    const name = org || (!hasAr(fn) && fn) || biz || fn;
    const person = biz || (fn && fn !== name && !hasAr(fn) ? fn : "");
    const phone = k.tel[0] || "", email = k.email[0] || "";
    return { name, name_ar: hasAr(fn) && fn !== name ? fn : hasAr(org) ? "" : "", phone, email, address: k.adr || "", person, title: k.TITLE || "" };
  }
  const digits = (p) => (p || "").replace(/\D/g, "").slice(-9);
  window.importVcf = async (files) => {
    const cards = [];
    for (const f of [...(files || [])]) cards.push(...parseVcf(await f.text()));
    if (!cards.length) return toast("No contact found in that file", true);
    const list = cards.map(companyFromCard);
    modal(`<h3>📇 Import ${list.length > 1 ? list.length + " contacts" : "contact"}</h3>
      ${list.map((x, i) => `<div class="card" data-v="${i}"><div class="grid-f">
        <label>Company name *<input data-f="name" value="${esc(x.name)}"></label><label>Arabic name<input data-f="name_ar" value="${esc(x.name_ar)}"></label>
        <label>Contact person<input data-f="person" value="${esc(x.person)}"></label><label>Phone / WhatsApp<input data-f="phone" dir="ltr" value="${esc(x.phone)}"></label>
        <label>Email<input data-f="email" dir="ltr" value="${esc(x.email)}"></label></div>
        ${DB.companies.find((c) => x.phone && [c.phone, ...contactsOf(c).map((y) => y.phone)].some((p) => digits(p) && digits(p) === digits(x.phone))) ? '<small class="muted">⚠️ A company with this phone number is already registered.</small>' : ""}</div>`).join("")}
      <label>Group (optional)<input id="v_group" list="grouplist" placeholder="e.g. Dubai Suppliers"></label>${groupList()}
      <label>Type<select id="v_kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${k === "Supplier" ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn navy" id="v_ok">💾 Save</button></div>`);
    $("#v_ok").onclick = () => {
      const kind = $("#v_kind").value, group = $("#v_group").value.trim(), made = [];
      for (const box of document.querySelectorAll("#modal-body [data-v]")) {
        const x = {}; box.querySelectorAll("[data-f]").forEach((el) => (x[el.dataset.f] = el.value.trim()));
        if (!x.name) return toast("Company name is required", true);
        const c = { id: newId(), name: x.name, name_ar: x.name_ar, kind, group, phone: x.phone, email: x.email, address: list[+box.dataset.v].address, trn: "", notes: "",
          contact_person: x.person, contacts: x.person ? [{ name: x.person, title: list[+box.dataset.v].title || "", email: x.email, phone: x.phone }] : [] };
        DB.companies.push(c); made.push(c);
      }
      save(); closeModal(); toast(made.length > 1 ? `${made.length} companies saved ✓` : "Company saved ✓");
      if (made.length === 1) go("#/company/" + made[0].id); else render();
    };
  };
  // ---- companies from an Excel / CSV list (e.g. a supplier directory)
  async function readCompanySheet(file) {
    if (!window.XLSX) throw new Error("Excel reader not loaded, check the connection and try again");
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const col = (hdr, re) => hdr.findIndex((h) => re.test(String(h || "").trim()));
    for (const name of wb.SheetNames) {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: false, defval: "" });
      for (let h = 0; h < Math.min(rows.length, 15); h++) {
        const hdr = rows[h], iName = col(hdr, /^(supplier|company|company name|supplier name|name|client|subcontractor)( name)?$/i);
        if (iName < 0) continue;
        const iPh = col(hdr, /phone|mobile|tel|contact (no|number)/i), iEm = col(hdr, /e-?mail/i);
        if (iPh < 0 && iEm < 0) continue;
        const C = { person: col(hdr, /contact (person|name)|^contact$|attention/i), cat: col(hdr, /category|trade/i), mat: col(hdr, /material|product|item|service/i),
          loc: col(hdr, /location|address|area/i), del: col(hdr, /delivery|coverage/i), web: col(hdr, /website|web|url/i), type: col(hdr, /^type$|^kind$/i), trn: col(hdr, /trn|vat/i) };
        const out = [];
        for (const r of rows.slice(h + 1)) {
          const nm = String(r[iName] || "").trim(); if (!nm) continue;
          const phones = String(iPh >= 0 ? r[iPh] : "").split(/[;\/,\n]+/).map((x) => x.trim()).filter(Boolean)
            .sort((a, b) => /^(\+?971[\s-]*5|05)/.test(b) - /^(\+?971[\s-]*5|05)/.test(a)); // mobile first (WhatsApp)
          const emails = String(iEm >= 0 ? r[iEm] : "").split(/[;,\s]+/).filter((x) => x.includes("@"));
          const g = (i) => (i >= 0 ? String(r[i] || "").trim() : "");
          out.push({ name: nm, phone: phones[0] || "", phones, email: emails[0] || "", person: g(C.person), address: g(C.loc), trn: g(C.trn), kind: g(C.type),
            notes: [g(C.cat) && "Category: " + g(C.cat), g(C.mat) && "Supplies: " + g(C.mat), g(C.del) && "Delivery: " + g(C.del),
              phones.length > 1 && "Other numbers: " + phones.slice(1).join(", "), emails.length > 1 && "Other emails: " + emails.slice(1).join(", "), g(C.web) && "Web: " + g(C.web)].filter(Boolean).join("\n") });
        }
        if (out.length) return out;
      }
    }
    return [];
  }
  window.importCompaniesXlsx = async (file) => {
    if (!file) return;
    let list; try { list = await readCompanySheet(file); } catch (e) { return toast(e.message, true); }
    if (!list.length) return toast("No company list found. The sheet needs a Supplier / Company column and a Phone or Email column.", true);
    const known = (x) => DB.companies.find((c) => c.name.trim().toLowerCase() === x.name.toLowerCase());
    modal(`<h3>📊 Import ${list.length} companies</h3>
      <div class="list">${list.map((x) => `<div class="item"><div class="grow"><b>${esc(x.name)}</b>${known(x) ? ' <small class="muted">(already registered – empty fields will be filled)</small>' : ""}<br>
        <small class="muted">${esc([x.phone, x.email, x.address].filter(Boolean).join(" • "))}</small></div></div>`).join("")}</div>
      <label>Group<input id="xi_group" list="grouplist" value="${esc(/dubai/i.test(file.name) && /suppl/i.test(file.name) ? "Dubai Suppliers" : "")}" placeholder="e.g. Dubai Suppliers"></label>${groupList()}
      <label>Type<select id="xi_kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${k === "Supplier" ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn navy" id="xi_ok">Import</button></div>`);
    $("#xi_ok").onclick = () => {
      const kind = $("#xi_kind").value, group = $("#xi_group").value.trim(); let added = 0, updated = 0;
      for (const x of list) {
        const k = KINDS[x.kind] ? x.kind : kind, old = known(x);
        const contacts = x.person ? [{ name: x.person, title: "", email: x.email, phone: x.phone }] : [];
        if (old) {
          for (const f of ["phone", "email", "address", "trn", "notes"]) if (!old[f] && x[f]) old[f] = x[f];
          if (contacts.length) old.contacts = mergeContacts(contactsOf(old).map((y) => ({ ...y })), contacts);
          if (group) old.group = group;
          updated++;
        } else {
          DB.companies.push({ id: newId(), name: x.name, name_ar: "", kind: k, contact_person: x.person, phone: x.phone, email: x.email, address: x.address, trn: x.trn, notes: x.notes, contacts, group });
          added++;
        }
      }
      if (group) listSearch.group = group;
      save(); closeModal(); render(); toast(`${added} added${updated ? `, ${updated} updated` : ""}${group ? " in " + group : ""} ✓`);
    };
  };
  window.coGroup = (g) => { listSearch.group = g; render(); };
  window.coKind = (k) => { listSearch.kind = k; listSearch.group = ""; sessionStorage.setItem("jsi_co_kind", k); render(); };
  // duplicates: keep the one with most documents, move all documents and contacts to it, fill its empty fields
  window.mergeCompanies = (ids) => {
    const list = String(ids).split(",").map((x) => company(+x)).filter(Boolean);
    const docsOf = (c) => DB.documents.filter((d) => d.company_id === c.id).length;
    list.sort((a, b) => docsOf(b) - docsOf(a)); const keep = list[0], rest = list.slice(1);
    confirmBox(`Merge ${list.length} entries of "${keep.name}" into one? All ${list.reduce((s, c) => s + docsOf(c), 0)} documents and all contacts are kept.`, () => {
      for (const o of rest) {
        DB.documents.forEach((d) => { if (d.company_id === o.id) d.company_id = keep.id; });
        keep.contacts = mergeContacts(contactsOf(keep).map((x) => Object.assign({}, x)), contactsOf(o));
        for (const [k, v] of Object.entries(o)) if (!["id", "_u", "contacts"].includes(k) && v && !keep[k]) keep[k] = v;
        if (keep.kind !== o.kind && o.kind && /Client/.test(keep.kind + o.kind) && /Supplier/.test(keep.kind + o.kind)) keep.kind = "Client & Supplier";
      }
      DB.companies = DB.companies.filter((c) => !rest.includes(c)); save(); render(); toast("Merged ✓");
    }, "Yes, merge");
  };
  window.searchCo = (v) => { listSearch.companies = v; render._keep = true; render(); render._keep = false; const i = document.querySelector(".search"); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } };
  function companyScreen(id) {
    const c = id === "new" ? {} : company(id); if (!c) return notFound();
    const docs = id === "new" ? [] : DB.documents.filter((d) => d.company_id === c.id).sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="pad narrow" id="coform"><div class="card"><h3>${id === "new" ? "Register new company" : "Company details"}</h3>${companyForm(c)}</div>
      <div class="savebar"><button class="btn ghost" onclick="history.back()">Cancel</button><button class="btn navy big" onclick="saveCo('${id}')">💾 Save</button></div>
      ${docs.length ? `<h3>Company documents (${docs.length})</h3><div class="list">${docs.map((d) => docCard(d, true)).join("")}</div>` : ""}
      ${id !== "new" ? `<button class="btn gold" onclick="sendProfile(${c.id})">📘 Send our company profile (WhatsApp / Email)</button>` : ""}
      ${id !== "new" ? `<button class="btn danger-ghost" onclick="delCo(${c.id})">🗑️ Delete company</button>` : ""}</div>`;
  }
  window.saveCo = (id) => {
    const c = readCompanyForm($("#coform")); if (!c) return;
    if (id === "new") { c.id = newId(); DB.companies.push(c); } else Object.assign(company(id), c);
    save(); toast("Company saved ✓"); history.back();
  };
  window.delCo = (id) => {
    const n = DB.documents.filter((d) => d.company_id === id).length;
    if (n) return toast(`Cannot delete: company has ${n} documents`, true);
    confirmBox("Delete this company?", () => { DB.companies = DB.companies.filter((c) => c.id !== id); save(); toast("Deleted"); history.back(); });
  };

  // ---------------- price list (reference prices from LPOs)
  const P = () => window.JSIPrices;
  function priceLine(e) {
    return `${ltr(money(e.p) + " AED / " + (e.u || "-"))}${e.lo !== e.hi ? ` <small>(${ltr(money(e.lo) + " – " + money(e.hi))})</small>` : ""}`;
  }
  function sellPrice(cost) { return Math.round(cost * (1 + num(DB.settings.suggest_markup) / 100) * 100) / 100; }
  function applySuggestion(it, e, type) {
    if (!it.unit || it.unit === "Nos") it.unit = normUnit(e.u) || it.unit;
    if (type === "estimation") { if (e.k === "contracting") { it.labour = e.p; it.material = 0; } else it.material = e.p; }
    else if (type !== "inquiry") it.rate = sellPrice(e.p);
    it.ref = { p: e.p, s: e.lastSup || (e.s || [])[0] || "", lpo: e.lpo, date: e.date };
  }
  function normUnit(u) {
    const m = { NOS: "Nos", NO: "Nos", PCS: "Pcs", M2: "m²", SQM: "m²", M3: "m³", LM: "Lm", M: "m", TON: "Ton", BAG: "Bag", ROLL: "Roll", SET: "Set", LS: "LS",
      KG: "kg", LTR: "Ltr", TRIP: "Trip", DAY: "Day", MONTH: "Month", HR: "Hr", BOX: "Box", CTN: "Box", PKT: "Box", LOT: "Lot", PALLET: "Pallet", LOAD: "Load" };
    return m[String(u || "").toUpperCase()] || u;
  }
  const priceSearch = { q: "", sort: "date", dir: -1, sub: "" };
  // ---- price list password: salted PBKDF2 hash kept in settings (shared through Drive, never in the code); unlocked per app session
  const PRICE_OK = "jsi_price_ok";
  function priceLockScreen() {
    const has = DB.settings.price_lock && DB.settings.price_lock.h;
    return banner("Reference Prices", "Protected") + `<div class="pad narrow"><div class="card">
      <h3>🔒 ${has ? "Enter the price list password" : "Set a password for the price list"}</h3>
      ${has ? "" : `<small class="muted">Choose the password now. It is saved for the whole team (through the shared Google Drive data) and asked once each time the app is opened.</small>`}
      <form onsubmit="event.preventDefault();${has ? "priceUnlock()" : "priceSetPw()"}">
        <label>Password<input id="pp1" type="password" autocomplete="${has ? "current-password" : "new-password"}" required></label>
        ${has ? "" : `<label>Repeat password<input id="pp2" type="password" autocomplete="new-password" required></label>`}
        <div class="row end"><button class="btn text" type="button" onclick="history.back()">Back</button><button class="btn gold">${has ? "🔓 Open" : "💾 Set password"}</button></div></form></div></div>`;
  }
  window.priceUnlock = async () => {
    const L = DB.settings.price_lock;
    if (await pbkdf2($("#pp1").value, L.s, L.i) === L.h) { sessionStorage.setItem(PRICE_OK, "1"); render(); }
    else { toast("Wrong password", true); $("#pp1").value = ""; $("#pp1").focus(); }
  };
  window.priceSetPw = async (change) => {
    const L = DB.settings.price_lock;
    if (change) {
      return modal(`<h3>🔒 Price list password</h3><form onsubmit="event.preventDefault();priceChangePw()">
        ${L && L.h ? `<label>Current password<input id="pc0" type="password" autocomplete="current-password" required></label>` : ""}
        <label>New password<input id="pp1" type="password" autocomplete="new-password" required></label><label>Repeat new password<input id="pp2" type="password" autocomplete="new-password" required></label>
        <div class="row end"><button class="btn ghost" type="button" onclick="closeModal()">Cancel</button><button class="btn gold">💾 Save</button></div></form>`);
    }
    const a = $("#pp1").value, b = $("#pp2").value;
    if (a.length < 6) return toast("Use at least 6 characters", true);
    if (a !== b) return toast("The two passwords are different", true);
    const salt = hex(crypto.getRandomValues(new Uint8Array(16))), it = 200000;
    DB.settings.price_lock = { s: salt, i: it, h: await pbkdf2(a, salt, it) }; DB.settings_u = Date.now(); save();
    sessionStorage.setItem(PRICE_OK, "1"); closeModal(); toast("Price list password saved ✓"); render();
  };
  window.priceChangePw = async () => {
    const L = DB.settings.price_lock;
    if (L && L.h && await pbkdf2($("#pc0").value, L.s, L.i) !== L.h) return toast("Current password is wrong", true);
    await window.priceSetPw(false);
  };
  // ---- divisions: keyword rules (first match wins), then the file's sub-category; the user can move any item (settings.price_div, synced)
  const DIV_RULES = [
    ["Irrigation", /irrigat|\bicv|\bpgv|decoder|root watering|dripper|\bdrip|sprinkl|emitter|bubbler|solenoid|valve box|rotor|rain ?bird|hunter|\btoro\b|ldpe|poly ?pipe|\bpe pipe|lateral pipe/],
    ["Softscape", /\bplant|\btree|\bpalm|shrub|grass|\bturf|seasonal|flower|\bsoil|compost|fertili|peat ?moss|mulch|density|bougain|pennisetum|sesuvium|asystasia|hamelia|jatropha|petunia|ficus|conocarpus|ground ?cover|oah|overall height/],
    ["Hardscape", /interlock|\bkerb|\bcurb|paver|paving|cobble|stepping|shotblast|\btile|marble|granite|\bstone|porcelain|edging|\bslab/],
    ["Electrical", /cable|\bwire|xlpe|\bswa\b|\blight(?!\s*(grey|gray|beige|brown|colou?r|weight|duty))|lighting|\blamp|\bled\b|socket outlet|switch|breaker|\bmcb|\bdb\b|conduit|trunking|\bgland|earth|electric|duct pipe|pvc box|lux|fitting.*light|bulb|transformer|\bisolator/],
    ["Pools & Water features", /\bpool|chlorin|skimmer|jet\b|filter|\bpump|fountain|water ?feature|aquarius/],
    ["Sanitary & Fixtures", /basin|mixer|shower|\bwc\b|toilet|sanitary|faucet|\btap\b|urinal|sink|bidet/],
    ["Plumbing & Drainage", /u?pvc|\bppr|\bpipe|elbow|\btee\b|coupler|reducer|manhole|drain|gully|valve|union|socket|bend|adaptor|adapter|\bclamp|flange|nipple|gate valve|sewer|grp/],
    ["Aggregates & Sand", /\bsand\b|gravel|aggregate|road ?base|pebble|crusher|dune|washed/],
    ["Civil & Concrete", /cement|concrete|\bblock|ready ?mix|mortar|plaster|adhesive|weber|grout|\bbrick|screed|\bopc\b|\bsrc\b|ice charges|pump charges/],
    ["Steel & Metal", /steel|rebar|deformed|\bbar\b|\bgi\b|alumin|\bms\b|angle|channel|\bplate\b|\bbolt|\bnut\b|washer|anchor|\bnail|\bmesh|binding wire|\brod\b|\bsheet metal/],
    ["Paints & Chemicals", /paint|primer|waterproof|membrane|sealant|silicone|\bglue|epoxy|thinner|bitum|chemical|varnish|polish|coating/],
    ["Timber & Joinery", /timber|\bwood|plywood|\bmdf|joinery|\bdoor|veneer/],
    ["Scaffolding & Formwork", /scaffold|formwork|shuttering|\bprop\b|\bjack\b|coupler.*scaff/],
    ["Safety & Consumables", /safety|glove|helmet|goggle|google|vest|\bboot|\bmask|\btape|cloth|sponge|bucket|\bfire|first aid|tissue|handwash|surgery|polythene|po there|sheet|bag|rope|broom|consumable|ppe|coverall/],
    ["Tools & Equipment", /drill|grinder|hammer|spirit|sprit|level|wheel ?barrow|compactor|generator|spare|carburet|gasket|spark|\btool|machine|cutter|blade|disc|spanner|ladder|trolley|engine|bearing|nozzle|injector/],
    ["Equipment hire", /hiring|\bhire|rental|\brent\b|crane|jcb|bobcat|excavator|loader|forklift|dumper|roller.*month/],
    ["Manpower", /manpower|labou?r|helper|carpenter|mason|fixer|operator|supervisor|technician|foreman/],
    ["Transport", /transport|\btrip\b|\bbus\b|truck|trailer|delivery|freight|shipping|land cruiser|fortuner|pickup|vehicle/],
  ];
  const SUB_DIV = { "Plants & landscaping": "Softscape", "Irrigation": "Irrigation", "Electrical & lighting": "Electrical", "Pipes & fittings": "Plumbing & Drainage",
    "Pools & sanitary": "Pools & Water features", "Concrete, blocks & cement": "Civil & Concrete", "Stone, marble & tiles": "Hardscape", "Steel, metal & aluminium": "Steel & Metal",
    "Paints, chemicals & waterproofing": "Paints & Chemicals", "PPE & consumables": "Safety & Consumables", "Equipment, tools & spares": "Tools & Equipment",
    "Scaffolding & formwork": "Scaffolding & Formwork", "Timber & joinery": "Timber & Joinery", "Transport & buses": "Transport" };
  const divKey = (e) => String(e.d || "").trim().toLowerCase();
  function divOf(e) {
    const o = (DB.settings.price_div || {})[divKey(e)]; if (o) return o;
    const t = String(e.d || "").toLowerCase();
    for (const [n, re] of DIV_RULES) if (re.test(t)) return n;
    return SUB_DIV[e.sub] || "Other";
  }
  const DIV_ICON = { Irrigation: "💧", Softscape: "🌿", Electrical: "⚡", "Pools & Water features": "🏊", "Sanitary & Fixtures": "🚿", "Plumbing & Drainage": "🔧", "Aggregates & Sand": "⛰️",
    "Civil & Concrete": "🧱", Hardscape: "🪨", "Steel & Metal": "🔩", "Paints & Chemicals": "🎨", "Timber & Joinery": "🪵", "Scaffolding & Formwork": "🏗️", "Safety & Consumables": "🦺",
    "Tools & Equipment": "🛠️", "Equipment hire": "🚜", Manpower: "👷", Transport: "🚚", Other: "📦" };
  const divLabel = (d) => (DIV_ICON[d] || "📁") + " " + d;
  // keyword search: any order, part of a word, case/punctuation ignored, small spelling slips allowed (googles = goggles, glows ≈ gloves)
  const kwNorm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06FF.]+/g, " ").replace(/(\D)\.|\.(\D)/g, "$1 $2");
  const kwWords = (q) => kwNorm(q).split(/\s+/).filter(Boolean);
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i;
      for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); best = Math.min(best, cur[j]); }
      if (best > max) return max + 1; prev = cur;
    }
    return prev[b.length];
  }
  function kwHit(w, tok) {
    if (tok.includes(w)) return true;
    if (w.length < 4 || /\d/.test(w)) return false;
    const max = w.length >= 5 ? 2 : 1;
    if (max === 2 && w.length < 7 && (w[0] !== tok[0] || w[1] !== tok[1])) return lev(w, tok, 1) <= 1;
    return lev(w, tok.slice(0, w.length + max), max) <= max || lev(w, tok, max) <= max;
  }
  function kwMatch(words, text) { const toks = kwNorm(text).split(/\s+/).filter(Boolean); return words.every((w) => toks.some((t) => kwHit(w, t))); }
  function kwMark(text, words) {
    if (!words.length) return esc(text);
    return String(text).split(/(\s+)/).map((part) => { const t = kwNorm(part).trim(); return t && t.split(" ").some((x) => words.some((w) => kwHit(w, x))) ? `<mark>${esc(part)}</mark>` : esc(part); }).join("");
  }
  function pricesScreen(dept) {
    if (!sessionStorage.getItem(PRICE_OK)) return priceLockScreen();
    const info = P().info();
    if (!info) return banner("Reference Prices", "Purchase price reference from LPOs") + `<div class="pad narrow"><div class="card empty">📒<br>No price list yet<br>
      <small>Upload the Excel file (LPO Items & Prices).</small><br>
      <label class="btn gold">📥 Import Excel file<input type="file" accept=".xlsx,.xls,.csv" hidden onchange="importPrices(this.files[0])"></label></div></div>`;
    // Supply shows materials only, Contracting shows contracting items only
    const kf = dept === "supply" ? "supply" : dept === "contracting" ? "contracting" : (priceSearch.k || "");
    if (priceSearch.dept !== dept) { priceSearch.dept = dept; priceSearch.div = ""; }
    const q = priceSearch.q.trim(), dv = priceSearch.div || "";
    const words = kwWords(q);
    const inK = info.entries.filter((e) => !kf || e.k === kf);
    const counts = {}; inK.forEach((e) => { const d = divOf(e); counts[d] = (counts[d] || 0) + 1; });
    const divs = Object.keys(counts).sort((a, b) => (a === "Other") - (b === "Other") || counts[b] - counts[a]);
    const base = inK.filter((e) => !dv || divOf(e) === dv);
    let list = words.length ? base.filter((e) => kwMatch(words, [e.d, divOf(e), e.lastSup, (e.s || []).join(" "), e.lpo].join(" "))) : base.slice();
    const fuzzy = words.length && !list.length;
    if (fuzzy) list = P().suggest(q, 60, kf || undefined).map((x) => x.e).filter((e) => (!kf || e.k === kf) && (!dv || divOf(e) === dv));
    const S = priceSearch.sort, D = priceSearch.dir, key = { item: (e) => (e.d || "").toLowerCase(), price: (e) => +e.p || 0, sup: (e) => (e.lastSup || "").toLowerCase(), date: (e) => e.date || "", n: (e) => e.n || 0, div: (e) => divOf(e) }[S];
    const exact = (e) => { const t = kwNorm(e.d); return words.every((w) => t.includes(w)) ? 0 : 1; };
    if (!fuzzy) list.sort((a, b) => (words.length ? exact(a) - exact(b) : 0) || (() => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : 0) * D; })());
    window.__plist = list;
    const th = (k, l, cls) => `<th class="${cls || ""} sortable" onclick="priceSort('${k}')">${l}${S === k ? (D > 0 ? " ▲" : " ▼") : ""}</th>`;
    const title = kf === "supply" ? "Reference Prices – Materials" : kf === "contracting" ? "Reference Prices – Contracting" : "Reference Prices";
    return banner(title, `${inK.length} items • ${info.file}`) + `<div class="pad">
      <div class="row"><input class="search grow" placeholder="🔍 Search an item (e.g. upvc elbow 2 inch)" value="${esc(priceSearch.q)}" oninput="searchPrices(this.value)">
        <label class="btn ghost">📥 Update file<input type="file" accept=".xlsx,.xls,.csv" hidden onchange="importPrices(this.files[0])"></label></div>
      ${dept ? "" : `<div class="chips">${[["", "All", info.entries.length], ["supply", "🧱 Materials", info.entries.filter((e) => e.k === "supply").length], ["contracting", "🛠️ Contracting", info.entries.filter((e) => e.k === "contracting").length]].map(([k, l, n]) =>
        `<button class="pchip ${kf === k ? "on" : ""}" onclick="priceKind('${k}')">${l} (${n})</button>`).join("")}</div>`}
      <div class="chips divchips"><button class="pchip ${!dv ? "on" : ""}" onclick="priceDiv('')">All divisions (${inK.length})</button>${divs.map((d) =>
        `<button class="pchip ${dv === d ? "on" : ""}" data-d="${esc(d)}" onclick="priceDiv(this.dataset.d)">${divLabel(d)} (${counts[d]})</button>`).join("")}</div>
      <small class="muted">${fuzzy ? "No exact match – closest items" : `<b>${list.length}</b> items`} • cost prices (sell = cost + ${esc(DB.settings.suggest_markup)}%) • tap a division tag to move an item</small>
      <div class="ptable-wrap"><table class="ptable"><thead><tr><th class="c-n">#</th>${th("item", "Item")}${th("div", "Division", "c-v")}<th class="c-u">Unit</th>${th("price", "Last price", "c-p")}<th class="c-r">Range</th>${th("sup", "Supplier", "c-s")}${th("date", "Date", "c-d")}${th("n", "×", "c-t")}</tr></thead>
        <tbody>${list.map((e, i) => `<tr><td class="c-n">${i + 1}</td><td class="c-i"><span class="t" title="${esc(e.d)}" onclick="this.classList.toggle('open')">${kwMark(e.d, words)}</span><small class="divtag m" onclick="priceMove(${i})">${divLabel(divOf(e))} ✎</small></td>
          <td class="c-v"><small class="divtag" onclick="priceMove(${i})">${divLabel(divOf(e))} ✎</small></td><td class="c-u">${esc(e.u || "")}</td>
          <td class="c-p" dir="ltr">${money(e.p)}</td><td class="c-r" dir="ltr">${e.lo !== e.hi ? money(e.lo) + "–" + money(e.hi) : ""}</td><td class="c-s">${esc(e.lastSup || (e.s || []).join(", "))}</td><td class="c-d" dir="ltr">${esc(e.date || "")}</td><td class="c-t">${e.n > 1 ? e.n : ""}</td></tr>`).join("")
          || '<tr><td colspan="9" class="muted" style="text-align:center;padding:20px">No results</td></tr>'}</tbody></table></div></div>`;
  }
  window.priceDiv = (d) => { priceSearch.div = d; render(); };
  window.priceMove = (i) => {
    const e = window.__plist[i]; if (!e) return;
    const all = [...new Set([...DIV_RULES.map((r) => r[0]), "Other", ...Object.values(DB.settings.price_div || {})])];
    modal(`<h3>Move to division</h3><small class="muted">${esc(e.d)}</small>
      <div class="chips" style="margin-top:10px">${all.map((d) => `<button class="pchip ${divOf(e) === d ? "on" : ""}" data-d="${esc(d)}" onclick="priceSetDiv(${i},this.dataset.d)">${divLabel(d)}</button>`).join("")}</div>
      <div class="row"><input id="pd_new" class="grow" placeholder="Or type a new division (e.g. Furniture)"><button class="btn gold" onclick="priceSetDiv(${i},$('#pd_new').value)">Save</button></div>
      <div class="row end"><button class="btn text" onclick="closeModal()">Close</button></div>`);
  };
  window.priceSetDiv = (i, d) => {
    d = String(d || "").trim(); if (!d) return toast("Choose a division", true);
    const e = window.__plist[i]; DB.settings.price_div = Object.assign({}, DB.settings.price_div, { [divKey(e)]: d }); save(); closeModal(); render(); toast("Moved to " + d);
  };
  window.priceKind = (k) => { priceSearch.k = k; priceSearch.sub = ""; render(); };
  window.priceSub = (v) => { priceSearch.sub = v; render(); };
  window.priceSort = (k) => { if (priceSearch.sort === k) priceSearch.dir *= -1; else { priceSearch.sort = k; priceSearch.dir = k === "date" || k === "n" ? -1 : 1; } render(); };
  window.searchPrices = (v) => { priceSearch.q = v; render._keep = true; render(); render._keep = false; const i = document.querySelector(".search"); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } };
  window.importPrices = async (file) => {
    if (!file) return;
    toast("Reading file…");
    try { const d = await P().importExcel(file); toast(`Imported ${d.entries.length} items ✓`); render(); window.JSISyncSoon(); }
    catch (e) { console.error(e); toast("Could not read the file: " + e.message, true); }
  };
  window.clearPrices = () => confirmBox("Clear the price list from this device?", () => { P().clear(); toast("Cleared"); render(); });
  window.suggestModal = (i) => {
    const it = draft.items[i];
    const res = P().suggest(it.description, 8, draft.dept);
    if (!P().count()) return toast("Upload the price list first (Price List)", true);
    modal(`<h3>💡 Suggested prices</h3><small class="muted">${esc(it.description)}</small>
      <div class="list">${res.map((x, k) => `<div class="card price pick-s" onclick="useSuggestion(${i},${k})"><b>${esc(x.e.d)}</b>
        <div class="kv"><span>Cost</span><b>${priceLine(x.e)}</b></div>
        ${x.e.k ? `<small class="chip" style="--c:${x.e.k === "contracting" ? "#7A4FD6" : "#2F6FD6"}">${x.e.k === "contracting" ? "Contracting" : "Materials"}${x.e.sub ? " • " + esc(x.e.sub) : ""}</small>` : ""}
        <div class="kv"><span>${draft.doc_type === "estimation" ? (x.e.k === "contracting" ? "Goes into " + (draft.dept === "supply" ? "Transport" : "Labour") + "/unit (all-in works price)" : "Goes into " + (draft.dept === "supply" ? "Purchase" : "Material") + "/unit") : draft.doc_type === "inquiry" ? "For reference only" : "Suggested selling price"}</span><b>${draft.doc_type === "estimation" || draft.doc_type === "inquiry" ? money(x.e.p) : money(sellPrice(x.e.p))}</b></div>
        <small class="muted">${esc(x.e.lastSup || "")}${x.e.lpo ? " • LPO " + esc(x.e.lpo) : ""}${x.e.date ? " • " + ltr(x.e.date) : ""} • match ${Math.round(x.score * 100)}%</small></div>`).join("") || '<div class="card empty">No similar item in the list</div>'}</div>
      <div class="row end"><button class="btn text" onclick="closeModal()">Close</button></div>`);
    window.__sugg = res;
  };
  window.useSuggestion = (i, k) => { applySuggestion(draft.items[i], window.__sugg[k].e, draft.doc_type); closeModal(); renderItems(); toast("Price applied"); };
  window.suggestAll = () => {
    if (!P().count()) return toast("Upload the price list first", true);
    let n = 0;
    draft.items.forEach((it) => { if (!it.description) return; const r = P().suggest(it.description, 1, draft.dept)[0]; if (r && r.score >= 0.45) { applySuggestion(it, r.e, draft.doc_type); n++; } });
    renderItems(); toast(n ? `${n} items priced from the list. Please review.` : "No close enough prices found");
  };

  // ---------------- settings
  function settingsScreen() {
    const s = DB.settings;
    const groups = [
      ["Company details (letterhead)", [["brand", "Brand name"], ["legal_name", "Legal name"], ["arabic_name", "Arabic name"], ["tagline", "Tagline"],
        ["license_no", "Licence no."], ["trn", "TRN (VAT no.)"], ["address", "Address"], ["pobox", "P.O. Box"], ["phone", "Phone"], ["email", "Email"], ["web", "Website"]]],
      ["Bank details (shown on invoices; kept in the shared company data, not on the public website)", [["bank_name", "Bank name"], ["bank_account_name", "Account name"], ["bank_account_no", "Account no."], ["bank_account_type", "Account type"], ["bank_iban", "IBAN"], ["bank_swift", "SWIFT"]]],
      ["Email", [["mail_from", "Sending email"], ["mail_cc", "Default CC on every email (optional)"], ["google_client_id", "Google Client ID (Gmail connection)"]]],
      ["Price list & payment", [["suggest_markup", "Markup on purchase price for suggestions %"], ["cash_limit", "Cash orders below (AED, incl. VAT)"], ["late_fee_pct", "Late payment charge (% per month)"]]],
      ["Signature & VAT", [["signatory", "Authorised signatory"], ["signatory_title", "Job title"], ["vat_rate", "Default VAT %"]]],
      ["Sender of quotations, emails & WhatsApp (e.g. Marketing)", [["contact2_name", "Name"], ["contact2_title", "Job title"], ["contact2_phone", "Mobile"], ["contact2_email", "Email (copied on every email the app sends)"]]],
    ];
    const terms = [["terms_supply_quotation", "Supply quotation terms"], ["terms_contracting_quotation", "Contracting quotation terms"], ["terms_proforma", "Proforma invoice terms"], ["terms_invoice", "Invoice terms"], ["terms_inquiry", "Inquiry instructions to supplier"]];
    return banner("Settings", "Letterhead, bank details and terms") + `<div class="pad narrow" id="settings">
      ${groups.map(([title, keys]) => `<h3>${title}</h3><div class="card grid-f">${keys.map(([k, l]) => `<label>${l}<input data-s="${k}" value="${esc(s[k])}" ${k === "arabic_name" ? 'dir="rtl"' : ""}></label>`).join("")}</div>`).join("")}
      <h3>Email message</h3><div class="card"><label>Words in { } are filled in automatically: {contact} {doctype} {number} {project} {signatory} {brand} {marketing}
        <textarea data-s="mail_body" rows="9" dir="ltr">${esc(s.mail_body)}</textarea></label></div>
      <h3>Company profile message (WhatsApp / Email)</h3><div class="card"><label>{contact} {company} {signatory} {brand} {phone} {email} {web}
        <textarea data-s="profile_msg" rows="9" dir="ltr">${esc(s.profile_msg)}</textarea></label></div>
      <h3>Sender signature</h3><div class="card">
        ${s.sender_sig_img ? `<img src="${s.sender_sig_img}" alt="signature" class="stamp-prev" style="max-width:220px">` : '<small class="muted">No signature yet. Upload a photo or scan of the sender\'s signature (white background is removed automatically).</small>'}
        <div class="wrap"><label class="btn ghost">📥 Upload signature<input type="file" accept="image/*" hidden onchange="setSig(this.files[0])"></label>
        ${s.sender_sig_img ? '<button class="btn danger-ghost" onclick="setSig(null)">🗑️ Remove signature</button>' : ""}</div>
        <small class="muted">Printed above the "Prepared by" line on quotations, invoices and inquiries. Kept in the shared company data only, never on the public website.</small></div>
      <h3>Company stamp</h3><div class="card">
        ${s.stamp_img ? `<img src="${s.stamp_img}" alt="stamp" class="stamp-prev">` : '<small class="muted">No stamp yet. Upload a PNG of the stamp (transparent background looks best).</small>'}
        <label>Put the stamp on quotations, invoices and inquiries<select data-s="stamp_on"><option value="yes" ${s.stamp_on !== "no" ? "selected" : ""}>Yes</option><option value="no" ${s.stamp_on === "no" ? "selected" : ""}>No</option></select></label>
        <div class="wrap"><label class="btn ghost">📥 Upload stamp image<input type="file" accept="image/*" hidden onchange="setStamp(this.files[0])"></label>
        ${s.stamp_img ? '<button class="btn danger-ghost" onclick="setStamp(null)">🗑️ Remove stamp</button>' : ""}</div>
        <small class="muted">The stamp is saved inside the app data and shared with your team through the company Google Drive. It is never put on the public website.</small></div>
      <h3>Default terms</h3><div class="card">${terms.map(([k, l]) => `<label>${l}<textarea data-s="${k}" rows="5" dir="ltr">${esc(s[k])}</textarea></label>`).join("")}</div>
      <div class="savebar"><button class="btn navy big" onclick="saveSettings()">💾 Save Settings</button></div>
      <h3>Tools</h3><div class="card tools">
        <button class="btn ghost" onclick="letterheadPdf()">📄 Blank letterhead (PDF)</button>
        <button class="btn ghost" onclick="exportBackup()">💾 Backup (save file)</button>
        <label class="btn ghost">📥 Restore backup<input type="file" accept=".json,application/json" hidden onchange="importBackup(this.files[0])"></label>
        <button class="btn ghost" onclick="go('#/prices')">📒 Price list (${P().count()} items)</button>
        <button class="btn ghost" onclick="priceSetPw(true)">🔒 Price list password</button>
        ${P().count() ? '<button class="btn danger-ghost" onclick="clearPrices()">🗑️ Clear price list</button>' : ""}
        <button class="btn ghost" onclick="loadDemo()">🧪 Load demo data</button></div>
      <p class="muted center"><small>App version ${APP_VERSION}</small></p>
      <h3>Login</h3><div class="card tools">
        <button class="btn ghost" onclick="changeLogin()">🔑 Change username / password</button>
        <button class="btn danger-ghost" onclick="logout()">🚪 Log out</button></div>
      <p class="muted center">JSI Manager v1.5 – Data is shared with the team through the company Google Drive (tap the ☁️ sync button). A backup file is still a good idea.</p></div>`;
  }
  window.saveSettings = () => { document.querySelectorAll("[data-s]").forEach((el) => (DB.settings[el.dataset.s] = el.value));
    const lf = String(+DB.settings.late_fee_pct || 2);
    for (const k of ["terms_supply_quotation", "terms_contracting_quotation", "terms_invoice"]) DB.settings[k] = (DB.settings[k] || "").replace(/late payment charge of [\d.]+% per month/i, `late payment charge of ${lf}% per month`);
    save(); toast("Settings saved ✓"); };
  window.setStamp = (file) => {
    if (!file) { DB.settings.stamp_img = ""; save(); toast("Stamp removed"); return render(); }
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const n = 400, c = document.createElement("canvas"), k = Math.min(1, n / Math.max(img.width, img.height));
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      DB.settings.stamp_img = c.toDataURL("image/png"); save(); toast("Stamp saved ✓"); render();
    };
    img.onerror = () => toast("Could not read that image", true);
    img.src = url;
  };
  window.setSig = (file) => {
    if (!file) { DB.settings.sender_sig_img = ""; save(); toast("Signature removed"); return render(); }
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 700 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      const px = g.getImageData(0, 0, c.width, c.height), p = px.data; // light background → transparent
      for (let i = 0; i < p.length; i += 4) { const l = (p[i] + p[i + 1] + p[i + 2]) / 3; p[i + 3] = Math.min(p[i + 3], Math.max(0, Math.min(255, (235 - l) / 115 * 255))); }
      g.putImageData(px, 0, 0);
      DB.settings.sender_sig_img = c.toDataURL("image/png"); save(); toast("Signature saved ✓"); render();
    };
    img.onerror = () => toast("Could not read that image", true);
    img.src = url;
  };
  window.letterheadPdf = async () => { const p = await window.JSIPDF.makeLetterhead(DB.settings); deliverPdf(p, "JSI-Letterhead.pdf", "share"); };
  window.exportBackup = async () => {
    const name = `JSI-Backup-${today()}.json`;
    const file = new File([JSON.stringify(DB, null, 1)], name, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; a.click();
  };
  window.importBackup = (file) => {
    if (!file) return;
    file.text().then((txt) => {
      const data = JSON.parse(txt);
      if (!data.companies || !data.documents) throw new Error("bad");
      confirmBox(`Restoring will replace the current data (${data.companies.length} companies, ${data.documents.length} documents). Continue?`, () => {
        DB = data; DB.settings = Object.assign({}, DEFAULT_SETTINGS, DB.settings || {}); save(); toast("Restored ✓"); go("#/home");
      });
    }).catch(() => toast("This file is not a valid backup", true));
  };
  window.loadDemo = () => confirmBox("This adds two sample companies and documents that you can delete later. Continue?", () => { seedDemo(); toast("Demo data added"); go("#/home"); });

  function seedDemo() {
    const cl = { id: newId(), name: "Sample Client Contracting LLC", name_ar: "", kind: "Client", contact_person: "Mr. Ahmed Hassan",
      phone: "+971 4 000 0000", email: "projects@sampleclient.ae", address: "Al Quoz Industrial Area 3, Dubai, U.A.E.", trn: "100YYYYYYYY0003", notes: "" };
    const sp = { id: newId(), name: "Sample Building Materials Trading LLC", name_ar: "", kind: "Supplier", contact_person: "Sales Department",
      phone: "+971 6 000 0000", email: "sales@samplesupplier.ae", address: "Industrial Area 13, Sharjah, U.A.E.", trn: "", notes: "" };
    DB.companies.push(cl, sp);
    const S = [["Hollow concrete block 20 cm (400 x 200 x 200 mm), 7 N/mm²", "Nos", 5000, 3.10, 2.45, 0.25], ["Solid concrete block 20 cm", "Nos", 1500, 3.60, 2.90, 0.25],
      ["Ordinary Portland Cement (OPC) 50 kg bag", "Bag", 400, 17.5, 14.2, 0.8], ["Tile adhesive, grey, 20 kg bag", "Bag", 250, 19, 15.5, 0.6], ["Interlock paving 6 cm, grey", "m²", 320, 29, 23, 1.5]];
    const C = [["Gypsum board false ceiling on GI frame, incl. bulkheads and cove-light details", "m²", 180, 85, 38, 22], ["Drywall partition 100 mm with rock-wool insulation", "m²", 95, 140, 62, 35],
      ["Frameless 12 mm tempered glass partition with door", "m²", 24, 420, 260, 60], ["Painting: primer + two coats emulsion", "m²", 650, 14, 5, 5.5], ["Split AC 2.0 TR supply & installation incl. piping", "Nos", 4, 3950, 2700, 450]];
    for (const [dept, rows, proj] of [["supply", S, "Warehouse Extension – DIP 2"], ["contracting", C, "Office Fit-Out, Business Bay"]]) {
      const items = rows.map(([description, unit, qty, rate, material, labour]) => ({ description, unit, qty, rate, material, labour }));
      const base = { dept, date: today(), attention: "", project: proj, reference: "", discount: 0, vat_rate: 5, overhead_pct: 0, profit_pct: 0, paid_amount: 0, notes: "", parent_id: null };
      DB.documents.push(Object.assign({}, base, { id: newId(), doc_type: "inquiry", number: nextNumber(dept, "inquiry"), company_id: sp.id, subject: "Request for quotation", due_date: addDays(3), status: "Sent", terms: defaultTerms(dept, "inquiry"), items: items.map((i) => ({ description: i.description, unit: i.unit, qty: i.qty })) }));
      DB.documents.push(Object.assign({}, base, { id: newId(), doc_type: "estimation", number: nextNumber(dept, "estimation"), company_id: cl.id, subject: "Cost estimate – " + proj, due_date: "", status: "Approved", overhead_pct: dept === "supply" ? 5 : 8, profit_pct: dept === "supply" ? 12 : 15, terms: "", items }));
      DB.documents.push(Object.assign({}, base, { id: newId(), doc_type: "quotation", number: nextNumber(dept, "quotation"), company_id: cl.id, subject: (dept === "supply" ? "Supply of building materials – " : "Interior fit-out works – ") + proj, due_date: addDays(15), status: "Sent", terms: defaultTerms(dept, "quotation"), items }));
      DB.documents.push(Object.assign({}, base, { id: newId(), doc_type: "invoice", number: nextNumber(dept, "invoice"), company_id: cl.id, subject: (dept === "supply" ? "Supply of building materials – " : "Interior fit-out works – ") + proj, reference: "LPO-2026-1187", due_date: addDays(30), status: "Issued", terms: defaultTerms(dept, "invoice"), items }));
    }
    save();
  }

  function notFound() { return `<div class="pad"><div class="card empty">Not found<br><button class="btn text" onclick="go('#/home')">Home</button></div></div>`; }

  // ------------------------------------------------------------------ router
  const NAV = [["home", "🏠", "Home"], ["dept/supply", "🚚", "Supply"], ["dept/contracting", "🛠️", "Contracting"], ["companies", "🏢", "Companies"], ["inbox", "📥", "Email"], ["settings", "⚙️", "Settings"]];
  function render() {
    const parts = (location.hash.replace(/^#\/?/, "") || "home").split("/");
    let html, title = "", sub = false;
    switch (parts[0]) {
      case "dept": html = deptScreen(parts[1], parts[2]); setTimeout(() => syncSentStatus().catch(() => {}), 600); break;
      case "doc": html = detailScreen(+parts[1]); sub = true; { const d = getDoc(+parts[1]); title = d ? `${TYPE_AR[d.doc_type]} ${d.number}` : ""; } break;
      case "edit": html = editorScreen(+parts[1]); sub = true; title = "Edit " + (draft ? TYPE_AR[draft.doc_type] : ""); break;
      case "new": html = editorScreen(null, parts[1], parts[2]); sub = true; title = "New " + TYPE_AR[parts[2]]; break;
      case "companies": html = companiesScreen(); break;
      case "company": html = companyScreen(parts[1]); sub = true; title = parts[1] === "new" ? "New company" : "Edit company"; break;
      case "settings": html = settingsScreen(); break;
      case "inbox": html = inboxScreen();
        if (!MAIL.list && !MAIL.loading && !MAIL.error && window.JSIGmail.isConnected()) setTimeout(() => window.loadInbox(), 0); // still signed in: load straight away
        break;
      case "prices": html = pricesScreen(parts[1]); if (parts[1]) { sub = true; title = "Reference prices"; } break;
      case "mail": html = mailScreen(parts[1]); sub = true; title = "Message"; break;
      default: html = dashboard();
    }
    const key = parts[0] === "dept" ? "dept/" + parts[1] : parts[0];
    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === key));
    $("#topbar").innerHTML = sub ? `<button class="back" onclick="history.length>1?history.back():go('#/home')">←</button><b>${esc(title)}</b>` : "";
    $("#topbar").classList.toggle("show", sub);
    $("#main").innerHTML = html;
    if (parts[0] === "edit" || parts[0] === "new") editorMount();
    if (!render._keep) window.scrollTo(0, 0);
  }
  function buildNav() {
    const items = NAV.map(([h, i, l]) => `<a data-nav="${h}" href="#/${h}"><span>${i}</span>${l}</a>`).join("");
    $("#sidenav").innerHTML = `<div class="side-logo"><img src="img/logo.png" alt=""><b>${esc(DB.settings.brand)}</b><small>Supply & Contracting</small>${syncButton()}</div>${items}`;
    $("#bottomnav").innerHTML = items;
  }

  // ------------------------------------------------------------------ shared data (Google Drive of the company account)
  const DATA_FILE = "JSI Manager - Shared Data.json", PRICE_FILE = "JSI Manager - Price List.json";
  const SYNC = { busy: false, last: +localStorage.getItem("jsi_last_sync") || 0, error: "", timer: null };
  async function drive(path, opts, upload) {
    const t = await window.JSIGmail.getToken(DB.settings.google_client_id, true);
    const r = await fetch((upload ? "https://www.googleapis.com/upload/drive/v3" : "https://www.googleapis.com/drive/v3") + path,
      Object.assign({}, opts, { headers: Object.assign({ Authorization: "Bearer " + t }, (opts && opts.headers) || {}) }));
    if (!r.ok) {
      const txt = (await r.text()).slice(0, 200);
      if (/has not been used|is disabled/i.test(txt)) throw new Error("Google Drive API is not enabled for the project yet");
      if (r.status === 403 || r.status === 401) throw new Error("Please sign in again and allow Google Drive access");
      throw new Error("Drive: " + r.status + " " + txt);
    }
    return r;
  }
  async function findFile(name) {
    const q = encodeURIComponent(`name='${name}' and trashed=false`);
    const r = await (await drive(`/files?q=${q}&spaces=drive&fields=files(id,modifiedTime,appProperties)&orderBy=modifiedTime desc`)).json();
    return (r.files || [])[0] || null;
  }
  async function writeFile(file, name, obj, props) {
    const body = JSON.stringify(obj);
    if (file) {
      if (props) await drive(`/files/${file.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ appProperties: props }) });
      return drive(`/files/${file.id}?uploadType=media`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body }, true);
    }
    const b = "jsi_" + Math.random().toString(36).slice(2);
    const meta = { name, mimeType: "application/json", appProperties: props || {} };
    return drive("/files?uploadType=multipart", { method: "POST", headers: { "Content-Type": `multipart/related; boundary=${b}` },
      body: `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--` }, true);
  }
  function payload() {
    const a = (() => { try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch (e) { return null; } })();
    return { v: 1, savedAt: Date.now(), companies: DB.companies, documents: DB.documents, settings: DB.settings, settings_u: DB.settings_u || 0,
      deleted: DB.deleted || { companies: {}, documents: {} }, auth: a };
  }
  // newest change per record wins; deletions win over older changes
  function mergeRemote(rem) {
    const del = { companies: {}, documents: {} };
    for (const src of [DB.deleted || {}, rem.deleted || {}]) for (const kind of ["companies", "documents"])
      for (const [id, t] of Object.entries(src[kind] || {})) del[kind][id] = Math.max(del[kind][id] || 0, t);
    for (const kind of ["companies", "documents"]) {
      const map = new Map(DB[kind].map((r) => [r.id, r]));
      for (const r of rem[kind] || []) { const l = map.get(r.id); if (!l || (r._u || 0) > (l._u || 0)) map.set(r.id, r); }
      DB[kind] = [...map.values()].filter((r) => !(del[kind][r.id] >= (r._u || 0)));
    }
    DB.deleted = del;
    if ((rem.settings_u || 0) > (DB.settings_u || 0)) {
      DB.settings = Object.assign({}, DEFAULT_SETTINGS, rem.settings); DB.settings_u = rem.settings_u;
      if (!(rem.settings || {}).terms_v4 && upgradeTerms(DB.settings)) { DB.settings.terms_v4 = 1; DB.settings_u = Date.now(); SYNC.dirty = true; }
    }
    const la = (() => { try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch (e) { return null; } })();
    if (rem.auth && rem.auth.hash && (rem.auth.t || 0) > ((la && la.t) || 0)) localStorage.setItem(AUTH_KEY, JSON.stringify(rem.auth));
    // two users may have created the same number at the same time: renumber the newer draft
    const seenNo = {};
    [...DB.documents].sort((a, b) => (a._u || 0) - (b._u || 0)).forEach((d) => {
      if (seenNo[d.number] && d.status === "Draft") { d.number = nextNumber(d.dept, d.doc_type, d.date, d.number.split("-")[2]); d._u = Date.now(); }
      seenNo[d.number] = 1;
    });
    buildSnap(); localStorage.setItem(KEY, JSON.stringify(DB));
  }
  async function syncPrices() {
    const f = await findFile(PRICE_FILE), local = P().info(), ru = +((f && f.appProperties && f.appProperties.u) || 0), lu = (local && local.u) || 0;
    if (local && lu > ru) await writeFile(f, PRICE_FILE, local, { u: String(lu) });
    else if (f && ru > lu) { const d = await (await drive(`/files/${f.id}?alt=media`)).json(); if (d && d.entries) P().saveData(d); }
  }
  async function syncNow(interactive) {
    if (SYNC.busy) return;
    if (!interactive && !window.JSIGmail.isConnected()) return;
    SYNC.busy = true; SYNC.error = ""; syncBadge();
    try {
      const f = await findFile(DATA_FILE);
      const sig = (o) => JSON.stringify(["companies", "documents"].map((k) => [...(o[k] || [])].sort((a, b) => a.id - b.id).map((r) => [r.id, r._u || 0]))
        .concat([o.settings_u || 0, Object.keys((o.deleted || {}).companies || {}).length + Object.keys((o.deleted || {}).documents || {}).length]));
      const before = sig(DB), wasDirty = SYNC.dirty; SYNC.dirty = false;
      let rem = null;
      if (f) { rem = await (await drive(`/files/${f.id}?alt=media`)).json(); mergeRemote(rem); }
      if (await uploadPendingAttachments()) SYNC.dirty = true;
      const changedHere = sig(DB) !== before;
      if (!rem || wasDirty || SYNC.dirty || sig(DB) !== sig(rem)) await writeFile(f, DATA_FILE, payload());
      await syncPrices();
      SYNC.last = Date.now(); localStorage.setItem("jsi_last_sync", SYNC.last);
      if (changedHere && !/^#\/(edit|new)\//.test(location.hash) && !$("#modal").classList.contains("open")) { buildNav(); render._keep = true; render(); render._keep = false; }
      if (interactive) toast("Shared data synced ✓");
    } catch (e) { console.error(e); SYNC.error = e.message; if (interactive) toast("Sync failed: " + e.message, true); }
    SYNC.busy = false; syncBadge();
  }
  window.syncNow = () => syncNow(true);
  window.JSISyncSoon = () => { SYNC.dirty = true; clearTimeout(SYNC.timer); SYNC.timer = setTimeout(() => syncNow(false), 2500); syncBadge(); };
  function syncText() {
    if (SYNC.busy) return "☁️ Syncing…";
    if (SYNC.error) return "⚠️ Sync problem: tap to retry";
    if (!window.JSIGmail.isConnected()) return SYNC.last ? "☁️ Tap to sync with the team" : "☁️ Connect shared data";
    return "☁️ Synced " + new Date(SYNC.last).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }
  function syncBadge() { document.querySelectorAll(".syncbtn").forEach((b) => { b.textContent = syncText(); b.classList.toggle("warn", !!SYNC.error || !window.JSIGmail.isConnected()); }); }
  const syncButton = () => `<button class="syncbtn" onclick="syncNow()">${syncText()}</button>`;
  setInterval(() => { if (document.visibilityState === "visible") syncNow(false); }, 60000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncNow(false); });

  // ------------------------------------------------------------------ login (device lock)
  // No server: the password is checked on this device against a salted PBKDF2 hash. The default
  // login is the company name + trade licence number; change it in Settings > Login.
  const AUTH_KEY = "jsi_auth_v1", SESS_KEY = "jsi_session_v1", SESSION_DAYS = 365;
  const DEFAULT_AUTH = { users: ["jsi", "jsi design fit and supply", "jsi design fit", "jsi decoration", "jsi decoration design & fit-out est."],
    salt: "c5d937384ddfeb13c2b1fd18bbe04f99", hash: "1c1d5db1276dbb71d6a7c3f6091ddf8a28e1e668c4e1ca2028920651384c866f", iter: 150000 };
  const normUser = (u) => (u || "").trim().toLowerCase().replace(/\s+/g, " ").replace(/\.$/, "");
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const unhex = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));
  async function pbkdf2(pw, saltHex, iter) {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unhex(saltHex), iterations: iter }, key, 256));
  }
  const authCfg = () => { try { return JSON.parse(localStorage.getItem(AUTH_KEY)) || DEFAULT_AUTH; } catch (e) { return DEFAULT_AUTH; } };
  function loggedIn() {
    try { const s = JSON.parse(localStorage.getItem(SESS_KEY)); return s && s.exp > Date.now(); } catch (e) { return false; }
  }
  function showLogin() {
    document.body.classList.add("locked");
    let el = $("#login");
    if (!el) { el = document.createElement("div"); el.id = "login"; document.body.appendChild(el); }
    el.innerHTML = `<form class="login-card" onsubmit="event.preventDefault();doLogin()">
      <img src="img/logo.png" alt=""><h2>${esc(DB.settings.brand)}</h2><small>Supply & Contracting Manager</small>
      <label>Username<input id="l_user" autocomplete="username" autocapitalize="none" required></label>
      <label>Password<input id="l_pw" type="password" autocomplete="current-password" required></label>
      <button class="btn gold big" type="submit">🔐 Log in</button><small id="l_err" class="red"></small></form>`;
    setTimeout(() => $("#l_user").focus(), 50);
  }
  window.doLogin = async () => {
    const a = authCfg(), u = normUser($("#l_user").value), pw = $("#l_pw").value;
    const ok = a.users.map(normUser).includes(u) && (await pbkdf2(pw, a.salt, a.iter)) === a.hash;
    if (!ok) { $("#l_err").textContent = "Wrong username or password"; $("#l_pw").value = ""; return; }
    localStorage.setItem(SESS_KEY, JSON.stringify({ user: u, exp: Date.now() + SESSION_DAYS * 864e5 }));
    $("#login").remove(); document.body.classList.remove("locked"); render();
  };
  window.logout = () => { localStorage.removeItem(SESS_KEY); MAIL.list = null; if (window.JSIGmail) window.JSIGmail.disconnect(); showLogin(); };
  window.changeLogin = () => {
    modal(`<h3>🔑 Change login</h3>
      <label>Current password<input id="c_old" type="password" autocomplete="current-password"></label>
      <label>New username<input id="c_user" autocapitalize="none" value="JSI"></label>
      <label>New password (at least 6 characters)<input id="c_pw" type="password" autocomplete="new-password"></label>
      <label>Repeat new password<input id="c_pw2" type="password" autocomplete="new-password"></label>
      <label>Owner alert email (gets the new login every time it changes)<input id="c_alert" type="email" dir="ltr" value="${esc(authCfg().alert || "")}" placeholder="owner@example.com"></label>
      <small class="muted">The login is kept on this device only. Set the same login on each phone or laptop you use. The new username and password are emailed to the owner alert email (and to the previous one if it changed); the change is saved only if that email is sent.</small>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn navy" id="c_save">Save</button></div>`);
    $("#c_save").onclick = async () => {
      const a = authCfg();
      if ((await pbkdf2($("#c_old").value, a.salt, a.iter)) !== a.hash) return toast("Current password is wrong", true);
      const user = normUser($("#c_user").value), pw = $("#c_pw").value;
      if (!user) return toast("Enter a username", true);
      if (pw.length < 6) return toast("Password must be at least 6 characters", true);
      if (pw !== $("#c_pw2").value) return toast("Passwords do not match", true);
      // The change is saved only after the notification email reaches the owner's alert address(es).
      const st = DB.settings, when = new Date().toLocaleString("en-GB", { timeZone: "Asia/Dubai" });
      const alertTo = $("#c_alert").value.trim(), oldAlert = (a.alert || "").trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(alertTo)) return toast("Enter the owner alert email", true);
      if (!st.google_client_id) return toast("Connect the company email first (Email tab)", true);
      const to = [...new Set([alertTo, oldAlert].filter(Boolean).map((x) => x.toLowerCase()))].join(", ");
      $("#c_save").disabled = true; toast("Sending notification email…");
      try {
        await window.JSIGmail.send(st.google_client_id, { from: `${st.brand} <${st.mail_from}>`, to,
          subject: `JSI Manager: login changed (${when})`,
          body: `The JSI Manager login was changed on ${when} (Dubai time).\n\nNew username: ${user}\nNew password: ${pw}\nOwner alert email: ${alertTo}\n\nDevice: ${navigator.userAgent}\n\nThe new login works on the device where it was changed. Other devices keep their own login until it is changed there too.` });
      } catch (e) {
        $("#c_save").disabled = false;
        return toast("Login NOT changed: the notification email could not be sent (" + e.message + ")", true);
      }
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      localStorage.setItem(AUTH_KEY, JSON.stringify({ users: [user], salt, iter: 150000, hash: await pbkdf2(pw, salt, 150000), alert: alertTo, t: Date.now() }));
      SYNC.dirty = true; syncNow(false);
      closeModal(); toast("Login changed ✓ and the owner was notified by email");
    };
  };

  load();
  buildNav();
  window.addEventListener("hashchange", () => { if (loggedIn()) render(); else showLogin(); });
  if (loggedIn()) render(); else showLogin();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    // updates: check for a new version whenever the app comes back to the screen, and reload once it is installed
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
    }).catch(() => {});
    let reloaded = false, hadCtl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadCtl) { hadCtl = true; return; }
      if (reloaded || draft) return; reloaded = true; location.reload();
    });
  }
  window.addEventListener("resize", () => {});
  // preload PDF assets in the background so the first PDF is quick (and cached for offline use)
  setTimeout(() => { fetch("fonts/Amiri-Regular.ttf"); fetch("fonts/Amiri-Bold.ttf"); fetch("img/logo-pdf.jpg"); }, 1500);
})();
