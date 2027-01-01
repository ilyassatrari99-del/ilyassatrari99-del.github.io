/* Orders: one place that both pages use (the shop writes, the seller's page reads). */
window.Orders = (() => {
  const KEY = "ghamza-orders", S = window.SHOP;
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

  // 06..., +212 6..., 00212... and Arabic digits all become 06XXXXXXXX. Returns "" when it is not a Moroccan number.
  function phone(v) {
    let p = String(v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d+]/g, "").replace(/^(\+|00)?212\s*0?/, "0");
    return /^0[5-7]\d{8}$/.test(p) ? p : "";
  }
  const intl = p => "212" + p.slice(1);
  const pairsPrice = n => n ? S.ladder[Math.min(n, S.ladder.length) - 1] : 0;
  const shipping = (n, city) => !city ? null : n >= S.freeFrom ? 0 : city.fee;

  // Which advert brought this visitor: utm_source first, then the click ids the ad networks add.
  function source() {
    try {
      const q = new URLSearchParams(location.search), kept = sessionStorage.getItem("src");
      const s = (q.get("utm_source") || (q.has("ttclid") ? "tiktok" : q.has("fbclid") ? "facebook" : q.has("gclid") ? "google" : "")).toLowerCase().replace(/[^\w-]/g, "").slice(0, 24);
      if (s) sessionStorage.setItem("src", s);
      return s || kept || "direct";
    } catch { return "direct"; }
  }

  // Resolves when the order is safe, rejects when it is not.
  async function send(o) {
    if (!S.ordersEndpoint) {
      await new Promise(r => setTimeout(r, 500));
      const ok = write(KEY, [o, ...read(KEY, [])].slice(0, 200));
      if (!ok) throw new Error("storage");
      return;
    }
    const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
    try {
      // text/plain keeps the request simple: Apps Script cannot answer a CORS preflight.
      const r = await fetch(S.ordersEndpoint, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(o), signal: c.signal });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || "refused");
    } finally { clearTimeout(t); }
  }
  return { KEY, read, write, phone, intl, pairsPrice, shipping, source, send };
})();
