/* Gmail (Google Workspace) connection for JSI Manager.
   Uses Google Identity Services in the browser: no server and no stored password.
   The OAuth Client ID is entered in Settings (it is not a secret). The access token lives in memory only. */
(function () {
  const SCOPES = "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/drive.file";
  const API = "https://gmail.googleapis.com/gmail/v1/users/me";
  let token = null, tokenExp = 0, tokenClient = null, gisLoaded = null;
  // keep the Google sign-in across app restarts on this device (Google tokens last about 1 hour; then one tap renews it, no password)
  const TOK_KEY = "jsi_gtok_v1";
  try { const s = JSON.parse(localStorage.getItem(TOK_KEY)); if (s && s.exp > Date.now() + 60000) { token = s.t; tokenExp = s.exp; } } catch (e) {}

  function loadGis() {
    if (gisLoaded) return gisLoaded;
    gisLoaded = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client"; s.async = true;
      s.onload = res; s.onerror = () => { gisLoaded = null; rej(new Error("No internet, or Google is unreachable")); };
      document.head.appendChild(s);
    });
    return gisLoaded;
  }

  async function getToken(clientId, interactive) {
    if (token && Date.now() < tokenExp - 60000) return token;
    if (!clientId) throw new Error("Add the Google Client ID in Settings first");
    await loadGis();
    return new Promise((res, rej) => {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId, scope: SCOPES, prompt: interactive ? "" : "none",
        hint: (window.JSI_SETTINGS && window.JSI_SETTINGS().mail_from) || undefined,
        callback: (r) => {
          if (r.error) return rej(new Error(r.error_description || r.error));
          token = r.access_token; tokenExp = Date.now() + (r.expires_in || 3600) * 1000;
          localStorage.setItem("jsi_gmail_connected", "1"); localStorage.setItem(TOK_KEY, JSON.stringify({ t: token, exp: tokenExp }));
          res(token);
        },
        error_callback: (e) => rej(new Error(e.message || e.type || "Sign-in was cancelled")),
      });
      tokenClient.requestAccessToken();
    });
  }

  async function api(clientId, path, opts) {
    const t = await getToken(clientId, true);
    const r = await fetch(API + path, Object.assign({}, opts, { headers: Object.assign({ Authorization: "Bearer " + t }, (opts && opts.headers) || {}) }));
    if (r.status === 401) { token = null; localStorage.removeItem(TOK_KEY); throw new Error("Google sign-in expired – tap Refresh (no password needed)"); }
    if (!r.ok) throw new Error("Gmail: " + r.status + " " + (await r.text()).slice(0, 160));
    return r.json();
  }

  const hdr = (m, name) => ((m.payload && m.payload.headers) || []).find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || "";
  function b64urlDecode(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(s); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }
  // HTML to plain text that keeps line breaks and table cells (tab between cells, one row per line).
  function htmlToText(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("style,script,head").forEach((e) => e.remove());
    doc.querySelectorAll("br").forEach((e) => e.replaceWith("\n"));
    doc.querySelectorAll("td,th").forEach((e) => e.append("\t"));
    doc.querySelectorAll("p,div,tr,li,h1,h2,h3,h4,h5,h6,table,blockquote").forEach((e) => { e.prepend("\n"); e.append("\n"); });
    return (doc.body ? doc.body.textContent : "").replace(/\u00a0/g, " ").replace(/[ \f\v]+/g, " ")
      .replace(/ *\t */g, "\t").replace(/\t+\n/g, "\n").replace(/\n[ \t]*\n[ \t\n]*/g, "\n\n").trim();
  }
  function findPart(part, mime) {
    if (!part) return "";
    if (part.mimeType === mime && part.body && part.body.data && !part.filename) return b64urlDecode(part.body.data);
    for (const p of part.parts || []) { const t = findPart(p, mime); if (t) return t; }
    return "";
  }
  function bodyOf(part) { return findPart(part, "text/plain") || htmlToText(findPart(part, "text/html")); }
  function htmlBodyOf(part) { const h = findPart(part, "text/html"); return h ? htmlToText(h) : ""; }
  function attachmentsOf(part, out) {
    out = out || [];
    if (!part) return out;
    const ph = (n) => ((part.headers || []).find((h) => h.name.toLowerCase() === n) || {}).value || "";
    const inlineImg = /^image\//.test(part.mimeType || "") && ph("content-id") && !/^attachment/i.test(ph("content-disposition"));
    if (part.filename && part.body && part.body.attachmentId && !inlineImg) out.push({ name: part.filename, id: part.body.attachmentId, mime: part.mimeType, size: part.body.size });
    (part.parts || []).forEach((p) => attachmentsOf(p, out));
    return out;
  }
  function parseFrom(v) {
    const m = v.match(/^\s*"?([^"<]*)"?\s*<([^>]+)>/);
    return m ? { name: m[1].trim(), email: m[2].trim().toLowerCase() } : { name: "", email: v.trim().toLowerCase() };
  }

  function decodeEntities(t) { const ta = document.createElement("textarea"); ta.innerHTML = t; return ta.value; }
  async function listInbox(clientId, query, max) {
    const r = await api(clientId, `/messages?maxResults=${max || 25}&q=${encodeURIComponent(query || "in:inbox")}`);
    const ids = (r.messages || []).map((m) => m.id);
    const out = await Promise.all(ids.map((id) => api(clientId, `/messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`)));
    return out.map((m) => ({ id: m.id, threadId: m.threadId, from: parseFrom(hdr(m, "From")), fromRaw: hdr(m, "From"), subject: hdr(m, "Subject"),
      date: new Date(+m.internalDate), snippet: decodeEntities(m.snippet || ""), unread: (m.labelIds || []).includes("UNREAD") }));
  }
  async function getMessage(clientId, id) {
    const m = await api(clientId, `/messages/${id}?format=full`);
    return { id: m.id, threadId: m.threadId, from: parseFrom(hdr(m, "From")), fromRaw: hdr(m, "From"), to: hdr(m, "To"), cc: hdr(m, "Cc"), subject: hdr(m, "Subject"),
      messageId: hdr(m, "Message-ID") || hdr(m, "Message-Id"), references: hdr(m, "References"), date: new Date(+m.internalDate),
      body: bodyOf(m.payload), bodyHtml: htmlBodyOf(m.payload), html: findPart(m.payload, "text/html"), attachments: attachmentsOf(m.payload) };
  }
  async function getAttachment(clientId, msgId, att) {
    const r = await api(clientId, `/messages/${msgId}/attachments/${att.id}`);
    const s = r.data.replace(/-/g, "+").replace(/_/g, "/"); const bin = atob(s);
    const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: att.mime || "application/octet-stream" });
  }

  // ---- sending (RFC 2822 MIME, base64url)
  const enc64 = (str) => btoa(unescape(encodeURIComponent(str)));
  const encHeader = (s) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${enc64(s)}?=`);
  function bufTo64(buf) {
    let s = ""; const b = new Uint8Array(buf);
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
  }
  let logoPart = null;
  async function logoB64() {
    if (logoPart !== null) return logoPart;
    try { logoPart = bufTo64(await (await fetch("img/logo-mail.png")).arrayBuffer()); } catch (e) { logoPart = ""; }
    return logoPart;
  }
  async function send(clientId, { from, to, cc, subject, body, html, attachments, threadId, inReplyTo, references }) {
    const boundary = "jsi_" + Math.random().toString(36).slice(2), alt = "jsi_alt_" + Math.random().toString(36).slice(2), rel = "jsi_rel_" + Math.random().toString(36).slice(2);
    if (!html && window.JSIMailHtml) html = window.JSIMailHtml(body);
    const lines = [`From: ${from}`, `To: ${to}`];
    if (cc) lines.push(`Cc: ${cc}`);
    lines.push(`Subject: ${encHeader(subject)}`, "MIME-Version: 1.0");
    if (inReplyTo) { lines.push(`In-Reply-To: ${inReplyTo}`, `References: ${(references ? references + " " : "") + inReplyTo}`); }
    lines.push(`Content-Type: multipart/mixed; boundary="${boundary}"`, "", `--${boundary}`);
    const plain = ["Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", enc64(body).replace(/(.{76})/g, "$1\r\n")];
    if (html) { // HTML message with a plain-text alternative; the logo travels inline (cid:jsilogo)
      const logo = html.includes("cid:jsilogo") ? await logoB64() : "";
      lines.push(`Content-Type: multipart/alternative; boundary="${alt}"`, "", `--${alt}`, ...plain, `--${alt}`);
      const htmlPart = ["Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", enc64(logo ? html : html.replace(/<img[^>]*cid:jsilogo[^>]*>/g, "")).replace(/(.{76})/g, "$1\r\n")];
      if (logo) lines.push(`Content-Type: multipart/related; boundary="${rel}"`, "", `--${rel}`, ...htmlPart, `--${rel}`,
        "Content-Type: image/png; name=\"jsi-logo.png\"", "Content-Transfer-Encoding: base64", "Content-ID: <jsilogo>", "Content-Disposition: inline; filename=\"jsi-logo.png\"", "",
        logo.replace(/(.{76})/g, "$1\r\n"), `--${rel}--`);
      else lines.push(...htmlPart);
      lines.push(`--${alt}--`);
    } else lines.push(...plain);
    for (const a of attachments || []) {
      const data = bufTo64(await a.blob.arrayBuffer()).replace(/(.{76})/g, "$1\r\n");
      lines.push(`--${boundary}`, `Content-Type: ${a.blob.type || "application/pdf"}; name="${a.name}"`, "Content-Transfer-Encoding: base64",
        `Content-Disposition: attachment; filename="${a.name}"`, "", data);
    }
    lines.push(`--${boundary}--`);
    // Upload endpoint (multipart): allows attachments up to 35 MB, unlike the 5 MB JSON "raw" body.
    const mime = lines.join("\r\n"), b2 = "jsi_up_" + Math.random().toString(36).slice(2);
    const payload = new Blob([`--${b2}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`, JSON.stringify(threadId ? { threadId } : {}),
      `\r\n--${b2}\r\nContent-Type: message/rfc822\r\n\r\n`, mime, `\r\n--${b2}--`]);
    const t = await getToken(clientId, true);
    const r = await fetch("https://gmail.googleapis.com/upload/gmail/v1/users/me/messages/send?uploadType=multipart",
      { method: "POST", headers: { Authorization: "Bearer " + t, "Content-Type": `multipart/related; boundary=${b2}` }, body: payload });
    if (r.status === 401) { token = null; throw new Error("Session expired, please try again"); }
    if (!r.ok) throw new Error("Gmail: " + r.status + " " + (await r.text()).slice(0, 160));
    return r.json();
  }

  function disconnect() {
    if (token && window.google && google.accounts) google.accounts.oauth2.revoke(token, () => {});
    token = null; tokenExp = 0; localStorage.removeItem("jsi_gmail_connected"); localStorage.removeItem(TOK_KEY);
  }
  window.JSIGmail = { listInbox, getMessage, getAttachment, send, getToken, disconnect,
    isConnected: () => !!token && Date.now() < tokenExp, wasConnected: () => localStorage.getItem("jsi_gmail_connected") === "1" };
})();
