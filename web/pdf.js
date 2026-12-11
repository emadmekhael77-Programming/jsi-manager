/* JSI letterhead PDF generator (jsPDF + autoTable). Mirrors the Python/ReportLab design. */
(function () {
  const NAVY = [24, 26, 51], NAVY2 = [38, 42, 82], GOLD = [196, 154, 82], GOLD_LIGHT = [230, 207, 159],
    CREAM = [247, 243, 234], GREY = [91, 94, 110], LINE = [220, 214, 200], INK = [34, 36, 58], WHITE = [255, 255, 255];
  const W = 210, H = 297, LM = 14, RM = 14, CW = W - LM - RM, TOP = 41, BOTTOM = H - 26;
  const AR = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;

  const TITLES = { inquiry: "INQUIRY", estimation: "COST ESTIMATION", quotation: "QUOTATION", proforma: "PROFORMA INVOICE", invoice: "TAX INVOICE" };
  const SUBTITLES = { inquiry: "Request for Quotation", estimation: "Internal costing sheet – not for client", quotation: "Price offer", proforma: "Not a tax invoice – issued against accepted quotation", invoice: "" };
  const DIVISION = { supply: "SUPPLY DIVISION", contracting: "CONTRACTING DIVISION" };
  const EST_COLS = { supply: ["Purchase", "Transport"], contracting: ["Material", "Labour"] };

  let assets = null;
  async function b64(url) {
    const buf = await (await fetch(url)).arrayBuffer();
    let s = ""; const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  async function loadAssets() {
    if (assets) return assets;
    const [ar, arb, logo] = await Promise.all([b64("fonts/Amiri-Regular.ttf"), b64("fonts/Amiri-Bold.ttf"), b64("img/logo-pdf.jpg")]);
    assets = { ar, arb, logo: "data:image/jpeg;base64," + logo };
    return assets;
  }

  const money = (x) => (x || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const qtyFmt = (x) => (x || 0).toLocaleString("en-US", { maximumFractionDigits: 3 });
  function niceDate(s) {
    if (!s) return "";
    const d = new Date(s + "T00:00:00");
    if (isNaN(d)) return s;
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }

  const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
    "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  function words(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
    if (n < 1000) return ONES[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " and " + words(n % 100) : "");
    for (const [div, name] of [[1e9, "Billion"], [1e6, "Million"], [1e3, "Thousand"]]) {
      if (n >= div) {
        const rest = n % div;
        return words(Math.floor(n / div)) + " " + name + (rest ? (rest >= 100 ? " " : " and ") + words(rest) : "");
      }
    }
    return "";
  }
  function amountWords(x) {
    x = Math.round((x + 1e-9) * 100) / 100;
    const whole = Math.floor(x), fils = Math.round((x - whole) * 100);
    let s = "UAE Dirhams " + (words(whole) || "Zero");
    if (fils) s += " and " + words(fils) + " Fils";
    return s + " Only";
  }

  const arFix = (s) => (AR.test(s) ? s.replace(/[()\[\]]/g, (c) => ({ "(": ")", ")": "(", "[": "]", "]": "[" }[c])) : s);

  function setFont(doc, text, bold) {
    if (text && AR.test(text)) doc.setFont("Amiri", bold ? "bold" : "normal");
    else doc.setFont("helvetica", bold ? "bold" : "normal");
  }

  function poly(doc, pts, color) {
    doc.setFillColor(...color);
    const [x0, y0] = pts[0];
    const rel = [];
    for (let i = 1; i < pts.length; i++) rel.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]);
    doc.lines(rel, x0, y0, [1, 1], "F", true);
  }

  function letterhead(doc, st, label) {
    const HH = 33;
    doc.setFillColor(...NAVY); doc.rect(0, 0, W, HH, "F");
    poly(doc, [[W - 68, 0], [W, 0], [W, HH], [W - 80, HH]], NAVY2);
    poly(doc, [[W - 70, 0], [W - 68, 0], [W - 80, HH], [W - 82, HH]], GOLD);
    doc.setFillColor(...GOLD); doc.rect(0, HH, W, 1.6, "F");
    doc.addImage(assets.logo, "JPEG", 9, 2, 29, 29);
    doc.setTextColor(...GOLD); doc.setFont("helvetica", "bold"); doc.setFontSize(14.5);
    doc.text((st.brand || "").toUpperCase(), 42, 13.5);
    doc.setTextColor(...WHITE); doc.setFont("helvetica", "normal"); doc.setFontSize(7.6);
    doc.text(st.legal_name || "", 42, 18.5);
    doc.setTextColor(...GOLD_LIGHT); doc.setFont("helvetica", "italic"); doc.setFontSize(7.4);
    doc.text(st.tagline || "", 42, 23);
    doc.setTextColor(...WHITE); doc.setFont("Amiri", "bold"); doc.setFontSize(10.5);
    doc.text(st.arabic_name || "", W - 9, 13.5, { align: "right" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(...GOLD_LIGHT);
    doc.text(`Trade Licence No. ${st.license_no || ""}  •  Dubai, U.A.E.`, W - 9, 19, { align: "right" });
    if (st.trn) doc.text(`TRN: ${st.trn}`, W - 9, 23.5, { align: "right" });
    // footer
    doc.setDrawColor(...GOLD); doc.setLineWidth(0.3); doc.line(12, H - 17, W - 12, H - 17);
    doc.setTextColor(...GREY); doc.setFontSize(7.3);
    const l1 = [st.address, st.pobox].filter(Boolean).join("   |   ");
    const l2 = [st.phone ? "Tel: " + st.phone : "", st.email, st.web].filter(Boolean).join("   |   ");
    doc.text(l1, W / 2, H - 12.6, { align: "center" });
    doc.text(l2, W / 2, H - 8.8, { align: "center" });
    doc.setFillColor(...NAVY); doc.rect(0, H - 4.5, W, 4.5, "F");
    doc.setFillColor(...GOLD); doc.rect(0, H - 5.4, 60, 0.9, "F");
    if (label) { doc.setTextColor(...WHITE); doc.setFontSize(6.8); doc.text(label, W - 12, H - 1.5, { align: "right" }); }
  }

  function computeTotals(d, items) { return window.JSI.computeTotals(d, items); }

  function build(doc0, st, company, photos) {
    photos = photos || [];
    const inqOut = doc0.doc_type === "inquiry" && (doc0.direction ? doc0.direction === "out" : /Supplier|Subcontractor/.test((company || {}).kind || "") || /-RFQ-/.test(doc0.number));
    const TITLE = doc0.doc_type === "inquiry" ? (inqOut ? "REQUEST FOR QUOTATION" : "CLIENT ENQUIRY") : TITLES[doc0.doc_type];
    const d = doc0, t = d.doc_type, items = d.items || [];
    const tt = computeTotals(d, items);
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    doc.addFileToVFS("Amiri-Regular.ttf", assets.ar); doc.addFont("Amiri-Regular.ttf", "Amiri", "normal");
    doc.addFileToVFS("Amiri-Bold.ttf", assets.arb); doc.addFont("Amiri-Bold.ttf", "Amiri", "bold");
    doc.setProperties({ title: `${TITLE} ${d.number}`, author: st.brand });
    let y = TOP + 6;

    function need(h) { if (y + h > BOTTOM) { doc.addPage(); y = TOP + 4; } }

    // ---- title
    doc.setTextColor(...NAVY); doc.setFont("helvetica", "bold"); doc.setFontSize(22);
    doc.text(TITLE, LM, y + 6);
    const SUB = t === "inquiry" ? (inqOut ? "Please quote your best prices" : "Received – internal record") : SUBTITLES[t];
    if (SUB) { doc.setFont("helvetica", "italic"); doc.setFontSize(8.5); doc.setTextColor(...GREY); doc.text(SUB, LM, y + 10.5); }
    doc.setFillColor(...GOLD_LIGHT); doc.rect(W - RM - 44, y + 1, 44, 6.5, "F");
    doc.setTextColor(...NAVY); doc.setFont("helvetica", "bold"); doc.setFontSize(7.5);
    doc.text(DIVISION[d.dept], W - RM - 22, y + 5.3, { align: "center" });
    y += 13; doc.setDrawColor(...GOLD); doc.setLineWidth(0.45); doc.line(LM, y, W - RM, y);
    y += 6;

    // ---- to block (left) + meta table (right)
    const c = company || {};
    const toLabel = { inquiry: inqOut ? "TO (SUPPLIER / SUBCONTRACTOR)" : "FROM (CLIENT)", invoice: "BILL TO", estimation: "CLIENT", quotation: "QUOTATION TO", proforma: "BILL TO" }[t];
    let ly = y;
    const leftW = CW * 0.56;
    doc.setTextColor(...GOLD); doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.text(toLabel, LM, ly + 2); ly += 6.5;
    doc.setTextColor(...NAVY); setFont(doc, c.name, true); doc.setFontSize(10.5);
    for (const ln of doc.splitTextToSize(c.name || "—", leftW)) { doc.text(ln, LM, ly); ly += 5; }
    doc.setTextColor(...INK); doc.setFontSize(8.8);
    const extra = [];
    if (c.name_ar) extra.push(c.name_ar);
    const attn = d.attention || c.contact_person;
    if (attn) attn.split(/\s*\/\s*/).filter(Boolean).forEach((p, i) => extra.push((i ? "         " : "Attn: ") + p));
    if (c.address) extra.push(c.address);
    for (const e0 of extra) {
      const e = arFix(e0); const isAr = AR.test(e); setFont(doc, e, false); doc.setFontSize(isAr ? 10 : 8.8);
      for (const ln of doc.splitTextToSize(e, leftW)) {
        if (isAr) doc.text(ln, LM + leftW, ly, { align: "right" }); else doc.text(ln, LM, ly);
        ly += 4.4;
      }
    }
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); doc.setTextColor(...GREY);
    const contact = [c.phone ? "Tel: " + c.phone : "", c.email].filter(Boolean).join("   ");
    if (contact) { doc.text(contact, LM, ly); ly += 4; }
    if (c.trn) { doc.text("TRN: " + c.trn, LM, ly); ly += 4; }

    const dueLabel = { inquiry: "Reply By", estimation: "Target Date", quotation: "Valid Until", proforma: "Payment Due", invoice: "Due Date" }[t];
    const noLabel = { inquiry: inqOut ? "RFQ No." : "Enquiry No.", estimation: "Estimate No.", quotation: "Quotation No.", proforma: "Proforma No.", invoice: "Invoice No." }[t];
    const meta = [[noLabel, d.number], ["Date", niceDate(d.date)]];
    if (d.reference) meta.push([t === "proforma" ? "Quotation Ref." : "Your / Our Ref.", d.reference]);
    if (d.lpo_no) meta.push(["LPO No.", d.lpo_no]);
    if (t === "inquiry" && d.delivery_to) meta.push(["Delivery To", d.delivery_to]);
    if (d.due_date) meta.push([dueLabel, niceDate(d.due_date)]);
    if (d.project && !(t === "inquiry" && /Supplier|Subcontractor/.test(c.kind || ""))) meta.push(["Project", d.project]); // project hidden from suppliers
    if (t === "invoice" && st.trn) meta.push(["Supplier TRN", st.trn]);
    const mw = CW * 0.40;
    doc.autoTable({
      startY: y, margin: { left: W - RM - mw, right: RM }, tableWidth: mw, body: meta, theme: "plain",
      styles: { fontSize: 8.6, cellPadding: { top: 1.6, bottom: 1.6, left: 2.5, right: 2 }, textColor: INK, fillColor: CREAM, lineColor: LINE },
      columnStyles: { 0: { cellWidth: mw * 0.40, fontStyle: "bold", textColor: NAVY, fontSize: 7.6 } },
      didParseCell: (h) => { if (AR.test(String(h.cell.raw))) h.cell.styles.font = "Amiri"; },
      didDrawCell: (h) => { if (h.row.index < meta.length - 1) { doc.setDrawColor(...LINE); doc.setLineWidth(0.15); doc.line(h.cell.x, h.cell.y + h.cell.height, h.cell.x + h.cell.width, h.cell.y + h.cell.height); } },
    });
    const metaEnd = doc.lastAutoTable.finalY;
    doc.setFillColor(...GOLD); doc.rect(W - RM - mw, y, 0.8, metaEnd - y, "F");
    y = Math.max(ly, metaEnd) + 6;

    // ---- subject + intro
    if (d.subject) {
      const isAr = AR.test(d.subject);
      setFont(doc, d.subject, true); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
      const s = isAr ? arFix(d.subject) : "Subject:  " + d.subject;
      for (const ln of doc.splitTextToSize(s, CW)) {
        if (isAr) doc.text(ln, W - RM, y, { align: "right" }); else doc.text(ln, LM, y);
        y += 4.6;
      }
      y += 1.5;
    }
    const intro = t === "inquiry" && inqOut
      ? "Dear Sir / Madam,\nWe kindly request your best quotation for the following items. Please fill in your unit prices and return this inquiry, or send your formal quotation quoting our inquiry number." +
        (d.delivery_to ? `\nPrices to include delivery to ${d.delivery_to}.` : "")
      : t === "quotation" ? "Dear Sir / Madam,\nThank you for your inquiry. We are pleased to submit our offer as follows:" : "";
    if (intro) {
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.8); doc.setTextColor(...INK);
      const lines = doc.splitTextToSize(intro, CW); doc.text(lines, LM, y); y += lines.length * 4.1 + 2;
    }

    // ---- items table
    let head, body, colStyles;
    if (t === "estimation") {
      const [a, b] = EST_COLS[d.dept];
      head = [["#", "Description", "Unit", "Qty", `${a}\n/Unit`, `${b}\n/Unit`, "Unit Cost", "Total Cost", "Sell Rate"]];
      body = items.map((it, i) => {
        const uc = (it.material || 0) + (it.labour || 0);
        return [i + 1, it.description || "", it.unit || "", qtyFmt(it.qty), money(it.material), money(it.labour), money(uc),
          money(uc * (it.qty || 0)), money(window.JSI.estimationUnitPrice(d, it))];
      });
      colStyles = { 0: { cellWidth: 7, halign: "center" }, 2: { cellWidth: 12, halign: "center" }, 3: { cellWidth: 13, halign: "center" },
        4: { cellWidth: 18, halign: "right" }, 5: { cellWidth: 18, halign: "right" }, 6: { cellWidth: 18, halign: "right" },
        7: { cellWidth: 22, halign: "right" }, 8: { cellWidth: 19, halign: "right" } };
    } else {
      head = [["#", t === "inquiry" ? "Description / Specification" : "Description", "Unit", "Qty", "Unit Price\n(AED)", "Amount\n(AED)"]];
      body = items.map((it, i) => [i + 1, it.description || "", it.unit || "", qtyFmt(it.qty),
        t === "inquiry" ? "" : money(it.rate), t === "inquiry" ? "" : money((it.qty || 0) * (it.rate || 0))]);
      colStyles = { 0: { cellWidth: 8, halign: "center" }, 2: { cellWidth: 15, halign: "center" }, 3: { cellWidth: 16, halign: "center" },
        4: { cellWidth: 24, halign: "right" }, 5: { cellWidth: 28, halign: "right" } };
    }
    if (!body.length) body = [head[0].map(() => "")];
    doc.autoTable({
      startY: y, head, body, margin: { left: LM, right: RM, top: TOP + 4, bottom: H - BOTTOM }, theme: "plain",
      styles: { fontSize: 8.4, textColor: INK, cellPadding: t === "inquiry" ? 3.2 : 2.2, valign: "middle", lineColor: LINE },
      headStyles: { fillColor: NAVY, textColor: WHITE, fontStyle: "bold", fontSize: 7.6, halign: "center" },
      alternateRowStyles: { fillColor: CREAM },
      columnStyles: colStyles,
      didParseCell: (h) => {
        if (h.section === "body" && AR.test(String(h.cell.raw))) { h.cell.text = h.cell.text.map(arFix); h.cell.styles.font = "Amiri"; h.cell.styles.halign = "right"; h.cell.styles.fontSize = 9.5; }
      },
      didDrawCell: (h) => {
        if (h.section === "head" && h.column.index === h.table.columns.length - 1) { doc.setFillColor(...GOLD); doc.rect(LM, h.cell.y + h.cell.height - 0.5, CW, 0.5, "F"); }
        if (h.section === "body") { doc.setDrawColor(...LINE); doc.setLineWidth(0.15); doc.line(h.cell.x, h.cell.y + h.cell.height, h.cell.x + h.cell.width, h.cell.y + h.cell.height);
          if (t === "inquiry" && h.column.index >= 4) doc.line(h.cell.x, h.cell.y, h.cell.x, h.cell.y + h.cell.height); }
      },
    });
    y = doc.lastAutoTable.finalY + 6;

    // ---- totals
    if (t !== "inquiry") {
      const rows = [];
      if (t === "estimation") {
        const [a, b] = EST_COLS[d.dept];
        rows.push([`Total ${a}`, tt.material], [`Total ${b}`, tt.labour], ["Direct Cost", tt.cost],
          [`Overheads (${+d.overhead_pct || 0}%)`, tt.overhead], [`Profit (${+d.profit_pct || 0}%)`, tt.profit], ["Selling Price", tt.subtotal]);
      } else rows.push(["Subtotal", tt.subtotal]);
      if (tt.discount) rows.push(["Discount", -tt.discount], ["Net Amount", tt.net]);
      rows.push([`VAT (${+d.vat_rate || 0}%)`, tt.vat]);
      const paid = t === "invoice" ? (+d.paid_amount || 0) : 0;
      const blockH = rows.length * 6.4 + 10 + (paid ? 13 : 0);
      need(blockH);
      const tw = 78, tx = W - RM - tw;
      let ty = y;
      doc.setFontSize(8.8);
      rows.forEach(([k, v], i) => {
        doc.setFont("helvetica", "normal"); doc.setTextColor(...INK);
        doc.text(k, tx + 2, ty + 4.3); doc.text(money(v), W - RM - 2, ty + 4.3, { align: "right" });
        if (i < rows.length - 1) { doc.setDrawColor(...LINE); doc.setLineWidth(0.15); doc.line(tx, ty + 6.4, W - RM, ty + 6.4); }
        ty += 6.4;
      });
      doc.setFillColor(...NAVY); doc.rect(tx, ty, tw, 10, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor(...GOLD);
      doc.text(t === "invoice" ? "TOTAL DUE (AED)" : "TOTAL (AED)", tx + 2, ty + 6.5);
      doc.setTextColor(...WHITE); doc.text(money(tt.grand), W - RM - 2, ty + 6.5, { align: "right" });
      ty += 10;
      if (paid) {
        doc.setFontSize(8.8); doc.setTextColor(...INK); doc.setFont("helvetica", "normal");
        doc.text("Paid", tx + 2, ty + 4.5); doc.text(money(paid), W - RM - 2, ty + 4.5, { align: "right" });
        doc.setFont("helvetica", "bold");
        doc.text("Balance Due", tx + 2, ty + 10.5); doc.text(money(tt.grand - paid), W - RM - 2, ty + 10.5, { align: "right" });
        ty += 13;
      }
      // left side
      const lw = CW - tw - 8;
      doc.setTextColor(...GOLD); doc.setFont("helvetica", "bold"); doc.setFontSize(7);
      if (t === "estimation") {
        doc.text("COST SUMMARY", LM, y + 3);
        doc.setTextColor(...INK); doc.setFont("helvetica", "normal"); doc.setFontSize(8.8);
        doc.text(`Gross margin on selling price: ${tt.margin_pct.toFixed(1)}%`, LM, y + 8);
        doc.setTextColor(...GREY); doc.setFontSize(7.6);
        doc.text(doc.splitTextToSize("Sell Rate = unit cost + overheads + profit. These rates carry over automatically when the estimate is converted to a quotation.", lw), LM, y + 13);
      } else {
        doc.text("AMOUNT IN WORDS", LM, y + 3);
        doc.setTextColor(...INK); doc.setFont("helvetica", "bold"); doc.setFontSize(8.8);
        doc.text(doc.splitTextToSize(amountWords(tt.grand), lw), LM, y + 8);
      }
      y = ty + 7;
    }

    // ---- boxes
    function box(title, text0, x, w, fontSize) {
      const text = arFix(text0); const isAr = AR.test(text);
      setFont(doc, text, false); doc.setFontSize(isAr ? fontSize + 1.2 : fontSize);
      const lines = doc.splitTextToSize(text, w - 10);
      const lh = fontSize * 0.42;
      const h = 8 + lines.length * lh + 2;
      return { h, draw: (by) => {
        doc.setFillColor(...CREAM); doc.rect(x, by, w, h, "F");
        doc.setFillColor(...GOLD); doc.rect(x, by, 0.8, h, "F");
        doc.setTextColor(...GOLD); doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.text(title, x + 4, by + 5);
        doc.setTextColor(fontSize < 8 ? GREY[0] : INK[0], fontSize < 8 ? GREY[1] : INK[1], fontSize < 8 ? GREY[2] : INK[2]);
        setFont(doc, text, false); doc.setFontSize(isAr ? fontSize + 1.2 : fontSize);
        lines.forEach((ln, i) => { if (isAr) doc.text(ln, x + w - 4, by + 10 + i * lh, { align: "right" }); else doc.text(ln, x + 4, by + 10 + i * lh); });
      } };
    }
    if (d.notes) { const b = box("NOTES", d.notes, LM, CW, 8.8); need(b.h); b.draw(y); y += b.h + 5; }
    const termsTitle = t === "inquiry" ? "INSTRUCTIONS TO SUPPLIER" : "TERMS & CONDITIONS";
    const hasBank = (t === "invoice" || t === "proforma") && (st.bank_account_no || st.bank_iban);
    if (hasBank) {
      const bankTxt = [["Bank", st.bank_name], ["Account Name", st.bank_account_name], ["Account No.", st.bank_account_no], ["Account Type", st.bank_account_type], ["IBAN", st.bank_iban], ["SWIFT", st.bank_swift]]
        .filter((r) => r[1]).map((r) => `${r[0]}: ${r[1]}`).join("\n");
      const bw = CW * 0.48 - 2, tw2 = CW * 0.52 - 2;
      const bb = box("BANK DETAILS", bankTxt, LM, bw, 7.6);
      const tb = d.terms ? box(termsTitle, d.terms, LM + bw + 4, tw2, 7.6) : null;
      const h = Math.max(bb.h, tb ? tb.h : 0);
      need(h); bb.draw(y); if (tb) tb.draw(y); y += h + 5;
    } else if (d.terms) { const b = box(termsTitle, d.terms, LM, CW, 7.6); need(b.h); b.draw(y); y += b.h + 5; }

    if (photos.length) { // photos of the offer are part of the PDF: listed here, shown on the attachment pages
      const ref = "ATTACHMENTS: " + photos.map((p, i) => `(${i + 1}) ${p.name}`).join("   ") + "  – see attachment pages, which form part of this " + TITLE.toLowerCase() + ".";
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.8); doc.setTextColor(...NAVY);
      const lines = doc.splitTextToSize(ref, CW); need(lines.length * 3.8 + 3);
      lines.forEach((ln) => { doc.text(ln, LM, y + 3); y += 3.8; }); y += 3;
    }
    // ---- signatures (company stamp over the left signature, when one is set in Settings)
    const stamp = st.stamp_img && st.stamp_on !== "no" && t !== "estimation" ? st.stamp_img : null;
    need(stamp ? 30 : 24);
    y += stamp ? 14 : 10;
    function sig(cx, top, name, title) {
      doc.setDrawColor(...NAVY); doc.setLineWidth(0.25); doc.line(cx - 31, y, cx + 31, y);
      doc.setFontSize(7.6); doc.setTextColor(...GREY);
      doc.setFont("helvetica", "bold"); doc.text(top, cx, y + 4.5, { align: "center" });
      doc.setFont("helvetica", "normal"); if (name) doc.text(name, cx, y + 8.2, { align: "center" });
      doc.text(title, cx, y + (name ? 11.9 : 8.2), { align: "center" });
    }
    const L = LM + CW / 4, R = LM + CW * 3 / 4;
    if (t === "estimation") { sig(L, "Prepared By", "", "Date:"); sig(R, "Approved By", "", "Date:"); }
    else {
      if (stamp) { try { doc.addImage(stamp, "PNG", L + 19, y - 14, 26, 26, "jsistamp", "FAST", -8); } catch (e) { console.warn("stamp", e); } }
      sig(L, `For ${st.brand}`, st.signatory || "", "Authorised Signature & Stamp");
      if (t === "quotation") sig(R, "Client Acceptance", "Name / Signature / Stamp", "Date:");
      if (t === "invoice") sig(R, "Received By", "Name / Signature / Stamp", "Date:");
      if (t === "proforma") sig(R, "Client Confirmation", "Name / Signature / Stamp", "Date:");
    }
    y += stamp ? 20 : 16;
    if (st.contact2_name && t !== "estimation") {
      const line = "Prepared by:  " + [`${st.contact2_name}${st.contact2_title ? " – " + st.contact2_title : ""}`,
        st.contact2_phone ? "Mob: " + st.contact2_phone : "", st.contact2_email || ""].filter(Boolean).join("   |   ");
      const sigImg = st.sender_sig_img;
      if (sigImg) {
        let sw = 44, sh = 15;
        try { const pr = doc.getImageProperties(sigImg); sh = Math.min(17, sw * pr.height / pr.width); sw = sh * pr.width / pr.height; } catch (e) {}
        need(sh + 9); try { doc.addImage(sigImg, "PNG", W / 2 - sw / 2, y - 2, sw, sh, "sendersig", "FAST"); } catch (e) { console.warn("signature", e); }
        y += sh + 1.5;
      } else need(8);
      doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...NAVY);
      doc.text(line, W / 2, y, { align: "center" }); y += 5;
    }
    if (t === "proforma") { doc.setFontSize(7.6); doc.setTextColor(...GREY); doc.setFont("helvetica", "normal"); doc.text("This is a proforma invoice for payment purposes only and is not a tax invoice.", W / 2, y, { align: "center" }); }
    if (t === "invoice") { doc.setFontSize(7.6); doc.setTextColor(...GREY); doc.setFont("helvetica", "normal"); doc.text("This is a computer-generated tax invoice.", W / 2, y, { align: "center" }); }

    // ---- attachment pages: up to two photos per page, each with its caption
    for (let i = 0; i < photos.length; i += 2) {
      doc.addPage(); y = TOP + 4;
      doc.setTextColor(...NAVY); doc.setFont("helvetica", "bold"); doc.setFontSize(15);
      doc.text("ATTACHMENTS", LM, y + 5);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...GREY);
      doc.text(`${TITLE} ${d.number}`, W - RM, y + 5, { align: "right" });
      doc.setDrawColor(...GOLD); doc.setLineWidth(0.4); doc.line(LM, y + 8, W - RM, y + 8); y += 13;
      const group = photos.slice(i, i + 2), maxH = group.length === 1 ? (photos.length === 1 ? 190 : 95) : 92;
      group.forEach((p, j) => {
        const k = Math.min(CW / p.w, maxH / p.h), w = p.w * k, h = p.h * k, x = LM + (CW - w) / 2;
        try { doc.addImage(p.data, "JPEG", x, y, w, h, "att" + (i + j), "FAST"); } catch (e) { console.warn("photo", e); }
        doc.setDrawColor(220, 222, 230); doc.setLineWidth(0.2); doc.rect(x, y, w, h);
        y += h + 5;
        doc.setTextColor(...NAVY); doc.setFont("helvetica", "bold"); doc.setFontSize(9);
        doc.text(`Attachment ${i + j + 1}: ${p.name}`, W / 2, y, { align: "center" }); y += 9;
      });
    }

    // ---- letterhead on every page
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) { doc.setPage(i); letterhead(doc, st, `${d.number}   •   Page ${i} of ${n}`); }
    return doc;
  }

  async function makePdf(d, st, company, photos) {
    await loadAssets();
    return build(d, st, company, photos);
  }
  async function makeLetterhead(st) {
    await loadAssets();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    doc.addFileToVFS("Amiri-Bold.ttf", assets.arb); doc.addFont("Amiri-Bold.ttf", "Amiri", "bold");
    letterhead(doc, st, "");
    return doc;
  }
  window.JSIPDF = { makePdf, makeLetterhead, amountWords };
})();
