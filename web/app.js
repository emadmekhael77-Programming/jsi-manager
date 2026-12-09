/* JSI Manager – web / PWA version. All data stays in this browser (localStorage). */
(function () {
  "use strict";
  const KEY = "jsi_manager_data_v1";
  const DEPT_AR = { supply: "التوريد", contracting: "المقاولات" };
  const DEPT_CODE = { supply: "S", contracting: "C" };
  const TYPES = ["inquiry", "estimation", "quotation", "invoice"];
  const TYPE_AR = { inquiry: "استفسار", estimation: "تقدير تكلفة", quotation: "عرض سعر", invoice: "فاتورة" };
  const TYPE_PL = { inquiry: "الاستفسارات", estimation: "التقديرات", quotation: "عروض الأسعار", invoice: "الفواتير" };
  const TYPE_EN = { inquiry: "Inquiry", estimation: "Estimation", quotation: "Quotation", invoice: "Invoice" };
  const TYPE_CODE = { inquiry: "INQ", estimation: "EST", quotation: "QT", invoice: "INV" };
  const TYPE_ICON = { inquiry: "❓", estimation: "🧮", quotation: "💲", invoice: "🧾" };
  const DUE_AR = { inquiry: "آخر موعد للرد", estimation: "التاريخ المستهدف", quotation: "صالح حتى", invoice: "تاريخ الاستحقاق" };
  const STATUSES = {
    inquiry: ["Draft", "Sent", "Replied", "Closed"], estimation: ["Draft", "Approved", "Quoted"],
    quotation: ["Draft", "Sent", "Accepted", "Rejected"], invoice: ["Draft", "Issued", "Partially Paid", "Paid", "Cancelled"],
  };
  const STATUS_AR = { Draft: "مسودة", Sent: "مُرسل", Replied: "تم الرد", Closed: "مغلق", Approved: "معتمد", Quoted: "تم التسعير",
    Accepted: "مقبول", Rejected: "مرفوض", Issued: "صادرة", "Partially Paid": "مدفوعة جزئياً", Paid: "مدفوعة", Cancelled: "ملغاة" };
  const STATUS_COLOR = { Draft: "#8A8D9C", Sent: "#2F6FD6", Replied: "#2F9E8F", Closed: "#555", Approved: "#2F9E44", Quoted: "#7A4FD6",
    Accepted: "#2F9E44", Rejected: "#D64545", Issued: "#2F6FD6", "Partially Paid": "#E08A1E", Paid: "#2F9E44", Cancelled: "#D64545" };
  const UNITS = ["Nos", "Pcs", "Set", "Lot", "LS", "m", "m²", "m³", "Lm", "kg", "Ton", "Bag", "Pallet", "Load", "Roll", "Box", "Ltr", "Hr", "Day", "Month", "Trip"];
  const KINDS = { Client: "عميل", Supplier: "مورد", Subcontractor: "مقاول باطن", "Client & Supplier": "عميل ومورد" };
  const DEFAULT_SETTINGS = {
    brand: "JSI Design Fit and Supply", legal_name: "JSI DECORATION DESIGN & FIT-OUT EST.",
    arabic_name: "مؤسسة ج اس اي لأعمال تصميم تنفيذ الديكور",
    tagline: "Interior Design  •  Fit-Out  •  Building Materials Supply",
    address: "Office 53-103, Dubai Investment Park 2, Dubai, U.A.E.", pobox: "P.O. Box 12345, Dubai",
    phone: "+971 50 869 7066", email: "info@jsi-com.net", web: "www.jsidesignfit.com", license_no: "1425181", trn: "",
    bank_name: "", bank_account_name: "JSI DECORATION DESIGN & FIT-OUT EST.", bank_account_no: "", bank_iban: "", bank_swift: "",
    mail_from: "info@jsi-com.net", mail_cc: "", google_client_id: "1004328871969-8r4260tpa2u925kvqu8keva6plo4svte.apps.googleusercontent.com", suggest_markup: "15",
    profile_msg: "Dear {contact},\n\nGreetings from {brand}.\n\nPlease find attached our company profile, covering our interior design, fit-out and building materials supply services.\n\nWe would be glad to support your upcoming projects and look forward to working with you.\n\nBest regards,\n{signatory}\n{brand}\nTel: {phone}  |  {email}\n{web}",
    mail_body: "Dear {contact},\n\nPlease find attached our {doctype} No. {number}{project}.\n\nShould you need any clarification, please do not hesitate to contact us.\n\nBest regards,\n{signatory}\n{brand}\nTel: {phone}  |  {email}\n{web}",
    vat_rate: "5", signatory: "Ayman Zakry Said Rezk", signatory_title: "General Manager",
    terms_supply_quotation: "1. Prices are in UAE Dirhams (AED) and exclude VAT unless stated.\n2. Validity: 15 days from the date of this quotation.\n3. Delivery: within 3–5 working days from confirmed LPO, subject to stock.\n4. Payment: 50% advance with LPO, balance on delivery.\n5. Prices are for delivery to site in Dubai; other Emirates on request.\n6. Offloading at site is by the client unless stated otherwise.",
    terms_contracting_quotation: "1. Prices are in UAE Dirhams (AED) and exclude VAT unless stated.\n2. Validity: 30 days from the date of this quotation.\n3. Payment: 40% advance, 50% progressive against work done, 10% on handover.\n4. Completion period to be agreed on confirmation; site must be ready and accessible.\n5. Authority approvals and fees are excluded unless stated.\n6. Any work outside the above scope will be treated as a variation.",
    terms_invoice: "1. Please make payment by bank transfer or cheque in the name of the company.\n2. Payment is due within the period stated above.\n3. Kindly quote the invoice number in your payment reference.",
    terms_inquiry: "1. Please quote your best unit prices in AED, excluding VAT.\n2. State delivery period, validity and payment terms.\n3. Attach product data sheets / certificates where applicable.\n4. Kindly reply by the date stated above.",
  };

  // ------------------------------------------------------------------ storage
  let DB;
  function load() {
    try { DB = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { DB = null; }
    if (!DB) DB = { companies: [], documents: [], settings: {}, nextId: 1 };
    DB.settings = Object.assign({}, DEFAULT_SETTINGS, DB.settings || {});
    if (!DB.settings.google_client_id) DB.settings.google_client_id = DEFAULT_SETTINGS.google_client_id;
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(DB)); }
  const newId = () => DB.nextId++;
  const company = (id) => DB.companies.find((c) => c.id === +id);
  const getDoc = (id) => DB.documents.find((d) => d.id === +id);
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

  function nextNumber(dept, type, date) {
    const prefix = `JSI-${DEPT_CODE[dept]}-${TYPE_CODE[type]}-${(date || today()).slice(0, 4)}-`;
    let n = 0;
    for (const d of DB.documents) if (d.number.startsWith(prefix)) n = Math.max(n, parseInt(d.number.split("-").pop(), 10) || 0);
    return prefix + String(n + 1).padStart(4, "0");
  }
  function defaultTerms(dept, type) {
    const s = DB.settings;
    if (type === "quotation") return s[`terms_${dept}_quotation`] || "";
    if (type === "invoice" || type === "inquiry") return s[`terms_${type}`] || "";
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
      company_id: src.company_id, attention: src.attention, project: src.project, subject: src.subject, reference: src.number,
      due_date: addDays(newType === "invoice" ? 30 : src.dept === "supply" ? 15 : 30), status: "Draft",
      discount: src.discount || 0, vat_rate: src.vat_rate, overhead_pct: 0, profit_pct: 0, paid_amount: 0,
      notes: src.notes, terms: defaultTerms(src.dept, newType), parent_id: src.id,
      items: src.items.map((it) => Object.assign({}, it, src.doc_type === "estimation" && newType !== "estimation"
        ? { rate: Math.round(estimationUnitPrice(src, it) * 100) / 100 } : {})),
    };
    DB.documents.push(d); save();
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
  function confirmBox(msg, onYes) {
    modal(`<h3>تأكيد</h3><p>${esc(msg)}</p><div class="row end"><button class="btn ghost" onclick="closeModal()">إلغاء</button>
      <button class="btn danger" id="yes">نعم، احذف</button></div>`);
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
    toast("جاري تجهيز الـ PDF…");
    try {
      const p = await window.JSIPDF.makePdf(d, DB.settings, company(d.company_id));
      await deliverPdf(p, `${d.number}.pdf`, mode);
    } catch (e) { console.error(e); toast("تعذر إنشاء الملف: " + e.message, true); }
  }
  window.pdfFor = pdfFor;

  // ------------------------------------------------------------------ email
  function fillTemplate(tpl, d, c) {
    const st = DB.settings;
    const map = { contact: (c && c.contact_person) || "Sir / Madam", doctype: TYPE_EN[d.doc_type].toLowerCase() === "inquiry" ? "inquiry / request for quotation" : TYPE_EN[d.doc_type].toLowerCase(),
      number: d.number, project: d.project ? ` for ${d.project}` : "", signatory: st.signatory || "", brand: st.brand || "",
      phone: st.phone || "", email: st.mail_from || st.email || "", web: st.web || "", company: (c && c.name) || "" };
    return tpl.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  }
  const isPhone = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  window.emailDoc = function (id) {
    const d = getDoc(id), c = company(d.company_id) || {}, st = DB.settings;
    const subject = `${TYPE_EN[d.doc_type] === "Invoice" ? "Tax Invoice" : TYPE_EN[d.doc_type]} ${d.number} – ${st.brand}`;
    modal(`<h3>📧 إرسال ${TYPE_AR[d.doc_type]} بالإيميل</h3>
      <small class="muted">من: <bdi dir="ltr">${esc(st.mail_from || st.email)}</bdi></small>
      <label>إلى (إيميل الشركة)<input id="m_to" type="email" dir="ltr" value="${esc(c.email || "")}" placeholder="name@company.com"></label>
      <label>نسخة CC (اختياري)<input id="m_cc" type="email" dir="ltr" value="${esc(st.mail_cc || "")}"></label>
      <label>الموضوع<input id="m_sub" dir="ltr" value="${esc(subject)}"></label>
      <label>نص الرسالة<textarea id="m_body" rows="8" dir="ltr">${esc(fillTemplate(st.mail_body || "", d, c))}</textarea></label>
      <small class="muted">${isPhone() ? "هيفتح لك تطبيق الإيميل والـ PDF متلصق في الرسالة. إيميل الشركة هيتنسخ، الصقه في خانة To لو مش موجود." :
        "هيتنزل ملف الـ PDF وهيفتح برنامج الإيميل والبيانات مكتوبة. اسحب الملف جوه الرسالة وابعت."}</small>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">إلغاء</button><button class="btn navy" id="m_send">📤 ${st.google_client_id ? "عن طريق تطبيق الإيميل" : "إرسال"}</button></div>`);
    if (st.google_client_id) {
      $("#m_send").insertAdjacentHTML("beforebegin", `<button class="btn gold" id="m_direct">✉️ إرسال مباشر من ${esc(st.mail_from)}</button>`);
      $("#m_direct").onclick = async () => {
        const to = $("#m_to").value.trim(); if (!to) return toast("اكتب إيميل الشركة", true);
        if (!c.email && c.id) { c.email = to; save(); }
        const args = { to, cc: $("#m_cc").value.trim(), subject: $("#m_sub").value, body: $("#m_body").value, docIds: [d.id] };
        if (d.mail) Object.assign(args, { threadId: d.mail.threadId, inReplyTo: d.mail.messageId, references: d.mail.references });
        closeModal(); await sendDocsViaGmail(args);
      };
    }
    $("#m_send").onclick = async () => {
      const to = $("#m_to").value.trim(), cc = $("#m_cc").value.trim(), sub = $("#m_sub").value, body = $("#m_body").value;
      if (to && !c.email && c.id) { c.email = to; save(); }
      closeModal();
      try {
        const p = await window.JSIPDF.makePdf(d, st, c);
        const name = `${d.number}.pdf`;
        const file = new File([p.output("blob")], name, { type: "application/pdf" });
        if (isPhone() && navigator.canShare && navigator.canShare({ files: [file] })) {
          if (to && navigator.clipboard) { try { await navigator.clipboard.writeText(to); toast("إيميل الشركة اتنسخ ✓"); } catch (e) {} }
          try { await navigator.share({ files: [file], title: sub, text: body }); markSent(d); } catch (e) { if (e.name !== "AbortError") throw e; }
        } else {
          await deliverPdf(p, name, "download");
          const q = [`subject=${encodeURIComponent(sub)}`, `body=${encodeURIComponent(body + "\n\n[Attachment: " + name + "]")}`];
          if (cc) q.push(`cc=${encodeURIComponent(cc)}`);
          setTimeout(() => { location.href = `mailto:${encodeURIComponent(to)}?${q.join("&")}`; }, 600);
          markSent(d);
        }
      } catch (e) { console.error(e); toast("تعذر الإرسال: " + e.message, true); }
    };
  };
  async function sendDocsViaGmail({ to, cc, subject, body, docIds, threadId, inReplyTo, references }) {
    const st = DB.settings;
    toast("جاري الإرسال…");
    try {
      const attachments = [];
      for (const id of docIds || []) {
        const d = getDoc(id);
        const p = await window.JSIPDF.makePdf(d, st, company(d.company_id));
        attachments.push({ name: `${d.number}.pdf`, blob: p.output("blob") });
      }
      await window.JSIGmail.send(st.google_client_id, { from: `${st.brand} <${st.mail_from}>`, to, cc, subject, body, attachments, threadId, inReplyTo, references });
      (docIds || []).forEach((id) => markSent(getDoc(id)));
      toast("تم الإرسال ✓ من " + st.mail_from);
    } catch (e) { console.error(e); toast("الإرسال فشل: " + e.message, true); }
  }

  // ------------------------------------------------------------------ company profile (WhatsApp / email)
  const PROFILE_FILE = "docs/JSI-Company-Profile.pdf", PROFILE_NAME = "JSI-Design-Fit-and-Supply-Company-Profile.pdf";
  const profileUrl = () => new URL(PROFILE_FILE, location.href).href;
  let profileBlob = null;
  async function getProfile() {
    if (!profileBlob) {
      const r = await fetch(PROFILE_FILE);
      if (!r.ok) throw new Error("ملف البروفايل مش موجود");
      profileBlob = await r.blob();
    }
    return new File([profileBlob], PROFILE_NAME, { type: "application/pdf" });
  }
  function waNumber(phone) {
    let n = (phone || "").replace(/[^\d+]/g, "");
    if (n.startsWith("+")) n = n.slice(1); else if (n.startsWith("00")) n = n.slice(2); else if (n.startsWith("0")) n = "971" + n.slice(1);
    return n.replace(/\D/g, "");
  }
  function profileText(c) {
    const st = DB.settings;
    const map = { contact: (c && c.contact_person) || "Sir / Madam", brand: st.brand || "", signatory: st.signatory || "",
      phone: st.phone || "", email: st.mail_from || st.email || "", web: st.web || "", company: (c && c.name) || "" };
    return (st.profile_msg || DEFAULT_SETTINGS.profile_msg).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  }
  window.sendProfile = function (cid) {
    const st = DB.settings;
    const cos = [...DB.companies].sort((a, b) => a.name.localeCompare(b.name));
    modal(`<h3>📘 إرسال بروفايل الشركة</h3>
      <label>الشركة (اختياري)<select id="p_co"><option value="">— بدون —</option>${cos.map((c) => `<option value="${c.id}" ${+cid === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
      <div class="grid-f"><label>رقم الواتساب<input id="p_ph" type="tel" dir="ltr" placeholder="+971 50 000 0000"></label>
      <label>الإيميل<input id="p_to" type="email" dir="ltr" placeholder="name@company.com"></label></div>
      <label>الموضوع (للإيميل)<input id="p_sub" dir="ltr" value="${esc("Company Profile – " + st.brand)}"></label>
      <label>نص الرسالة<textarea id="p_body" rows="7" dir="ltr"></textarea></label>
      <div class="wrap">
        <button class="btn wa" id="p_wa_file">🟢 واتساب (ملف PDF)</button>
        <button class="btn wa-ghost" id="p_wa_link">🟢 واتساب (رابط)</button>
        ${st.google_client_id ? `<button class="btn gold" id="p_gmail">✉️ إيميل مباشر من ${esc(st.mail_from)}</button>` : ""}
        <button class="btn navy" id="p_mail">📧 تطبيق الإيميل</button>
        <button class="btn ghost" onclick="viewProfile()">👁️ عرض</button></div>
      <small class="muted">«ملف PDF» بيفتح المشاركة وتختار واتساب ثم الشخص. «رابط» بيفتح محادثة الرقم على طول (موبايل أو WhatsApp Web) ومعاها رابط تحميل البروفايل.</small>
      <div class="row end"><button class="btn text" onclick="closeModal()">إغلاق</button></div>`);
    const fill = () => {
      const c = company($("#p_co").value) || {};
      $("#p_ph").value = c.phone || ""; $("#p_to").value = c.email || ""; $("#p_body").value = profileText(c);
    };
    fill(); $("#p_co").onchange = fill;
    const cur = () => company($("#p_co").value);
    const remember = (k, v) => { const c = cur(); if (c && v && !c[k]) { c[k] = v; save(); } };
    const note = (how) => { const c = cur(); if (c) { c.notes = ((c.notes || "") + `\n[${today()}] Company profile sent by ${how}`).trim(); save(); } };
    $("#p_wa_file").onclick = async () => {
      try {
        const file = await getProfile(), text = $("#p_body").value;
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], text }); note("WhatsApp"); closeModal(); } catch (e) { if (e.name !== "AbortError") throw e; }
        } else {
          toast("المتصفح ده مبيبعتش ملفات للواتساب، هبعت رابط بدل كده");
          $("#p_wa_link").click();
        }
      } catch (e) { toast(e.message, true); }
    };
    $("#p_wa_link").onclick = () => {
      const ph = waNumber($("#p_ph").value);
      remember("phone", $("#p_ph").value.trim());
      const text = $("#p_body").value + "\n\nCompany profile (PDF): " + profileUrl();
      const url = (ph ? `https://wa.me/${ph}` : "https://wa.me/") + "?text=" + encodeURIComponent(text);
      window.open(url, "_blank"); note("WhatsApp"); closeModal();
    };
    if ($("#p_gmail")) $("#p_gmail").onclick = async () => {
      const to = $("#p_to").value.trim(); if (!to) return toast("اكتب الإيميل", true);
      remember("email", to);
      const args = { to, cc: st.mail_cc || "", subject: $("#p_sub").value, body: $("#p_body").value };
      closeModal(); toast("جاري الإرسال…");
      try {
        const f = await getProfile();
        await window.JSIGmail.send(st.google_client_id, Object.assign({ from: `${st.brand} <${st.mail_from}>`, attachments: [{ name: PROFILE_NAME, blob: f }] }, args));
        note("email"); toast("تم إرسال البروفايل ✓");
      } catch (e) { console.error(e); toast("الإرسال فشل: " + e.message, true); }
    };
    $("#p_mail").onclick = async () => {
      const to = $("#p_to").value.trim(), sub = $("#p_sub").value, body = $("#p_body").value;
      remember("email", to);
      try {
        const file = await getProfile();
        if (isPhone() && navigator.canShare && navigator.canShare({ files: [file] })) {
          if (to && navigator.clipboard) { try { await navigator.clipboard.writeText(to); toast("الإيميل اتنسخ ✓"); } catch (e) {} }
          try { await navigator.share({ files: [file], title: sub, text: body }); note("email"); closeModal(); } catch (e) { if (e.name !== "AbortError") throw e; }
        } else {
          const q = [`subject=${encodeURIComponent(sub)}`, `body=${encodeURIComponent(body + "\n\nCompany profile (PDF): " + profileUrl())}`];
          location.href = `mailto:${encodeURIComponent(to)}?${q.join("&")}`; note("email"); closeModal();
        }
      } catch (e) { toast(e.message, true); }
    };
  };
  window.viewProfile = () => window.open(PROFILE_FILE, "_blank");

  // ------------------------------------------------------------------ inbox (Gmail)
  const MAIL = { list: null, query: "in:inbox", loading: false, error: "" };
  function inboxScreen() {
    const st = DB.settings;
    if (!st.google_client_id) {
      return banner("الإيميل", st.mail_from) + `<div class="pad narrow"><div class="card">
        <h3>ربط إيميل ${esc(st.mail_from)}</h3>
        <p>عشان البرنامج يقرا الإيميلات ويرد عليها بالمرفقات، محتاج «Google Client ID» مرة واحدة بس. اتبع الخطوات اللي بعتهالك، وحط الكود في الإعدادات.</p>
        <button class="btn navy" onclick="go('#/settings')">⚙️ فتح الإعدادات</button></div></div>`;
    }
    const filters = [["in:inbox", "الوارد"], ["in:inbox is:unread", "غير مقروء"], ["in:inbox has:attachment", "فيها مرفقات"], ["in:sent", "المُرسل"]];
    let body;
    if (MAIL.loading) body = `<div class="card empty">⏳ جاري التحميل…</div>`;
    else if (MAIL.error) body = `<div class="card empty">⚠️ ${esc(MAIL.error)}<br><button class="btn navy" onclick="loadInbox()">حاول تاني</button></div>`;
    else if (!MAIL.list) body = `<div class="card empty">📥<br>اضغط «تسجيل الدخول وتحديث» عشان تشوف الإيميلات<br><button class="btn gold" onclick="loadInbox()">🔐 تسجيل الدخول بجوجل</button></div>`;
    else body = MAIL.list.map((m) => {
      const known = DB.companies.find((c) => (c.email || "").toLowerCase() === m.from.email);
      return `<div class="card mail ${m.unread ? "unread" : ""}" onclick="go('#/mail/${m.id}')">
        <div class="row nomb"><b class="grow ell">${esc(known ? known.name : m.from.name || m.from.email)}</b><small>${ltr(m.date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }))}</small></div>
        <div class="ell">${esc(m.subject || "(بدون موضوع)")}</div><small class="ell">${esc(m.snippet)}</small>
        ${known ? `<span class="chip" style="--c:#2F9E44">مسجلة</span>` : ""}</div>`;
    }).join("") || `<div class="card empty">مفيش رسائل</div>`;
    return banner("الإيميل", st.mail_from) + `<div class="pad">
      <div class="tabs4">${filters.map(([q, l]) => `<button class="tab ${q === MAIL.query ? "on" : ""}" onclick="setMailQuery('${q}')">${l}</button>`).join("")}</div>
      <div class="row"><input class="search grow" id="mailq" placeholder="🔍 بحث في الإيميلات (مثال: inquiry أو quotation)" onkeydown="if(event.key==='Enter')searchMail(this.value)">
        <button class="btn gold" onclick="loadInbox()">🔄 تحديث</button></div>
      <div class="list grid-docs">${body}</div></div>`;
  }
  window.setMailQuery = (q) => { MAIL.query = q; loadInbox(); };
  window.searchMail = (v) => { MAIL.query = v.trim() ? v.trim() : "in:inbox"; loadInbox(); };
  window.loadInbox = async () => {
    MAIL.loading = true; MAIL.error = ""; render();
    try { MAIL.list = await window.JSIGmail.listInbox(DB.settings.google_client_id, MAIL.query, 30); }
    catch (e) { MAIL.error = e.message; }
    MAIL.loading = false; if (location.hash.startsWith("#/inbox")) render();
  };
  const MSG = {};
  function mailScreen(id) {
    const m = MSG[id];
    if (!m) {
      window.JSIGmail.getMessage(DB.settings.google_client_id, id).then((x) => { MSG[id] = x; render(); }).catch((e) => toast(e.message, true));
      return `<div class="pad"><div class="card empty">⏳ جاري فتح الرسالة…</div></div>`;
    }
    const known = DB.companies.find((c) => (c.email || "").toLowerCase() === m.from.email);
    const linked = DB.documents.filter((d) => d.mail && d.mail.threadId === m.threadId);
    return `<div class="pad narrow">
      <div class="card"><small class="muted">من</small><div><b>${esc(m.from.name)}</b> ${ltr("<" + m.from.email + ">")}</div>
        <small class="muted">${ltr(m.date.toLocaleString("en-GB"))}</small><h3>${esc(m.subject)}</h3>
        <div class="mailbody" dir="auto">${esc(m.body).replace(/\n/g, "<br>")}</div>
        ${m.attachments.length ? `<div class="wrap">${m.attachments.map((a, i) => `<button class="btn ghost" onclick="openAtt('${id}',${i})">📎 ${esc(a.name)}</button>`).join("")}</div>` : ""}</div>
      <div class="card">${known ? `🏢 الشركة مسجلة: <b>${esc(known.name)}</b>` : `<div class="row nomb"><span class="grow">الراسل مش متسجل في سجل الشركات</span><button class="btn gold" onclick="companyFromMail('${id}')">＋ تسجيل الشركة</button></div>`}</div>
      <div class="actions">
        <button class="btn navy" onclick="replyModal('${id}')">↩️ رد بمرفق (عرض سعر / فاتورة / أي مستند)</button>
        <button class="btn ghost" onclick="docFromMail('${id}')">📝 اعمل مستند من الإيميل ده</button></div>
      ${linked.length ? `<h3>مستندات مرتبطة بالإيميل ده</h3><div class="list">${linked.map((d) => docCard(d, true)).join("")}</div>` : ""}</div>`;
  }
  window.openAtt = async (id, i) => {
    const m = MSG[id], a = m.attachments[i];
    try { const blob = await window.JSIGmail.getAttachment(DB.settings.google_client_id, id, a); window.open(URL.createObjectURL(blob), "_blank"); }
    catch (e) { toast(e.message, true); }
  };
  function ensureCompanyFromMail(m) {
    let c = DB.companies.find((x) => (x.email || "").toLowerCase() === m.from.email);
    if (!c) {
      const dom = m.from.email.split("@")[1] || "";
      const free = /^(gmail|yahoo|hotmail|outlook|live|icloud|msn)\./i.test(dom);
      const guess = free ? (m.from.name || dom.split(".")[0]) : dom.split(".")[0].replace(/[-_]/g, " ");
      c = { id: newId(), name: guess.replace(/\b\w/g, (x) => x.toUpperCase()), name_ar: "", kind: "Client", contact_person: m.from.name, phone: "", email: m.from.email, address: "", trn: "", notes: "" };
      DB.companies.push(c); save();
    }
    return c;
  }
  window.companyFromMail = (id) => { const c = ensureCompanyFromMail(MSG[id]); toast("تم تسجيل الشركة، راجع بياناتها"); go("#/company/" + c.id); };
  window.docFromMail = (id) => {
    modal(`<h3>مستند جديد من الإيميل</h3>${["supply", "contracting"].map((dept) => `<p><b>قسم ${DEPT_AR[dept]}</b></p><div class="wrap">${TYPES.map((t) =>
      `<button class="btn ghost" onclick="closeModal();makeDocFromMail('${id}','${dept}','${t}')">${TYPE_ICON[t]} ${TYPE_AR[t]}</button>`).join("")}</div>`).join("")}
      <div class="row end"><button class="btn text" onclick="closeModal()">إغلاق</button></div>`);
  };
  window.makeDocFromMail = (id, dept, type) => {
    const m = MSG[id], c = ensureCompanyFromMail(m);
    const d = { id: newId(), dept, doc_type: type, number: nextNumber(dept, type), date: today(),
      due_date: addDays({ inquiry: 3, estimation: 7, quotation: dept === "supply" ? 15 : 30, invoice: 30 }[type]),
      company_id: c.id, attention: m.from.name, project: "", subject: m.subject.replace(/^(re|fw|fwd):\s*/i, ""), reference: "Your email " + m.date.toLocaleDateString("en-GB"),
      status: "Draft", discount: 0, vat_rate: num(DB.settings.vat_rate) || 5, overhead_pct: type === "estimation" ? 10 : 0, profit_pct: type === "estimation" ? 15 : 0,
      paid_amount: 0, notes: "", terms: defaultTerms(dept, type), parent_id: null, items: P().extractItems(m.body),
      mail: { id: m.id, threadId: m.threadId, messageId: m.messageId, references: m.references, from: m.from.email, subject: m.subject } };
    let priced = 0;
    if (P().count()) d.items.forEach((it) => { const r = P().suggest(it.description, 1)[0]; if (r && r.score >= 0.45) { applySuggestion(it, r.e, type); priced++; } });
    DB.documents.push(d); save();
    toast(d.items.length ? `لقيت ${d.items.length} بند في الإيميل${priced ? ` وسعّرت ${priced} منهم من القائمة` : ""} – راجعهم` : `تم إنشاء ${TYPE_AR[type]}، ضيف البنود`);
    go("#/edit/" + d.id);
  };
  window.replyModal = (id) => {
    const m = MSG[id], st = DB.settings;
    const c = DB.companies.find((x) => (x.email || "").toLowerCase() === m.from.email);
    const docs = DB.documents.filter((d) => (c && d.company_id === c.id) || (d.mail && d.mail.threadId === m.threadId))
      .concat(DB.documents.filter((d) => !(c && d.company_id === c.id)).sort((a, b) => b.id - a.id).slice(0, 15))
      .filter((d, i, arr) => arr.indexOf(d) === i);
    const subj = /^re:/i.test(m.subject) ? m.subject : "Re: " + m.subject;
    modal(`<h3>↩️ رد على ${esc(m.from.name || m.from.email)}</h3>
      <label>إلى<input id="r_to" dir="ltr" value="${esc(m.from.email)}"></label>
      <label>الموضوع<input id="r_sub" dir="ltr" value="${esc(subj)}"></label>
      <label>الرسالة<textarea id="r_body" rows="7" dir="ltr">Dear ${esc(m.from.name || "Sir / Madam")},

Thank you for your email. Please find attached our documents as requested.

Best regards,
${esc(st.signatory)}
${esc(st.brand)}
Tel: ${esc(st.phone)}</textarea></label>
      <p><b>المرفقات (اختار مستند أو أكتر):</b></p>
      <div class="pick">${docs.map((d) => `<label class="pickrow"><input type="checkbox" value="${d.id}" ${d.mail && d.mail.threadId === m.threadId ? "checked" : ""}>
        <span>${TYPE_ICON[d.doc_type]} ${ltr(d.number)} – ${esc((company(d.company_id) || {}).name || "")}</span></label>`).join("") || '<small class="muted">مفيش مستندات لسه. اعمل عرض سعر الأول من «اعمل مستند من الإيميل ده».</small>'}</div>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">إلغاء</button><button class="btn navy" id="r_send">📤 إرسال الرد</button></div>`);
    $("#r_send").onclick = async () => {
      const ids = [...document.querySelectorAll(".pick input:checked")].map((x) => +x.value);
      const args = { to: $("#r_to").value.trim(), subject: $("#r_sub").value, body: $("#r_body").value, docIds: ids, threadId: m.threadId, inReplyTo: m.messageId, references: m.references };
      closeModal(); await sendDocsViaGmail(args);
    };
  };

  function markSent(d) {
    if (d.status === "Draft") { d.status = d.doc_type === "invoice" ? "Issued" : d.doc_type === "estimation" ? "Draft" : "Sent"; save(); setTimeout(render, 300); }
  }

  // ------------------------------------------------------------------ screens
  function docCard(d, showDept) {
    const c = company(d.company_id), tt = computeTotals(d);
    return `<div class="card doc" onclick="go('#/doc/${d.id}')">
      <div class="doc-top"><div class="ic">${TYPE_ICON[d.doc_type]}</div>
        <div class="grow"><b class="ell">${esc(c ? c.name : "— بدون شركة —")}</b><small>${ltr(d.number)}</small></div>${statusChip(d.status)}</div>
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
        <div class="row"><h3 class="grow">${dept === "supply" ? "🚚" : "🛠️"} قسم ${DEPT_AR[dept]}</h3><button class="btn text" onclick="go('#/dept/${dept}')">فتح ‹</button></div>
        <div class="mini4">${TYPES.map((t) => `<div class="mini" onclick="go('#/dept/${dept}/${t}')"><span>${TYPE_ICON[t]}</span><b>${docs.filter((d) => d.doc_type === t).length}</b><small>${TYPE_AR[t]}</small></div>`).join("")}</div>
        <div class="kv"><span>فواتير هذا العام</span><b>${ltr("AED " + money(invYear))}</b></div>
        <div class="kv"><span>مستحقات غير محصلة</span><b class="red">${ltr("AED " + money(outst))}</b></div>
        <div class="kv"><span>عروض أسعار مفتوحة</span><b class="blue">${ltr("AED " + money(openQ))}</b></div></div>`;
    };
    const s = block("supply"), c = block("contracting");
    const recent = [...DB.documents].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id) || b.id - a.id).slice(0, 8);
    return banner(DB.settings.brand, "إدارة التوريد والمقاولات") + `<div class="pad">
      <div class="grid2">
        <div class="card stat"><small>🏢 الشركات المسجلة</small><b>${DB.companies.length}</b></div>
        <div class="card stat"><small>💰 إجمالي المستحقات</small><b>${ltr("AED " + money(outstandingAll))}</b></div></div>
      <div class="grid2-lg">${s}${c}</div>
      <div class="card row nomb link" onclick="sendProfile()"><span class="grow">📘 إرسال بروفايل الشركة</span><b>واتساب / إيميل ‹</b></div>
      <div class="card row nomb link" onclick="go('#/prices')"><span class="grow">📒 قائمة الأسعار المرجعية</span><b>${P().count() ? P().count() + " صنف" : "ارفع ملف الإكسيل ‹"}</b></div>
      <div class="row"><h3 class="grow">آخر المستندات</h3><button class="btn gold" onclick="newDocModal()">＋ مستند جديد</button></div>
      <div class="list">${recent.map((d) => docCard(d, true)).join("") || `<div class="card empty">لسه مفيش مستندات. ابدأ بتسجيل شركة، وبعدين اعمل أول عرض سعر.</div>`}</div></div>`;
  }
  window.newDocModal = function () {
    modal(`<h3>مستند جديد</h3>${["supply", "contracting"].map((dept) => `<p><b>قسم ${DEPT_AR[dept]}</b></p><div class="wrap">${TYPES.map((t) =>
      `<button class="btn ghost" onclick="closeModal();go('#/new/${dept}/${t}')">${TYPE_ICON[t]} ${TYPE_AR[t]}</button>`).join("")}</div>`).join("")}
      <div class="row end"><button class="btn text" onclick="closeModal()">إغلاق</button></div>`);
  };

  const listSearch = { supply: "", contracting: "", companies: "" };
  function deptScreen(dept, type) {
    type = type || sessionStorage.getItem("jsi_type_" + dept) || "quotation";
    sessionStorage.setItem("jsi_type_" + dept, type);
    const q = listSearch[dept].toLowerCase();
    const docs = DB.documents.filter((d) => d.dept === dept && d.doc_type === type).filter((d) => {
      if (!q) return true; const c = company(d.company_id);
      return [d.number, c && c.name, d.project, d.subject].some((x) => (x || "").toLowerCase().includes(q));
    }).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const total = docs.reduce((s, d) => s + computeTotals(d).grand, 0);
    return banner("قسم " + DEPT_AR[dept], `${DEPT_AR[dept]} • ${TYPE_PL[type]}`) + `<div class="pad">
      <div class="tabs4">${TYPES.map((t) => `<button class="tab ${t === type ? "on" : ""}" onclick="go('#/dept/${dept}/${t}')"><span>${TYPE_ICON[t]}</span>${TYPE_AR[t]}</button>`).join("")}</div>
      <div class="row"><input class="search grow" placeholder="🔍 بحث (رقم / شركة / مشروع)" value="${esc(listSearch[dept])}" oninput="searchDocs('${dept}',this.value)">
        <button class="btn gold" onclick="go('#/new/${dept}/${type}')">＋ ${TYPE_AR[type]} جديد</button></div>
      <small class="muted">${docs.length} مستند${type !== "inquiry" ? ` • الإجمالي ${ltr("AED " + money(total))}` : ""}</small>
      <div class="list grid-docs">${docs.map((d) => docCard(d)).join("") || `<div class="card empty">${TYPE_ICON[type]}<br>لا توجد ${TYPE_PL[type]} بعد</div>`}</div></div>`;
  }
  window.searchDocs = function (dept, v) {
    listSearch[dept] = v; const pos = v.length; render._keep = true; render(); render._keep = false;
    const i = document.querySelector(".search"); if (i) { i.focus(); i.setSelectionRange(pos, pos); }
  };

  function detailScreen(id) {
    const d = getDoc(id); if (!d) return notFound();
    const c = company(d.company_id), t = d.doc_type, tt = computeTotals(d);
    const kv = (k, v) => `<div class="kv"><span>${k}</span><b>${v ? esc(v) : "—"}</b></div>`;
    const targets = { inquiry: ["estimation", "quotation"], estimation: ["quotation"], quotation: ["invoice"], invoice: [] }[t];
    const items = d.items.map((it, i) => {
      let right = "", sub = `${it.qty} ${it.unit}`;
      if (t === "estimation") right = "تكلفة " + money((+it.material + +it.labour) * it.qty);
      else if (t !== "inquiry") { right = money(it.qty * it.rate); sub += ` × ${money(it.rate)}`; }
      return `<div class="item"><b class="gold">${i + 1}</b><div class="grow"><div>${esc(it.description)}</div><small>${ltr(sub)}</small></div><b>${right}</b></div>`;
    }).join("");
    let totals = "";
    if (t !== "inquiry") {
      const rows = t === "estimation" ? [["التكلفة المباشرة", tt.cost], [`مصاريف عامة ${+d.overhead_pct}%`, tt.overhead], [`ربح ${+d.profit_pct}%`, tt.profit], ["سعر البيع", tt.subtotal]]
        : [["الإجمالي قبل الضريبة", tt.subtotal]];
      if (tt.discount) rows.push(["خصم", -tt.discount]);
      rows.push([`ضريبة القيمة المضافة ${+d.vat_rate}%`, tt.vat]);
      totals = `<div class="card">${rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${money(v)}</b></div>`).join("")}
        <div class="grand"><span>الإجمالي شامل الضريبة</span><b>${ltr("AED " + money(tt.grand))}</b></div>
        ${t === "estimation" ? `<small class="muted">هامش الربح على سعر البيع: ${tt.margin_pct.toFixed(1)}%</small>` : ""}</div>`;
    }
    return `<div class="pad narrow">
      <div class="card"><div class="row"><small class="gold grow">${TYPE_AR[t]} – ${DEPT_AR[d.dept]}</small>${statusChip(d.status)}</div>
        <h2>${ltr(d.number)}</h2>
        ${kv("الشركة", c && c.name)}${kv("التاريخ", d.date)}${kv(DUE_AR[t], d.due_date)}${kv("المشروع", d.project)}${kv("الموضوع", d.subject)}${kv("المرجع", d.reference)}</div>
      <div class="actions">
        <button class="btn gold" onclick="pdfFor(${d.id},'share')">📤 مشاركة PDF</button>
        <button class="btn navy" onclick="emailDoc(${d.id})">📧 إرسال بالإيميل</button>
        <button class="btn ghost" onclick="pdfFor(${d.id},'view')">👁️ عرض PDF</button>
        <button class="btn ghost" onclick="go('#/edit/${d.id}')">✏️ تعديل</button>
        ${targets.map((nt) => `<button class="btn ghost" onclick="convertDoc(${d.id},'${nt}')">🔁 تحويل إلى ${TYPE_AR[nt]}</button>`).join("")}
      </div>
      <div class="row"><label class="grow">الحالة <select onchange="setStatus(${d.id},this.value)">${STATUSES[t].map((s) => `<option value="${s}" ${s === d.status ? "selected" : ""}>${STATUS_AR[s]}</option>`).join("")}</select></label>
        <button class="btn ghost" onclick="dupDoc(${d.id})">📄 نسخ</button><button class="btn danger-ghost" onclick="delDoc(${d.id})">🗑️ حذف</button></div>
      <h3>البنود (${d.items.length})</h3><div class="card">${items || '<small class="muted">لا توجد بنود</small>'}</div>
      ${totals}${d.notes ? `<div class="card"><small class="muted">${esc(d.notes)}</small></div>` : ""}</div>`;
  }
  window.convertDoc = (id, nt) => { const nid = convert(id, nt); toast(`تم إنشاء ${TYPE_AR[nt]} ${getDoc(nid).number}`); go("#/edit/" + nid); };
  window.setStatus = (id, s) => { const d = getDoc(id); d.status = s; if (d.doc_type === "invoice" && s === "Paid") d.paid_amount = Math.round(computeTotals(d).grand * 100) / 100; save(); toast("تم تحديث الحالة"); render(); };
  window.dupDoc = (id) => {
    const s = getDoc(id); const d = JSON.parse(JSON.stringify(s));
    Object.assign(d, { id: newId(), number: nextNumber(s.dept, s.doc_type), date: today(), status: "Draft", paid_amount: 0, parent_id: null });
    DB.documents.push(d); save(); toast("تم إنشاء نسخة"); go("#/edit/" + d.id);
  };
  window.delDoc = (id) => confirmBox("هل تريد حذف المستند " + getDoc(id).number + "؟", () => {
    DB.documents = DB.documents.filter((d) => d.id !== id); save(); toast("تم الحذف"); history.back();
  });

  // ---------------- editor
  let draft = null;
  function editorScreen(id, dept, type) {
    if (id) { draft = JSON.parse(JSON.stringify(getDoc(id))); if (!draft) return notFound(); }
    else {
      draft = { dept, doc_type: type, number: nextNumber(dept, type), date: today(),
        due_date: addDays({ inquiry: 3, estimation: 7, quotation: dept === "supply" ? 15 : 30, invoice: 30 }[type]),
        company_id: null, attention: "", project: "", subject: "", reference: "", status: "Draft", discount: 0,
        vat_rate: num(DB.settings.vat_rate) || 5, overhead_pct: type === "estimation" ? 10 : 0, profit_pct: type === "estimation" ? 15 : 0,
        paid_amount: 0, notes: "", terms: defaultTerms(dept, type), parent_id: null, items: [] };
    }
    const d = draft, t = d.doc_type;
    const f = (k, label, extra) => `<label>${label}<input data-k="${k}" value="${esc(d[k])}" ${extra || ""}></label>`;
    const opts = DB.companies.slice().sort((a, b) => a.name.localeCompare(b.name)).map((c) => `<option value="${c.id}" ${c.id === d.company_id ? "selected" : ""}>${esc(c.name)}</option>`).join("");
    let money_ = "";
    if (t !== "inquiry") {
      money_ = `<h3>الحسابات</h3><div class="card"><div class="grid-f">
        ${t === "estimation" ? f("overhead_pct", "مصاريف عامة %", 'inputmode="decimal" dir="ltr"') + f("profit_pct", "نسبة الربح %", 'inputmode="decimal" dir="ltr"') : ""}
        ${f("discount", "خصم (AED)", 'inputmode="decimal" dir="ltr"')}${f("vat_rate", "الضريبة %", 'inputmode="decimal" dir="ltr"')}
        ${t === "invoice" ? f("paid_amount", "المبلغ المدفوع", 'inputmode="decimal" dir="ltr"') : ""}</div><div id="totals"></div></div>`;
    }
    return `<div class="pad narrow" id="editor">
      <div class="card"><h3>${TYPE_ICON[t]} ${TYPE_AR[t]} – قسم ${DEPT_AR[d.dept]}</h3>
        <div class="row"><label class="grow">${t === "inquiry" ? "الشركة / المورد" : "الشركة / العميل"} *
          <select data-k="company_id"><option value="">— اختار الشركة —</option>${opts}</select></label>
          <button class="btn ghost sq" onclick="quickCompany()" title="شركة جديدة">＋🏢</button></div>
        <div class="grid-f">${f("attention", "عناية (Attn)")}${f("number", "رقم المستند", 'dir="ltr"')}
          ${f("date", "التاريخ", 'type="date"')}${f("due_date", DUE_AR[t], 'type="date"')}
          ${f("project", "المشروع")}${f("reference", "المرجع (LPO / رقم عرض)")}</div>
        ${f("subject", "الموضوع")}
        <label>الحالة<select data-k="status">${STATUSES[t].map((s) => `<option value="${s}" ${s === d.status ? "selected" : ""}>${STATUS_AR[s]}</option>`).join("")}</select></label></div>
      <div class="row"><h3 class="grow">البنود</h3><button class="btn ghost" onclick="suggestAll()">💡 تسعير من القائمة</button><button class="btn gold" onclick="addItem()">＋ إضافة بند</button></div>
      <div id="items"></div>
      ${money_}
      <h3>ملاحظات وشروط</h3><div class="card">
        <label>ملاحظات (تظهر في الـ PDF)<textarea data-k="notes" rows="2">${esc(d.notes)}</textarea></label>
        <label>${t === "inquiry" ? "تعليمات للمورد" : "الشروط والأحكام"}<textarea data-k="terms" rows="5" dir="ltr">${esc(d.terms)}</textarea></label></div>
      <div class="savebar"><button class="btn ghost" onclick="history.back()">إلغاء</button><button class="btn navy big" onclick="saveDraft()">💾 حفظ المستند</button></div></div>`;
  }
  function editorMount() {
    const ed = $("#editor"); if (!ed) return;
    ed.querySelectorAll("[data-k]").forEach((el) => {
      el.addEventListener("input", () => {
        const k = el.dataset.k;
        draft[k] = ["discount", "vat_rate", "overhead_pct", "profit_pct", "paid_amount"].includes(k) ? num(el.value)
          : k === "company_id" ? (el.value ? +el.value : null) : el.value;
        if (k !== "notes" && k !== "terms") renderTotals();
      });
    });
    renderItems();
  }
  function renderItems() {
    const t = draft.doc_type, box = $("#items");
    const [a, b] = draft.dept === "supply" ? ["سعر الشراء/وحدة", "نقل/وحدة"] : ["مواد/وحدة", "عمالة/وحدة"];
    box.innerHTML = draft.items.map((it, i) => {
      let amt = "";
      if (t === "estimation") amt = money(it.qty * ((+it.material || 0) + (+it.labour || 0)));
      else if (t !== "inquiry") amt = money(it.qty * it.rate);
      const n = (k, label) => `<label class="sm">${label}<input inputmode="decimal" dir="ltr" data-i="${i}" data-f="${k}" value="${it[k] || 0}"></label>`;
      return `<div class="card item-ed"><div class="item-no">${i + 1}</div>
        <label class="desc">الوصف<textarea rows="2" data-i="${i}" data-f="description" placeholder="مثال: Hollow block 20 cm">${esc(it.description)}</textarea></label>
        <label class="sm">الوحدة<input list="units" dir="ltr" data-i="${i}" data-f="unit" value="${esc(it.unit)}"></label>
        ${n("qty", "الكمية")}
        ${t === "estimation" ? n("material", a) + n("labour", b) : t !== "inquiry" ? n("rate", "سعر الوحدة") : ""}
        <div class="item-amt"><b id="amt${i}">${amt}</b><span class="row nomb"><button class="btn ghost sq" title="أسعار مقترحة" onclick="suggestModal(${i})">💡</button><button class="btn danger-ghost sq" onclick="delItem(${i})">🗑️</button></span></div>
        <div class="hint" id="hint${i}">${hintHtml(it)}</div></div>`;
    }).join("") || `<div class="card empty">لا توجد بنود بعد – اضغط «إضافة بند»</div>`;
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
    if (it.ref) return `📒 مرجع: ${ltr(money(it.ref.p) + " AED")} من ${esc(it.ref.s)}${it.ref.lpo ? " (LPO " + esc(it.ref.lpo) + ")" : ""}`;
    if (!P() || !P().count() || !(it.description || "").trim()) return "";
    const r = P().suggest(it.description, 1)[0];
    return r && r.score >= 0.3 ? `💡 أقرب صنف: ${esc(r.e.d.slice(0, 60))} – ${ltr(money(r.e.p) + " AED/" + r.e.u)}` : "";
  }
  function renderTotals() {
    const box = $("#totals"); if (!box) return;
    const tt = computeTotals(draft), t = draft.doc_type;
    const rows = t === "estimation" ? [["التكلفة المباشرة", tt.cost], ["مصاريف عامة", tt.overhead], ["الربح", tt.profit], ["سعر البيع", tt.subtotal]] : [["الإجمالي قبل الضريبة", tt.subtotal]];
    if (tt.discount) rows.push(["خصم", -tt.discount]);
    rows.push(["الضريبة", tt.vat]);
    box.innerHTML = rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${money(v)}</b></div>`).join("") +
      `<div class="grand"><span>الإجمالي</span><b>${ltr("AED " + money(tt.grand))}</b></div>` +
      (t === "estimation" ? `<small class="muted">هامش الربح على سعر البيع: ${tt.margin_pct.toFixed(1)}%</small>` : "");
  }
  window.addItem = () => { draft.items.push({ description: "", unit: "Nos", qty: 1, rate: 0, material: 0, labour: 0 }); renderItems();
    const all = document.querySelectorAll('#items textarea'); if (all.length) all[all.length - 1].focus(); };
  window.delItem = (i) => { draft.items.splice(i, 1); renderItems(); };
  window.saveDraft = () => {
    if (!draft.company_id) return toast("اختار الشركة الأول", true);
    if (DB.documents.some((x) => x.number === draft.number && x.id !== draft.id)) return toast("رقم المستند مستخدم قبل كده", true);
    draft.items = draft.items.filter((it) => (it.description || "").trim());
    if (draft.id) { const i = DB.documents.findIndex((x) => x.id === draft.id); DB.documents[i] = draft; }
    else { draft.id = newId(); DB.documents.push(draft); }
    save(); toast("تم الحفظ ✓");
    const id = draft.id; draft = null;
    location.replace("#/doc/" + id);
  };
  window.quickCompany = () => {
    modal(`<h3>تسجيل شركة جديدة</h3>${companyForm({})}<div class="row end"><button class="btn ghost" onclick="closeModal()">إلغاء</button><button class="btn navy" id="qsave">حفظ</button></div>`);
    $("#qsave").onclick = () => {
      const c = readCompanyForm($("#modal-body")); if (!c) return;
      c.id = newId(); DB.companies.push(c); save(); closeModal();
      draft.company_id = c.id;
      const sel = document.querySelector('[data-k="company_id"]');
      sel.insertAdjacentHTML("beforeend", `<option value="${c.id}">${esc(c.name)}</option>`); sel.value = c.id;
      toast("تم حفظ الشركة ✓");
    };
  };

  // ---------------- companies
  function companyForm(c) {
    const f = (k, label, extra) => `<label>${label}<input data-c="${k}" value="${esc(c[k])}" ${extra || ""}></label>`;
    return `<div class="grid-f">${f("name", "اسم الشركة (إنجليزي، يظهر في المستندات) *")}${f("name_ar", "الاسم بالعربي (اختياري)")}
      <label>النوع<select data-c="kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${k === (c.kind || "Client") ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      ${f("contact_person", "الشخص المسؤول")}${f("phone", "الهاتف", 'type="tel" dir="ltr"')}${f("email", "البريد الإلكتروني", 'type="email" dir="ltr"')}
      ${f("trn", "الرقم الضريبي TRN", 'dir="ltr"')}</div>
      <label>العنوان<textarea data-c="address" rows="2">${esc(c.address)}</textarea></label>
      <label>ملاحظات<textarea data-c="notes" rows="2">${esc(c.notes)}</textarea></label>`;
  }
  function readCompanyForm(root) {
    const c = {}; root.querySelectorAll("[data-c]").forEach((el) => (c[el.dataset.c] = el.value.trim()));
    if (!c.name) { toast("اسم الشركة مطلوب", true); return null; }
    return c;
  }
  function companiesScreen() {
    const q = listSearch.companies.toLowerCase();
    const list = DB.companies.filter((c) => !q || [c.name, c.name_ar, c.contact_person, c.phone, c.email].some((x) => (x || "").toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
    return banner("سجل الشركات", "العملاء • الموردين • مقاولي الباطن") + `<div class="pad">
      <div class="row"><input class="search grow" placeholder="🔍 بحث (اسم / هاتف / إيميل)" value="${esc(listSearch.companies)}" oninput="searchCo(this.value)">
        <button class="btn gold" onclick="go('#/company/new')">＋ شركة جديدة</button></div>
      <small class="muted">${list.length} شركة</small>
      <div class="list grid-docs">${list.map((c) => {
        const n = DB.documents.filter((d) => d.company_id === c.id).length;
        return `<div class="card co" onclick="go('#/company/${c.id}')"><div class="av">${esc(c.name[0].toUpperCase())}</div>
          <div class="grow"><b class="ell">${esc(c.name)}</b><small class="ell">${[KINDS[c.kind] || c.kind, c.contact_person, c.phone].filter(Boolean).map(esc).join(" • ")}</small></div>
          <div class="cnt"><b>${n}</b><small>مستند</small></div></div>`;
      }).join("") || `<div class="card empty">🏢<br>سجل الشركات فاضي<br><small>سجّل العملاء والموردين ومقاولي الباطن</small></div>`}</div></div>`;
  }
  window.searchCo = (v) => { listSearch.companies = v; render._keep = true; render(); render._keep = false; const i = document.querySelector(".search"); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } };
  function companyScreen(id) {
    const c = id === "new" ? {} : company(id); if (!c) return notFound();
    const docs = id === "new" ? [] : DB.documents.filter((d) => d.company_id === c.id).sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="pad narrow" id="coform"><div class="card"><h3>${id === "new" ? "تسجيل شركة جديدة" : "بيانات الشركة"}</h3>${companyForm(c)}</div>
      <div class="savebar"><button class="btn ghost" onclick="history.back()">إلغاء</button><button class="btn navy big" onclick="saveCo('${id}')">💾 حفظ</button></div>
      ${docs.length ? `<h3>مستندات الشركة (${docs.length})</h3><div class="list">${docs.map((d) => docCard(d, true)).join("")}</div>` : ""}
      ${id !== "new" ? `<button class="btn gold" onclick="sendProfile(${c.id})">📘 إرسال بروفايل الشركة (واتساب / إيميل)</button>` : ""}
      ${id !== "new" ? `<button class="btn danger-ghost" onclick="delCo(${c.id})">🗑️ حذف الشركة</button>` : ""}</div>`;
  }
  window.saveCo = (id) => {
    const c = readCompanyForm($("#coform")); if (!c) return;
    if (id === "new") { c.id = newId(); DB.companies.push(c); } else Object.assign(company(id), c);
    save(); toast("تم حفظ الشركة ✓"); history.back();
  };
  window.delCo = (id) => {
    const n = DB.documents.filter((d) => d.company_id === id).length;
    if (n) return toast(`لا يمكن حذف الشركة: مرتبطة بعدد ${n} مستند`, true);
    confirmBox("حذف الشركة؟", () => { DB.companies = DB.companies.filter((c) => c.id !== id); save(); toast("تم الحذف"); history.back(); });
  };

  // ---------------- price list (reference prices from LPOs)
  const P = () => window.JSIPrices;
  function priceLine(e) {
    return `${ltr(money(e.p) + " AED / " + (e.u || "-"))}${e.lo !== e.hi ? ` <small>(${ltr(money(e.lo) + " – " + money(e.hi))})</small>` : ""}`;
  }
  function sellPrice(cost) { return Math.round(cost * (1 + num(DB.settings.suggest_markup) / 100) * 100) / 100; }
  function applySuggestion(it, e, type) {
    if (!it.unit || it.unit === "Nos") it.unit = normUnit(e.u) || it.unit;
    if (type === "estimation") it.material = e.p;
    else if (type !== "inquiry") it.rate = sellPrice(e.p);
    it.ref = { p: e.p, s: e.lastSup || (e.s || [])[0] || "", lpo: e.lpo, date: e.date };
  }
  function normUnit(u) {
    const m = { NOS: "Nos", NO: "Nos", PCS: "Pcs", M2: "m²", SQM: "m²", M3: "m³", LM: "Lm", M: "m", TON: "Ton", BAG: "Bag", ROLL: "Roll", SET: "Set", LS: "LS",
      KG: "kg", LTR: "Ltr", TRIP: "Trip", DAY: "Day", MONTH: "Month", HR: "Hr", BOX: "Box", CTN: "Box", PKT: "Box", LOT: "Lot", PALLET: "Pallet", LOAD: "Load" };
    return m[String(u || "").toUpperCase()] || u;
  }
  const priceSearch = { q: "" };
  function pricesScreen() {
    const info = P().info();
    if (!info) return banner("قائمة الأسعار", "مرجع أسعار الشراء من أوامر الشراء LPO") + `<div class="pad narrow"><div class="card empty">📒<br>لسه مفيش قائمة أسعار<br>
      <small>ارفع ملف الإكسيل (LPO Items & Prices) وهو هيفضل على الجهاز ده بس، مش بيترفع على النت.</small><br>
      <label class="btn gold">📥 استيراد ملف Excel<input type="file" accept=".xlsx,.xls,.csv" hidden onchange="importPrices(this.files[0])"></label></div></div>`;
    const q = priceSearch.q.trim();
    const list = q ? P().suggest(q, 40).map((x) => x.e) : info.entries.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 60);
    return banner("قائمة الأسعار", `${info.entries.length} صنف • ${info.file}`) + `<div class="pad">
      <div class="row"><input class="search grow" placeholder="🔍 دور على صنف (مثال: upvc elbow 2 inch)" value="${esc(priceSearch.q)}" oninput="searchPrices(this.value)">
        <label class="btn ghost">📥 تحديث الملف<input type="file" accept=".xlsx,.xls,.csv" hidden onchange="importPrices(this.files[0])"></label></div>
      <small class="muted">${q ? "أقرب النتائج" : "آخر الأسعار"} • الأسعار دي أسعار شراء (تكلفة). سعر البيع المقترح = التكلفة + ${esc(DB.settings.suggest_markup)}%</small>
      <div class="list grid-docs">${list.map((e) => `<div class="card price"><b>${esc(e.d)}</b>
        <div class="kv"><span>آخر سعر</span><b>${priceLine(e)}</b></div>
        <small class="muted">${esc(e.lastSup || (e.s || []).join("، "))}${e.lpo ? " • LPO " + esc(e.lpo) : ""}${e.date ? " • " + ltr(e.date) : ""}${e.n > 1 ? ` • ${e.n} مرات` : ""}</small></div>`).join("") || '<div class="card empty">مفيش نتائج</div>'}</div></div>`;
  }
  window.searchPrices = (v) => { priceSearch.q = v; render._keep = true; render(); render._keep = false; const i = document.querySelector(".search"); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } };
  window.importPrices = async (file) => {
    if (!file) return;
    toast("جاري قراءة الملف…");
    try { const d = await P().importExcel(file); toast(`تم استيراد ${d.entries.length} صنف ✓`); render(); }
    catch (e) { console.error(e); toast("تعذر قراءة الملف: " + e.message, true); }
  };
  window.clearPrices = () => confirmBox("مسح قائمة الأسعار من الجهاز ده؟", () => { P().clear(); toast("تم المسح"); render(); });
  window.suggestModal = (i) => {
    const it = draft.items[i];
    const res = P().suggest(it.description, 8);
    if (!P().count()) return toast("ارفع قائمة الأسعار الأول من «قائمة الأسعار»", true);
    modal(`<h3>💡 أسعار مقترحة</h3><small class="muted">${esc(it.description)}</small>
      <div class="list">${res.map((x, k) => `<div class="card price pick-s" onclick="useSuggestion(${i},${k})"><b>${esc(x.e.d)}</b>
        <div class="kv"><span>تكلفة</span><b>${priceLine(x.e)}</b></div>
        <div class="kv"><span>${draft.doc_type === "estimation" ? "هيتحط في خانة التكلفة" : draft.doc_type === "inquiry" ? "للعلم فقط" : "سعر البيع المقترح"}</span><b>${draft.doc_type === "estimation" || draft.doc_type === "inquiry" ? money(x.e.p) : money(sellPrice(x.e.p))}</b></div>
        <small class="muted">${esc(x.e.lastSup || "")}${x.e.lpo ? " • LPO " + esc(x.e.lpo) : ""}${x.e.date ? " • " + ltr(x.e.date) : ""} • تطابق ${Math.round(x.score * 100)}%</small></div>`).join("") || '<div class="card empty">مفيش صنف مشابه في القائمة</div>'}</div>
      <div class="row end"><button class="btn text" onclick="closeModal()">إغلاق</button></div>`);
    window.__sugg = res;
  };
  window.useSuggestion = (i, k) => { applySuggestion(draft.items[i], window.__sugg[k].e, draft.doc_type); closeModal(); renderItems(); toast("تم تطبيق السعر"); };
  window.suggestAll = () => {
    if (!P().count()) return toast("ارفع قائمة الأسعار الأول", true);
    let n = 0;
    draft.items.forEach((it) => { if (!it.description) return; const r = P().suggest(it.description, 1)[0]; if (r && r.score >= 0.45) { applySuggestion(it, r.e, draft.doc_type); n++; } });
    renderItems(); toast(n ? `تم تسعير ${n} بند من القائمة – راجعهم` : "ملقتش أسعار قريبة كفاية");
  };

  // ---------------- settings
  function settingsScreen() {
    const s = DB.settings;
    const groups = [
      ["بيانات الشركة (تظهر في الهيدلتر)", [["brand", "الاسم التجاري"], ["legal_name", "الاسم القانوني"], ["arabic_name", "الاسم بالعربي"], ["tagline", "الشعار النصي"],
        ["license_no", "رقم الرخصة"], ["trn", "الرقم الضريبي TRN"], ["address", "العنوان"], ["pobox", "صندوق البريد"], ["phone", "الهاتف"], ["email", "الإيميل"], ["web", "الموقع"]]],
      ["بيانات البنك (تظهر في الفاتورة)", [["bank_name", "اسم البنك"], ["bank_account_name", "اسم الحساب"], ["bank_account_no", "رقم الحساب"], ["bank_iban", "IBAN"], ["bank_swift", "SWIFT"]]],
      ["الإيميل", [["mail_from", "إيميل الإرسال"], ["mail_cc", "نسخة CC دايمة (اختياري)"], ["google_client_id", "Google Client ID (لربط Gmail)"]]],
      ["قائمة الأسعار", [["suggest_markup", "نسبة الربح على سعر الشراء عند الاقتراح %"]]],
      ["التوقيع والضريبة", [["signatory", "اسم المفوض بالتوقيع"], ["signatory_title", "المسمى الوظيفي"], ["vat_rate", "نسبة الضريبة الافتراضية %"]]],
    ];
    const terms = [["terms_supply_quotation", "شروط عرض سعر التوريد"], ["terms_contracting_quotation", "شروط عرض سعر المقاولات"], ["terms_invoice", "شروط الفاتورة"], ["terms_inquiry", "تعليمات الاستفسار للمورد"]];
    return banner("الإعدادات", "بيانات الهيدلتر والبنك والشروط") + `<div class="pad narrow" id="settings">
      ${groups.map(([title, keys]) => `<h3>${title}</h3><div class="card grid-f">${keys.map(([k, l]) => `<label>${l}<input data-s="${k}" value="${esc(s[k])}" ${k === "arabic_name" ? "" : 'dir="ltr"'}></label>`).join("")}</div>`).join("")}
      <h3>نص رسالة الإيميل</h3><div class="card"><label>الكلمات اللي بين { } بتتغير لوحدها: {contact} {doctype} {number} {project} {signatory} {brand}
        <textarea data-s="mail_body" rows="9" dir="ltr">${esc(s.mail_body)}</textarea></label></div>
      <h3>رسالة إرسال البروفايل (واتساب / إيميل)</h3><div class="card"><label>{contact} {company} {signatory} {brand} {phone} {email} {web}
        <textarea data-s="profile_msg" rows="9" dir="ltr">${esc(s.profile_msg)}</textarea></label></div>
      <h3>الشروط الافتراضية</h3><div class="card">${terms.map(([k, l]) => `<label>${l}<textarea data-s="${k}" rows="5" dir="ltr">${esc(s[k])}</textarea></label>`).join("")}</div>
      <div class="savebar"><button class="btn navy big" onclick="saveSettings()">💾 حفظ الإعدادات</button></div>
      <h3>أدوات</h3><div class="card tools">
        <button class="btn ghost" onclick="letterheadPdf()">📄 ورقة هيدلتر فاضية (PDF)</button>
        <button class="btn ghost" onclick="exportBackup()">💾 نسخة احتياطية (حفظ ملف)</button>
        <label class="btn ghost">📥 استرجاع نسخة احتياطية<input type="file" accept=".json,application/json" hidden onchange="importBackup(this.files[0])"></label>
        <button class="btn ghost" onclick="go('#/prices')">📒 قائمة الأسعار (${P().count()} صنف)</button>
        ${P().count() ? '<button class="btn danger-ghost" onclick="clearPrices()">🗑️ مسح قائمة الأسعار</button>' : ""}
        <button class="btn ghost" onclick="loadDemo()">🧪 تحميل بيانات تجريبية</button></div>
      <p class="muted center">JSI Manager v1.0 – البيانات محفوظة على الجهاز ده بس. اعمل نسخة احتياطية كل فترة.</p></div>`;
  }
  window.saveSettings = () => { document.querySelectorAll("[data-s]").forEach((el) => (DB.settings[el.dataset.s] = el.value)); save(); toast("تم حفظ الإعدادات ✓"); };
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
      confirmBox(`استرجاع النسخة هيستبدل البيانات الحالية (${data.companies.length} شركة، ${data.documents.length} مستند). متأكد؟`, () => {
        DB = data; DB.settings = Object.assign({}, DEFAULT_SETTINGS, DB.settings || {}); save(); toast("تم الاسترجاع ✓"); go("#/home");
      });
    }).catch(() => toast("الملف ده مش نسخة احتياطية صالحة", true));
  };
  window.loadDemo = () => confirmBox("ده هيضيف شركتين ومستندات تجريبية تقدر تمسحها بعدين. تكمل؟", () => { seedDemo(); toast("تمت إضافة البيانات التجريبية"); go("#/home"); });

  function seedDemo() {
    const cl = { id: newId(), name: "Sample Client Contracting LLC", name_ar: "شركة العميل للمقاولات (نموذج)", kind: "Client", contact_person: "Mr. Ahmed Hassan",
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

  function notFound() { return `<div class="pad"><div class="card empty">المستند مش موجود<br><button class="btn text" onclick="go('#/home')">الرئيسية</button></div></div>`; }

  // ------------------------------------------------------------------ router
  const NAV = [["home", "🏠", "الرئيسية"], ["dept/supply", "🚚", "التوريد"], ["dept/contracting", "🛠️", "المقاولات"], ["companies", "🏢", "الشركات"], ["inbox", "📥", "الإيميل"], ["settings", "⚙️", "الإعدادات"]];
  function render() {
    const parts = (location.hash.replace(/^#\/?/, "") || "home").split("/");
    let html, title = "", sub = false;
    switch (parts[0]) {
      case "dept": html = deptScreen(parts[1], parts[2]); break;
      case "doc": html = detailScreen(+parts[1]); sub = true; { const d = getDoc(+parts[1]); title = d ? `${TYPE_AR[d.doc_type]} ${d.number}` : ""; } break;
      case "edit": html = editorScreen(+parts[1]); sub = true; title = "تعديل " + (draft ? TYPE_AR[draft.doc_type] : ""); break;
      case "new": html = editorScreen(null, parts[1], parts[2]); sub = true; title = "إنشاء " + TYPE_AR[parts[2]]; break;
      case "companies": html = companiesScreen(); break;
      case "company": html = companyScreen(parts[1]); sub = true; title = parts[1] === "new" ? "شركة جديدة" : "تعديل شركة"; break;
      case "settings": html = settingsScreen(); break;
      case "inbox": html = inboxScreen(); break;
      case "prices": html = pricesScreen(); break;
      case "mail": html = mailScreen(parts[1]); sub = true; title = "رسالة"; break;
      default: html = dashboard();
    }
    const key = parts[0] === "dept" ? "dept/" + parts[1] : parts[0];
    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === key));
    $("#topbar").innerHTML = sub ? `<button class="back" onclick="history.length>1?history.back():go('#/home')">→</button><b>${esc(title)}</b>` : "";
    $("#topbar").classList.toggle("show", sub);
    $("#main").innerHTML = html;
    if (parts[0] === "edit" || parts[0] === "new") editorMount();
    if (!render._keep) window.scrollTo(0, 0);
  }
  function buildNav() {
    const items = NAV.map(([h, i, l]) => `<a data-nav="${h}" href="#/${h}"><span>${i}</span>${l}</a>`).join("");
    $("#sidenav").innerHTML = `<div class="side-logo"><img src="img/logo.png" alt=""><b>${esc(DB.settings.brand)}</b><small>Supply & Contracting</small></div>${items}`;
    $("#bottomnav").innerHTML = items;
  }

  load();
  buildNav();
  window.addEventListener("hashchange", render);
  render();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  window.addEventListener("resize", () => {});
  // preload PDF assets in the background so the first PDF is quick (and cached for offline use)
  setTimeout(() => { fetch("fonts/Amiri-Regular.ttf"); fetch("fonts/Amiri-Bold.ttf"); fetch("img/logo-pdf.jpg"); }, 1500);
})();
