/* Reference price list (from the user's LPO Excel). Stored only on this device, never uploaded. */
(function () {
  const KEY = "jsi_pricelist_v1";
  const STOP = new Set(["the", "of", "and", "for", "with", "to", "in", "on", "a", "an", "as", "per", "supply", "supplying", "providing", "provide",
    "including", "incl", "complete", "brand", "origin", "ref", "type", "item", "no", "nos", "pcs", "x", "qty", "approx", "size", "each", "all", "new"]);
  let data = null, index = null;

  function load() {
    if (data) return data;
    try { data = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { data = null; }
    index = null; return data;
  }
  function saveData(d) { data = d; index = null; localStorage.setItem(KEY, JSON.stringify(d)); }
  function clear() { data = null; index = null; localStorage.removeItem(KEY); }

  function tokens(s) {
    s = String(s || "").toLowerCase().replace(/["”“″]/g, " inch ").replace(/(\d)\s*mm\b/g, "$1mm").replace(/(\d)\s*cm\b/g, "$1cm")
      .replace(/(\d)\s*(?:m2|m²|sqm)\b/g, "$1 m2");
    const out = s.match(/[a-z]+[0-9]*[a-z]*|\d+(?:\.\d+)?(?:mm|cm|kg|kva|tr|w)?/g) || [];
    return out.filter((t) => t.length > 1 && !STOP.has(t) || /^\d/.test(t));
  }
  const normKey = (desc, unit) => tokens(desc).join(" ") + "|" + String(unit || "").toUpperCase();

  function buildIndex() {
    load(); if (!data) return null;
    const df = new Map();
    const docs = data.entries.map((e) => { const t = [...new Set(tokens(e.d))]; t.forEach((x) => df.set(x, (df.get(x) || 0) + 1)); return t; });
    const N = docs.length;
    const idf = (t) => Math.log(1 + N / (df.get(t) || 0.5));
    const norms = docs.map((t) => Math.sqrt(t.reduce((s, x) => s + idf(x) ** 2, 0)) || 1);
    const inv = new Map();
    docs.forEach((t, i) => t.forEach((x) => { if (!inv.has(x)) inv.set(x, []); inv.get(x).push(i); }));
    index = { docs, idf, norms, inv };
    return index;
  }

  function suggest(desc, n) {
    if (!index && !buildIndex()) return [];
    const q = [...new Set(tokens(desc))];
    if (!q.length) return [];
    const qn = Math.sqrt(q.reduce((s, x) => s + index.idf(x) ** 2, 0)) || 1;
    const scores = new Map();
    for (const t of q) {
      const w = index.idf(t) ** 2;
      for (const i of index.inv.get(t) || []) scores.set(i, (scores.get(i) || 0) + w);
    }
    return [...scores.entries()].map(([i, s]) => ({ e: data.entries[i], score: s / (qn * index.norms[i]) }))
      .sort((a, b) => b.score - a.score || (b.e.date || "").localeCompare(a.e.date || "")).slice(0, n || 6);
  }

  // ---- Excel import (SheetJS). Accepts the "Price List" sheet, or any sheet with description / unit / price columns.
  function pickCol(headers, tests) {
    for (const t of tests) { const i = headers.findIndex((h) => t.test(h)); if (i >= 0) return i; }
    return -1;
  }
  async function importExcel(file) {
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
    const sheetName = wb.SheetNames.find((n) => /price\s*list/i.test(n)) || wb.SheetNames.find((n) => /items/i.test(n)) || wb.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, raw: true, defval: null });
    const hi = rows.findIndex((r) => r && r.some((c) => /desc/i.test(String(c || ""))));
    if (hi < 0) throw new Error("Could not find the Description column in the file");
    const H = rows[hi].map((h) => String(h || "").toLowerCase());
    const c = { d: pickCol(H, [/item description/, /desc/]), u: pickCol(H, [/^unit$/, /unit(?!.*price)/]), p: pickCol(H, [/unit price/, /rate/, /price/]),
      s: pickCol(H, [/supplier/, /vendor/]), lpo: pickCol(H, [/lpo no/, /lpo/, /po no/]), date: pickCol(H, [/lpo date/, /date/]),
      proj: pickCol(H, [/project/]), qty: pickCol(H, [/^qty/, /quantity/]) };
    if (c.p < 0) throw new Error("Could not find the Unit Price column in the file");
    const groups = new Map();
    for (const r of rows.slice(hi + 1)) {
      if (!r || !r[c.d]) continue;
      const price = parseFloat(r[c.p]); if (isNaN(price)) continue;
      const desc = String(r[c.d]).replace(/\s+/g, " ").trim(), unit = c.u >= 0 ? String(r[c.u] || "").trim() : "";
      let date = c.date >= 0 ? r[c.date] : null;
      date = date instanceof Date ? date.toISOString().slice(0, 10) : date ? String(date).slice(0, 10) : "";
      const k = normKey(desc, unit);
      const g = groups.get(k) || { d: desc, u: unit, p: price, lo: price, hi: price, n: 0, s: [], lpo: "", date: "", proj: "" };
      g.n++; g.lo = Math.min(g.lo, price); g.hi = Math.max(g.hi, price);
      const sup = c.s >= 0 ? String(r[c.s] || "").trim() : "";
      if (sup && !g.s.includes(sup)) g.s.push(sup);
      if (!g.date || date >= g.date) { g.date = date; g.p = price; g.d = desc; g.lpo = c.lpo >= 0 ? String(r[c.lpo] || "") : ""; g.proj = c.proj >= 0 ? String(r[c.proj] || "") : ""; g.lastSup = sup; }
      groups.set(k, g);
    }
    const entries = [...groups.values()];
    if (!entries.length) throw new Error("The file has no prices");
    saveData({ file: file.name, imported: new Date().toISOString().slice(0, 10), sheet: sheetName, rows: rows.length - hi - 1, entries });
    return data;
  }

  // ---- pull item lines out of an inquiry email
  const UNIT_RE = "(nos|no|pcs|pc|pieces|bags?|m2|m²|sqm|m3|m³|cum|lm|rm|mtrs?|meters?|m|tons?|mt|kg|rolls?|sets?|ltrs?|litres?|trips?|loads?|pallets?|boxes|box|ctn|lots?|ls|days?|months?|hrs?|hours?)";
  const UNIT_MAP = { no: "Nos", nos: "Nos", pcs: "Pcs", pc: "Pcs", pieces: "Pcs", bag: "Bag", bags: "Bag", m2: "m²", "m²": "m²", sqm: "m²", m3: "m³", "m³": "m³", cum: "m³",
    lm: "Lm", rm: "Lm", m: "m", mtr: "m", mtrs: "m", meter: "m", meters: "m", ton: "Ton", tons: "Ton", mt: "Ton", kg: "kg", roll: "Roll", rolls: "Roll", set: "Set", sets: "Set",
    ltr: "Ltr", ltrs: "Ltr", litre: "Ltr", litres: "Ltr", trip: "Trip", trips: "Trip", load: "Load", loads: "Load", pallet: "Pallet", pallets: "Pallet", box: "Box", boxes: "Box",
    ctn: "Box", lot: "Lot", lots: "Lot", ls: "LS", day: "Day", days: "Day", month: "Month", months: "Month", hr: "Hr", hrs: "Hr", hour: "Hr", hours: "Hr" };
  function extractItems(text) {
    const items = [];
    const reA = new RegExp(`^\\s*(?:[-•*▪●]|\\d{1,3}[.)-])?\\s*([\\d,]+(?:\\.\\d+)?)\\s*${UNIT_RE}?\\.?\\s*(?:x|of|-|–|:)?\\s+(.{3,})$`, "i");
    const reB = new RegExp(`^\\s*(?:[-•*▪●]|\\d{1,3}[.)-])\\s*(.{3,}?)\\s*[-–:,(]\\s*(?:qty\\.?\\s*:?\\s*)?([\\d,]+(?:\\.\\d+)?)\\s*${UNIT_RE}?\\.?\\)?\\s*$`, "i");
    for (const raw of String(text || "").split(/\r?\n/)) {
      const line = raw.trim(); if (!line || line.length > 220 || /^(dear|regards|best|thanks|thank|hi|hello|tel|mob|email|from|sent|to|subject)\b/i.test(line)) continue;
      let m = line.match(reB), qty, unit, desc;
      if (m) { desc = m[1]; qty = m[2]; unit = m[3]; }
      else if ((m = line.match(reA)) && /^\s*(?:[-•*▪●]|\d{1,3}[.)-])/.test(raw)) { qty = m[1]; unit = m[2]; desc = m[3]; }
      else continue;
      qty = parseFloat(String(qty).replace(/,/g, ""));
      if (!qty || !desc || /^\d+$/.test(desc.trim())) continue;
      items.push({ description: desc.replace(/\s+/g, " ").trim(), unit: UNIT_MAP[String(unit || "").toLowerCase()] || "Nos", qty });
    }
    return items;
  }

  window.JSIPrices = { load, clear, suggest, importExcel, extractItems, count: () => (load() ? data.entries.length : 0), info: () => load() };
})();
