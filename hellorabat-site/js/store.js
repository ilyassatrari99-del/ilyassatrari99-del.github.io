/* What the visitor's page knows: apartments, prices and taken nights, sent by the server with the page.
   It never receives a guest's name. Totals shown here are computed again by the server. */
const Store = (() => {
  const TICKETS = "hellorabat-tickets", FROM = "hellorabat-from", DAY = 864e5;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: not remembered */ } };
  let data, taken;
  const load = d => { data = d; taken = new Set(Object.entries(d.taken).flatMap(([id, l]) => l.flatMap(([n, len]) => Array.from({ length: len }, (_, i) => `${id}:${n + i}`)))); };
  load({ ...JSON.parse(document.getElementById("data").textContent), today: Math.floor((Date.now() + 36e5) / DAY) });

  /* Preview: nothing leaves this browser */
  async function call(path, b) {
    const L = "hellorabat-preview", all = read(L) || {};
    if (path === "messages") return { ok: true };
    if (path === "payer") { all[b.key].status = "paying"; keep(L, all); return {}; }
    if (path === "demandes") {
      if (b.site) return { error: "net" };
      const f = apt(b.apt), key = Array.from(crypto.getRandomValues(new Uint8Array(24)), n => (n % 36).toString(36)).join("");
      keep(L, { ...all, [key]: { key, ref: key.slice(0, 8), from: b.from, to: b.to, guests: b.guests, name: b.name, total: b.total, status: "paying", card: "wait", flat: { id: f.id, name: f.name, district: f.district, city: f.city, address: f.address, photos: f.photos, gallery: f.gallery, rooms: f.rooms } } });
      return { key, ref: key.slice(0, 8) };
    }
    const [, key] = path.split("/"); return key && all[key] || { error: key ? "gone" : "net" };
  }
  /* A personal link (?de=code) remembers for 30 days who sent the visitor */
  const code = new URLSearchParams(location.search).get("de");
  if (code) { keep(FROM, [code.slice(0, 24), Date.now()]); const u = new URL(location.href); u.searchParams.delete("de"); history.replaceState(null, "", u); }
  const sentBy = () => { const f = read(FROM); return Array.isArray(f) && Date.now() - f[1] < 30 * DAY ? f[0] : ""; };

  const apt = id => data.flats.find(a => a.id === id), night = (id, n) => taken.has(`${id}:${n}`) ? "taken" : "free";
  const isFree = (id, from, to) => { for (let n = from; n < to; n++) if (night(id, n) !== "free") return false; return to > from; };
  const mine = () => { const l = read(TICKETS); return Array.isArray(l) ? l.filter(k => /^[a-z0-9]{24}$/.test(k)) : []; };
  const store = {
    get today() { return data.today; }, get set() { return data.set; }, get pay() { return data.pay || ""; }, get open() { return data.open; }, get whatsapp() { return data.whatsapp; }, get mail() { return data.agencyMail; }, get owner() { return data.owner; }, get mine() { return mine(); },
    date: n => new Date(n * DAY), apt, flats: () => data.flats, night, isFree, price: id => apt(id).price,
    quote: (id, from, to) => Pricing.quote(apt(id), from, to, data.set),
    nextFree(id, from, nights) { for (let n = from; n < from + 240; n++) if (isFree(id, n, n + nights)) return n; return null; },
    remember(key) { keep(TICKETS, [key, ...mine().filter(k => k !== key)].slice(0, 10)); },
    async refresh() { const d = await call("site"); if (d.error || (d.version === data.version && d.today === data.today)) return; load(d); store.onchange?.(); },
    async ask(r) { const out = await call("demandes", { ...r, de: sentBy(), ...(data.pay ? { pay: true } : {}) }); if (out.key) store.remember(out.key); else if (["taken", "price"].includes(out.error)) await store.refresh(); return out; },
    payAgain: key => call("payer", { key }), write: r => call("messages", r), ticket: key => call(`demandes/${encodeURIComponent(key)}`)
  };
  /* Preview: plays the bank’s answer */
  store.demo = (key, how) => { const L = "hellorabat-preview", all = read(L) || {}; if (all[key]) { Object.assign(all[key], how === "paid" ? { status: "accepted", card: "paid" } : { status: "unpaid", card: "" }); keep(L, all); } };
  return store;
})();
